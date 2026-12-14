/*
 * gmwx_adapter.js - a browser (DOM/BOM) adapter that lets GameMaker's HTML5 runner run as a WeChat Mini Game.
 * Part of GMWeChatMiniGames. MIT licence.
 *
 * WeChat Mini Games are not a browser: there is no window, document, Image, Audio, XMLHttpRequest or localStorage,
 * only the wx API, one on-screen canvas (the first wx.createCanvas()) and CommonJS modules. This file builds the
 * small part of the browser that GameMaker's runner touches, on top of wx:
 *   window/document/elements/events, the screen canvas and offscreen canvases, Image, XMLHttpRequest (package files,
 *   wxfile:// files and https via wx.request), localStorage (wx storage), AudioContext (wx.createWebAudioContext),
 *   pointer/touch/mouse/keyboard input, focus/visibility from wx.onShow/onHide, atob/btoa, performance.
 * It is loaded once by game.js before the runner (gmwx/gamemaker.js), and is written only against documented wx
 * calls so the same file runs in WeChat and in the wxsim simulator (tools/wxsim).
 */
(function () {
  'use strict';
  var G = (typeof GameGlobal !== 'undefined') ? GameGlobal : (typeof globalThis !== 'undefined' ? globalThis : this);
  if (G.__gmwx) return;
  var gmwx = G.__gmwx = { version: '1.0.0', assets: {}, log: [], warnOnce: {} };
  var CFG = G.__gmwx_config || {};       // written by the converter into gmwx/config.js
  gmwx.assets = CFG.assets || {};        // original path -> {pkg: 'subpackage name'} or {url: 'https://...'}

  function warn(key, msg) {
    if (gmwx.warnOnce[key]) return;
    gmwx.warnOnce[key] = true;
    console.warn('[gmwx] ' + msg);
  }
  function noop() {}

  // ---------------------------------------------------------------------------------------------------------------
  // System information (newer split APIs first, getSystemInfoSync as the fallback)
  // ---------------------------------------------------------------------------------------------------------------
  function sysInfo() {
    var s = {};
    try { if (wx.getWindowInfo) Object.assign(s, wx.getWindowInfo()); } catch (e) {}
    try { if (wx.getDeviceInfo) Object.assign(s, wx.getDeviceInfo()); } catch (e) {}
    try { if (wx.getAppBaseInfo) Object.assign(s, wx.getAppBaseInfo()); } catch (e) {}
    if (!s.windowWidth || !s.platform) {
      try { Object.assign(s, wx.getSystemInfoSync()); } catch (e) {}
    }
    s.windowWidth = s.windowWidth || s.screenWidth || 375;
    s.windowHeight = s.windowHeight || s.screenHeight || 667;
    s.pixelRatio = s.pixelRatio || 2;
    s.platform = (s.platform || 'devtools').toLowerCase();
    return s;
  }
  var SYS = gmwx.sys = sysInfo();

  function userAgent() {
    var p = SYS.platform, sysv = SYS.system || '';
    var ver = (sysv.match(/[\d._]+/) || ['0'])[0];
    var tail = ' MicroMessenger/' + (SYS.version || '8.0') + ' MiniGame';
    if (p === 'ios') return 'Mozilla/5.0 (iPhone; CPU iPhone OS ' + ver.replace(/\./g, '_') + ' like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' + tail;
    if (p === 'android' || p === 'ohos') return 'Mozilla/5.0 (Linux; Android ' + ver + '; ' + (SYS.model || 'Phone') + ') AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' + tail;
    if (p === 'mac') return 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)' + tail;
    return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' + tail;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------------------------------------------
  function Event(type, init) {
    this.type = type;
    this.bubbles = !!(init && init.bubbles);
    this.cancelable = !!(init && init.cancelable);
    this.defaultPrevented = false;
    this.timeStamp = Date.now();
    this.target = null;
    this.currentTarget = null;
    this._stop = false;
    if (init) for (var k in init) if (!(k in this)) this[k] = init[k];
  }
  Event.prototype.preventDefault = function () { if (this.cancelable !== false) this.defaultPrevented = true; };
  Event.prototype.stopPropagation = function () { this._stop = true; };
  Event.prototype.stopImmediatePropagation = function () { this._stop = true; this._stopNow = true; };

  function makeEventTarget(o) {
    var L = {};
    o.addEventListener = function (type, fn, opts) {
      if (!fn) return;
      var a = L[type] || (L[type] = []);
      if (a.indexOf(fn) < 0) a.push(fn);
    };
    o.removeEventListener = function (type, fn) {
      var a = L[type];
      if (!a) return;
      var i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    };
    o.dispatchEvent = function (e) {
      if (!e.target) e.target = o;
      e.currentTarget = o;
      var a = (L[e.type] || []).slice();
      for (var i = 0; i < a.length && !e._stopNow; i++) {
        try { if (typeof a[i] === 'function') a[i].call(o, e); else if (a[i].handleEvent) a[i].handleEvent(e); }
        catch (err) { reportError(err); }
      }
      var h = o['on' + e.type];
      if (typeof h === 'function' && !e._stopNow) {
        try { h.call(o, e); } catch (err) { reportError(err); }
      }
      return !e.defaultPrevented;
    };
    o.__listeners = L;
    return o;
  }
  function reportError(err) {
    console.error('[gmwx] listener error: ' + (err && err.stack || err));
  }
  // dispatch at target, then bubble element -> body -> document -> window
  function fire(target, e) {
    var path = [], n = target;
    while (n) { path.push(n); n = n.parentNode; }
    if (path.indexOf(document) < 0) path.push(document);
    path.push(win);
    e.target = target;
    for (var i = 0; i < path.length; i++) {
      if (!path[i].dispatchEvent) continue;
      path[i].dispatchEvent(e);
      if (e._stop || (!e.bubbles && i === 0)) break;
    }
    return !e.defaultPrevented;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Elements
  // ---------------------------------------------------------------------------------------------------------------
  // <script src> added at run time: GameMaker loads extension JS files this way (html5game/tph_<Ext>.js). WeChat
  // cannot load code at run time, so the converter bundles them into gmwx/gamemaker.js (CFG.bundledScripts): those
  // answer load at once; any other script answers error.
  function loadScriptElement(sc) {
    if (sc.__gmwxLoaded) return;
    sc.__gmwxLoaded = true;
    var src = String((sc.getAttribute && sc.getAttribute('src')) || sc.src || '');
    if (!src) { console.warn('[gmwx] an inline <script> cannot run in WeChat (no eval)'); return; }
    var p = src.split('?')[0].split('#')[0].replace(/^[a-z]+:\/\/[^\/]+\//i, '').replace(/^\.?\//, '');
    var ok = (CFG.bundledScripts || []).indexOf(p) >= 0;
    if (!ok) console.error('[gmwx] <script src="' + src + '"> cannot load in WeChat: only the scripts the converter bundled run (' + (CFG.bundledScripts || []).join(', ') + ')');
    setTimeout(function () { sc.dispatchEvent(new Event(ok ? 'load' : 'error')); }, 0);
  }

  function Style() {}
  Style.prototype.setProperty = function (k, v) { this[k] = v; };
  Style.prototype.getPropertyValue = function (k) { return this[k] || ''; };
  Style.prototype.removeProperty = function (k) { var v = this[k]; delete this[k]; return v || ''; };

  function decorateElement(el, tag) {
    el.tagName = el.nodeName = tag.toUpperCase();
    el.nodeType = 1;
    el.localName = tag.toLowerCase();
    if (!el.style) el.style = new Style();
    el.children = el.childNodes = [];
    el.parentNode = el.parentElement = null;
    el.attributes = {};
    el.dataset = {};
    el.id = el.id || '';
    el.className = '';
    el.classList = { add: noop, remove: noop, toggle: noop, contains: function () { return false; } };
    el.innerHTML = el.innerText = el.textContent = '';
    el.ownerDocument = G.document;
    el.appendChild = function (c) {
      if (c.parentNode && c.parentNode.removeChild) c.parentNode.removeChild(c);
      this.children.push(c); c.parentNode = c.parentElement = this;
      if (c.tagName === 'SCRIPT') loadScriptElement(c);
      return c;
    };
    el.insertBefore = function (c, ref) {
      if (c.parentNode && c.parentNode.removeChild) c.parentNode.removeChild(c);
      var i = ref ? this.children.indexOf(ref) : -1;
      if (i < 0) this.children.push(c); else this.children.splice(i, 0, c);
      c.parentNode = c.parentElement = this;
      if (c.tagName === 'SCRIPT') loadScriptElement(c);
      return c;
    };
    el.removeChild = function (c) {
      var i = this.children.indexOf(c);
      if (i >= 0) this.children.splice(i, 1);
      c.parentNode = c.parentElement = null; return c;
    };
    el.remove = function () { if (this.parentNode) this.parentNode.removeChild(this); };
    el.replaceChild = function (n, o) { this.insertBefore(n, o); this.removeChild(o); return o; };
    el.contains = function (c) { while (c) { if (c === this) return true; c = c.parentNode; } return false; };
    el.cloneNode = function () { return createElement(tag); };
    el.setAttribute = function (k, v) { this.attributes[k] = String(v); if (k === 'id') this.id = String(v); };
    el.getAttribute = function (k) { return k in this.attributes ? this.attributes[k] : null; };
    el.hasAttribute = function (k) { return k in this.attributes; };
    el.removeAttribute = function (k) { delete this.attributes[k]; };
    el.getElementsByTagName = function () { return []; };
    el.getElementsByClassName = function () { return []; };
    el.querySelector = function () { return null; };
    el.querySelectorAll = function () { return []; };
    el.focus = el.blur = el.click = noop;
    el.requestPointerLock = noop;
    el.requestFullscreen = el.webkitRequestFullscreen = el.webkitRequestFullScreen = function () { return Promise.resolve(); };
    if (!('offsetLeft' in el)) { el.offsetLeft = el.offsetTop = 0; el.scrollLeft = el.scrollTop = 0; }
    if (!el.getBoundingClientRect) el.getBoundingClientRect = function () { return { left: 0, top: 0, x: 0, y: 0, width: 0, height: 0, right: 0, bottom: 0 }; };
    makeEventTarget(el);
    return el;
  }

  // Canvases. wx canvases are not DOM elements; mark them so instanceof HTMLCanvasElement works, and add DOM members.
  var IS_CANVAS = '__gmwx_canvas', IS_IMAGE = '__gmwx_image';
  var screenCanvas = null;
  function decorateCanvas(c, onScreen) {
    try { c[IS_CANVAS] = true; } catch (e) {}
    var ow = c.width, oh = c.height;
    decorateElement(c, 'canvas');
    if (c.width !== ow) { try { c.width = ow; c.height = oh; } catch (e) {} }
    if (onScreen) {
      // The on-screen canvas always covers the whole window in WeChat (CSS is ignored), so layout queries answer
      // with the window size: GameMaker then maps touches to canvas pixels exactly as they are displayed.
      // In letterbox mode the game's picture is a centred rectangle of the screen: report that rectangle.
      c.getBoundingClientRect = function () {
        var r = fit.css();
        return { left: r.x, top: r.y, x: r.x, y: r.y, width: r.w, height: r.h, right: r.x + r.w, bottom: r.y + r.h };
      };
      defineGetter(c, 'clientWidth', function () { return fit.css().w; });
      defineGetter(c, 'clientHeight', function () { return fit.css().h; });
      defineGetter(c, 'offsetWidth', function () { return fit.css().w; });
      defineGetter(c, 'offsetHeight', function () { return fit.css().h; });
      c.offsetLeft = 0; c.offsetTop = 0;
    } else {
      defineGetter(c, 'clientWidth', function () { return this.width; });
      defineGetter(c, 'clientHeight', function () { return this.height; });
      defineGetter(c, 'offsetWidth', function () { return this.width; });
      defineGetter(c, 'offsetHeight', function () { return this.height; });
    }
    if (!c.toDataURL) c.toDataURL = function () { warn('toDataURL', 'canvas.toDataURL is not available here'); return 'data:,'; };
    return c;
  }
  // ---------------------------------------------------------------------------------------------------------------
  // Screen fit. WeChat always stretches the on-screen canvas over the whole window (there is no CSS), so a 720x1280
  // game on a 390x844 phone would be squashed. 'letterbox' (default): the real canvas gets the screen's own pixel
  // size; GameMaker sees a virtual canvas of the size it sets (canvas.width/height, gl.drawingBufferWidth/Height), and
  // its viewport/scissor/readPixels on the screen framebuffer are moved into a centred rectangle with the game's
  // aspect ratio (bars around it). Touches map through the same rectangle (getBoundingClientRect).
  // A game that wants the whole screen calls window_set_size(browser_width, browser_height) (any size with the
  // screen's aspect ratio): the rectangle then fills the screen. 'stretch': the old behaviour.
  // ---------------------------------------------------------------------------------------------------------------
  var fit = {
    mode: 'stretch', vw: 0, vh: 0, rw: 0, rh: 0,
    rect: function () {   // in real canvas pixels, GL origin (bottom-left; the rectangle is centred so it is the same)
      if (this.mode !== 'letterbox' || !this.vw || !this.vh) return { x: 0, y: 0, w: this.rw, h: this.rh, s: 1, sx: this.vw ? this.rw / this.vw : 1, sy: this.vh ? this.rh / this.vh : 1 };
      var sc = Math.min(this.rw / this.vw, this.rh / this.vh), w = Math.round(this.vw * sc), h = Math.round(this.vh * sc);
      return { x: Math.floor((this.rw - w) / 2), y: Math.floor((this.rh - h) / 2), w: w, h: h, sx: w / this.vw, sy: h / this.vh };
    },
    css: function () {
      if (this.mode !== 'letterbox' || !this.rw) return { x: 0, y: 0, w: SYS.windowWidth, h: SYS.windowHeight };
      var r = this.rect(), kx = SYS.windowWidth / this.rw, ky = SYS.windowHeight / this.rh;
      return { x: r.x * kx, y: r.y * ky, w: r.w * kx, h: r.h * ky };
    }
  };
  gmwx.fit = fit;
  function installFit(c, mode) {
    if (mode !== 'letterbox') { fit.mode = 'stretch'; return; }
    var wd = findDescriptor(c, 'width'), hd = findDescriptor(c, 'height');
    var realW = wd && wd.set ? function (v) { wd.set.call(c, v); } : null;
    var realH = hd && hd.set ? function (v) { hd.set.call(c, v); } : null;
    if (!realW || !realH) { warn('fit', 'canvas width/height are plain properties here: letterbox off, the game is stretched'); return; }
    fit.mode = 'letterbox';
    fit.rw = Math.round(SYS.windowWidth * SYS.pixelRatio);
    fit.rh = Math.round(SYS.windowHeight * SYS.pixelRatio);
    fit.vw = wd.get.call(c); fit.vh = hd.get.call(c);
    realW(fit.rw); realH(fit.rh);
    try {
      Object.defineProperty(c, 'width', { configurable: true, enumerable: true, get: function () { return fit.vw; }, set: function (v) { fit.vw = Math.max(1, v | 0); } });
      Object.defineProperty(c, 'height', { configurable: true, enumerable: true, get: function () { return fit.vh; }, set: function (v) { fit.vh = Math.max(1, v | 0); } });
    } catch (e) { fit.mode = 'stretch'; warn('fit', 'could not wrap canvas width/height: letterbox off (' + e + ')'); return; }
    var getContext = c.getContext;
    c.getContext = function (type, attrs) {
      var gl = getContext.call(c, type, attrs);
      if (gl && /webgl/.test(type) && !gl.__gmwx_fit) wrapGL(gl);
      return gl;
    };
  }
  function wrapGL(gl) {
    gl.__gmwx_fit = true;
    var screenFb = true;   // the default framebuffer (null) is bound
    var bind = gl.bindFramebuffer, viewport = gl.viewport, scissor = gl.scissor, readPixels = gl.readPixels, clear = gl.clear;
    var last = [0, 0, fit.vw, fit.vh], lastSc = [0, 0, fit.vw, fit.vh];
    function apply() {
      var r = fit.rect();
      if (screenFb) {
        viewport.call(gl, r.x + Math.round(last[0] * r.sx), r.y + Math.round(last[1] * r.sy), Math.round(last[2] * r.sx), Math.round(last[3] * r.sy));
        scissor.call(gl, r.x + Math.round(lastSc[0] * r.sx), r.y + Math.round(lastSc[1] * r.sy), Math.round(lastSc[2] * r.sx), Math.round(lastSc[3] * r.sy));
      }
    }
    gl.bindFramebuffer = function (target, fb) {
      bind.call(gl, target, fb);
      if (target === gl.FRAMEBUFFER || target === gl.DRAW_FRAMEBUFFER) {
        var was = screenFb; screenFb = !fb;
        if (screenFb !== was) {
          // GameMaker sets the viewport again after binding; restore the raw values for render targets
          if (screenFb) apply(); else { viewport.call(gl, last[0], last[1], last[2], last[3]); scissor.call(gl, lastSc[0], lastSc[1], lastSc[2], lastSc[3]); }
        }
      }
    };
    gl.viewport = function (x, y, w, h) {
      last = [x, y, w, h];
      if (!screenFb) { viewport.call(gl, x, y, w, h); return; }
      var r = fit.rect();
      viewport.call(gl, r.x + Math.round(x * r.sx), r.y + Math.round(y * r.sy), Math.round(w * r.sx), Math.round(h * r.sy));
    };
    gl.scissor = function (x, y, w, h) {
      lastSc = [x, y, w, h];
      if (!screenFb) { scissor.call(gl, x, y, w, h); return; }
      var r = fit.rect();
      scissor.call(gl, r.x + Math.round(x * r.sx), r.y + Math.round(y * r.sy), Math.round(w * r.sx), Math.round(h * r.sy));
    };
    gl.clear = function (mask) {
      // a clear of the screen with the scissor test off would paint the bars too: keep it inside the rectangle
      if (screenFb && fit.mode === 'letterbox' && !gl.isEnabled(gl.SCISSOR_TEST)) {
        var r = fit.rect();
        gl.enable(gl.SCISSOR_TEST);
        scissor.call(gl, r.x, r.y, r.w, r.h);
        clear.call(gl, mask);
        scissor.call(gl, r.x + Math.round(lastSc[0] * r.sx), r.y + Math.round(lastSc[1] * r.sy), Math.round(lastSc[2] * r.sx), Math.round(lastSc[3] * r.sy));
        gl.disable(gl.SCISSOR_TEST);
        return;
      }
      clear.call(gl, mask);
    };
    gl.readPixels = function (x, y, w, h, f, t, px) {
      if (!screenFb) return readPixels.apply(gl, arguments);
      warn('readpix', 'readPixels of the screen in letterbox mode reads the real (scaled) pixels');
      var r = fit.rect();
      return readPixels.call(gl, r.x + Math.round(x * r.sx), r.y + Math.round(y * r.sy), w, h, f, t, px);
    };
    try {
      Object.defineProperty(gl, 'drawingBufferWidth', { configurable: true, get: function () { return fit.vw; } });
      Object.defineProperty(gl, 'drawingBufferHeight', { configurable: true, get: function () { return fit.vh; } });
    } catch (e) {}
  }

  function defineGetter(o, k, fn) {
    try { Object.defineProperty(o, k, { get: fn, configurable: true, enumerable: true }); } catch (e) {}
  }

  // Images: wx.createImage(), with DOM members, addEventListener and package-path / asset-map resolution for src.
  function createImage(w, h) {
    var img = wx.createImage();
    try { img[IS_IMAGE] = true; } catch (e) {}
    var listeners = makeEventTarget({});
    img.addEventListener = listeners.addEventListener;
    img.removeEventListener = listeners.removeEventListener;
    img.tagName = img.nodeName = 'IMG';
    img.style = new Style();
    img.crossOrigin = img.crossOrigin || '';
    img.setAttribute = function (k, v) { this[k] = v; };
    img.getAttribute = function (k) { return this[k]; };
    img.__gmwx_loaded = false;
    var userLoad = null, userError = null;
    var wrappedLoad = function (e) {
      img.__gmwx_loaded = true;
      if (!img.naturalWidth) { try { img.naturalWidth = img.width; img.naturalHeight = img.height; } catch (x) {} }
      if (userLoad) userLoad.call(img, e || new Event('load'));
      listeners.dispatchEvent(new Event('load'));
    };
    var wrappedError = function (e) {
      img.__gmwx_loaded = true;
      console.warn('[gmwx] image failed: ' + img.__gmwx_src + ' ' + (e && (e.errMsg || e.message) || ''));
      if (userError) userError.call(img, new Event('error'));
      listeners.dispatchEvent(new Event('error'));
    };
    // GameMaker assigns onload/onerror itself: the native image always gets our wrappers (through the prototype's
    // setter if it has one, else through these own accessors), which call GameMaker's handlers.
    var proto = Object.getPrototypeOf(img);
    var srcDesc = findDescriptor(img, 'src'), olDesc = findDescriptor(proto, 'onload'), oeDesc = findDescriptor(proto, 'onerror');
    try {
      if (olDesc && olDesc.set) olDesc.set.call(img, wrappedLoad); else img.onload = wrappedLoad;
      if (oeDesc && oeDesc.set) oeDesc.set.call(img, wrappedError); else img.onerror = wrappedError;
      Object.defineProperty(img, 'onload', { configurable: true, get: function () { return wrappedLoad; }, set: function (f) { userLoad = f; } });
      Object.defineProperty(img, 'onerror', { configurable: true, get: function () { return wrappedError; }, set: function (f) { userError = f; } });
      Object.defineProperty(img, 'complete', { configurable: true, get: function () { return this.__gmwx_loaded; }, set: noop });
      var setSrc = srcDesc && srcDesc.set ? function (v) { srcDesc.set.call(img, v); } : null;
      if (!setSrc) warn('imgsrc', 'wx image src is a plain property: asset-map paths (subpackages, CDN) do not apply to images');
      else Object.defineProperty(img, 'src', {
        configurable: true,
        get: function () { return this.__gmwx_src || ''; },
        set: function (v) {
          this.__gmwx_src = v;
          this.__gmwx_loaded = false;
          resolveForImage(v, setSrc);
        }
      });
    } catch (e) { warn('imgprops', 'could not wrap Image properties: ' + e); }
    if (w !== undefined) { try { img.width = w; img.height = h; } catch (e) {} }
    return img;
  }
  function findDescriptor(o, k) {
    while (o) {
      var d = Object.getOwnPropertyDescriptor(o, k);
      if (d) return d;
      o = Object.getPrototypeOf(o);
    }
    return null;
  }

  function HTMLImageElementCtor() {}
  function HTMLCanvasElementCtor() {}
  function HTMLVideoElementCtor() {}
  function HTMLElementCtor() {}
  try {
    Object.defineProperty(HTMLImageElementCtor, Symbol.hasInstance, { value: function (o) { return !!(o && o[IS_IMAGE]); } });
    Object.defineProperty(HTMLCanvasElementCtor, Symbol.hasInstance, { value: function (o) { return !!(o && o[IS_CANVAS]); } });
    Object.defineProperty(HTMLVideoElementCtor, Symbol.hasInstance, { value: function () { return false; } });
    Object.defineProperty(HTMLElementCtor, Symbol.hasInstance, { value: function (o) { return !!(o && o.nodeType === 1); } });
  } catch (e) { warn('hasInstance', 'Symbol.hasInstance unsupported: instanceof checks will fail'); }

  function createElement(tag) {
    tag = String(tag).toLowerCase();
    if (tag === 'canvas') return decorateCanvas(wx.createCanvas(), false);
    if (tag === 'img') return createImage();
    if (tag === 'audio' || tag === 'video') return createMediaElement(tag);
    var el = decorateElement({}, tag);
    if (tag === 'input' || tag === 'textarea') { el.value = ''; el.select = noop; el.setSelectionRange = noop; }
    return el;
  }
  // GameMaker only uses an <audio> element to ask canPlayType: answer mp3 yes, ogg no (WeChat on iOS has no Vorbis;
  // the converter keeps only .mp3 files). Playback goes through Web Audio.
  function createMediaElement(tag) {
    var el = decorateElement({}, tag);
    el.canPlayType = function (t) { return /mpeg|mp3|mp4|aac|m4a|wav/.test(t) ? 'probably' : ''; };
    el.play = function () { return Promise.resolve(); };
    el.pause = el.load = noop;
    el.volume = 1; el.muted = false; el.paused = true; el.currentTime = 0;
    return el;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Asset paths: package files, subpackages, CDN
  // ---------------------------------------------------------------------------------------------------------------
  var loadedPackages = {};
  function cleanPath(p) {
    p = String(p);
    var q = p.indexOf('?'); if (q >= 0) p = p.substring(0, q);
    var h = p.indexOf('#'); if (h >= 0) p = p.substring(0, h);
    while (p.indexOf('./') === 0) p = p.substring(2);
    while (p.charAt(0) === '/') p = p.substring(1);
    return p;
  }
  function isRemote(p) { return /^https?:\/\//i.test(p); }
  function isSpecial(p) { return /^(data:|blob:|wxfile:|http:\/\/tmp|http:\/\/usr)/i.test(p); }
  // calls back with a path/URL that wx can open: the package path, the subpackage path (after loading it) or a URL
  function resolveAsset(p, cb) {
    if (isRemote(p) || isSpecial(p)) { cb(p); return; }
    var c = cleanPath(p), a = gmwx.assets[c];
    if (!a) { cb(c); return; }
    if (a.url) { cb(a.url); return; }
    if (a.pkg) { loadSubpackage(a.pkg, function () { cb(a.path || c); }); return; }
    cb(c);
  }
  function resolveForImage(p, cb) { resolveAsset(p, cb); }
  function loadSubpackage(name, done, progress) {
    var st = loadedPackages[name];
    if (st === true) { done(true); return; }
    if (st) { st.push(done); return; }
    loadedPackages[name] = [done];
    if (!wx.loadSubpackage) { finish(true); return; }
    var task = wx.loadSubpackage({
      name: name,
      success: function () { finish(true); },
      fail: function (e) { console.error('[gmwx] loadSubpackage ' + name + ' failed: ' + (e && e.errMsg)); finish(false); }
    });
    if (task && task.onProgressUpdate && progress) task.onProgressUpdate(progress);
    function finish(ok) {
      var cbs = loadedPackages[name];
      loadedPackages[name] = ok ? true : undefined;
      for (var i = 0; i < cbs.length; i++) cbs[i](ok);
    }
  }
  gmwx.loadSubpackage = loadSubpackage;
  gmwx.resolveAsset = resolveAsset;

  // ---------------------------------------------------------------------------------------------------------------
  // XMLHttpRequest over wx.request / the file system
  // ---------------------------------------------------------------------------------------------------------------
  var fs = wx.getFileSystemManager ? wx.getFileSystemManager() : null;
  function XMLHttpRequest() {
    makeEventTarget(this);
    this.readyState = 0; this.status = 0; this.statusText = '';
    this.response = null; this.responseText = ''; this.responseType = '';
    this.timeout = 0; this.withCredentials = false;
    this._headers = {}; this._resHeaders = {};
    this.upload = makeEventTarget({});
  }
  // defaults on the prototype: GameMaker's runner adds a `response` getter to XMLHttpRequest.prototype when it has none
  XMLHttpRequest.prototype.response = null;
  XMLHttpRequest.prototype.responseText = '';
  XMLHttpRequest.prototype.responseType = '';
  XMLHttpRequest.prototype.responseURL = '';
  XMLHttpRequest.UNSENT = 0; XMLHttpRequest.OPENED = 1; XMLHttpRequest.HEADERS_RECEIVED = 2; XMLHttpRequest.LOADING = 3; XMLHttpRequest.DONE = 4;
  XMLHttpRequest.prototype.open = function (method, url, async) {
    this._method = (method || 'GET').toUpperCase(); this._url = String(url); this._async = async !== false;
    this._setState(1);
  };
  XMLHttpRequest.prototype.setRequestHeader = function (k, v) { this._headers[k] = v; };
  XMLHttpRequest.prototype.getResponseHeader = function (k) {
    k = String(k).toLowerCase();
    for (var h in this._resHeaders) if (h.toLowerCase() === k) return String(this._resHeaders[h]);
    return null;
  };
  XMLHttpRequest.prototype.getAllResponseHeaders = function () {
    var s = '';
    for (var h in this._resHeaders) s += h + ': ' + this._resHeaders[h] + '\r\n';
    return s;
  };
  XMLHttpRequest.prototype.overrideMimeType = noop;
  XMLHttpRequest.prototype.abort = function () { this._aborted = true; if (this._task && this._task.abort) this._task.abort(); };
  XMLHttpRequest.prototype._setState = function (s) {
    this.readyState = s;
    this.dispatchEvent(new Event('readystatechange'));
  };
  XMLHttpRequest.prototype._finish = function (status, data, headers) {
    if (this._aborted) return;
    this.status = status; this.statusText = status === 200 ? 'OK' : String(status);
    this._resHeaders = headers || {};
    var t = this.responseType;
    if (t === 'arraybuffer') this.response = toArrayBuffer(data);
    else if (t === 'json') { var s = toText(data); try { this.response = JSON.parse(s); } catch (e) { this.response = null; } }
    else if (t === 'blob') { this.response = toArrayBuffer(data); warn('blob', 'XHR responseType blob is returned as an ArrayBuffer'); }
    else { this.responseText = toText(data); this.response = this.responseText; }
    this._setState(2); this._setState(3); this._setState(4);
    var ok = status >= 200 && status < 400;
    this.dispatchEvent(new Event('progress', { loaded: 1, total: 1, lengthComputable: true }));
    this.dispatchEvent(new Event(ok || status ? 'load' : 'error'));
    this.dispatchEvent(new Event('loadend'));
  };
  XMLHttpRequest.prototype._fail = function (msg) {
    if (this._aborted) return;
    this.status = 0; this.statusText = msg || 'error';
    this._setState(4);
    console.warn('[gmwx] XHR ' + this._url + ' failed: ' + msg);
    this.dispatchEvent(new Event('error'));
    this.dispatchEvent(new Event('loadend'));
  };
  XMLHttpRequest.prototype.send = function (body) {
    var x = this, url = this._url;
    var wantBinary = this.responseType === 'arraybuffer' || this.responseType === 'blob';
    if (!isRemote(url)) {
      if (!this._async) {
        try {
          var path = cleanPath(url), a = gmwx.assets[path];
          if (a && a.pkg && loadedPackages[a.pkg] !== true) throw new Error('synchronous read of ' + path + ' before subpackage ' + a.pkg + ' is loaded');
          var d = fs.readFileSync(a && a.path || path, wantBinary ? undefined : 'utf8');
          x._finish(200, d, {});
        } catch (e) { x.status = 404; x._fail(String(e && (e.errMsg || e.message) || e)); }
        return;
      }
      resolveAsset(url, function (real) {
        if (isRemote(real)) { x._remote(real, body, wantBinary); return; }
        var opt = {
          filePath: real,
          success: function (r) { x._finish(200, r.data, {}); },
          fail: function (e) { x.status = 404; x._finish(404, wantBinary ? new ArrayBuffer(0) : '', {}); console.warn('[gmwx] file not found: ' + real + ' ' + (e && e.errMsg || '')); }
        };
        if (!wantBinary) opt.encoding = 'utf8';
        fs.readFile(opt);
      });
      return;
    }
    if (!this._async) { this._fail('synchronous http requests are not supported in WeChat'); return; }
    this._remote(url, body, wantBinary);
  };
  XMLHttpRequest.prototype._remote = function (url, body, wantBinary) {
    var x = this;
    this._task = wx.request({
      url: url, method: this._method, header: this._headers, data: body,
      dataType: 'other', responseType: wantBinary ? 'arraybuffer' : 'text', timeout: this.timeout || undefined,
      success: function (r) { x._finish(r.statusCode, r.data, r.header); },
      fail: function (e) { x._fail(e && e.errMsg); }
    });
  };
  function toArrayBuffer(d) {
    if (d instanceof ArrayBuffer) return d;
    if (d && d.buffer instanceof ArrayBuffer) return d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength);
    var s = typeof d === 'string' ? d : JSON.stringify(d), u = utf8Encode(s);
    return u.buffer;
  }
  function toText(d) {
    if (typeof d === 'string') return d;
    if (d instanceof ArrayBuffer) return utf8Decode(new Uint8Array(d));
    if (d && d.buffer instanceof ArrayBuffer) return utf8Decode(new Uint8Array(d.buffer, d.byteOffset, d.byteLength));
    return d == null ? '' : JSON.stringify(d);
  }
  function utf8Encode(s) {
    var out = [], i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) { c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00); }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | c >> 6, 0x80 | c & 63);
      else if (c < 0x10000) out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
      else out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    }
    return new Uint8Array(out);
  }
  function utf8Decode(u) {
    var s = '', i = 0, chunk = [];
    while (i < u.length) {
      var c = u[i++];
      if (c >= 0xf0) c = ((c & 7) << 18) | ((u[i++] & 63) << 12) | ((u[i++] & 63) << 6) | (u[i++] & 63);
      else if (c >= 0xe0) c = ((c & 15) << 12) | ((u[i++] & 63) << 6) | (u[i++] & 63);
      else if (c >= 0xc0) c = ((c & 31) << 6) | (u[i++] & 63);
      if (c >= 0x10000) { c -= 0x10000; chunk.push(0xd800 + (c >> 10), 0xdc00 + (c & 1023)); } else chunk.push(c);
      if (chunk.length > 8000) { s += String.fromCharCode.apply(null, chunk); chunk = []; }
    }
    return s + String.fromCharCode.apply(null, chunk);
  }
  gmwx.utf8Encode = utf8Encode; gmwx.utf8Decode = utf8Decode;

  // ---------------------------------------------------------------------------------------------------------------
  // localStorage over wx storage (10 MB per user and mini game, 1 MB per key)
  // ---------------------------------------------------------------------------------------------------------------
  var LS_PREFIX = 'gmls:';
  var localStorage = {
    getItem: function (k) {
      try { var v = wx.getStorageSync(LS_PREFIX + k); return (v === '' || v === undefined || v === null) ? (this._has(k) ? '' : null) : String(v); }
      catch (e) { return null; }
    },
    _has: function (k) { try { return wx.getStorageInfoSync().keys.indexOf(LS_PREFIX + k) >= 0; } catch (e) { return false; } },
    setItem: function (k, v) {
      try { wx.setStorageSync(LS_PREFIX + k, String(v)); }
      catch (e) { console.error('[gmwx] storage write failed (10 MB total, 1 MB per key): ' + k + ' ' + (e && e.errMsg || e)); throw e; }
    },
    removeItem: function (k) { try { wx.removeStorageSync(LS_PREFIX + k); } catch (e) {} },
    clear: function () { this._keys().forEach(function (k) { try { wx.removeStorageSync(LS_PREFIX + k); } catch (e) {} }); },
    key: function (i) { var k = this._keys(); return i < k.length ? k[i] : null; },
    _keys: function () {
      try { return wx.getStorageInfoSync().keys.filter(function (k) { return k.indexOf(LS_PREFIX) === 0; }).map(function (k) { return k.substring(LS_PREFIX.length); }); }
      catch (e) { return []; }
    }
  };
  defineGetter(localStorage, 'length', function () { return this._keys().length; });
  // GameMaker's runner reads and writes window.localStorage[key] as plain properties (not getItem/setItem), so the
  // storage object is a Proxy: any other property name is a stored key. Proxy exists in JavaScriptCore and V8.
  if (typeof Proxy === 'function') {
    var lsTarget = localStorage;
    localStorage = new Proxy(lsTarget, {
      get: function (t, k) {
        if (typeof k !== 'string' || k in t) return t[k];
        var v = t.getItem(k); return v === null ? undefined : v;
      },
      set: function (t, k, v) { if (typeof k !== 'string' || k in t) t[k] = v; else t.setItem(k, v); return true; },
      has: function (t, k) { return (k in t) || (typeof k === 'string' && t._has(k)); },
      deleteProperty: function (t, k) { if (typeof k === 'string' && !(k in t)) t.removeItem(k); else delete t[k]; return true; },
      ownKeys: function (t) { return t._keys(); },
      getOwnPropertyDescriptor: function (t, k) {
        if (typeof k === 'string' && !(k in t) && t._has(k)) return { value: t.getItem(k), writable: true, enumerable: true, configurable: true };
        return undefined;
      }
    });
  } else {
    console.warn('[gmwx] no Proxy in this WeChat client: ini files and other localStorage saves of the runner are not kept');
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Web Audio: AudioContext is wx.createWebAudioContext(); node constructors map to the factory methods
  // ---------------------------------------------------------------------------------------------------------------
  var audioCtx = null;
  function AudioContextCtor() {
    if (!wx.createWebAudioContext) throw new Error('wx.createWebAudioContext needs base library 2.19.0 or later');
    var ctx = wx.createWebAudioContext();
    try { ctx.__gmwx_audio = true; } catch (e) {}
    if (!audioCtx) audioCtx = ctx;
    if (!ctx.addEventListener) makeEventTarget(ctx);
    if (!ctx.resume) ctx.resume = function () { return Promise.resolve(); };
    if (!ctx.suspend) ctx.suspend = function () { return Promise.resolve(); };
    return ctx;
  }
  // GameMaker checks `ctx instanceof window.AudioContext`: our constructor returns wx's object, so answer by mark
  try { Object.defineProperty(AudioContextCtor, Symbol.hasInstance, { value: function (o) { return !!(o && o.__gmwx_audio); } }); } catch (e) {}
  function applyOpts(node, opts) {
    if (!opts) return node;
    for (var k in opts) {
      var v = opts[k];
      if (node[k] && typeof node[k] === 'object' && 'value' in node[k] && typeof v === 'number') node[k].value = v;
      else { try { node[k] = v; } catch (e) {} }
    }
    return node;
  }
  function GainNodeCtor(ctx, o) { return applyOpts(ctx.createGain(), o); }
  function AudioBufferSourceNodeCtor(ctx, o) { return applyOpts(ctx.createBufferSource(), o); }
  function PannerNodeCtor(ctx, o) { return applyOpts(ctx.createPanner(), o); }
  function StereoPannerNodeCtor(ctx, o) { return applyOpts(ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(), o); }
  function BiquadFilterNodeCtor(ctx, o) { return applyOpts(ctx.createBiquadFilter(), o); }
  function DelayNodeCtor(ctx, o) { return applyOpts(ctx.createDelay(o && o.maxDelayTime), o); }
  function AudioBufferCtor(o) {
    var ctx = audioCtx || new AudioContextCtor();
    return ctx.createBuffer(o.numberOfChannels || 1, o.length, o.sampleRate || 44100);
  }

  // ---------------------------------------------------------------------------------------------------------------
  // window, document, navigator, location, screen
  // ---------------------------------------------------------------------------------------------------------------
  var win = G;
  makeEventTarget(win);
  var document = makeEventTarget({});
  var docEl = decorateElement({}, 'html');
  var body = decorateElement({}, 'body');
  var head = decorateElement({}, 'head');
  docEl.appendChild(head); docEl.appendChild(body);
  body.parentNode = docEl; docEl.parentNode = document;
  var byId = {};
  Object.assign(document, {
    nodeType: 9, documentElement: docEl, body: body, head: head, readyState: 'complete', hidden: false,
    visibilityState: 'visible', title: CFG.title || '', URL: 'https://gmwx.minigame/index.html', baseURI: 'https://gmwx.minigame/',
    domain: '', referrer: '', cookie: '', currentScript: null, defaultView: win, fullscreenEnabled: false,
    pointerLockElement: null, activeElement: body,
    createElement: createElement,
    createElementNS: function (ns, tag) { return createElement(tag); },
    createTextNode: function (t) { return { nodeType: 3, textContent: t, data: t }; },
    createEvent: function () { return new Event(''); },
    getElementById: function (id) {
      if (byId[id]) return byId[id];
      var found = findById(body, id);
      return found || null;
    },
    getElementsByTagName: function (t) {
      t = String(t).toLowerCase();
      if (t === 'canvas') return screenCanvas ? [screenCanvas] : [];
      if (t === 'body') return [body];
      if (t === 'head') return [head];
      if (t === 'html') return [docEl];
      return [];
    },
    getElementsByClassName: function () { return []; },
    querySelector: function (sel) {
      if (sel && sel.charAt(0) === '#') return document.getElementById(sel.substring(1));
      if (sel === 'canvas') return screenCanvas;
      if (sel === 'body') return body;
      return null;
    },
    querySelectorAll: function (sel) { var r = document.querySelector(sel); return r ? [r] : []; },
    hasFocus: function () { return !document.hidden; },
    exitPointerLock: noop, exitFullscreen: function () { return Promise.resolve(); },
    write: function () { warn('docwrite', 'document.write is ignored'); },
    elementFromPoint: function () { return screenCanvas; }
  });
  function findById(n, id) {
    if (!n) return null;
    if (n.id === id) return n;
    var c = n.children || [];
    for (var i = 0; i < c.length; i++) { var f = findById(c[i], id); if (f) return f; }
    return null;
  }

  var navigator = {
    userAgent: userAgent(), appVersion: '5.0', appName: 'Netscape', product: 'Gecko', vendor: '',
    platform: SYS.platform === 'ios' ? 'iPhone' : SYS.platform === 'android' ? 'Linux armv8l' : SYS.platform === 'mac' ? 'MacIntel' : 'Win32',
    language: (SYS.language || 'zh_CN').replace('_', '-'), languages: [(SYS.language || 'zh_CN').replace('_', '-')],
    onLine: true, maxTouchPoints: 5, hardwareConcurrency: 4, cookieEnabled: false, pointerEnabled: true, msPointerEnabled: false,
    getGamepads: function () { return []; },
    vibrate: function (p) { try { (Array.isArray(p) ? p[0] : p) > 100 ? wx.vibrateLong({}) : wx.vibrateShort({ type: 'medium' }); } catch (e) {} return true; },
    clipboard: {
      writeText: function (t) { return new Promise(function (ok, no) { wx.setClipboardData({ data: String(t), success: ok, fail: no }); }); },
      readText: function () { return new Promise(function (ok, no) { wx.getClipboardData({ success: function (r) { ok(r.data); }, fail: no }); }); }
    }
  };
  var location = {
    href: 'https://gmwx.minigame/index.html' + (CFG.query || ''), protocol: 'https:', host: 'gmwx.minigame', hostname: 'gmwx.minigame',
    port: '', pathname: '/index.html', search: CFG.query || '', hash: '', origin: 'https://gmwx.minigame',
    reload: function () { if (wx.restartMiniProgram) wx.restartMiniProgram({ path: '' }); },
    replace: noop, assign: noop, toString: function () { return this.href; }
  };
  var screen = {
    width: SYS.screenWidth || SYS.windowWidth, height: SYS.screenHeight || SYS.windowHeight,
    availWidth: SYS.windowWidth, availHeight: SYS.windowHeight, colorDepth: 24, pixelDepth: 24,
    orientation: { type: (SYS.windowWidth > SYS.windowHeight ? 'landscape-primary' : 'portrait-primary'), angle: 0, addEventListener: noop, lock: function () { return Promise.resolve(); } }
  };

  // ---------------------------------------------------------------------------------------------------------------
  // Helpers that WeChat may not have
  // ---------------------------------------------------------------------------------------------------------------
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function btoa(s) {
    s = String(s); var o = '', i = 0;
    while (i < s.length) {
      var a = s.charCodeAt(i++), b = s.charCodeAt(i++), c = s.charCodeAt(i++);
      if (a > 255 || b > 255 || c > 255) throw new Error('btoa: character out of range');
      var n = (a << 16) | ((b || 0) << 8) | (c || 0);
      o += B64.charAt(n >> 18 & 63) + B64.charAt(n >> 12 & 63) + (isNaN(b) ? '=' : B64.charAt(n >> 6 & 63)) + (isNaN(c) ? '=' : B64.charAt(n & 63));
    }
    return o;
  }
  function atob(s) {
    s = String(s).replace(/[^A-Za-z0-9+/]/g, ''); var o = '', i = 0;
    while (i < s.length) {
      var n = (B64.indexOf(s.charAt(i++)) << 18) | (B64.indexOf(s.charAt(i++)) << 12) | ((B64.indexOf(s.charAt(i++)) & 63) << 6) | (B64.indexOf(s.charAt(i++)) & 63);
      o += String.fromCharCode(n >> 16 & 255);
      if (s.charAt(i - 2) !== '' && i - 2 < s.length) o += String.fromCharCode(n >> 8 & 255);
      if (s.charAt(i - 1) !== '' && i - 1 < s.length) o += String.fromCharCode(n & 255);
    }
    return o;
  }
  var perfStart = Date.now();
  var performance = G.performance || (wx.getPerformance ? wx.getPerformance() : null) || {};
  if (typeof performance.now !== 'function') {
    var wxp = wx.getPerformance ? wx.getPerformance() : null;
    performance.now = wxp && wxp.now ? function () { return wxp.now() / 1000; } : function () { return Date.now() - perfStart; };
  }
  // wx.getPerformance().now() is in microseconds on some versions; normalise to milliseconds since start
  (function () {
    var a = performance.now(), b = Date.now() - perfStart;
    if (a > 1e12) { var base = a; var orig = performance.now; performance.now = function () { return (orig.call(performance) - base) / 1000 + b; }; }
  })();
  if (!performance.mark) performance.mark = performance.measure = performance.clearMarks = noop;

  // ---------------------------------------------------------------------------------------------------------------
  // Install globals (only where WeChat has none)
  // ---------------------------------------------------------------------------------------------------------------
  function def(name, value, force) {
    if (!force && typeof G[name] !== 'undefined') return;
    try { G[name] = value; } catch (e) {}
    if (G[name] !== value) { try { Object.defineProperty(G, name, { value: value, configurable: true, writable: true }); } catch (e) {} }
  }
  def('window', win, true);
  def('self', win);
  def('top', win, true);
  def('parent', win, true);
  def('document', document, true);
  def('navigator', navigator, true);
  def('location', location, true);
  def('screen', screen, true);
  def('localStorage', localStorage, true);
  def('sessionStorage', localStorage);
  def('XMLHttpRequest', XMLHttpRequest, true);
  def('Image', createImage, true);
  def('HTMLImageElement', HTMLImageElementCtor, true);
  def('HTMLCanvasElement', HTMLCanvasElementCtor, true);
  def('HTMLVideoElement', HTMLVideoElementCtor, true);
  def('HTMLElement', HTMLElementCtor, true);
  def('Audio', function () { return createMediaElement('audio'); }, true);
  def('AudioContext', AudioContextCtor, true);
  def('webkitAudioContext', AudioContextCtor, true);
  def('GainNode', GainNodeCtor, true);
  def('AudioBufferSourceNode', AudioBufferSourceNodeCtor, true);
  def('PannerNode', PannerNodeCtor, true);
  def('StereoPannerNode', StereoPannerNodeCtor, true);
  def('BiquadFilterNode', BiquadFilterNodeCtor, true);
  def('DelayNode', DelayNodeCtor, true);
  def('AudioBuffer', AudioBufferCtor, true);
  def('Event', Event);
  def('CustomEvent', Event);
  def('PointerEvent', function PointerEvent(t, i) { return new Event(t, i); });
  def('TouchEvent', function TouchEvent(t, i) { return new Event(t, i); });
  def('MouseEvent', function MouseEvent(t, i) { return new Event(t, i); });
  def('KeyboardEvent', function KeyboardEvent(t, i) { return new Event(t, i); });
  def('atob', atob);
  def('btoa', btoa);
  def('performance', performance);
  def('devicePixelRatio', SYS.pixelRatio, true);
  def('innerWidth', SYS.windowWidth, true);
  def('innerHeight', SYS.windowHeight, true);
  def('outerWidth', SYS.windowWidth, true);
  def('outerHeight', SYS.windowHeight, true);
  def('scrollX', 0); def('scrollY', 0); def('pageXOffset', 0); def('pageYOffset', 0);
  def('isSecureContext', true);
  def('ontouchstart', null, true);
  def('focus', noop, true);
  def('blur', noop, true);
  def('scrollTo', noop); def('scroll', noop);
  def('alert', function (m) { wx.showModal({ title: '', content: String(m), showCancel: false }); });
  def('confirm', function (m) { warn('confirm', 'window.confirm cannot block in WeChat; answering false (' + m + ')'); return false; });
  def('prompt', function (m) { warn('prompt', 'window.prompt cannot block in WeChat; answering null (' + m + ')'); return null; });
  def('open', function (u) { warn('open', 'window.open is not available (' + u + ')'); return null; }, true);
  def('postMessage', noop, true);
  def('getComputedStyle', function (el) { return el && el.style ? el.style : new Style(); }, true);
  def('matchMedia', function (q) { return { matches: false, media: q, addListener: noop, removeListener: noop, addEventListener: noop, removeEventListener: noop }; });
  def('ImageData', function ImageData(d, w, h) {
    if (typeof d === 'number') { h = w; w = d; d = new Uint8ClampedArray(w * h * 4); }
    this.data = d; this.width = w; this.height = h || (d.length / 4 / w);
  });
  if (typeof G.requestAnimationFrame !== 'function') warn('raf', 'requestAnimationFrame is missing');
  def('webkitRequestAnimationFrame', G.requestAnimationFrame);
  // WebAssembly: WeChat has WXWebAssembly, which loads .wasm files from the package by path. The converter writes
  // GameMaker's embedded Yoga module to gmwx/yoga.wasm and routes its instantiate() here.
  if (typeof G.WebAssembly === 'undefined' && typeof G.WXWebAssembly !== 'undefined') {
    def('WebAssembly', {
      instantiate: function (bytes, imports) {
        var path = CFG.wasm || 'gmwx/yoga.wasm';
        return G.WXWebAssembly.instantiate(path, imports).then(function (r) { return r && r.instance ? r : { instance: r, module: null }; });
      },
      RuntimeError: G.WXWebAssembly.RuntimeError || Error,
      Memory: G.WXWebAssembly.Memory, Table: G.WXWebAssembly.Table, Global: G.WXWebAssembly.Global
    });
  }

  // ---------------------------------------------------------------------------------------------------------------
  // The screen canvas and the elements GameMaker looks up by id
  // ---------------------------------------------------------------------------------------------------------------
  screenCanvas = decorateCanvas(wx.createCanvas(), true);
  screenCanvas.id = 'canvas';
  var gmDiv = decorateElement({}, 'div');
  gmDiv.id = 'gm4html5_div_id';
  body.appendChild(gmDiv);
  gmDiv.appendChild(screenCanvas);
  byId.canvas = screenCanvas;
  gmwx.canvas = screenCanvas;
  // GameMaker sets the backing size from index.html's <canvas width height>; the converter passes it here.
  installFit(screenCanvas, CFG.fit || 'letterbox');
  if (CFG.canvasWidth) { screenCanvas.width = CFG.canvasWidth; screenCanvas.height = CFG.canvasHeight; }

  // ---------------------------------------------------------------------------------------------------------------
  // Input: wx touches -> pointer events on the canvas (GameMaker's main input path when PointerEvent exists),
  // wx mouse/keyboard (PC WeChat) -> pointer/key events.
  // ---------------------------------------------------------------------------------------------------------------
  var primaryId = null;
  function pointerFrom(t, type, buttons) {
    var x = t.clientX !== undefined ? t.clientX : (t.x || 0), y = t.clientY !== undefined ? t.clientY : (t.y || 0);
    return new Event(type, {
      bubbles: true, cancelable: true, pointerId: (t.identifier | 0) + 1, pointerType: 'touch',
      isPrimary: primaryId === t.identifier, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y,
      offsetX: x, offsetY: y, x: x, y: y, button: 0, buttons: buttons, pressure: t.force || (buttons ? 0.5 : 0), width: 1, height: 1
    });
  }
  function touchEvent(type, e) {
    return new Event(type, { bubbles: true, cancelable: true, touches: e.touches || [], targetTouches: e.touches || [], changedTouches: e.changedTouches || [] });
  }
  function onTouch(kind) {
    return function (e) {
      var ch = e.changedTouches || [];
      for (var i = 0; i < ch.length; i++) {
        var t = ch[i];
        if (kind === 'down' && primaryId === null) primaryId = t.identifier;
        var type = kind === 'down' ? 'pointerdown' : kind === 'move' ? 'pointermove' : kind === 'up' ? 'pointerup' : 'pointercancel';
        fire(screenCanvas, pointerFrom(t, type, kind === 'up' || kind === 'cancel' ? 0 : 1));
        if ((kind === 'up' || kind === 'cancel') && primaryId === t.identifier) primaryId = null;
      }
      var te = kind === 'down' ? 'touchstart' : kind === 'move' ? 'touchmove' : kind === 'up' ? 'touchend' : 'touchcancel';
      fire(screenCanvas, touchEvent(te, e));
      if (kind === 'up') fire(screenCanvas, new Event('click', { bubbles: true, clientX: ch[0] && ch[0].clientX, clientY: ch[0] && ch[0].clientY }));
    };
  }
  wx.onTouchStart(onTouch('down'));
  wx.onTouchMove(onTouch('move'));
  wx.onTouchEnd(onTouch('up'));
  wx.onTouchCancel(onTouch('cancel'));

  // PC WeChat sends mouse and keyboard events
  var mouseButtons = 0;
  function onMouse(type) {
    return function (e) {
      var btn = e.button | 0, bit = btn === 0 ? 1 : btn === 1 ? 4 : btn === 2 ? 2 : 0;
      if (type === 'pointerdown') mouseButtons |= bit;
      if (type === 'pointerup') mouseButtons &= ~bit;
      fire(screenCanvas, new Event(type, {
        bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: e.x, clientY: e.y,
        pageX: e.x, pageY: e.y, offsetX: e.x, offsetY: e.y, x: e.x, y: e.y, button: type === 'pointermove' ? -1 : btn, buttons: mouseButtons
      }));
    };
  }
  if (wx.onMouseDown) {
    wx.onMouseDown(onMouse('pointerdown'));
    wx.onMouseUp(onMouse('pointerup'));
    wx.onMouseMove(onMouse('pointermove'));
  }
  if (wx.onWheel) wx.onWheel(function (e) { fire(screenCanvas, new Event('wheel', { bubbles: true, cancelable: true, deltaX: e.deltaX || 0, deltaY: e.deltaY || 0, deltaZ: 0, deltaMode: 0, clientX: e.x, clientY: e.y })); });
  var KEYCODES = { Backspace: 8, Tab: 9, Enter: 13, ShiftLeft: 16, ShiftRight: 16, ControlLeft: 17, ControlRight: 17, AltLeft: 18, AltRight: 18,
    Pause: 19, CapsLock: 20, Escape: 27, Space: 32, PageUp: 33, PageDown: 34, End: 35, Home: 36, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39,
    ArrowDown: 40, Insert: 45, Delete: 46, MetaLeft: 91, MetaRight: 92, Semicolon: 186, Equal: 187, Comma: 188, Minus: 189, Period: 190,
    Slash: 191, Backquote: 192, BracketLeft: 219, Backslash: 220, BracketRight: 221, Quote: 222 };
  function keyCodeOf(e) {
    if (e.keyCode) return e.keyCode;
    var c = e.code || '';
    if (KEYCODES[c]) return KEYCODES[c];
    var m = c.match(/^Key([A-Z])$/); if (m) return m[1].charCodeAt(0);
    m = c.match(/^Digit(\d)$/); if (m) return 48 + (+m[1]);
    m = c.match(/^Numpad(\d)$/); if (m) return 96 + (+m[1]);
    m = c.match(/^F(\d+)$/); if (m) return 111 + (+m[1]);
    if (e.key && e.key.length === 1) return e.key.toUpperCase().charCodeAt(0);
    return 0;
  }
  function onKey(type) {
    return function (e) {
      var kc = keyCodeOf(e);
      var ev = new Event(type, { bubbles: true, cancelable: true, key: e.key || '', code: e.code || '', keyCode: kc, which: kc, charCode: 0,
        shiftKey: !!e.shiftKey, ctrlKey: !!e.ctrlKey, altKey: !!e.altKey, metaKey: !!e.metaKey, repeat: !!e.repeat });
      fire(body, ev);
      if (type === 'keydown' && e.key && e.key.length === 1) {
        fire(body, new Event('keypress', { bubbles: true, cancelable: true, key: e.key, keyCode: e.key.charCodeAt(0), which: e.key.charCodeAt(0), charCode: e.key.charCodeAt(0) }));
      }
    };
  }
  if (wx.onKeyDown) { wx.onKeyDown(onKey('keydown')); wx.onKeyUp(onKey('keyup')); }

  // ---------------------------------------------------------------------------------------------------------------
  // Lifecycle: onShow/onHide -> focus, blur, visibilitychange; resume Web Audio after an interruption
  // ---------------------------------------------------------------------------------------------------------------
  function setVisible(v) {
    document.hidden = !v;
    document.visibilityState = v ? 'visible' : 'hidden';
    fire(document, new Event('visibilitychange'));
    win.dispatchEvent(new Event(v ? 'focus' : 'blur'));
    win.dispatchEvent(new Event(v ? 'pageshow' : 'pagehide'));
    if (v && audioCtx && audioCtx.resume) { try { audioCtx.resume(); } catch (e) {} }
  }
  wx.onShow(function () { setVisible(true); });
  wx.onHide(function () { setVisible(false); });
  if (wx.onAudioInterruptionEnd) wx.onAudioInterruptionEnd(function () { if (audioCtx && audioCtx.resume) { try { audioCtx.resume(); } catch (e) {} } });
  if (wx.onWindowResize) wx.onWindowResize(function (r) {
    SYS.windowWidth = r.windowWidth; SYS.windowHeight = r.windowHeight;
    def('innerWidth', r.windowWidth, true); def('innerHeight', r.windowHeight, true);
    win.dispatchEvent(new Event('resize'));
  });
  if (wx.onError) wx.onError(function (e) { win.dispatchEvent(new Event('error', { message: e && e.message, error: e })); });
  if (wx.onUnhandledRejection) wx.onUnhandledRejection(function (e) { win.dispatchEvent(new Event('unhandledrejection', { reason: e && e.reason, promise: e && e.promise })); });

  // ---------------------------------------------------------------------------------------------------------------
  // Boot: load the subpackages the runner needs at start, then fire window load (GameMaker_Init)
  // ---------------------------------------------------------------------------------------------------------------
  gmwx.boot = function (start) {
    var pk = (CFG.preloadPackages || []).slice(), total = pk.length, done = 0;
    if (total && wx.showLoading) wx.showLoading({ title: CFG.loadingText || 'Loading', mask: true });
    function next() {
      if (!pk.length) {
        if (total && wx.hideLoading) wx.hideLoading();
        start();
        fire(document, new Event('DOMContentLoaded'));
        win.dispatchEvent(new Event('load'));
        return;
      }
      loadSubpackage(pk.shift(), function (ok) {
        done++;
        if (!ok) console.error('[gmwx] a start-up subpackage failed to load; the game may miss files');
        next();
      }, function (p) {
        if (wx.showLoading && p && p.progress !== undefined) wx.showLoading({ title: (CFG.loadingText || 'Loading') + ' ' + Math.round((done + p.progress / 100) / total * 100) + '%', mask: true });
      });
    }
    next();
  };
})();
