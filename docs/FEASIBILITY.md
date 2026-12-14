# Feasibility: GameMaker HTML5 games as WeChat Mini Games

Date: 2026-12-09. GameMaker runtime 2024.14.4.268 (LTS2026 IDE). The WeChat facts come from the official docs at
`developers.weixin.qq.com/minigame/dev/`, read on 2026-12-09.

## Verdict

**It is feasible.** A GameMaker HTML5 export can run as a WeChat Mini Game with no change to the game's GML. It needs:

- an adapter that provides the browser objects the runner expects, built over `wx` (`adapter/gmwx_adapter.js`);
- a converter that rewrites the export into a mini game project (`tools/gmwx_convert.py`).

This was proven in **wxsim**, a headless WeChat-like shim with no window or document, where `eval` is blocked by
CSP. It was **not** proven in WeChat DevTools or on a phone:

- DevTools needs a WeChat QR login, so it was not installed.
- A real phone needs the user's AppID, or a test account (测试号) made with their WeChat.

## What was run

The sample game (`source/GMWeChatMiniGames_gml`) bounces sprites, plays a sound on tap, uses a surface and a particle
system, draws text and saves an ini file. The steps:

1. Export it with Igor (`-- HTML5 zip`).
2. Convert it: `python tools/gmwx_convert.py game.zip out/`.
3. Run it: `node tools/wxsim/run.mjs out/ results/ tests/sample_steps.json`.

All 8 checks pass:

| Check | Shows |
|---|---|
| simulator started | the converted `game.js` loads as a CommonJS module with only `wx`/`GameGlobal` (no `window`, no `document`) |
| GameMaker game started | the runner boots through the adapter and the Create event ran (`os_browser` reads as a browser, the room is 720x1280) |
| 120 frames ran, random() varies | the main loop runs on `requestAnimationFrame`; WebGL draws through `wx.createCanvas()`; textures load through `wx.createImage()` |
| touch at the screen centre reached the room centre | `wx.onTouchStart` → pointer events → `mouse_x/mouse_y` = 360,640 through the letterbox mapping |
| sound decoded and started | `audio_play_sound` through `wx.createWebAudioContext()` (the runner falls back from audio worklets, as it must on WeChat) |
| a touch in the top bar maps outside the room | the letterbox bars are outside the game (y < 0) |
| no uncaught errors | including after onHide/onShow (audio suspended and resumed) |
| save survived a restart | `ini_close` → `localStorage[...]` → `wx.setStorageSync`; after a reload the game read runs=2 and best=2 |

A screenshot from the run: the game is letterboxed at its own aspect ratio on a 390x844 phone.

## The problems found, and their fixes

| Problem in the HTML5 runner | Fix |
|---|---|
| No `window`, `document`, `Image`, `XMLHttpRequest`, `localStorage`, `AudioContext`, `navigator`, `location` | the adapter builds them over `wx` (in the style of weapp-adapter, which is only an official zip) |
| Each file is a module: the runner's top-level names are not globals | the converter wraps all scripts into one module and exports the names the runner looks up by name to `GameGlobal` |
| `eval` and `new Function` are banned | the converter rewrites `eval(` → `__gmwx_eval`, which only resolves names (the runner's eval uses: extension init function names and the loading bar callback) |
| `instanceof HTMLImageElement / HTMLCanvasElement / AudioContext` | `Symbol.hasInstance` on the adapter's constructors |
| the runner's `XMLHttpRequest.prototype.response` polyfill getter breaks plain assignment | the adapter's XHR defines its own `response` fields on the prototype |
| Yoga (UI layers / flexpanels) is a browserify bundle that sets a global `require` and decodes base64 wasm | removed when the project uses no UI layers or flexpanels (`--yoga auto`); otherwise its wasm is written to a file for `WXWebAssembly` (`--yoga keep`, not run yet) |
| `localStorage[key] = value` as plain properties, not setItem | the adapter's localStorage is a `Proxy` over `wx.getStorageSync` / `wx.setStorageSync` |
| The game stretched to the phone's aspect ratio | letterbox fit: the WebGL viewport and scissor are mapped into the centred rectangle, and touches are mapped back (`--fit stretch` keeps the old behaviour) |
| `.webp` is not an uploadable file type; `.ogg` does not play on iOS | the converter renames unknown types to `.bin` (mapped back at load) and drops `.ogg` files that have an `.mp3` twin |
| A 4 MB main package | the converter moves assets into subpackages (loaded at start with `wx.loadSubpackage`) or to a CDN (`--cdn URL`) |

## Risks that only a real device can settle

- **Speed on iOS.** WeChat on iOS runs JavaScriptCore. In normal mode it is much slower than high-performance mode
  (WeChat's own benchmark: 10-15 fps against 48-50 fps). The docs do not say that normal mode has no JIT, but
  it behaves like it. High-performance mode (`"iOSHighPerformance": true` in game.json) has to be switched on in the
  mini game admin console (MP), so it needs the user's account. Plan for it with any game heavier than the sample.
  wxsim's 18 fps comes from software WebGL in headless Edge, and says nothing about phones.
- **Web Audio on WeChat.** `wx.createWebAudioContext` (base library 2.19.0) is modelled in wxsim on the browser's Web
  Audio. WeChat's own implementation may differ in details (decodeAudioData from an ArrayBuffer, stop/onended,
  AudioParam ramps). Test the sound on an iPhone and an Android phone.
- **iOS ≤ 15 Promise timing.** There, Promise is a setTimeout polyfill. The runner uses few Promises, so this should be
  harmless, but it has not been checked.
- **Proxy on very old clients.** The docs say Proxy cannot be polyfilled on old clients. The localStorage Proxy needs
  it; without it, `ini_*` files are not saved (the adapter logs this).
- **WebGL1 extensions.** The runner asks for common WebGL1 extensions. wxsim has the browser's set, while WeChat's set
  per phone is unknown. Shaders that need `OES_standard_derivatives` and similar must be tested.
- **Network.** Only https/wss to domains whitelisted in the account (and ICP-filed). `http_get` to other hosts fails on
  a phone and works in DevTools when domain checks are off.

## What needs the user's WeChat developer account

See [ACCOUNT.md](ACCOUNT.md). In short:

- DevTools login (QR);
- a real AppID;
- previews on a phone;
- uploads;
- ad unit IDs;
- payments (Midas, 版号 for paid games);
- domain whitelists;
- iOS high-performance mode;
- the open data context;
- review (ICP filing, age rating, 软著).

## Recommendation

Go ahead. The converter and adapter carry any GameMaker HTML5 game that runs in a browser. The wx API extension
(GMWeChatMiniGames) is plain JavaScript on top of the same adapter. The next proof is the user's: open the converted
folder in WeChat DevTools with a test account (测试号), then preview it on an iPhone and an Android phone.

## Update 2026-12-10: the API extension

The extension is built: 54 `wechat_*` functions from extgen, plus 3 GML helpers. It compiles in Igor's HTML5 build,
and the converter bundles it. In wxsim, the GML autotest passes **313/313** checks, and every callback ran exactly
once. The open data ranking template draws in screenCanvas mode at the requested rectangle. The sample game still
passes 8/8. Nothing has been run in WeChat DevTools or on a phone yet.
