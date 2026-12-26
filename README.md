# GMWeChatMiniGames

GameMaker HTML5 games as **WeChat Mini Games** (微信小游戏), with the WeChat API in GML.

- **`tools/gmwx_convert.py`** turns a GameMaker HTML5 export (zip or folder) into a WeChat Mini Game project folder.
  It bundles the runner and extension scripts into modules, removes `eval`, maps files WeChat won't upload, and
  splits big games into subpackages or onto a CDN.
- **`adapter/gmwx_adapter.js`** gives the runner the browser it expects, built over `wx`, in the style of
  weapp-adapter. That covers `window`, `document`, `Image`, `XMLHttpRequest`, `localStorage`, Web Audio, touch and
  mouse as pointer events, keyboard, the lifecycle, and letterbox scaling.
- **The `GMWeChatMiniGames` extension** puts `wx` behind one GML API (`wechat_*`), made with extgen (spec in
  [`spec.gmidl`](source/GMWeChatMiniGames_gml/extensions/GMWeChatMiniGames/source/spec.gmidl)). Callbacks go through
  extgen's ExtensionCore. It covers:
  - lifecycle events
  - login, user info and privacy
  - share
  - rewarded, interstitial, banner and custom ads
  - virtual payments
  - cloud storage and friend rankings (open data context)
  - vibration, clipboard, toasts, modals, keyboard, system info
  - subpackages
  - `wechat_call` for any other `wx` API
- **`tools/wxsim`** is a WeChat-like simulator: a worker with no DOM and `eval` blocked, a `wx` mock, and a headless
  Edge driver. The converted game and the extension are tested in it.

Docs:

- [docs/FEASIBILITY.md](docs/FEASIBILITY.md): the feasibility report, what was proven and the risks.
- [docs/ACCOUNT.md](docs/ACCOUNT.md): what needs your WeChat developer account.
- [docs/LIMITS.md](docs/LIMITS.md): size and runtime limits, and how the converter deals with them.

## When to use it

**A good choice for:**

- Turning a GameMaker web export into a WeChat Mini Game project, with login, sharing, ads and payments.
- Checking a converted game on your computer first, in a simulator that needs no WeChat account.

**Better with something else:**

- Games not made for China: publishing needs a filing there, a review and more papers for paid games, so use a normal web export.
- Big or heavy games: the main package may be 4 MB and all of it 30 MB, and WeChat's normal mode on iPhones is slow.
- Projects that need a proven tool: it ran only in our simulator, never in WeChat or on a real phone.

## Status (2026-12-10)

| What | State |
|---|---|
| Sample game converted and run in wxsim (Android profile, 390x844 @2x) | **8/8 checks pass**: boots, 120 frames, letterbox touch mapping, Web Audio sound, hide/show, save kept across a restart |
| GML autotest of every `wechat_*` function in wxsim | **313/313 checks pass** (all 54 functions, each `WeChatResult`, error codes from WeChat (1004, cancel), `Busy`, bad handles and arguments, Unicode, and every callback exactly once). 12 of the 18 event types fire. Audio interruption, memory warning, network change, window resize and script error are hooked but not fired in the test. |
| Open data context (friend ranking template, screenCanvas mode) in wxsim | the layer shows at the requested rectangle and the template draws, then it hides |
| WeChat DevTools (微信开发者工具) | **not run**: it needs a WeChat QR login (your account) |
| A real phone (iOS JavaScriptCore / Android V8 WeChat) | **not run**: needs DevTools and an AppID or test AppID |
| Real ads, payments, friend data | **not run**: they need your account (流量主, virtual payment, players) |
| `--yoga keep` (UI layers / flexpanels via `WXWebAssembly`) | written, **not run** |
| Subpackages (`--main-limit`) and `--cdn` | written, **not run** in this version |
| Other GameMaker targets | the extension answers `wechat_is_available() == false`; the converter is for HTML5 exports only |

What wxsim can't prove: WeChat's real Web Audio, WebGL extensions and JS engine speed (iOS JavaScriptCore),
native ad and payment sheets, and friend data. [FEASIBILITY.md](docs/FEASIBILITY.md) lists these risks.

## Convert a game

1. In GameMaker, set the HTML5 options: WebGL **Required**, no splash. Export a zip (`Create Executable`, or Igor
   `-- HTML5 zip`).
2. Convert:
   ```powershell
   python tools/gmwx_convert.py path\to\game.zip out\mygame --project path\to\MyGame --open-data opendata
   ```
   - `--project` lets the converter check whether the game uses UI layers or flexpanels, so it knows whether Yoga can be
     removed (it saves about 120 KB).
   - `--open-data opendata` adds the friend-ranking template (only needed if you use `wechat_open_data_*`).
   - `--orientation portrait|landscape`: the default follows the canvas.
   - `--fit letterbox|stretch`.
   - `--cdn https://your.cdn/path/`: sounds and big files go there (upload `out\mygame_cdn` yourself).
   - `--appid` (default `touristappid`, a placeholder).
   - It prints a size report and fails if the main package is over 4 MB or the total is over 30 MB.
