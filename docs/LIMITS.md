# WeChat Mini Game limits, and what the converter does about them

From the official docs (`developers.weixin.qq.com/minigame/dev/`, read 2026-12-09). The page paths are in brackets.

## Package size

| Limit | Value | The converter |
|---|---|---|
| Main package | **4 MB** | Measures it and fails above `--main-limit` (4). Above it, assets go into subpackages `gmwx_assetsN`, which load with `wx.loadSubpackage` behind a native loading toast before GameMaker starts. |
| All packages together | **30 MB** | Fails above `--total-limit` (30). Use `--cdn URL` for sounds and big files. |
| One normal subpackage | no limit of its own | |
| One independent subpackage | 4 MB | not used |
| Preview on a phone while developing | 8 MB per package with `setting.bigPackageSizeSupport` | |
| The open data context folder | cannot be in a subpackage | `--open-data` puts it in the main package |

The sources are `guide/base-ability/subPackage/useSubPackage.html` and `guide/base-ability/code-package.html`.

The sample game's main package is **1.9 MB**, of which the GameMaker runner is 1.6 MB.

## Files

| Limit | The converter |
|---|---|
| Only whitelisted file types are uploaded (png jpg gif svg js json mp3 wav ogg m4a aac mp4 ttf fnt bin txt zip gz br wasm ...). **`.webp` is not on the list.** Other types work in DevTools but are dropped at upload (`code-package.html`). | Renames other types to `.bin` and maps the names back at load (`gmwx/config.js` → `assets`). |
| `.ogg` uploads but does not play on iOS | Drops an `.ogg` that has an `.mp3` twin (`--keep-ogg` keeps it). Export sounds as mp3 too. |
| No `eval`, no `new Function` (`guide/runtime/js-support.html`) | Rewrites the runner's `eval(` to `__gmwx_eval`, which only resolves names. It warns when an extension script uses either. |
| Each JS file is a module (`guide/base-ability/module.html`) | Puts the runner and extension scripts in one module (`gmwx/gamemaker.js`) and exports the names looked up at run time to `GameGlobal`. |
| No code loaded at run time | Bundles the extension files the runner would load with `<script src>`. |
| `WXWebAssembly` takes only a `.wasm` / `.wasm.br` path in the package | `--yoga keep` writes Yoga's wasm to `gmwx/yoga.wasm` (not run yet). By default Yoga is removed when the project uses no UI layers or flexpanels. |

## Runtime

| Limit | Value | Notes |
|---|---|---|
| Storage (`wx.setStorageSync`, the runner's `localStorage` / `ini_*`) | 10 MB per user and game, 1 MB per key | The adapter keys are `gmls:<name>`. A failed write is logged. |
| Local files (`wx.env.USER_DATA_PATH`) | 200 MB | |
| Network | https / wss only, to domains whitelisted in your account (ICP-filed) | `networkTimeout` 60 s in game.json |
| Cloud storage (rankings) | 128 keys per user, key + value ≤ 1024 bytes, key ≤ 128 bytes | `wechat_cloud_set` checks these before calling WeChat |
| Open data context | 2D canvas only, no WebGL. It can't send data back to the game. Its images must be local or from WeChat's CDN. | `wechat_open_data_show` uses screenCanvas mode (base library 3.6.6+) |
| Web Audio | `wx.createWebAudioContext`, base library 2.19.0 | The runner falls back from audio worklets by itself |
| iOS speed | Normal mode is much slower than high-performance mode (`"iOSHighPerformance": true`, needs an admin console switch). It has a 1.4-1.5 GB memory cap on ≥3 GB devices. | `guide/performance/perf-high-performance.html` |
| Rewarded video ads | One object per ad unit. It loads by itself on create and after each close. | `wechat_ad_create` returns the same handle for the same unit |
| Banner ads | No longer maintained from base library 3.5.5. Use `WeChatAdKind.Custom`. | |
| Payments on iOS | `wx.checkIsSupportMidasPayment` (base library 3.10.3, WeChat 8.0.68, iOS 15+) | `wechat_pay_is_supported` |
