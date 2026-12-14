# What needs your WeChat developer account

GMWeChatMiniGames and its tools run without any account: the converter, the adapter, the extension and the wxsim
simulator. Everything below needs **your own** WeChat account or mini game admin console (MP, mp.weixin.qq.com). None
of it was done or tested for you.

Sources: the official docs at `developers.weixin.qq.com/minigame/dev/`, read on 2026-12-09 (page paths in brackets).

## To open and run the game in WeChat

| What | Needs | Notes |
|---|---|---|
| WeChat DevTools (微信开发者工具) | a WeChat QR-code login | Open the converted folder (`project.config.json` has `compileType: "minigame"`). |
| A test AppID (测试号) | the DevTools login | In the create-project dialog. "Everything works except monetization abilities and upload/publish" (`guide/develop/start.html`). The converter writes `touristappid` as a placeholder; no official page names that value. Replace it with your test or real AppID. |
| Preview on a phone | the login plus an AppID | DevTools → 预览 (QR code). Use `setting.bigPackageSizeSupport` to preview packages up to 8 MB while developing. |
| A real AppID | a mini program registered with the **游戏** category | The category is chosen at registration and cannot be changed later. Individuals need a mainland-China ID and can't pick some sub-categories. Overseas companies: no game category is listed for them (not confirmed). |
| Upload / review / publish | the real AppID | Also needs ICP filing (备案) and an age rating (适龄提示). A paid game also needs a game license (版号) and software copyright (软著). It takes weeks. |

## To use each part of the API

| GMWeChatMiniGames function | What your account must provide |
|---|---|
| `http_get` / `wx.request`, WebSockets | Server domains whitelisted in MP (https/wss only, ICP-filed). DevTools can skip the check (`urlCheck: false`), a phone cannot. |
| `wechat_login` | Your **server** turns the code into an openid with `code2Session`, using your AppSecret. Never put the AppSecret in the game. |
| `wechat_user_info_button_create`, `wechat_get_user_info`, `wechat_clipboard_*`, cloud storage | The privacy declaration (用户隐私保护指引) filled in in MP. Without it these fail with error 112 / 1025 / 1026. |
| `wechat_share*` | Nothing to start. Share images reviewed in MP (运营素材管理) are optional (`imageUrlId`). |
| `wechat_ad_*` | Ad unit IDs from **流量主**. You get access once the game passes about 500 users (UV), or meets the other rules (`guide/open-ability/ad/ad.html`). Until you have unit IDs, test ads in wxsim (`ads=ok|fail|error` in its URL). |
| `wechat_pay_currency`, `wechat_pay_item` | Virtual payment (虚拟支付 2.0): a company or individual-business account, a game license (版号), the 中宣部 real-name connection, an offerId, an AppKey, and a server that signs item orders (paySig and signature) and confirms delivery. iOS needs WeChat 8.0.68+ and base library 3.10.3+ (`wechat_pay_is_supported`). |
| `wechat_cloud_set`, `wechat_open_data_*` (friend rankings) | Nothing extra beyond the privacy declaration. Friends only appear after they have played and stored data. WeChat's own rank list ("微信排行榜") is set up in MP. |
| iOS high-performance mode (`"iOSHighPerformance": true` in game.json) | A switch in MP. Recommended for any game heavier than the sample (see FEASIBILITY.md). |
| WeChat Cloud (`wx.cloud`) | A real AppID: "no tourist mode, cannot use a test account". |

## What you can do now without an account

```powershell
python tools/gmwx_convert.py path\to\game.zip out\mygame --open-data opendata
```
```powershell
node tools/wxsim/run.mjs out\mygame out\run tests\sample_steps.json
```

Then, with your WeChat: install DevTools, log in, create a 测试号 project on the `out\mygame` folder, and preview it on
an iPhone and an Android phone. That is the next proof this project needs (see the README's status table).