3. Test it without WeChat:
   ```powershell
   node tools/wxsim/run.mjs out\mygame out\run tests\sample_steps.json
   ```
   Or open it by hand: `python tools/wxsim/serve.py out\mygame 8790`, then
   `http://127.0.0.1:8790/__sim/sim.html?platform=ios`. URL options: `platform`, `w`, `h`, `dpr`, `ads=ok|fail|error`,
   `pay`, `modal`, `auth`, `adEnd`, `keyboard`, `privacy`, `sdk`, `query`, `scene`, `ns`.
4. Open `out\mygame` in WeChat DevTools with your AppID or a test AppID (测试号). See [docs/ACCOUNT.md](docs/ACCOUNT.md).

What the converter can't fix for you:

- `eval` / `new Function` in your own extensions;
- `http_get` to domains that are not whitelisted;
- `.ogg`-only sounds on iOS (it keeps the `.mp3` twins and drops the `.ogg` files);
- JIT speed on iOS (ask for high-performance mode).

## Use the API in a game

1. Copy into your project:
   - the extensions `GMWeChatMiniGames` and `ExtensionCore`;
   - the scripts `GMWeChatMiniGames_API`, `GMWeChatMiniGames_web`, `GMWeChatMiniGames_helpers`, `ExtensionCore_api`
     and `ExtensionCore_exports`.
   Create them by hand or copy the folders; never let `gm-cli resourcetool` re-save the project.
2. At start:
   ```gml
   if (wechat_is_available())
   {
       wechat_set_event_callback(function(_e) {
           switch (_e.type) {
               case WeChatEvent.Hide: save_game(); break;
               case WeChatEvent.Show: audio_resume_all(); break;
           }
       });
       wechat_share_menu_show(true, false);
       wechat_share_set_content("Can you beat 1200?", "", "from=menu");
   }
   ```
3. A rewarded ad:
   ```gml
   ad = wechat_ad_create(WeChatAdKind.Rewarded, "adunit-xxxxxxxx", 0, 0, 0);
   // later, when the player asks for the reward:
   wechat_ad_show(ad, function(_r) {
       if (_r.success && _r.isEnded) give_reward();      // watched to the end
       else if (!_r.success && _r.error_code == 1004) show_message_async("No ad right now");
   });
   ```

### The rules every call follows

- Every function returns a `WeChatResult` at once: `Ok`, `NotWeChat`, `InvalidArgument`, `Unsupported` (this WeChat
  or base library lacks the API), `Busy` (the same request is still running), `InvalidHandle`, `NotReady` or `Failed`.
  `wechat_last_error()` gives the reason for the last failure.
