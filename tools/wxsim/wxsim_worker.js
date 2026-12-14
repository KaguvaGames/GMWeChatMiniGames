/*
 * wxsim_worker.js - a WeChat Mini Game environment inside a Web Worker (GMWeChatMiniGames simulator).
 *
 * Like WeChat: no window/document/DOM, no Image/Audio/XMLHttpRequest/fetch/localStorage/WebAssembly/atob, no eval
 * (the server sends this script with CSP "script-src 'self'"), CommonJS modules with their own scope, a GameGlobal,
 * and a wx object whose first createCanvas() is the screen. The page (sim_main.js) owns the visible canvas, input,
 * audio output, the persisted storage and the UI for modals, ads and payments.
 * It is a test double: it checks that a game only uses what WeChat offers, not how WeChat renders or performs.
 */
'use strict';
const W = self;
const $ = {   // private references, saved before the game environment is locked down
  importScripts: W.importScripts.bind(W), fetch: W.fetch.bind(W), XHR: W.XMLHttpRequest, WebSocket: W.WebSocket,
  OffscreenCanvas: W.OffscreenCanvas, createImageBitmap: W.createImageBitmap.bind(W), postMessage: W.postMessage.bind(W),
  addEventListener: W.addEventListener.bind(W), performance: W.performance, Blob: W.Blob, setTimeout: W.setTimeout.bind(W), setInterval: W.setInterval.bind(W),
  TextDecoder: W.TextDecoder, TextEncoder: W.TextEncoder, rAF: W.requestAnimationFrame && W.requestAnimationFrame.bind(W)
};
let CFG = null;
const calls = [];           // every wx call, for tests
const callCount = {};
function post(m, tr) { $.postMessage(m, tr || []); }
function log(level, args) {
  const msg = args.map((a) => {
    if (typeof a === 'string') return a;
    if (a instanceof Error) return a.stack || String(a);
    try { return JSON.stringify(a); } catch (e) { return String(a); }
  }).join(' ');
  post({ t: 'log', level, msg });
}
const realConsole = W.console;
const simConsole = {};
for (const k of ['log', 'info', 'warn', 'error', 'debug']) simConsole[k] = (...a) => log(k, a);
simConsole.time = simConsole.timeEnd = simConsole.group = simConsole.groupEnd = simConsole.trace = simConsole.table = () => {};
simConsole.assert = (c, ...a) => { if (!c) log('error', ['Assertion failed', ...a]); };
W.console = simConsole;

function ok(o, res) {
  res = Object.assign({ errMsg: 'ok' }, res || {});
  $.setTimeout(() => { try { o && o.success && o.success(res); } finally { o && o.complete && o.complete(res); } }, 0);
  return res;
}
function fail(o, errMsg, extra) {
  const res = Object.assign({ errMsg }, extra || {});
  $.setTimeout(() => { try { o && o.fail && o.fail(res); } finally { o && o.complete && o.complete(res); } }, 0);
  return res;
}
function promisify(fn) {   // wx async APIs return a Promise when called without callbacks
  return function (o) {
    o = o || {};
    if (o.success || o.fail || o.complete) return fn(o);
    return new Promise((res, rej) => fn(Object.assign({}, o, { success: res, fail: rej })));
  };
}
function emitter() {
  const ls = [];
  return { on: (f) => { if (typeof f === 'function' && ls.indexOf(f) < 0) ls.push(f); }, off: (f) => { if (!f) ls.length = 0; else { const i = ls.indexOf(f); if (i >= 0) ls.splice(i, 1); } },
    emit: (...a) => { for (const f of ls.slice()) { try { f(...a); } catch (e) { log('error', ['wx callback error:', e]); } } },
    call: (...a) => (ls.length ? ls[ls.length - 1](...a) : undefined), count: () => ls.length };
}

