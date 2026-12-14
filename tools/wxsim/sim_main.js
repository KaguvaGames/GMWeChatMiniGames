// wxsim page side: owns the visible canvas (transferred to the worker), input, audio output, persisted storage and the
// UI WeChat would draw (toasts, modals, ads, payment sheets). URL parameters:
//   platform=android|ios|windows|mac  w,h=window size in CSS px  dpr  ns=storage namespace  auto=1 (answer dialogs)
//   ads=ok|fail|error  pay=confirm|cancel  modal=confirm|cancel  auth=confirm|deny  privacy=1  scene=1001  query=a=1&b=2
//   adEnd=1|0 (rewarded ad watched to the end)  keyboard=<text typed into wx.showKeyboard>
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const platform = q.get('platform') || 'android';
  const ns = q.get('ns') || 'default';
  const auto = q.get('auto') !== '0';
  const ov = {};   // answers changed while running (wx.simSetConfig from the game's tests)
  const g = (k) => (k in ov ? (ov[k] === null ? null : String(ov[k])) : q.get(k));
  let w = +(q.get('w') || 390), h = +(q.get('h') || 844);
  const dpr = +(q.get('dpr') || 2);
  const logEl = document.getElementById('log');
  const sim = window.wxsim = { logs: [], ui: [], calls: [], stats: { decoded: 0, started: 0, ended: 0, innerPlays: 0, vibrate: 0, shares: [], ads: [], pays: [], clipboard: null }, ready: false };

  function addLog(level, msg) {
    sim.logs.push('[' + level + '] ' + msg);
    if (sim.logs.length > 5000) sim.logs.splice(0, 1000);
    const d = document.createElement('div');
    d.className = level === 'error' ? 'e' : level === 'warn' ? 'w' : level === 'info' ? 'i' : '';
    d.textContent = msg;
    logEl.appendChild(d);
    if (logEl.childNodes.length > 800) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
    (console[level] || console.log)('[wx] ' + msg);
  }

  // orientation from game.json
  fetch('/game.json').then((r) => r.json()).catch(() => ({})).then((game) => {
    if (game.deviceOrientation === 'landscape' && w < h) { const t = w; w = h; h = t; }
    boot(game);
  });

  function boot(game) {
    const screen = document.getElementById('screen');
    const canvas = document.getElementById('game');
    screen.style.width = w + 'px'; screen.style.height = h + 'px';
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    canvas.width = w * dpr; canvas.height = h * dpr;
    const off = canvas.transferControlToOffscreen();
    const worker = sim.worker = new Worker('wxsim_worker.js');
    const send = (m, tr) => worker.postMessage(m, tr || []);
    sim.send = send;
    let storage = {};
    try { storage = JSON.parse(localStorage.getItem('wxsim:' + ns) || '{}'); } catch (e) {}
    let files = {};
    try { files = JSON.parse(localStorage.getItem('wxsimf:' + ns) || '{}'); } catch (e) {}
    const launchQuery = Object.fromEntries(new URLSearchParams(q.get('query') || ''));
    document.getElementById('info').textContent = `${platform} ${w}x${h} @${dpr}x  storage "${ns}": ${Object.keys(storage).length} keys`;

    worker.onmessage = (ev) => {
      const m = ev.data;
      switch (m.t) {
        case 'ready':
          send({ t: 'init', cfg: { canvas: off, platform, w, h, dpr, storage, files, ads: q.get('ads') || 'ok', scene: +(q.get('scene') || 1001),
            launchQuery, privacy: q.get('privacy') === '1', login: q.get('login'), session: q.get('session'), sdk: q.get('sdk') } }, [off]);
          sim.ready = true;
          break;
        case 'log': addLog(m.level, m.msg); break;
        case 'storage':
          if (m.clear) storage = {}; else if (m.remove) delete storage[m.k]; else storage[m.k] = m.v;
          localStorage.setItem('wxsim:' + ns, JSON.stringify(storage));
          break;
        case 'files': localStorage.setItem('wxsimf:' + ns, JSON.stringify({ files: m.files, dirs: m.dirs })); break;
        case 'a': audio(m); break;
        case 'ui': showUi(m); break;
        case 'loading': setLoading(m.title); break;
        case 'vibrate': sim.stats.vibrate++; if (navigator.vibrate) navigator.vibrate(m.ms); break;
        case 'clipboard': sim.stats.clipboard = m.data; break;
        case 'share': sim.stats.shares.push(m.data); addLog('info', 'share: ' + JSON.stringify(m.data)); break;
        case 'ad': adWidget(m); break;
        case 'button': userButton(m); break;
        case 'simcfg': Object.assign(ov, m.cfg); addLog('info', 'sim config: ' + JSON.stringify(m.cfg)); break;
        case 'odframe': openDataFrame(m); break;
        case 'cmd': { const r = cmdWait.get(m.id); cmdWait.delete(m.id); if (r) r(m.result); break; }
        case 'exit': addLog('warn', 'wx.exitMiniProgram()'); break;
        case 'restart': addLog('warn', 'wx.restartMiniProgram()'); location.reload(); break;
        case 'fps': addLog('info', 'setPreferredFramesPerSecond(' + m.n + ')'); break;
      }
    };
    worker.onerror = (e) => addLog('error', 'worker error: ' + e.message + ' ' + e.filename + ':' + e.lineno);

    // ---- input ----------------------------------------------------------------------------------------------------
    const active = new Map();
    const pc = platform === 'windows' || platform === 'mac';
    function tp(e) {
      const r = canvas.getBoundingClientRect();
      return { identifier: e.pointerId % 1000, clientX: e.clientX - r.left, clientY: e.clientY - r.top, pageX: e.clientX - r.left, pageY: e.clientY - r.top, force: e.pressure || 0.5 };
    }
    function sendTouch(kind, t) {
      if (kind === 'start') active.set(t.identifier, t); else if (kind === 'move') active.set(t.identifier, t);
      const touches = [...active.values()];
      if (kind === 'end' || kind === 'cancel') active.delete(t.identifier);
      send({ t: 'touch', kind, touches: kind === 'end' || kind === 'cancel' ? [...active.values()] : touches, changed: [t], time: performance.now() });
    }
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      if (pc && e.pointerType === 'mouse') { const t = tp(e); send({ t: 'mouse', kind: 'down', e: { x: t.clientX, y: t.clientY, button: e.button, timeStamp: e.timeStamp } }); return; }
      sendTouch('start', tp(e));
    });
    canvas.addEventListener('pointermove', (e) => {
      if (pc && e.pointerType === 'mouse') { const t = tp(e); send({ t: 'mouse', kind: 'move', e: { x: t.clientX, y: t.clientY, timeStamp: e.timeStamp } }); return; }
      if (active.has(e.pointerId % 1000)) sendTouch('move', tp(e));
    });
    const up = (kind) => (e) => {
      if (pc && e.pointerType === 'mouse') { const t = tp(e); send({ t: 'mouse', kind: 'up', e: { x: t.clientX, y: t.clientY, button: e.button, timeStamp: e.timeStamp } }); return; }
      if (active.has(e.pointerId % 1000)) sendTouch(kind, tp(e));
    };
    canvas.addEventListener('pointerup', up('end'));
    canvas.addEventListener('pointercancel', up('cancel'));
    canvas.addEventListener('wheel', (e) => { if (pc) { const r = canvas.getBoundingClientRect(); send({ t: 'mouse', kind: 'wheel', e: { x: e.clientX - r.left, y: e.clientY - r.top, deltaX: e.deltaX, deltaY: e.deltaY } }); e.preventDefault(); } }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    if (pc) {
      window.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; send({ t: 'key', kind: 'down', e: { key: e.key, code: e.code, timeStamp: e.timeStamp } }); e.preventDefault(); });
      window.addEventListener('keyup', (e) => { if (e.target.tagName === 'INPUT') return; send({ t: 'key', kind: 'up', e: { key: e.key, code: e.code, timeStamp: e.timeStamp } }); });
    }
    // scripted taps for tests (CSS px inside the game screen)
    let tapId = 500;
    sim.tap = (x, y, ms) => new Promise((res) => {
      const t = { identifier: ++tapId, clientX: x, clientY: y, pageX: x, pageY: y, force: 0.5 };
      sendTouch('start', t);
      setTimeout(() => { sendTouch('end', t); res(); }, ms || 120);
    });
    sim.key = (key, code, ms) => new Promise((res) => {
      send({ t: 'key', kind: 'down', e: { key, code: code || key, timeStamp: performance.now() } });
      setTimeout(() => { send({ t: 'key', kind: 'up', e: { key, code: code || key, timeStamp: performance.now() } }); res(); }, ms || 120);
    });
    sim.hide = () => send({ t: 'hide' });
    sim.show = () => send({ t: 'show', scene: 1001 });
    let cmdN = 0; const cmdWait = new Map();
    sim.cmd = (name, ...args) => new Promise((res) => { const id = ++cmdN; cmdWait.set(id, res); send({ t: 'cmd', id, name, args }); });
    sim.menuShare = (timeline) => send({ t: 'menushare', timeline: !!timeline });
    document.getElementById('bHide').onclick = sim.hide;
    document.getElementById('bShow').onclick = sim.show;
    document.getElementById('bShare').onclick = document.getElementById('capsule').onclick = () => sim.menuShare(false);
    document.getElementById('bMem').onclick = () => send({ t: 'memory' });
    document.getElementById('bInt').onclick = () => { send({ t: 'audiobegin' }); setTimeout(() => send({ t: 'audioend' }), 1500); };
    document.getElementById('bReload').onclick = () => location.reload();
    document.getElementById('bClear').onclick = () => { localStorage.removeItem('wxsim:' + ns); localStorage.removeItem('wxsimf:' + ns); location.reload(); };

    // ---- audio ----------------------------------------------------------------------------------------------------
    const objs = new Map();
    const deser = (v) => (v && v.__aid ? objs.get(v.__aid) : v);
    function audio(m) {
      try {
        switch (m.op) {
          case 'ctx': {
            const c = new AudioContext();
            objs.set(m.id, c);
            const st = () => send({ t: 'a', op: 'state', id: m.id, state: c.state, time: c.currentTime });
            c.onstatechange = st; st();
            // browsers start audio suspended until a gesture; WeChat allows sound at once. Resume on any touch.
            const resume = () => c.resume();
            canvas.addEventListener('pointerdown', resume);
            break;
          }
          case 'dest': objs.set(m.id, objs.get(m.ctx).destination); break;
          case 'listener': objs.set(m.id, objs.get(m.ctx).listener); break;
          case 'new': {
            const c = objs.get(m.ctx), n = c[m.kind](...(m.args || []));
            objs.set(m.id, n);
            if (m.kind === 'createBufferSource' || m.kind === 'createOscillator') n.onended = () => { sim.stats.ended++; send({ t: 'a', op: 'ended', id: m.id }); objs.delete(m.id); };
            break;
          }
          case 'set': { const n = objs.get(m.id); if (n) n[m.k] = deser(m.v); break; }
          case 'pset': { const n = objs.get(m.id); if (n && n[m.name]) n[m.name].value = m.v; break; }
          case 'pcall': { const n = objs.get(m.id); if (n && n[m.name]) n[m.name][m.m](...m.args.map((a) => (Array.isArray(a) ? new Float32Array(a) : a))); break; }
          case 'call': {
            const n = objs.get(m.id);
            if (!n) break;
            if (m.m === 'start') sim.stats.started++;
            const args = (m.args || []).map(deser).filter((a, i, arr) => !(a === undefined && i === arr.length - 1));
            if (m.m === 'connect' && !args[0]) break;
            const r = n[m.m](...args);
            if (r && r.catch) r.catch(() => {});
            break;
          }
          case 'decode': {
            const c = objs.get(m.ctx);
            c.decodeAudioData(m.buf).then((b) => {
              objs.set(m.id, b); sim.stats.decoded++;
              send({ t: 'a', op: 'decoded', id: m.id, duration: b.duration, ch: b.numberOfChannels, rate: b.sampleRate, len: b.length });
            }, (e) => send({ t: 'a', op: 'decoded', id: m.id, err: String(e && e.message || e) }));
            break;
          }
          case 'buffer': {
            const c = objs.get(m.ctx), b = c.createBuffer(m.ch, Math.max(1, m.len), m.rate);
            m.data.forEach((d, i) => b.copyToChannel(new Float32Array(d), i));
            objs.set(m.id, b);
            break;
          }
          case 'inner': {
            const a = new Audio();
            objs.set(m.id, a);
            const ev = (name, data) => send({ t: 'a', op: 'inner', id: m.id, ev: name, data });
            a.oncanplay = () => ev('Canplay', { duration: a.duration });
            a.onplay = () => { sim.stats.innerPlays++; ev('Play'); };
            a.onpause = () => ev('Pause');
            a.onended = () => ev('Ended');
            a.onerror = () => ev('Error', { err: 'media error ' + (a.error && a.error.code) });
            a.ontimeupdate = () => ev('TimeUpdate', { currentTime: a.currentTime, duration: a.duration });
            break;
          }
          case 'iset': {
            const a = objs.get(m.id); if (!a) break;
            if (m.k === 'src') a.src = m.v && m.v.bytes ? URL.createObjectURL(new Blob([m.v.bytes])) : m.v;
            else if (m.k === 'startTime') a.currentTime = m.v;
            else a[m.k] = m.v;
            break;
          }
          case 'icall': {
            const a = objs.get(m.id); if (!a) break;
            if (m.m === 'play') a.play().catch((e) => send({ t: 'a', op: 'inner', id: m.id, ev: 'Error', data: { err: String(e) } }));
            else if (m.m === 'pause') a.pause();
            else if (m.m === 'stop') { a.pause(); a.currentTime = 0; send({ t: 'a', op: 'inner', id: m.id, ev: 'Stop' }); }
            else if (m.m === 'seek') a.currentTime = m.args[0];
            else if (m.m === 'destroy') { a.pause(); objs.delete(m.id); }
            break;
          }
        }
      } catch (e) { addLog('error', 'audio bridge ' + m.op + ': ' + e); }
    }

    // ---- WeChat's own UI ------------------------------------------------------------------------------------------
    const overlay = document.getElementById('overlay');
    let loadingEl = null;
    function setLoading(t) {
      if (loadingEl) { loadingEl.remove(); loadingEl = null; }
      if (t) { loadingEl = document.createElement('div'); loadingEl.className = 'toast'; loadingEl.textContent = '⏳ ' + t; overlay.appendChild(loadingEl); }
    }
    function answer(id, result) { sim.ui.push({ id, result }); send({ t: 'ui', id, result }); }
    function showUi(m) {
      const d = m.data || {};
      sim.ui.push({ kind: m.kind, data: d });
      addLog('info', 'ui ' + m.kind + ' ' + JSON.stringify(d));
      if (m.kind === 'toast') {
        const el = document.createElement('div'); el.className = 'toast'; el.textContent = d.title; overlay.appendChild(el);
        setTimeout(() => el.remove(), d.duration || 1500); answer(m.id, {}); return;
      }
      const autoAnswer = {
        modal: { confirm: (g('modal') || 'confirm') === 'confirm', content: g('keyboard') || 'sim text' },
        auth: { confirm: (g('auth') || 'confirm') === 'confirm' },
        privacy: { confirm: (g('auth') || 'confirm') === 'confirm' },
        pay: { confirm: (g('pay') || 'confirm') === 'confirm' },
        ad: { confirm: g('adEnd') !== '0' },
        sheet: { index: 0 },
        keyboard: { text: g('keyboard') || 'sim text' }
      }[m.kind] || {};
      if (m.kind === 'pay') sim.stats.pays.push(Object.assign({ confirm: autoAnswer.confirm }, d));
      if (m.kind === 'ad') sim.stats.ads.push(Object.assign({ ended: autoAnswer.confirm }, d));
      const el = document.createElement('div');
      el.className = m.kind === 'ad' ? 'ad' : 'dlg';
      const title = { modal: d.title || 'Modal', auth: 'Authorize ' + d.scope, privacy: 'Privacy agreement', pay: 'Pay ' + (d.amount || '') + ' ' + (d.currency || d.kind), ad: (d.kind === 'rewarded' ? 'Rewarded video' : 'Interstitial') + ' ad (sim)', sheet: 'Choose', keyboard: 'Keyboard' }[m.kind] || m.kind;
      el.innerHTML = '<b></b><div class="c"></div>';
      el.querySelector('b').textContent = title;
      el.querySelector('.c').textContent = d.content || (d.itemList ? d.itemList.join(' | ') : '');
      let input = null;
      if (m.kind === 'keyboard' || d.editable) { input = document.createElement('input'); input.value = d.defaultValue || ''; el.appendChild(input); }
      const done = (r) => { el.remove(); answer(m.id, r); };
      const yes = document.createElement('button'); yes.textContent = m.kind === 'ad' ? 'Watch to the end' : 'OK';
      yes.onclick = () => done(m.kind === 'sheet' ? { index: 0 } : m.kind === 'keyboard' ? { text: input.value } : { confirm: true, content: input && input.value });
      const no = document.createElement('button'); no.textContent = m.kind === 'ad' ? 'Close early' : 'Cancel';
      no.onclick = () => done(m.kind === 'sheet' ? { index: -1 } : { confirm: false });
      el.appendChild(yes); if (d.showCancel !== false) el.appendChild(no);
      overlay.appendChild(el);
      if (auto) setTimeout(() => { if (el.parentNode) done(autoAnswer); }, m.kind === 'ad' ? 800 : 300);
    }
    const adEls = new Map();
    function adWidget(m) {
      if (m.kind !== 'banner' && m.kind !== 'custom' && m.kind !== 'grid') return;
      let el = adEls.get(m.id);
      if (m.destroy || m.show === false) { if (el) el.remove(); if (m.destroy) adEls.delete(m.id); return; }
      if (!el) { el = document.createElement('div'); el.className = 'banner'; adEls.set(m.id, el); }
      const s = m.style || {};
      Object.assign(el.style, { left: (s.left || 0) + 'px', top: (s.top || 0) + 'px', width: (s.width || 300) + 'px', height: Math.round((s.width || 300) * 0.35) + 'px' });
      el.textContent = m.kind + ' ad (sim)';
      overlay.appendChild(el);
      sim.stats.ads.push({ kind: m.kind, shown: true });
    }
    const btnEls = new Map();
    function userButton(m) {
      let el = btnEls.get(m.id);
      if (m.destroy) { if (el) el.remove(); btnEls.delete(m.id); return; }
      if (!el) {
        el = document.createElement('div'); el.className = 'ubtn'; btnEls.set(m.id, el); overlay.appendChild(el);
        el.onclick = () => send({ t: 'button', id: m.id, allow: (g('auth') || 'confirm') === 'confirm' });
      }
      if (m.style) Object.assign(el.style, { left: m.style.left + 'px', top: m.style.top + 'px', width: m.style.width + 'px', height: m.style.height + 'px' });
      if (m.show !== undefined) el.style.display = m.show ? '' : 'none';
      sim.lastUserButton = m.id;
    }
    // the open data context's screenCanvas layer (WeChat draws it over the game; the game cannot read it)
    let odEl = null;
    function openDataFrame(m) {
      const hist = sim.stats.openDataHistory || (sim.stats.openDataHistory = []);
      if (m.hide) { if (odEl) odEl.style.display = 'none'; sim.stats.openData = { shown: false }; hist.push({ shown: false }); return; }
      if (!odEl) { odEl = document.createElement('canvas'); odEl.className = 'opendata'; odEl.style.position = 'absolute'; odEl.style.pointerEvents = 'none'; overlay.appendChild(odEl); }
      const r = m.rect;
      Object.assign(odEl.style, { display: '', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      odEl.width = m.bmp.width; odEl.height = m.bmp.height;
      odEl.getContext('2d').drawImage(m.bmp, 0, 0);
      m.bmp.close();
      const was = sim.stats.openData && sim.stats.openData.shown;
      sim.stats.openData = { shown: true, rect: r, w: odEl.width, h: odEl.height };
      if (!was) hist.push(sim.stats.openData);
    }
    sim.openDataPixel = (x, y) => (odEl ? Array.from(odEl.getContext('2d').getImageData(x, y, 1, 1).data) : null);
    sim.tapUserButton = (allow) => send({ t: 'button', id: sim.lastUserButton, allow: allow !== false });
  }
})();