- Every async function calls its callback **exactly once, on a later frame**, also when it fails right away. The
  result struct has `success`, `error_code` (WeChat's errCode, such as 1004 for no ad, or 1 or -2 for a cancelled payment;
  otherwise the `WeChatResult`) and `error_message` (WeChat's errMsg), plus WeChat's own fields with WeChat's names
  (`code`, `userInfo`, `authSetting`, `isEnded`, `data`...).
- Events WeChat sends by itself go to the one function set with `wechat_set_event_callback`:
  Show, Hide, ShareMenu, audio interruptions, memory warnings, network changes, keyboard, ad load/error/close/resize,
  subpackage progress, window resize, script errors, and user info button taps. The start of the game counts as a
  Show with `launch = true`. Events before you set the callback are kept (up to 64).
- Outside WeChat (a normal browser, or another target), `wechat_is_available()` is false. Every call then answers
  `NotWeChat`, and its callback still runs once with `success = false`.

### Functions

| Area | Functions |
|---|---|
| State | `wechat_is_available`, `wechat_is_simulator`, `wechat_get_version`, `wechat_last_error`, `wechat_set_event_callback` |
| System | `wechat_get_system_info_json`, `wechat_get_launch_options_json`, `wechat_get_menu_button_rect_json`, `wechat_can_i_use`, `wechat_call(api, options_json, cb)`, `wechat_set_fps`, `wechat_set_keep_screen_on`, `wechat_trigger_gc`, `wechat_exit` |
| Login / user | `wechat_login`, `wechat_check_session`, `wechat_get_setting`, `wechat_authorize`, `wechat_get_user_info`, `wechat_user_info_button_create/_show/_destroy`, `wechat_privacy_get_setting/_require/_open_contract` |
| Share | `wechat_share_menu_show`, `wechat_share_menu_hide`, `wechat_share_set_content`, `wechat_share` |
| Ads | `wechat_ad_create(kind, unit, x, y, width)`, `wechat_ad_load`, `wechat_ad_show`, `wechat_ad_hide`, `wechat_ad_set_position`, `wechat_ad_destroy` |
| Payments | `wechat_pay_currency(options_json, cb)`, `wechat_pay_item(options_json, cb)`, `wechat_pay_is_supported` |
| Rankings | `wechat_cloud_set(kv_json, cb)`, `wechat_cloud_remove`, `wechat_open_data_post`, `wechat_open_data_show(x, y, w, h)`, `wechat_open_data_hide` |
| Device / UI | `wechat_vibrate`, `wechat_clipboard_set/_get`, `wechat_toast`, `wechat_modal`, `wechat_loading_show/_hide`, `wechat_keyboard_show`, `wechat_get_network_type` |
| Subpackages | `wechat_load_subpackage(name, cb)` |
| Helpers (GML) | `wechat_cloud_score_value(score)`, `wechat_game_to_screen_rect(x, y, w, h)`, `wechat_result_text(result)` |

Ads, the user info button and the open data layer are native layers placed in screen CSS pixels.
`wechat_game_to_screen_rect` converts a rectangle in the game's window coordinates through the letterbox.

`error_code` is a number, as WeChat's own codes are (1004, -15001...), the same as GMTapTap. GMLineMiniApps uses
strings, because LIFF's codes are strings.

How these line up with the sibling portal extensions:

| This extension | LINE MINI Apps (GMLineMiniApps) |
|---|---|
| `wechat_login` | `liff_login` |
| `wechat_share` | `liff_share_target_picker` |
| `wechat_pay_*` | `liff_iap_*` |

All of them use the same result struct and the same exactly-once callbacks.

### Payments: trust your server, not the callback

`wechat_pay_currency` succeeding means WeChat took the order, but credit the currency only after your server sees it
in its balance query. `wechat_pay_item` needs `signData`, `paySig` and `signature` from your server, which holds the
AppKey and session_key. Never ship those keys in the game. Never show "payment failed" after a pay call: re-query the
balance (WeChat's own rule).

## Build and test this repo

The demo project is `source/GMWeChatMiniGames_gml`. Its first room runs the autotest when the launch query has
`autotest=1`; otherwise the demo runs.

- `python tools/gen_project.py` writes the demo's .yy files.
- `bash tools/extgen.sh` regenerates the GML API after `spec.gmidl` changes. It runs extgen on the build machine over
  SSH, then `tools/patch_ext_yy.py` (the HTML5 JS file mirrors every function as `gmwx_js_<name>`) and
  `tools/patch_extcore_web.pl` (ExtensionCore's callback handles on the web).
- Build the HTML5 zip with Igor (`-- HTML5 zip`; this repo used GameNetworkingSockets'
  `tools/html5_check/build_html5.ps1`).
- Convert it, then run:
  ```powershell
  node tools/wxsim/run.mjs out\mg out\api tests\api_steps.json "query=autotest%3D1&sdk=3.8.0"
  ```
  The autotest switches the sim's answers between steps (ads ok/fail, payment cancel, modal cancel, a user-button
  tap, a menu share, hide/show) through `wechat_call("simSetConfig", ...)`, which exists only in wxsim.

### extgen on HTML5 (why the extra scripts exist)

extgen has no web target. `GMWeChatMiniGames.js` implements the generated `__EXT_NATIVE__*` functions in extgen's
wire format, and three extgen bugs in the web runner are worked around, shared with GMLineMiniApps, GMRtMidi and
GMSensors (see GMRtMidi's `docs/EXTGEN_BUGS.md`):

- `GMWeChatMiniGames_web` gives the dispatcher a callable handler;
- it also fills the shared buffers so strings read back;
- `patch_extcore_web.pl` gives each callback a unique handle in a browser.

The runner loads extension JS files itself with `<script src>` at start. WeChat can't, so the converter bundles them
into `gmwx/gamemaker.js`, and the adapter answers those `<script>` elements as loaded.

**Never tried with a real WeChat account.** Everything above ran on a simulated WeChat.

## Support

GMWeChatMiniGames is free, also in games that you sell (see the licence). If it helps your game, you can support Kaguva Games
on Ko-fi: https://ko-fi.com/kaguva. Tips pay for new extensions and test devices. They are never required.

## Licence

GMWeChatMiniGames: free to use, also in games you sell. Your game's credits must say "Uses GMWeChatMiniGames by Kaguva Games". See [LICENSE](LICENSE).