// ------------------------------------------------------------------------------------------------------------------
// Files: package files over sync XHR, user files in memory (wxfile://usr/...), temp files (wxfile://tmp/...)
// ------------------------------------------------------------------------------------------------------------------
const USER = 'wxfile://usr';
const memfs = new Map();   // path -> Uint8Array
const memdirs = new Set([USER, 'wxfile://tmp']);
let tmpN = 0;
function pkgPath(p) {
  p = String(p).split('?')[0];
  while (p.startsWith('./')) p = p.slice(2);
  while (p.startsWith('/')) p = p.slice(1);
  return p;
}
function readPackageSync(p) {
  const x = new $.XHR();
  x.open('GET', '/' + pkgPath(p), false);
  x.responseType = 'arraybuffer';   // allowed for sync XHR in workers
  x.send();
  if (x.status !== 200) throw { errMsg: 'readFileSync:fail no such file or directory, open ' + p };
  return new Uint8Array(x.response);
}
function readAnySync(p) {
  if (String(p).startsWith('wxfile://')) {
    const d = memfs.get(p);
    if (!d) throw { errMsg: 'readFileSync:fail no such file or directory, open ' + p };
    return d;
  }
  return readPackageSync(p);
}
function encodeOut(u8, encoding) {
  if (!encoding) return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
  if (encoding === 'utf8' || encoding === 'utf-8') return new $.TextDecoder().decode(u8);
  if (encoding === 'base64') { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return W.__simbtoa(s); }
  if (encoding === 'binary' || encoding === 'latin1') { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; }
  return u8.buffer.slice(0);
}
function toBytes(data, encoding) {
  if (data instanceof ArrayBuffer) return new Uint8Array(data.slice(0));
  if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  if (encoding === 'base64') { const s = W.__simatob(String(data)); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  return new $.TextEncoder().encode(String(data));
}
function checkWritable(p) {
  if (!String(p).startsWith(USER)) throw { errMsg: 'writeFile:fail permission denied, open ' + p + ' (only wx.env.USER_DATA_PATH is writable)' };
}
function dirOf(p) { const i = p.lastIndexOf('/'); return i > 0 ? p.slice(0, i) : p; }
const fsm = {
  readFileSync(p, encoding) { return encodeOut(readAnySync(p), encoding); },
  readFile(o) { try { ok(o, { data: fsm.readFileSync(o.filePath, o.encoding) }); } catch (e) { fail(o, e.errMsg || String(e)); } },
  writeFileSync(p, data, encoding) {
    checkWritable(p);
    if (!memdirs.has(dirOf(p))) throw { errMsg: 'writeFileSync:fail no such file or directory ' + dirOf(p) };
    memfs.set(p, toBytes(data, encoding)); persistFiles();
  },
  writeFile(o) { try { fsm.writeFileSync(o.filePath, o.data, o.encoding); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  appendFileSync(p, data, encoding) { const a = memfs.get(p) || new Uint8Array(0), b = toBytes(data, encoding); const c = new Uint8Array(a.length + b.length); c.set(a); c.set(b, a.length); fsm.writeFileSync(p, c); },
  appendFile(o) { try { fsm.appendFileSync(o.filePath, o.data, o.encoding); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  accessSync(p) {
    if (memfs.has(p) || memdirs.has(p)) return;
    if (!String(p).startsWith('wxfile://')) { readPackageSync(p); return; }
    throw { errMsg: 'accessSync:fail no such file or directory ' + p };
  },
  access(o) { try { fsm.accessSync(o.path); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  statSync(p) {
    if (memdirs.has(p)) return { size: 0, isDirectory: () => true, isFile: () => false, lastModifiedTime: 0 };
    const d = readAnySync(p);
    return { size: d.length, isDirectory: () => false, isFile: () => true, lastModifiedTime: 0, mode: 0 };
  },
  stat(o) { try { ok(o, { stats: fsm.statSync(o.path) }); } catch (e) { fail(o, e.errMsg || String(e)); } },
  mkdirSync(p, recursive) {
    checkWritable(p);
    if (recursive) { let q = ''; for (const part of p.slice(USER.length).split('/').filter(Boolean)) { q += '/' + part; memdirs.add(USER + q); } }
    else memdirs.add(p);
    persistFiles();
  },
  mkdir(o) { try { fsm.mkdirSync(o.dirPath, o.recursive); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  readdirSync(p) {
    const pre = p.replace(/\/$/, '') + '/', out = new Set();
    for (const k of [...memfs.keys(), ...memdirs]) if (k.startsWith(pre)) out.add(k.slice(pre.length).split('/')[0]);
    return [...out];
  },
  readdir(o) { try { ok(o, { files: fsm.readdirSync(o.dirPath) }); } catch (e) { fail(o, e.errMsg || String(e)); } },
  unlinkSync(p) { if (!memfs.delete(p)) throw { errMsg: 'unlinkSync:fail no such file ' + p }; persistFiles(); },
  unlink(o) { try { fsm.unlinkSync(o.filePath); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  rmdirSync(p, recursive) {
    for (const k of [...memfs.keys()]) if (k.startsWith(p + '/')) { if (!recursive) throw { errMsg: 'rmdirSync:fail directory not empty' }; memfs.delete(k); }
    for (const k of [...memdirs]) if (k === p || k.startsWith(p + '/')) memdirs.delete(k);
    persistFiles();
  },
  rmdir(o) { try { fsm.rmdirSync(o.dirPath, o.recursive); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  copyFileSync(a, b) { fsm.writeFileSync(b, readAnySync(a)); },
  copyFile(o) { try { fsm.copyFileSync(o.srcPath, o.destPath); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  renameSync(a, b) { fsm.writeFileSync(b, readAnySync(a)); memfs.delete(a); persistFiles(); },
  rename(o) { try { fsm.renameSync(o.oldPath, o.newPath); ok(o); } catch (e) { fail(o, e.errMsg || String(e)); } },
  getFileInfo(o) { try { ok(o, { size: readAnySync(o.filePath).length }); } catch (e) { fail(o, e.errMsg || String(e)); } },
  saveFileSync(t, p) { p = p || USER + '/saved_' + (++tmpN); fsm.writeFileSync(p, readAnySync(t)); return p; },
  getSavedFileList(o) { ok(o, { fileList: [] }); }
};
let persistTimer = 0;
function persistFiles() {   // small user files survive a reload, like WeChat's user data folder
  if (persistTimer) return;
  persistTimer = $.setTimeout(() => {
    persistTimer = 0;
    const files = {};
    let total = 0;
    for (const [k, v] of memfs) { if (k.startsWith(USER) && v.length < 256 * 1024) { files[k] = Array.from(v); total += v.length; } }
    post({ t: 'files', files: total < 2 * 1024 * 1024 ? files : {}, dirs: [...memdirs] });
  }, 200);
}

// ------------------------------------------------------------------------------------------------------------------
// Storage (wx.setStorageSync...): 10 MB in total, 1 MB per key, persisted by the page
// ------------------------------------------------------------------------------------------------------------------
const storage = new Map();
function storageBytes() { let n = 0; for (const [k, v] of storage) n += k.length + v.length; return n; }
function setStorage(k, v) {
  const s = JSON.stringify(v === undefined ? null : v);
  if (s.length > 1024 * 1024) throw { errMsg: 'setStorageSync:fail entry size limit reached' };
  const old = storage.get(k);
  storage.set(k, s);
  if (storageBytes() > 10 * 1024 * 1024) { if (old === undefined) storage.delete(k); else storage.set(k, old); throw { errMsg: 'setStorageSync:fail exceed storage max size 10Mb' }; }
  post({ t: 'storage', k, v: s });
}
function getStorage(k) { const s = storage.get(k); return s === undefined ? '' : JSON.parse(s); }

// ------------------------------------------------------------------------------------------------------------------
// Canvases and images
// ------------------------------------------------------------------------------------------------------------------
const OC = $.OffscreenCanvas;
function decorateWxCanvas(c) {
  c.toDataURL = function () { log('warn', ['wxsim: canvas.toDataURL() is synchronous in WeChat but not simulated (returns a 1x1 PNG)']); return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='; };
  c.toTempFilePathSync = function () { const p = 'wxfile://tmp/canvas_' + (++tmpN) + '.png'; memfs.set(p, new Uint8Array(0)); log('warn', ['wxsim: toTempFilePathSync returns an empty file']); return p; };
  c.toTempFilePath = function (o) { ok(o, { tempFilePath: c.toTempFilePathSync() }); };
  return c;
}
// A wx image: a real OffscreenCanvas (so WebGL and drawImage take it) with Image-like src/onload/onerror on its prototype.
const ImgProto = Object.create(OC.prototype);
Object.defineProperty(ImgProto, 'src', {
  configurable: true,
  get() { return this.__src || ''; },
  set(v) {
    this.__src = v;
    const img = this;
    loadImageBytes(String(v)).then((blob) => $.createImageBitmap(blob)).then((bmp) => {
      img.width = bmp.width; img.height = bmp.height;
      img.getContext('2d').drawImage(bmp, 0, 0);
      if (bmp.close) bmp.close();
      img.complete = true;
      if (typeof img.__onload === 'function') img.__onload({ type: 'load' });
    }).catch((e) => {
      log('warn', ['wxsim: image load failed', String(v).slice(0, 120), String(e && e.message || e)]);
      if (typeof img.__onerror === 'function') img.__onerror({ type: 'error', errMsg: String(e && e.message || e) });
    });
  }
});
Object.defineProperty(ImgProto, 'onload', { configurable: true, get() { return this.__onload || null; }, set(f) { this.__onload = f; } });
Object.defineProperty(ImgProto, 'onerror', { configurable: true, get() { return this.__onerror || null; }, set(f) { this.__onerror = f; } });
function loadImageBytes(src) {
  if (src.startsWith('wxfile://')) {
    const d = memfs.get(src);
    return d ? Promise.resolve(new $.Blob([d])) : Promise.reject(new Error('no such file ' + src));
  }
  if (/^(https?:|data:)/.test(src)) return $.fetch(src).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); });
  return $.fetch('/' + pkgPath(src)).then((r) => { if (!r.ok) throw new Error('not in the package: ' + src); return r.blob(); });
}
function createImage() {
  const c = new OC(1, 1);
  Object.setPrototypeOf(c, ImgProto);
  c.complete = false;
  return c;
}

// ------------------------------------------------------------------------------------------------------------------
// Audio bridge: wx.createWebAudioContext() / wx.createInnerAudioContext() -> the page's real Web Audio / <audio>
// ------------------------------------------------------------------------------------------------------------------
let aid = 0;
const aobjs = new Map();       // id -> proxy (for events from the page)
const pendingDecode = new Map();
function A(op, o, tr) { post(Object.assign({ t: 'a', op }, o), tr); }
function ser(v) { return v && v.__aid ? { __aid: v.__aid } : v; }
function makeParam(nodeId, name, def) {
  const p = { __param: true, _v: def, defaultValue: def, minValue: -3.4e38, maxValue: 3.4e38 };
  Object.defineProperty(p, 'value', { get() { return p._v; }, set(v) { p._v = +v; A('pset', { id: nodeId, name, v: +v }); } });
  for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'setValueCurveAtTime', 'cancelScheduledValues', 'cancelAndHoldAtTime']) {
    p[m] = function (...args) {
      if (m === 'setValueAtTime' || m.endsWith('RampToValueAtTime') || m === 'setTargetAtTime') p._v = +args[0];
      A('pcall', { id: nodeId, name, m, args: args.map((a) => (ArrayBuffer.isView(a) ? Array.from(a) : a)) });
      return p;
    };
  }
  return p;
}
const NODE_PARAMS = {
  createGain: { gain: 1 }, createBufferSource: { playbackRate: 1, detune: 0 }, createOscillator: { frequency: 440, detune: 0 },
  createBiquadFilter: { frequency: 350, detune: 0, Q: 1, gain: 0 }, createDelay: { delayTime: 0 }, createStereoPanner: { pan: 0 },
  createPanner: { positionX: 0, positionY: 0, positionZ: 0, orientationX: 1, orientationY: 0, orientationZ: 0 },
  createDynamicsCompressor: { threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 }, createAnalyser: {},
  createChannelSplitter: {}, createChannelMerger: {}, createWaveShaper: {}, createConvolver: {}, createScriptProcessor: {}, createConstantSource: { offset: 1 }
};
const NODE_ATTRS = ['buffer', 'loop', 'loopStart', 'loopEnd', 'type', 'panningModel', 'distanceModel', 'refDistance', 'maxDistance', 'rolloffFactor',
  'coneInnerAngle', 'coneOuterAngle', 'coneOuterGain', 'channelCount', 'channelCountMode', 'channelInterpretation', 'curve', 'oversample', 'normalize', 'fftSize', 'smoothingTimeConstant'];
function makeNode(ctx, kind, args) {
  const id = ++aid;
  const n = { __aid: id, context: ctx, numberOfInputs: 1, numberOfOutputs: 1, channelCount: 2 };
  aobjs.set(id, n);
  A('new', { id, ctx: ctx.__aid, kind, args });
  for (const [k, v] of Object.entries(NODE_PARAMS[kind] || {})) n[k] = makeParam(id, k, v);
  const vals = {};
  for (const a of NODE_ATTRS) {
    Object.defineProperty(n, a, { configurable: true, enumerable: true, get() { return vals[a]; }, set(v) { vals[a] = v; A('set', { id, k: a, v: ser(v) }); } });
  }
  n.connect = function (dest, o, i) { A('call', { id, m: 'connect', args: [ser(dest && dest.__param ? null : dest), o, i] }); return dest; };
  n.disconnect = function (...a) { A('call', { id, m: 'disconnect', args: a.map(ser) }); };
  if (kind === 'createBufferSource' || kind === 'createOscillator' || kind === 'createConstantSource') {
    let onended = null;
    const ls = [];
    n.start = function (...a) { A('call', { id, m: 'start', args: a }); };
    n.stop = function (...a) { A('call', { id, m: 'stop', args: a }); };
    Object.defineProperty(n, 'onended', { get() { return onended; }, set(f) { onended = f; } });
    n.addEventListener = (t, f) => { if (t === 'ended') ls.push(f); };
    n.removeEventListener = (t, f) => { const i = ls.indexOf(f); if (i >= 0) ls.splice(i, 1); };
    n.__ended = () => { const e = { type: 'ended', target: n }; if (onended) onended.call(n, e); for (const f of ls) f.call(n, e); aobjs.delete(id); };
  }
  if (kind === 'createPanner') {
    n.setPosition = (x, y, z) => { n.positionX._v = x; n.positionY._v = y; n.positionZ._v = z; A('call', { id, m: 'setPosition', args: [x, y, z] }); };
    n.setOrientation = (x, y, z) => A('call', { id, m: 'setOrientation', args: [x, y, z] });
  }
  if (kind === 'createAnalyser') {
    n.frequencyBinCount = 1024;
    n.getByteFrequencyData = n.getFloatFrequencyData = n.getByteTimeDomainData = n.getFloatTimeDomainData = () => {};
  }
  return n;
}
function makeWebAudioContext() {
  const id = ++aid;
  const ctx = { __aid: id, state: 'suspended', sampleRate: 44100, baseLatency: 0.01, _t0: 0, _base: 0 };
  aobjs.set(id, ctx);
  A('ctx', { id });
  Object.defineProperty(ctx, 'currentTime', { get() { return ctx.state === 'running' ? ctx._base + ($.performance.now() - ctx._t0) / 1000 : ctx._base; } });
  const destId = ++aid;
  ctx.destination = { __aid: destId, maxChannelCount: 2, channelCount: 2, connect() {}, disconnect() {} };
  A('dest', { id: destId, ctx: id });
  const lisId = ++aid;
  ctx.listener = { __aid: lisId };
  for (const [k, v] of Object.entries({ positionX: 0, positionY: 0, positionZ: 0, forwardX: 0, forwardY: 0, forwardZ: -1, upX: 0, upY: 1, upZ: 0 })) ctx.listener[k] = makeParam(lisId, k, v);
  ctx.listener.setPosition = (x, y, z) => A('call', { id: lisId, m: 'setPosition', args: [x, y, z] });
  ctx.listener.setOrientation = (...a) => A('call', { id: lisId, m: 'setOrientation', args: a });
  A('listener', { id: lisId, ctx: id });
  for (const kind of Object.keys(NODE_PARAMS)) ctx[kind] = (...args) => makeNode(ctx, kind, args);
  ctx.createBuffer = (ch, len, rate) => {
    const bid = ++aid;
    const data = []; for (let i = 0; i < ch; i++) data.push(new Float32Array(len));
    const b = { __aid: bid, numberOfChannels: ch, length: len, sampleRate: rate, duration: len / rate, getChannelData: (i) => data[i],
      copyToChannel: (src, i) => data[i].set(src), copyFromChannel: (dst, i) => dst.set(data[i].subarray(0, dst.length)) };
    b.__flush = () => A('buffer', { id: bid, ctx: id, ch, len, rate, data: data.map((d) => d.buffer.slice(0)) });
    $.setTimeout(b.__flush, 0);   // GameMaker fills created buffers right away
    return b;
  };
  ctx.decodeAudioData = function (buf, okf, errf) {
    const did = ++aid;
    const p = new Promise((res, rej) => pendingDecode.set(did, { res: (b) => { okf && okf(b); res(b); }, rej: (e) => { errf && errf(e); if (!errf) rej(e); } }));
    const copy = buf.slice(0);
    A('decode', { id: did, ctx: id, buf: copy }, [copy]);
    return p;
  };
  ctx.resume = () => { A('call', { id, m: 'resume', args: [] }); return Promise.resolve(); };
  ctx.suspend = () => { A('call', { id, m: 'suspend', args: [] }); return Promise.resolve(); };
  ctx.close = () => { A('call', { id, m: 'close', args: [] }); return Promise.resolve(); };
  const ls = [];
  ctx.onstatechange = null;
  ctx.addEventListener = (t, f) => { if (t === 'statechange') ls.push(f); };
  ctx.removeEventListener = (t, f) => { const i = ls.indexOf(f); if (i >= 0) ls.splice(i, 1); };
  ctx.__state = (s, t) => { ctx.state = s; ctx._base = t; ctx._t0 = $.performance.now(); const e = { type: 'statechange' }; if (ctx.onstatechange) ctx.onstatechange(e); for (const f of ls) f(e); };
  return ctx;
}
function onAudioMessage(m) {
  if (m.op === 'decoded') {
    const p = pendingDecode.get(m.id); pendingDecode.delete(m.id);
    if (!p) return;
    if (m.err) { p.rej(new Error(m.err)); return; }
    const b = { __aid: m.id, duration: m.duration, numberOfChannels: m.ch, sampleRate: m.rate, length: m.len, getChannelData: () => new Float32Array(m.len) };
    p.res(b);
  } else if (m.op === 'ended') { const n = aobjs.get(m.id); if (n && n.__ended) n.__ended(); }
  else if (m.op === 'state') { const c = aobjs.get(m.id); if (c && c.__state) c.__state(m.state, m.time); }
  else if (m.op === 'inner') { const c = aobjs.get(m.id); if (c) c.__event(m.ev, m.data); }
}
function makeInnerAudio(opts) {
  const id = ++aid;
  const ev = {};
  for (const n of ['Canplay', 'Play', 'Pause', 'Stop', 'Ended', 'Error', 'TimeUpdate', 'Waiting', 'Seeking', 'Seeked']) ev[n] = emitter();
  const st = { src: '', autoplay: false, loop: false, volume: 1, startTime: 0, playbackRate: 1, obeyMuteSwitch: true };
  const c = { __aid: id, paused: true, currentTime: 0, duration: 0, buffered: 0 };
  aobjs.set(id, c);
  A('inner', { id });
  for (const k of Object.keys(st)) Object.defineProperty(c, k, { get() { return st[k]; }, set(v) { st[k] = v; A('iset', { id, k, v: k === 'src' ? resolveUrl(v) : v }); } });
  for (const m of ['play', 'pause', 'stop', 'seek', 'destroy']) c[m] = (...a) => A('icall', { id, m, args: a });
  for (const [n, e] of Object.entries(ev)) { c['on' + n] = e.on; c['off' + n] = e.off; }
  c.__event = (name, data) => {
    if (name === 'Play') c.paused = false;
    if (name === 'Pause' || name === 'Stop' || name === 'Ended') c.paused = true;
    if (data) { if (data.currentTime !== undefined) c.currentTime = data.currentTime; if (data.duration !== undefined) c.duration = data.duration; }
    if (ev[name]) ev[name].emit(data && data.err ? { errMsg: data.err, errCode: -1 } : undefined);
  };
  if (opts && opts.useWebAudioImplement) c.__webaudio = true;
  return c;
}
function resolveUrl(v) {
  v = String(v || '');
  if (/^(https?:|data:)/.test(v)) return v;
  if (v.startsWith('wxfile://')) { const d = memfs.get(v); return d ? { bytes: d.buffer.slice(0) } : v; }
  return '/' + pkgPath(v);
}

// ------------------------------------------------------------------------------------------------------------------
// Network
// ------------------------------------------------------------------------------------------------------------------
function request(o) {
  const ctl = new AbortController();
  const task = { abort() { ctl.abort(); }, onHeadersReceived() {}, offHeadersReceived() {}, onChunkReceived() {}, offChunkReceived() {} };
  let body = o.data;
  const headers = Object.assign({}, o.header || {});
  if (body !== undefined && typeof body === 'object' && !(body instanceof ArrayBuffer) && !ArrayBuffer.isView(body)) {
    if ((o.method || 'GET').toUpperCase() === 'GET') {
      const q = Object.entries(body).map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('&');
      o = Object.assign({}, o, { url: o.url + (o.url.indexOf('?') >= 0 ? '&' : '?') + q }); body = undefined;
    } else { body = JSON.stringify(body); if (!headers['content-type'] && !headers['Content-Type']) headers['content-type'] = 'application/json'; }
  }
  if (!/^https:\/\//.test(o.url) && !/^http:\/\/(127\.0\.0\.1|localhost)/.test(o.url)) log('warn', ['wxsim: WeChat only allows https:// request URLs on a device:', o.url]);
  $.fetch(o.url, { method: o.method || 'GET', headers, body, signal: ctl.signal }).then(async (r) => {
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; });
    let data;
    if (o.responseType === 'arraybuffer') data = await r.arrayBuffer();
    else { data = await r.text(); if ((o.dataType || 'json') === 'json') { try { data = JSON.parse(data); } catch (e) {} } }
    ok(o, { data, statusCode: r.status, header: h });
  }).catch((e) => fail(o, 'request:fail ' + (e && e.message || e)));
  return task;
}
function downloadFile(o) {
  const task = { abort() {}, onProgressUpdate() {}, offProgressUpdate() {} };
  $.fetch(o.url).then(async (r) => {
    const d = new Uint8Array(await r.arrayBuffer());
    const p = o.filePath || ('wxfile://tmp/dl_' + (++tmpN) + (o.url.match(/\.[a-z0-9]+(?=$|\?)/i) || [''])[0]);
    memfs.set(p, d);
    ok(o, { tempFilePath: o.filePath ? undefined : p, filePath: o.filePath, statusCode: r.status });
  }).catch((e) => fail(o, 'downloadFile:fail ' + (e && e.message || e)));
  return task;
}
function connectSocket(o) {
  const evs = { Open: emitter(), Message: emitter(), Error: emitter(), Close: emitter() };
  let ws;
  try { ws = new $.WebSocket(o.url, o.protocols); ws.binaryType = 'arraybuffer'; } catch (e) { fail(o, 'connectSocket:fail ' + e.message); }
  const task = { readyState: 0 };
  if (ws) {
    ws.onopen = (e) => { task.readyState = 1; evs.Open.emit({ header: {} }); };
    ws.onmessage = (e) => evs.Message.emit({ data: e.data });
    ws.onerror = () => evs.Error.emit({ errMsg: 'socket error' });
    ws.onclose = (e) => { task.readyState = 3; evs.Close.emit({ code: e.code, reason: e.reason }); };
    ok(o);
  }
  task.send = (s) => { try { ws.send(s.data); ok(s); } catch (e) { fail(s, 'sendSocketMessage:fail ' + e.message); } };
  task.close = (c) => { try { ws.close(c && c.code || 1000, c && c.reason); ok(c); } catch (e) { fail(c, 'closeSocket:fail'); } };
  for (const [k, e] of Object.entries(evs)) task['on' + k] = e.on;
  return task;
}

// ------------------------------------------------------------------------------------------------------------------
// The page's UI (modals, toasts, ads, payments, share) and test answers
// ------------------------------------------------------------------------------------------------------------------
let uiN = 0;
const uiWait = new Map();
function ui(kind, data) {
  const id = ++uiN;
  return new Promise((res) => { uiWait.set(id, res); post({ t: 'ui', id, kind, data }); });
}

// ------------------------------------------------------------------------------------------------------------------
// Social: login, user info, cloud storage, open data context
// ------------------------------------------------------------------------------------------------------------------
const FRIENDS = [
  { openid: 'oFriend_A', nickname: 'Xiao Ming', avatarUrl: '', KVDataList: [{ key: 'score', value: '{"wxgame":{"score":1200,"update_time":1700000000}}' }] },
  { openid: 'oFriend_B', nickname: 'Li Hua', avatarUrl: '', KVDataList: [{ key: 'score', value: '{"wxgame":{"score":860,"update_time":1700000000}}' }] },
  { openid: 'oFriend_C', nickname: 'Wang Fang', avatarUrl: '', KVDataList: [{ key: 'score', value: '{"wxgame":{"score":2310,"update_time":1700000000}}' }] }
];
const SELF = { openid: 'oSelf_sim', nickName: 'Sim Player', nickname: 'Sim Player', avatarUrl: '', gender: 0, country: 'China', province: '', city: '', language: 'zh_CN' };
function cloudKV() { const v = getStorage('__wxsim_cloud'); return Array.isArray(v) ? v : []; }
function setCloudKV(list) { setStorage('__wxsim_cloud', list); }
function checkKV(list) {
  if (!Array.isArray(list)) return 'KVDataList must be an array';
  if (list.length > 128) return 'at most 128 keys';
  for (const kv of list) {
    if (typeof kv.key !== 'string' || typeof kv.value !== 'string') return 'key and value must be strings';
    if (kv.key.length + kv.value.length > 1024) return 'key + value over 1024 bytes: ' + kv.key;
  }
  return null;
}
const authSetting = {};
let shareMenu = { withShareTicket: false, menus: ['shareAppMessage'] };
const shareHandlers = { app: emitter(), timeline: emitter() };
let openData = null;

function makeOpenDataWx(mainWx) {
  const msg = emitter();
  const od = {
    onMessage: msg.on, offMessage: msg.off,
    getSharedCanvas: () => openData.canvas,
    getFriendCloudStorage: promisify((o) => ok(o, { data: FRIENDS.map((f) => ({ openid: f.openid, nickname: f.nickname, avatarUrl: f.avatarUrl, KVDataList: f.KVDataList.filter((k) => !o.keyList || o.keyList.indexOf(k.key) >= 0) })).concat([{ openid: SELF.openid, nickname: SELF.nickname, avatarUrl: '', KVDataList: cloudKV().filter((k) => !o.keyList || o.keyList.indexOf(k.key) >= 0) }]) })),
    getGroupCloudStorage: promisify((o) => (o.shareTicket ? ok(o, { data: FRIENDS.slice(0, 2) }) : fail(o, 'getGroupCloudStorage:fail invalid shareTicket'))),
    getUserCloudStorage: promisify((o) => ok(o, { KVDataList: cloudKV().filter((k) => !o.keyList || o.keyList.indexOf(k.key) >= 0) })),
    setUserCloudStorage: mainWx.setUserCloudStorage,
    removeUserCloudStorage: mainWx.removeUserCloudStorage,
    getUserInfo: promisify((o) => ok(o, { data: (o.openIdList || ['selfOpenId']).map((id) => (id === 'selfOpenId' ? { openId: SELF.openid, nickName: SELF.nickName, avatarUrl: '' } : { openId: id, nickName: '?' })) })),
    getUserInteractiveStorage: promisify((o) => fail(o, 'getUserInteractiveStorage:fail not simulated')),
    shareMessageToFriend: promisify((o) => { ui('toast', { title: 'share to ' + o.openId }); ok(o); }),
    createCanvas: () => decorateWxCanvas(new OC(300, 150)),
    createImage, getSystemInfoSync: mainWx.getSystemInfoSync, getWindowInfo: mainWx.getWindowInfo,
    getFileSystemManager: () => fsm, env: mainWx.env, requestAnimationFrame: $.rAF,
    onTouchStart() {}, onTouchMove() {}, onTouchEnd() {}, offTouchStart() {}, offTouchMove() {}, offTouchEnd() {},
    __emit: msg.emit
  };
  return wrapCalls(od, 'od.');
}
function getOpenDataContext(opts) {
  if (openData) return openData.api;
  const mode = (opts && opts.sharedCanvasMode) || 'offscreenCanvas';
  const game = JSON.parse(new $.TextDecoder().decode(readPackageSync('game.json')));
  if (!game.openDataContext) throw new Error('getOpenDataContext: game.json has no "openDataContext" folder');
  const info = wx.getSystemInfoSync();
  const canvas = decorateWxCanvas(new OC(info.windowWidth * info.pixelRatio, info.windowHeight * info.pixelRatio));
  openData = { canvas, mode };
  if (mode === 'screenCanvas') {
    // WeChat (base library 3.6.6+) shows the shared canvas as its own layer over the game at canvas.style; the sim
    // copies it to the page ten times a second
    if (versionLess(sysInfo().SDKVersion, '3.6.6')) log('warn', ['wxsim: screenCanvas mode needs base library 3.6.6; this sim says ' + sysInfo().SDKVersion]);
    canvas.style = { left: '0px', top: '0px', width: '0px', height: '0px' };
    let shown = false;
    $.setInterval(() => {
      const st = canvas.style, w = parseFloat(st.width) || 0, h = parseFloat(st.height) || 0;
      if (w <= 0 || h <= 0 || canvas.width === 0 || canvas.height === 0) { if (shown) { shown = false; post({ t: 'odframe', hide: true }); } return; }
      shown = true;
      $.createImageBitmap(canvas).then((bmp) => post({ t: 'odframe', bmp, rect: { left: parseFloat(st.left) || 0, top: parseFloat(st.top) || 0, width: w, height: h } }, [bmp]),
        (e) => log('warn', ['wxsim: open data frame failed', String(e)]));
    }, 100);
  }
  const odwx = makeOpenDataWx(wx);
  openData.wx = odwx;
  openData.api = { canvas, postMessage: (m) => { const c = JSON.parse(JSON.stringify(m)); $.setTimeout(() => odwx.__emit(c), 0); } };
  const root = game.openDataContext.replace(/\/$/, '');
  const odGlobal = { __proto__: null };
  $.setTimeout(() => { try { requireFrom('', odwx, odGlobal)(root + '/index.js'); } catch (e) { log('error', ['open data context failed:', e]); } }, 0);
  return openData.api;
}

// ------------------------------------------------------------------------------------------------------------------
// wx
// ------------------------------------------------------------------------------------------------------------------
const lifecycle = { show: emitter(), hide: emitter(), error: emitter(), rejection: emitter(), audioBegin: emitter(), audioEnd: emitter(),
  resize: emitter(), memory: emitter(), net: emitter(), keyboardInput: emitter(), keyboardConfirm: emitter(), keyboardComplete: emitter(),
  needPrivacy: emitter(), devOrient: emitter() };
const touch = { start: emitter(), move: emitter(), end: emitter(), cancel: emitter() };
const mouse = { down: emitter(), up: emitter(), move: emitter(), wheel: emitter() };
const key = { down: emitter(), up: emitter() };
let screenCanvas = null, canvasCount = 0;

const wx = {
  env: { USER_DATA_PATH: USER },
  // system
  getSystemInfoSync: () => sysInfo(),
  getSystemInfo: promisify((o) => ok(o, sysInfo())),
  getWindowInfo: () => { const s = sysInfo(); return { pixelRatio: s.pixelRatio, screenWidth: s.screenWidth, screenHeight: s.screenHeight, windowWidth: s.windowWidth, windowHeight: s.windowHeight, statusBarHeight: s.statusBarHeight, safeArea: s.safeArea, screenTop: 0 }; },
  getDeviceInfo: () => { const s = sysInfo(); return { brand: s.brand, model: s.model, system: s.system, platform: s.platform, benchmarkLevel: s.benchmarkLevel, memorySize: 4096 }; },
  getAppBaseInfo: () => { const s = sysInfo(); return { SDKVersion: s.SDKVersion, version: s.version, language: s.language, theme: 'light', enableDebug: false, host: { env: 'WeChat' } }; },
  getMenuButtonBoundingClientRect: () => { const s = sysInfo(); return { width: 87, height: 32, top: s.statusBarHeight + 4, right: s.windowWidth - 7, bottom: s.statusBarHeight + 36, left: s.windowWidth - 94 }; },
  canIUse: (n) => { const k = String(n).split('.')[0]; return typeof wx[k] === 'function' || typeof wx[k] === 'object'; },
  getLaunchOptionsSync: () => ({ scene: CFG.scene || 1001, query: CFG.launchQuery || {}, referrerInfo: {}, shareTicket: CFG.shareTicket }),
  getEnterOptionsSync: () => ({ scene: CFG.scene || 1001, query: CFG.launchQuery || {}, referrerInfo: {}, shareTicket: CFG.shareTicket }),
  // canvas, images, fonts
  createCanvas: () => {
    canvasCount++;
    if (!screenCanvas) { screenCanvas = decorateWxCanvas(CFG.canvas); return screenCanvas; }
    return decorateWxCanvas(new OC(300, 150));
  },
  createImage,
  loadFont: (p) => { log('warn', ['wxsim: wx.loadFont not simulated', p]); return 'sans-serif'; },
  setPreferredFramesPerSecond: (n) => { post({ t: 'fps', n }); },
  // lifecycle
  onShow: lifecycle.show.on, offShow: lifecycle.show.off, onHide: lifecycle.hide.on, offHide: lifecycle.hide.off,
  onError: lifecycle.error.on, offError: lifecycle.error.off, onUnhandledRejection: lifecycle.rejection.on, offUnhandledRejection: lifecycle.rejection.off,
  onAudioInterruptionBegin: lifecycle.audioBegin.on, offAudioInterruptionBegin: lifecycle.audioBegin.off,
  onAudioInterruptionEnd: lifecycle.audioEnd.on, offAudioInterruptionEnd: lifecycle.audioEnd.off,
  onWindowResize: lifecycle.resize.on, offWindowResize: lifecycle.resize.off, onMemoryWarning: lifecycle.memory.on, offMemoryWarning: lifecycle.memory.off,
  onDeviceOrientationChange: lifecycle.devOrient.on, offDeviceOrientationChange: lifecycle.devOrient.off,
  exitMiniProgram: promisify((o) => { post({ t: 'exit' }); ok(o); }),
  restartMiniProgram: promisify((o) => { post({ t: 'restart' }); ok(o); }),
  getUpdateManager: () => ({ onCheckForUpdate: (f) => $.setTimeout(() => f({ hasUpdate: false }), 10), onUpdateReady() {}, onUpdateFailed() {}, applyUpdate() {} }),
  triggerGC() {},
  getPerformance: () => ({ now: () => $.performance.now() * 1000 }),   // microseconds, as WeChat documents
  reportEvent() {}, reportMonitor() {}, setKeepScreenOn: promisify((o) => ok(o)),
  // input
  onTouchStart: touch.start.on, offTouchStart: touch.start.off, onTouchMove: touch.move.on, offTouchMove: touch.move.off,
  onTouchEnd: touch.end.on, offTouchEnd: touch.end.off, onTouchCancel: touch.cancel.on, offTouchCancel: touch.cancel.off,
  onMouseDown: mouse.down.on, offMouseDown: mouse.down.off, onMouseUp: mouse.up.on, offMouseUp: mouse.up.off,
  onMouseMove: mouse.move.on, offMouseMove: mouse.move.off, onWheel: mouse.wheel.on, offWheel: mouse.wheel.off,
  onKeyDown: key.down.on, offKeyDown: key.down.off, onKeyUp: key.up.on, offKeyUp: key.up.off,
  showKeyboard: promisify((o) => { ui('keyboard', { defaultValue: o.defaultValue || '', maxLength: o.maxLength, confirmType: o.confirmType }).then((r) => {
    if (r.text !== undefined) { lifecycle.keyboardInput.emit({ value: r.text }); lifecycle.keyboardConfirm.emit({ value: r.text }); }
    lifecycle.keyboardComplete.emit({ value: r.text || '' }); }); ok(o); }),
  hideKeyboard: promisify((o) => ok(o)), updateKeyboard: promisify((o) => ok(o)),
  onKeyboardInput: lifecycle.keyboardInput.on, offKeyboardInput: lifecycle.keyboardInput.off, onKeyboardConfirm: lifecycle.keyboardConfirm.on,
  offKeyboardConfirm: lifecycle.keyboardConfirm.off, onKeyboardComplete: lifecycle.keyboardComplete.on, offKeyboardComplete: lifecycle.keyboardComplete.off,
  // files, storage, network
  getFileSystemManager: () => fsm,
  setStorageSync: (k, v) => setStorage(k, v),
  getStorageSync: (k) => getStorage(k),
  removeStorageSync: (k) => { storage.delete(k); post({ t: 'storage', k, remove: true }); },
  clearStorageSync: () => { storage.clear(); post({ t: 'storage', clear: true }); },
  getStorageInfoSync: () => ({ keys: [...storage.keys()], currentSize: Math.ceil(storageBytes() / 1024), limitSize: 10240 }),
  setStorage: promisify((o) => { try { setStorage(o.key, o.data); ok(o); } catch (e) { fail(o, e.errMsg); } }),
  getStorage: promisify((o) => (storage.has(o.key) ? ok(o, { data: getStorage(o.key) }) : fail(o, 'getStorage:fail data not found'))),
  removeStorage: promisify((o) => { storage.delete(o.key); post({ t: 'storage', k: o.key, remove: true }); ok(o); }),
  request, downloadFile, connectSocket,
  uploadFile: (o) => { fail(o, 'uploadFile:fail not simulated'); return { abort() {} }; },
  getNetworkType: promisify((o) => ok(o, { networkType: 'wifi', signalStrength: 4 })),
  onNetworkStatusChange: lifecycle.net.on, offNetworkStatusChange: lifecycle.net.off,
  loadSubpackage: (o) => {
    const prog = emitter();
    const game = JSON.parse(new $.TextDecoder().decode(readPackageSync('game.json')));
    const subs = game.subpackages || game.subPackages || [];
    const s = subs.find((x) => x.name === o.name || x.root === o.name);
    let p = 0;
    const tick = () => {
      p = Math.min(100, p + 50);
      prog.emit({ progress: p, totalBytesWritten: p, totalBytesExpectedToWrite: 100 });
      if (p < 100) { $.setTimeout(tick, 30); return; }
      if (!s) { fail(o, 'loadSubpackage:fail subpackage not found: ' + o.name); return; }
      try { requireFrom('', wx, W)(s.root.replace(/\/$/, '') + '/game.js'); } catch (e) { log('warn', ['subpackage game.js:', e]); }
      ok(o);
    };
    $.setTimeout(tick, 30);
    return { onProgressUpdate: prog.on, offProgressUpdate: prog.off };
  },
  // audio
  createWebAudioContext: () => makeWebAudioContext(),
  createInnerAudioContext: (o) => makeInnerAudio(o),
  setInnerAudioOption: promisify((o) => ok(o)),
  // UI
  showToast: promisify((o) => { ui('toast', { title: o.title, icon: o.icon, duration: o.duration }); ok(o); }),
  hideToast: promisify((o) => ok(o)),
  showLoading: promisify((o) => { post({ t: 'loading', title: o.title }); ok(o); }),
  hideLoading: promisify((o) => { post({ t: 'loading', title: null }); ok(o); }),
  showModal: promisify((o) => { ui('modal', { title: o.title, content: o.content, showCancel: o.showCancel !== false, editable: !!o.editable, placeholderText: o.placeholderText })
    .then((r) => ok(o, { confirm: !!r.confirm, cancel: !r.confirm, content: r.content })); }),
  showActionSheet: promisify((o) => { ui('sheet', { itemList: o.itemList }).then((r) => (r.index >= 0 ? ok(o, { tapIndex: r.index }) : fail(o, 'showActionSheet:fail cancel'))); }),
  vibrateShort: promisify((o) => { post({ t: 'vibrate', ms: 15, type: o && o.type }); ok(o); }),
  vibrateLong: promisify((o) => { post({ t: 'vibrate', ms: 400 }); ok(o); }),
  setClipboardData: promisify((o) => { post({ t: 'clipboard', data: String(o.data) }); W.__clip = String(o.data); ui('toast', { title: '内容已复制' }); ok(o); }),
  getClipboardData: promisify((o) => ok(o, { data: W.__clip || '' })),
  setScreenBrightness: promisify((o) => ok(o)), getScreenBrightness: promisify((o) => ok(o, { value: 0.5 })),
  getBatteryInfoSync: () => ({ level: 80, isCharging: false }),
  getBatteryInfo: promisify((o) => ok(o, { level: 80, isCharging: false })),
  // login and user
  login: promisify((o) => (CFG.login === 'fail' ? fail(o, 'login:fail') : ok(o, { code: 'sim_code_' + Math.random().toString(36).slice(2, 10) }))),
  checkSession: promisify((o) => (CFG.session === 'expired' ? fail(o, 'checkSession:fail session expired') : ok(o))),
  getSetting: promisify((o) => ok(o, { authSetting: Object.assign({}, authSetting) })),
  authorize: promisify((o) => { ui('auth', { scope: o.scope }).then((r) => { authSetting[o.scope] = !!r.confirm; r.confirm ? ok(o) : fail(o, 'authorize:fail auth deny'); }); }),
  openSetting: promisify((o) => ok(o, { authSetting: Object.assign({}, authSetting) })),
  getUserInfo: promisify((o) => (authSetting['scope.userInfo'] ? ok(o, { userInfo: SELF, rawData: JSON.stringify(SELF), signature: 'sim', encryptedData: 'sim', iv: 'sim' })
    : fail(o, 'getUserInfo:fail scope unauthorized'))),
  createUserInfoButton: (o) => {
    const tap = emitter(); const id = ++uiN;
    post({ t: 'button', id, kind: 'userinfo', style: o.style, text: o.text });
    const b = { type: o.type, text: o.text, style: o.style || {}, onTap: tap.on, offTap: tap.off, show() { post({ t: 'button', id, show: true }); }, hide() { post({ t: 'button', id, show: false }); },
      destroy() { post({ t: 'button', id, destroy: true }); }, __tap: (allow) => { authSetting['scope.userInfo'] = allow; tap.emit(allow ? { userInfo: SELF, rawData: JSON.stringify(SELF), signature: 'sim', encryptedData: 'sim', iv: 'sim', errMsg: 'getUserInfo:ok' } : { errMsg: 'getUserInfo:fail auth deny' }); } };
    buttons.set(id, b); return b;
  },
  getPrivacySetting: promisify((o) => ok(o, { needAuthorization: !!CFG.privacy && !W.__privacyOk, privacyContractName: '《Sim 小游戏隐私保护指引》' })),
  requirePrivacyAuthorize: promisify((o) => { if (!CFG.privacy || W.__privacyOk) { ok(o); return; } ui('privacy', {}).then((r) => { if (r.confirm) { W.__privacyOk = true; ok(o); } else fail(o, 'requirePrivacyAuthorize:fail privacy permission is not authorized'); }); }),
  onNeedPrivacyAuthorization: lifecycle.needPrivacy.on,
  openPrivacyContract: promisify((o) => ok(o)),
  // share
  showShareMenu: promisify((o) => { shareMenu = { withShareTicket: !!o.withShareTicket, menus: o.menus || ['shareAppMessage'] }; post({ t: 'sharemenu', menu: shareMenu }); ok(o); }),
  hideShareMenu: promisify((o) => { shareMenu = { menus: [] }; post({ t: 'sharemenu', menu: shareMenu }); ok(o); }),
  updateShareMenu: promisify((o) => { Object.assign(shareMenu, o); ok(o); }),
  onShareAppMessage: (f) => shareHandlers.app.on(f), offShareAppMessage: (f) => shareHandlers.app.off(f),
  onShareTimeline: (f) => shareHandlers.timeline.on(f), offShareTimeline: (f) => shareHandlers.timeline.off(f),
  shareAppMessage: (o) => { post({ t: 'share', data: { title: o.title, imageUrl: o.imageUrl, query: o.query } }); ui('toast', { title: 'shared: ' + (o.title || '') }); },
  getShareInfo: promisify((o) => (o.shareTicket ? ok(o, { encryptedData: 'sim', iv: 'sim', cloudID: 'sim' }) : fail(o, 'getShareInfo:fail invalid shareTicket'))),
  authPrivateMessage: promisify((o) => ok(o, { valid: true })),
  // ads
  createRewardedVideoAd: (o) => makeAd('rewarded', o), createInterstitialAd: (o) => makeAd('interstitial', o),
  createBannerAd: (o) => makeAd('banner', o), createCustomAd: (o) => makeAd('custom', o), createGridAd: (o) => makeAd('grid', o),
  // payments
  requestMidasPayment: promisify((o) => {
    const need = ['mode', 'offerId', 'currencyType', 'buyQuantity'];
    const miss = need.filter((k) => o[k] === undefined);
    if (miss.length) { fail(o, 'requestMidasPayment:fail missing ' + miss.join(','), { errCode: -15001 }); return; }
    if (sysInfo().platform === 'ios') { fail(o, 'requestMidasPayment:fail ios禁止支付', { errCode: 701001 }); return; }
    ui('pay', { kind: 'midas', amount: o.buyQuantity, currency: o.currencyType, env: o.env }).then((r) => (r.confirm ? ok(o) : fail(o, 'requestMidasPayment:fail cancel', { errCode: 1 })));
  }),
  requestMidasPaymentGameItem: promisify((o) => {
    if (!o.signData || !o.paySig || !o.signature) { fail(o, 'requestMidasPaymentGameItem:fail missing signData/paySig/signature', { errCode: -15001 }); return; }
    ui('pay', { kind: 'item', signData: o.signData }).then((r) => (r.confirm ? ok(o) : fail(o, 'requestMidasPaymentGameItem:fail cancel', { errCode: 1 })));
  }),
  // cloud storage and open data
  setUserCloudStorage: promisify((o) => {
    const e = checkKV(o.KVDataList);
    if (e) { fail(o, 'setUserCloudStorage:fail ' + e); return; }
    const list = cloudKV().filter((kv) => !o.KVDataList.some((n) => n.key === kv.key)).concat(o.KVDataList);
    if (list.length > 128) { fail(o, 'setUserCloudStorage:fail at most 128 keys'); return; }
    setCloudKV(list); ok(o);
  }),
  removeUserCloudStorage: promisify((o) => { setCloudKV(cloudKV().filter((kv) => (o.keyList || []).indexOf(kv.key) < 0)); ok(o); }),
  getOpenDataContext,
  // other
  navigateToMiniProgram: promisify((o) => { ui('toast', { title: 'navigate to ' + o.appId }); ok(o); }),
  openCustomerServiceConversation: promisify((o) => ok(o)),
  requestSubscribeMessage: promisify((o) => ok(o, (o.tmplIds || []).reduce((a, t) => { a[t] = 'accept'; return a; }, {}))),
  createGameClubButton: (o) => ({ show() {}, hide() {}, destroy() {}, onTap() {}, offTap() {} }),
  getGameRecorder: () => ({ start() {}, stop() {}, pause() {}, resume() {}, on() {}, off() {}, isFrameSupported: () => false, isSoundSupported: () => false }),
  setEnableDebug: promisify((o) => ok(o))
};
// the "..." menu's share item: ask the game's onShareAppMessage handler for the content
function menuShare(timeline) {
  let content = {};
  const h = timeline ? shareHandlers.timeline : shareHandlers.app;
  if (h.count() === 0) log('warn', ['wxsim: shared from the menu but the game has no onShare' + (timeline ? 'Timeline' : 'AppMessage') + ' handler']);
  try { content = h.call({ from: 'menu' }) || {}; } catch (e) { log('error', ['onShareAppMessage handler threw:', e]); }
  post({ t: 'share', data: Object.assign({ from: 'menu', timeline: !!timeline }, content || {}), menu: true });
}
function versionLess(a, b) {
  const x = String(a).split('.'), y = String(b).split('.');
  for (let i = 0; i < 3; i++) { const p = +(x[i] || 0), q = +(y[i] || 0); if (p !== q) return p < q; }
  return false;
}
// Sim only (not in WeChat): tests change the sim's answers while the game runs, through wechat_call("simSetConfig",
// json, cb): {"ads":"ok|fail|error", "pay":"confirm|cancel", "modal":"confirm|cancel", "auth":..., "adEnd":"0|1",
// "keyboard":"text", "login":"fail", "session":"expired", "privacy":true}; and triggers: {"tapUserButton":true|false},
// {"menuShare":"app|timeline"}, {"hide_show":true}
wx.simSetConfig = promisify((o) => {
  const cfg = Object.assign({}, o);
  delete cfg.success; delete cfg.fail; delete cfg.complete;
  const trig = { tap: cfg.tapUserButton, share: cfg.menuShare, hs: cfg.hide_show };
  delete cfg.tapUserButton; delete cfg.menuShare; delete cfg.hide_show;
  Object.assign(CFG, cfg);
  post({ t: 'simcfg', cfg });
  if (trig.tap !== undefined) $.setTimeout(() => { const b = [...buttons.values()].pop(); if (b) b.__tap(!!trig.tap); else log('warn', ['wxsim: tapUserButton but there is no user info button']); }, 100);
  if (trig.share) $.setTimeout(() => menuShare(trig.share === 'timeline'), 100);
  if (trig.hs) { $.setTimeout(() => lifecycle.hide.emit({}), 100); $.setTimeout(() => lifecycle.show.emit({ scene: CFG.scene || 1001, query: CFG.launchQuery || {} }), 300); }
  ok(o);
});
const buttons = new Map();
const ads = new Map();
function makeAd(kind, o) {
  const id = ++uiN;
  const evs = { Load: emitter(), Error: emitter(), Close: emitter(), Resize: emitter(), Show: emitter(), Hide: emitter() };
  const style = Object.assign({ left: 0, top: 0, width: 300 }, (o && o.style) || {});
  let loaded = false, destroyed = false, shown = false;
  if (!o || !o.adUnitId) log('error', ['wxsim: create' + kind + 'Ad without adUnitId']);
  const ad = { style, adUnitId: o && o.adUnitId };
  const result = () => (CFG.ads === 'fail' ? { errCode: 1004, errMsg: 'no advertisement' } : CFG.ads === 'error' ? { errCode: 1000, errMsg: 'backend error' } : null);
  ad.load = () => new Promise((res, rej) => $.setTimeout(() => {
    if (destroyed) { rej({ errMsg: 'ad destroyed' }); return; }
    const e = result();
    if (e) { evs.Error.emit(e); rej(e); return; }
    loaded = true; evs.Load.emit({}); res();
  }, 200));
  ad.show = () => {
    if (destroyed) return Promise.reject({ errMsg: 'ad destroyed', errCode: 1008 });
    if (kind === 'banner' || kind === 'custom' || kind === 'grid') {
      shown = true; post({ t: 'ad', id, kind, show: true, style });
      if (kind === 'banner') $.setTimeout(() => { ad.style.realWidth = style.width; ad.style.realHeight = Math.round(style.width * 0.35); evs.Resize.emit({ width: ad.style.realWidth, height: ad.style.realHeight }); }, 50);
      return Promise.resolve();
    }
    if (!loaded && kind === 'rewarded') {   // WeChat loads a rewarded ad itself on the first show
      return ad.load().then(() => ad.show());
    }
    const e = result();
    if (e) { evs.Error.emit(e); return Promise.reject(e); }
    post({ t: 'ad', id, kind, show: true });
    ui('ad', { kind, adUnitId: ad.adUnitId }).then((r) => {
      loaded = false;
      if (kind === 'rewarded') evs.Close.emit({ isEnded: !!r.confirm });
      else evs.Close.emit();
      if (kind === 'rewarded') ad.load().catch(() => {});
    });
    return Promise.resolve();
  };
  ad.hide = () => { shown = false; post({ t: 'ad', id, kind, show: false }); return Promise.resolve(); };
  ad.destroy = () => { destroyed = true; post({ t: 'ad', id, kind, destroy: true }); ads.delete(id); };
  ad.isShow = () => shown;
  for (const [k, e] of Object.entries(evs)) { ad['on' + k] = e.on; ad['off' + k] = e.off; }
  ads.set(id, ad);
  if (kind === 'rewarded' || kind === 'interstitial' || kind === 'banner') ad.load().catch(() => {});   // WeChat preloads on create
  return ad;
}
function sysInfo() {
  const c = CFG;
  return {
    brand: c.platform === 'ios' ? 'iPhone' : c.platform === 'android' ? 'HUAWEI' : 'devtools', model: c.platform === 'ios' ? 'iPhone 13' : c.platform === 'android' ? 'Mate 40' : 'iPhone 13',
    pixelRatio: c.dpr, screenWidth: c.w, screenHeight: c.h, windowWidth: c.w, windowHeight: c.h, statusBarHeight: c.platform === 'windows' ? 0 : 47,
    language: 'zh_CN', version: '8.0.50', system: c.platform === 'ios' ? 'iOS 17.0' : c.platform === 'android' ? 'Android 13' : 'Windows 10',
    platform: c.platform, fontSizeSetting: 16, SDKVersion: c.sdk || '3.5.0', benchmarkLevel: 30,
    safeArea: { left: 0, right: c.w, top: c.platform === 'windows' ? 0 : 47, bottom: c.h - (c.platform === 'ios' ? 34 : 0), width: c.w, height: c.h - 47 - (c.platform === 'ios' ? 34 : 0) },
    deviceOrientation: c.w > c.h ? 'landscape' : 'portrait'
  };
}
function wrapCalls(obj, prefix) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v !== 'function' || k.startsWith('__')) { out[k] = v; continue; }
    out[k] = function (...a) {
      const name = prefix + k;
      callCount[name] = (callCount[name] || 0) + 1;
      if (!/^(on|off)(Touch|Mouse|Wheel)|^(get|set)StorageSync$|^getStorageInfoSync$|^getFileSystemManager$|^createImage$|^getPerformance$/.test(k)) {
        let s = '';
        try { s = JSON.stringify(a[0], (kk, vv) => (typeof vv === 'function' ? 'fn' : vv instanceof ArrayBuffer ? '[ArrayBuffer ' + vv.byteLength + ']' : vv)); } catch (e) { s = '?'; }
        calls.push(name + (s ? ' ' + String(s).slice(0, 300) : ''));
        if (calls.length > 2000) calls.splice(0, 500);
      }
      return v.apply(this, a);
    };
  }
  return out;
}

// ------------------------------------------------------------------------------------------------------------------
// Modules (WeChat's require: each file its own scope; module, exports, require; paths relative to the caller)
// ------------------------------------------------------------------------------------------------------------------
const modules = new Map();
let defined = null;
W.__wxsim_define = function (path, factory) { defined = factory; };
function normalize(base, p) {
  const parts = (p.startsWith('/') ? p : base + '/' + p).split('/');
  const out = [];
  for (const s of parts) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); }
  let r = out.join('/');
  if (!/\.js$/.test(r)) r += '.js';
  return r;
}
function requireFrom(dir, wxObj, gg) {
  return function require(p) {
    const path = normalize(dir, String(p));
    const key = (wxObj === wx ? '' : 'od:') + path;
    if (modules.has(key)) return modules.get(key).exports;
    defined = null;
    $.importScripts('/__mod/' + path);
    if (!defined) throw new Error('module not found: ' + path);
    const f = defined; defined = null;
    const module = { exports: {}, id: path };
    modules.set(key, module);
    f.call(module.exports, requireFrom(path.split('/').slice(0, -1).join('/'), wxObj, gg), module, module.exports, wxObj, gg);
    return module.exports;
  };
}

// ------------------------------------------------------------------------------------------------------------------
// Lock the environment down to what WeChat has, then start game.js
// ------------------------------------------------------------------------------------------------------------------
const HIDE = ['window', 'document', 'self', 'XMLHttpRequest', 'fetch', 'WebSocket', 'importScripts', 'indexedDB', 'caches', 'WebAssembly',
  'OffscreenCanvas', 'createImageBitmap', 'ImageBitmap', 'Worker', 'SharedWorker', 'Blob', 'File', 'FileReader', 'URL', 'URLSearchParams',
  'TextDecoder', 'TextEncoder', 'navigator', 'location', 'Image', 'Audio', 'AudioContext', 'localStorage', 'sessionStorage', 'atob', 'btoa',
  'EventTarget', 'Event', 'CustomEvent', 'MessageChannel', 'BroadcastChannel', 'Request', 'Response', 'Headers', 'FormData', 'crypto',
  'performance', 'postMessage', 'close', 'addEventListener', 'removeEventListener', 'dispatchEvent', 'onmessage', 'structuredClone',
  'AbortController', 'ImageData', 'Path2D', 'FontFace', 'reportError', 'WorkerGlobalScope', 'DedicatedWorkerGlobalScope', 'WorkerNavigator',
  'WorkerLocation', 'isSecureContext', 'origin', 'crossOriginIsolated', 'scheduler', 'trustedTypes', 'webkitRequestFileSystem'];
function lockDown() {
  W.__simatob = W.atob.bind(W); W.__simbtoa = W.btoa.bind(W);
  for (const k of HIDE) { try { Object.defineProperty(W, k, { value: undefined, configurable: true, writable: true, enumerable: false }); } catch (e) {} }
  W.GameGlobal = W;
  W.wx = wrapCalls(wx, '');
  W.wx.__sim = true;
  W.requestAnimationFrame = $.rAF; W.cancelAnimationFrame = W.cancelAnimationFrame;
  W.console = simConsole;
}
// keep private handles to what the module wrapper and the page bridge need after lock-down
const AbortController = W.AbortController;

function start() {
  lockDown();
  const g = W.GameGlobal;
  try {
    requireFrom('', W.wx, g)('game.js');
    log('info', ['wxsim: game.js loaded, wx calls so far: ' + calls.length]);
  } catch (e) {
    log('error', ['wxsim: game.js threw:', e]);
    lifecycle.error.emit({ message: String(e && e.message || e), stack: e && e.stack });
  }
  $.setTimeout(() => lifecycle.show.emit({ scene: CFG.scene || 1001, query: CFG.launchQuery || {} }), 50);
}

// self.onerror is part of the WeChat-like global (wx.onError gets errors that escape)
$.addEventListener('error', (e) => { log('error', ['uncaught:', e.message, (e.filename || '') + ':' + e.lineno]); lifecycle.error.emit({ message: e.message, stack: '' }); });
$.addEventListener('unhandledrejection', (e) => { log('error', ['unhandled rejection:', e.reason && (e.reason.stack || e.reason.errMsg || e.reason)]); lifecycle.rejection.emit({ reason: e.reason, promise: e.promise }); });
$.addEventListener('message', (ev) => {
  const m = ev.data;
  switch (m.t) {
    case 'init': {
      CFG = m.cfg;
      for (const [k, v] of Object.entries(m.cfg.storage || {})) storage.set(k, v);
      for (const [k, v] of Object.entries((m.cfg.files || {}).files || {})) memfs.set(k, new Uint8Array(v));
      for (const d of (m.cfg.files || {}).dirs || []) memdirs.add(d);
      start();
      break;
    }
    case 'touch': {
      const e = { touches: m.touches, changedTouches: m.changed, timeStamp: m.time };
      touch[m.kind].emit(e);
      break;
    }
    case 'mouse': mouse[m.kind].emit(m.e); break;
    case 'key': key[m.kind].emit(m.e); break;
    case 'show': lifecycle.show.emit({ scene: m.scene || 1001, query: m.query || {} }); break;
    case 'hide': lifecycle.hide.emit({}); break;
    case 'memory': lifecycle.memory.emit({ level: 10 }); break;
    case 'audiobegin': lifecycle.audioBegin.emit({}); break;
    case 'audioend': lifecycle.audioEnd.emit({}); break;
    case 'a': onAudioMessage(m); break;
    case 'ui': { const r = uiWait.get(m.id); uiWait.delete(m.id); if (r) r(m.result || {}); break; }
    case 'button': { const b = buttons.get(m.id); if (b) b.__tap(m.allow); break; }
    case 'menushare': menuShare(m.timeline); break;
    case 'cmd': {   // test hooks from the page (sim_main.js -> window.wxsim.cmd)
      let result;
      try {
        if (m.name === 'calls') result = calls.slice(-(m.args && m.args[0] || 200));
        else if (m.name === 'count') result = callCount;
        else if (m.name === 'storage') result = Object.fromEntries(storage);
        else if (m.name === 'files') result = [...memfs.keys()];
        else if (m.name === 'globals') result = Object.getOwnPropertyNames(W).filter((k) => W[k] !== undefined).length;
        else if (m.name === 'evalTest') { try { (0, W.eval)('1'); result = 'eval ALLOWED'; } catch (e) { result = 'eval blocked: ' + e.name; } }
        else if (m.name === 'probe') result = m.args.map((k) => [k, typeof W[k]]);
        else if (m.name === 'ads') result = [...ads.keys()].length;
        else if (m.name === 'opendata') result = openData ? { w: openData.canvas.width, h: openData.canvas.height } : null;
        else if (m.name === 'gml') {   // call a global function of the game by name (GameMaker exports gml_Script_* to GameGlobal)
          const f = W[m.args[0]];
          result = typeof f === 'function' ? f.apply(null, m.args.slice(1)) : 'no such global function: ' + m.args[0];
        }
      } catch (e) { result = 'error: ' + e; }
      try { post({ t: 'cmd', id: m.id, result: JSON.parse(JSON.stringify(result === undefined ? null : result)) }); }
      catch (e) { post({ t: 'cmd', id: m.id, result: String(result) }); }
      break;
    }
  }
});
post({ t: 'ready' });
