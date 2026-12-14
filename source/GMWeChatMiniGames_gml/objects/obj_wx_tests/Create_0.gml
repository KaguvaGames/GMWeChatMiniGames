/// GMWeChatMiniGames autotest. It runs when the game starts with the launch query autotest=1, in tools/wxsim:
///     node tools/wxsim/run.mjs <converted game> <out> tests/api_steps.json "query=autotest%3D1&sdk=3.8.0"
/// Otherwise the game goes on to the demo room.
/// Every line goes to the console: "WXTEST PASS <name>", "WXTEST FAIL <name>: <why>", and at the end
/// "WXTEST DONE pass=<n> fail=<n>". Steps run one after another; a step waits until all its callbacks came back
/// (or a timeout). At the end every callback must have run exactly once.

var _launch = wechat_is_available() ? wechat_get_launch_options_json() : "";
var _query = (_launch != "") ? (json_parse(_launch)[$ "query"] ?? {}) : {};
if ((_query[$ "autotest"] ?? "") != "1")
{
    room_goto(rm_wx_demo);
    exit;
}

passes = 0;
fails = 0;
lines = [];
calls = {};        // callback name -> how many times it ran
expected = [];     // callback names that must run exactly once
waiting = 0;       // callbacks the current step still waits for
step = -1;
step_timer = 0;
end_wait = -1;
events = [];       // every WeChatEvent received (structs)
ev_count = {};     // event type -> count
store = {};        // values steps hand to later steps

emit = function(_text)
{
    show_debug_message(_text);
    array_push(lines, _text);
    if (array_length(lines) > 40) array_delete(lines, 0, 1);
};
check = function(_name, _ok, _why = "")
{
    if (_ok) { passes++; emit("WXTEST PASS " + _name); }
    else { fails++; emit("WXTEST FAIL " + _name + (_why != "" ? ": " + _why : "")); }
};
eq = function(_name, _got, _want)
{
    check(_name, _got == _want, "got " + string(_got) + ", want " + string(_want));
};
near = function(_name, _got, _want)
{
    check(_name, abs(_got - _want) < 0.6, "got " + string(_got) + ", want " + string(_want));
};
// A callback that counts its runs, then runs _then(result)
cb = function(_name, _then = undefined)
{
    array_push(expected, _name);
    waiting++;
    var _ctx = { owner: id, name: _name, then_fn: _then, step: step };
    return method(_ctx, function(_result)
    {
        var _o = owner;
        _o.calls[$ name] = (_o.calls[$ name] ?? 0) + 1;
        if (step == _o.step) _o.waiting--;   // a late callback of an earlier step (after its timeout) does not count
        else _o.check(name + " arrived in its own step", false, "step " + string(step) + ", now " + string(_o.step));
        if (!is_struct(_result)) { _o.check(name + " result is a struct", false, typeof(_result)); return; }
        _o.check(name + " has success/error_code/error_message", variable_struct_exists(_result, "success") && variable_struct_exists(_result, "error_code") && variable_struct_exists(_result, "error_message"));
        if (then_fn != undefined) then_fn(_result);
    });
};
// Expects success
ok_cb = function(_name, _then = undefined)
{
    var _ctx = { owner: id, name: _name, then_fn: _then };
    return cb(_name, method(_ctx, function(_r)
    {
        owner.check(name + " succeeds", _r.success, json_stringify(_r));
        if (_r.success && then_fn != undefined) then_fn(_r);
    }));
};
// Expects a failure with this error code
fail_cb = function(_name, _code)
{
    var _ctx = { owner: id, name: _name, code: _code };
    return cb(_name, method(_ctx, function(_r)
    {
        owner.check(name + " fails", !_r.success, json_stringify(_r));
        owner.eq(name + " error_code", _r.error_code, code);
        owner.check(name + " has a message", string_length(_r.error_message) > 0);
    }));
};
// Changes the simulator's answers (wx.simSetConfig exists only in tools/wxsim)
sim = function(_cfg)
{
    return wechat_call("simSetConfig", json_stringify(_cfg), cb("sim " + json_stringify(_cfg)));
};
seen = function(_type) { return ev_count[$ string(_type)] ?? 0; };
last_event = function(_type)
{
    for (var _i = array_length(events) - 1; _i >= 0; _i--) if (events[_i].type == _type) return events[_i];
    return undefined;
};

steps = [
    // ---- state, system, events
    function() {
        check("is available", wechat_is_available());
        check("is the simulator", wechat_is_simulator());
        eq("version", wechat_get_version(), "1.0.0");
        var _on_event = method({ owner: id }, function(_e)
        {
            array_push(owner.events, _e);
            var _k = string(_e.type);
            owner.ev_count[$ _k] = (owner.ev_count[$ _k] ?? 0) + 1;
            owner.emit("event " + json_stringify(_e));
        });
        eq("set event callback", wechat_set_event_callback(_on_event), WeChatResult.Ok);
        var _info = json_parse(wechat_get_system_info_json());
        eq("system info platform", _info[$ "platform"], "android");
        eq("system info windowWidth", _info[$ "windowWidth"], 390);
        check("system info pixelRatio", (_info[$ "pixelRatio"] ?? 0) >= 1);
        eq("system info SDKVersion", _info[$ "SDKVersion"], "3.8.0");
        var _launch = json_parse(wechat_get_launch_options_json());
        eq("launch query", _launch.query[$ "autotest"], "1");
        eq("launch scene", _launch[$ "scene"], 1001);
        var _menu = json_parse(wechat_get_menu_button_rect_json());
        check("menu button rect", (_menu[$ "width"] ?? 0) > 0 && (_menu[$ "top"] ?? -1) >= 0, json_stringify(_menu));
        check("can_i_use login", wechat_can_i_use("login"));
        check("can_i_use unknown api", !wechat_can_i_use("noSuchApiAnywhere"));
        eq("set fps 30", wechat_set_fps(30), WeChatResult.Ok);
        eq("set fps 0 is invalid", wechat_set_fps(0), WeChatResult.InvalidArgument);
        check("last error after a refusal", string_length(wechat_last_error()) > 0);
        eq("set fps 60", wechat_set_fps(60), WeChatResult.Ok);
        eq("keep screen on", wechat_set_keep_screen_on(true), WeChatResult.Ok);
        eq("trigger gc", wechat_trigger_gc(), WeChatResult.Ok);
        eq("vibrate light", wechat_vibrate("light"), WeChatResult.Ok);
        eq("vibrate long", wechat_vibrate("long"), WeChatResult.Ok);
        eq("vibrate bogus", wechat_vibrate("bogus"), WeChatResult.InvalidArgument);
        eq("toast", wechat_toast("hello", "none", 500), WeChatResult.Ok);
        eq("toast bad icon", wechat_toast("hello", "star", 500), WeChatResult.InvalidArgument);
        eq("loading show", wechat_loading_show("Loading"), WeChatResult.Ok);
        eq("loading hide", wechat_loading_hide(), WeChatResult.Ok);
        // helpers
        var _v = json_parse(wechat_cloud_score_value(1234.7));
        eq("cloud score value", _v.wxgame.score, 1234);
        check("cloud score update_time", _v.wxgame.update_time > 1700000000);
        var _r = wechat_game_to_screen_rect(0, 0, window_get_width(), window_get_height());
        near("game_to_screen x", _r.x, 0);
        near("game_to_screen width", _r.width, 390);
        near("game_to_screen y", _r.y, (844 - window_get_height() * 390 / window_get_width()) / 2);
        eq("result text ok", wechat_result_text({ success: true, error_code: 0, error_message: "" }), "ok");
    },
    // ---- wechat_call, login, settings, privacy
    function() {
        check("the first Show arrived (kept until the callback was set)", seen(WeChatEvent.Show) >= 1, json_stringify(ev_count));
        eq("call getSystemInfo", wechat_call("getSystemInfo", "{}", ok_cb("call getSystemInfo", function(_r) { eq("call data.platform", _r.data[$ "platform"], "android"); })), WeChatResult.Ok);
        eq("call bad name", wechat_call("bad name!", "{}", fail_cb("call bad name", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("call bad json", wechat_call("getSystemInfo", "not json", fail_cb("call bad json", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("call unknown api", wechat_call("noSuchApiAnywhere", "{}", fail_cb("call unknown api", WeChatResult.Unsupported)), WeChatResult.Unsupported);
        eq("login", wechat_login(ok_cb("login", function(_r) { check("login code", string_pos("sim_code_", _r[$ "code"] ?? "") == 1, json_stringify(_r)); })), WeChatResult.Ok);
        eq("second login while busy", wechat_login(fail_cb("login busy", WeChatResult.Busy)), WeChatResult.Busy);
        eq("check session", wechat_check_session(ok_cb("check session")), WeChatResult.Ok);
        eq("get setting", wechat_get_setting(ok_cb("get setting", function(_r) { check("authSetting is a struct", is_struct(_r.authSetting)); })), WeChatResult.Ok);
        eq("authorize userInfo is refused", wechat_authorize("scope.userInfo", fail_cb("authorize userInfo", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("authorize empty", wechat_authorize("", fail_cb("authorize empty", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("authorize userFuzzyLocation", wechat_authorize("scope.userFuzzyLocation", ok_cb("authorize location")), WeChatResult.Ok);
        eq("privacy setting", wechat_privacy_get_setting(ok_cb("privacy setting", function(_r) { check("privacy contract name", string_length(_r[$ "privacyContractName"] ?? "") > 0); })), WeChatResult.Ok);
        eq("privacy require", wechat_privacy_require(ok_cb("privacy require")), WeChatResult.Ok);
        eq("privacy contract", wechat_privacy_open_contract(ok_cb("privacy contract")), WeChatResult.Ok);
        sim({ login: "fail" });
    },
    function() {
        eq("login failing", wechat_login(fail_cb("login fail", WeChatResult.Failed)), WeChatResult.Ok);
        sim({ login: "" });
    },
    // ---- user info button
    function() {
        var _b = wechat_user_info_button_create(20, 600, 350, 48, "Show my name");
        check("user info button handle", _b > 0, string(_b));
        store.button = _b;
        eq("button hide", wechat_user_info_button_show(_b, false), WeChatResult.Ok);
        eq("button show", wechat_user_info_button_show(_b, true), WeChatResult.Ok);
        eq("button bad size", wechat_user_info_button_create(0, 0, 0, 10, ""), WeChatResult.InvalidArgument);
        eq("button show bad handle", wechat_user_info_button_show(999, true), WeChatResult.InvalidHandle);
        sim({ tapUserButton: true });
    },
    function() {
        step_timer = -20;   // the tap arrives 100 ms after the sim call
    },
    function() {
        var _e = last_event(WeChatEvent.UserInfoButton);
        check("UserInfoButton event", _e != undefined, json_stringify(ev_count));
        if (_e != undefined)
        {
            eq("button event handle", _e.handle, store.button);
            check("button event success", _e.success);
            eq("button event nickName", _e.userInfo[$ "nickName"], "Sim Player");
        }
        eq("get user info after the tap", wechat_get_user_info("en", ok_cb("get user info", function(_r) { eq("userInfo.nickName", _r.userInfo[$ "nickName"], "Sim Player"); })), WeChatResult.Ok);
        eq("button destroy", wechat_user_info_button_destroy(store.button), WeChatResult.Ok);
        eq("button destroy twice", wechat_user_info_button_destroy(store.button), WeChatResult.InvalidHandle);
    },
    // ---- share
    function() {
        eq("share menu show", wechat_share_menu_show(true, true), WeChatResult.Ok);
        eq("share set content", wechat_share_set_content("Beat my score", "", "from=menu"), WeChatResult.Ok);
        eq("share now", wechat_share("Come play", "", "from=button"), WeChatResult.Ok);
        sim({ menuShare: "app" });
    },
    function() {
        step_timer = -20;
    },
    function() {
        var _e = last_event(WeChatEvent.ShareMenu);
        check("ShareMenu event", _e != undefined, json_stringify(ev_count));
        if (_e != undefined) eq("ShareMenu event timeline", _e.timeline, false);
        sim({ menuShare: "timeline" });
    },
    function() {
        step_timer = -20;
    },
    function() {
        var _e = last_event(WeChatEvent.ShareMenu);
        check("ShareMenu timeline event", _e != undefined && _e.timeline, json_stringify(_e));
        eq("share menu hide", wechat_share_menu_hide(), WeChatResult.Ok);
    },
    // ---- ads that work
    function() {
        var _a = wechat_ad_create(WeChatAdKind.Rewarded, "adunit-rewarded-1", 0, 0, 0);
        check("rewarded ad handle", _a > 0, string(_a));
        store.rewarded = _a;
        eq("rewarded load", wechat_ad_load(_a, ok_cb("rewarded load")), WeChatResult.Ok);
        var _i = wechat_ad_create(WeChatAdKind.Interstitial, "adunit-inter-1", 0, 0, 0);
        check("interstitial ad handle", _i > 0 && _i != _a, string(_i));
        store.inter = _i;
        var _b = wechat_ad_create(WeChatAdKind.Banner, "adunit-banner-1", 20, 760, 350);
        check("banner ad handle", _b > 0, string(_b));
        store.banner = _b;
        var _c = wechat_ad_create(WeChatAdKind.Custom, "adunit-custom-1", 20, 100, 350);
        check("custom ad handle", _c > 0, string(_c));
        store.custom = _c;
        eq("ad bad kind", wechat_ad_create(9, "x", 0, 0, 0), WeChatResult.InvalidArgument);
        eq("ad empty unit", wechat_ad_create(WeChatAdKind.Rewarded, "", 0, 0, 0), WeChatResult.InvalidArgument);
        eq("ad show bad handle", wechat_ad_show(999, fail_cb("ad show bad handle", WeChatResult.InvalidHandle)), WeChatResult.InvalidHandle);
        eq("hide a rewarded ad", wechat_ad_hide(_a), WeChatResult.Unsupported);
        eq("move a rewarded ad", wechat_ad_set_position(_a, 0, 0, 300), WeChatResult.Unsupported);
    },
    function() {
        check("AdLoad events", seen(WeChatEvent.AdLoad) >= 1, json_stringify(ev_count));
        eq("rewarded show", wechat_ad_show(store.rewarded, ok_cb("rewarded show", function(_r) { eq("rewarded watched to the end", _r.isEnded, true); })), WeChatResult.Ok);
        eq("rewarded show twice", wechat_ad_show(store.rewarded, fail_cb("rewarded show twice", WeChatResult.Busy)), WeChatResult.Busy);
        eq("banner show", wechat_ad_show(store.banner, ok_cb("banner show")), WeChatResult.Ok);
        eq("banner move", wechat_ad_set_position(store.banner, 20, 700, 320), WeChatResult.Ok);
        eq("custom show", wechat_ad_show(store.custom, ok_cb("custom show")), WeChatResult.Ok);
    },
    function() {
        check("AdClose event", seen(WeChatEvent.AdClose) >= 1, json_stringify(ev_count));
        eq("interstitial load", wechat_ad_load(store.inter, ok_cb("interstitial load")), WeChatResult.Ok);
        eq("banner hide", wechat_ad_hide(store.banner), WeChatResult.Ok);
        eq("banner destroy", wechat_ad_destroy(store.banner), WeChatResult.Ok);
        eq("custom destroy", wechat_ad_destroy(store.custom), WeChatResult.Ok);
        eq("banner destroy twice", wechat_ad_destroy(store.banner), WeChatResult.InvalidHandle);
    },
    function() {
        eq("interstitial show", wechat_ad_show(store.inter, ok_cb("interstitial show")), WeChatResult.Ok);
    },
    // ---- ads that fail, and a rewarded video closed early
    function() {
        eq("interstitial destroy", wechat_ad_destroy(store.inter), WeChatResult.Ok);
        sim({ ads: "fail", adEnd: 0 });
    },
    function() {
        var _a = wechat_ad_create(WeChatAdKind.Rewarded, "adunit-rewarded-2", 0, 0, 0);
        store.rewarded2 = _a;
        eq("no-fill load", wechat_ad_load(_a, fail_cb("no-fill load", 1004)), WeChatResult.Ok);
    },
    function() {
        var _e = last_event(WeChatEvent.AdError);
        check("AdError event", _e != undefined, json_stringify(ev_count));
        if (_e != undefined) eq("AdError code", _e.error_code, 1004);
        eq("show without an ad", wechat_ad_show(store.rewarded2, fail_cb("show without an ad", 1004)), WeChatResult.Ok);
    },
    function() {
        sim({ ads: "ok" });
    },
    function() {
        eq("load again", wechat_ad_load(store.rewarded2, ok_cb("load again")), WeChatResult.Ok);
    },
    function() {
        eq("closed early", wechat_ad_show(store.rewarded2, ok_cb("closed early", function(_r) { eq("closed early isEnded", _r.isEnded, false); })), WeChatResult.Ok);
    },
    function() {
        var _e = last_event(WeChatEvent.AdClose);
        check("AdClose early event", _e != undefined && !_e.isEnded, json_stringify(_e));
        eq("rewarded destroy", wechat_ad_destroy(store.rewarded2), WeChatResult.Ok);
        sim({ adEnd: 1 });
    },
    // ---- payments
    function() {
        var _o = json_stringify({ mode: "game", env: 1, offerId: "1450000000", currencyType: "CNY", platform: "android", buyQuantity: 60, zoneId: "1", outTradeNo: "test-order-0001" });
        eq("pay currency", wechat_pay_currency(_o, ok_cb("pay currency")), WeChatResult.Ok);
        eq("pay currency while busy", wechat_pay_currency(_o, fail_cb("pay busy", WeChatResult.Busy)), WeChatResult.Busy);
        eq("pay currency no offerId", wechat_pay_currency("{\"buyQuantity\":10}", fail_cb("pay no offerId", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("pay bad json", wechat_pay_currency("[1]", fail_cb("pay bad json", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("pay item missing sigs", wechat_pay_item("{\"signData\":\"{}\"}", fail_cb("pay item missing", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("pay supported", wechat_pay_is_supported(ok_cb("pay supported", function(_r) { eq("allow_pay on android", _r.data[$ "allow_pay"], true); })), WeChatResult.Ok);
    },
    function() {
        var _sign = { mode: "goods", offerId: "1450000000", buyQuantity: 1, env: 1, currencyType: "CNY", platform: "android", zoneId: "1", productId: "gem_10", goodsPrice: 100, outTradeNo: "test-order-0002" };
        eq("pay item", wechat_pay_item(json_stringify({ signData: _sign, paySig: "server-made", signature: "server-made" }), ok_cb("pay item")), WeChatResult.Ok);
    },
    function() {
        sim({ pay: "cancel" });
    },
    function() {
        var _o = json_stringify({ offerId: "1450000000", currencyType: "CNY", platform: "android", buyQuantity: 10, outTradeNo: "test-order-0003" });
        eq("pay cancelled", wechat_pay_currency(_o, fail_cb("pay cancelled", 1)), WeChatResult.Ok);
    },
    // ---- cloud storage and the open data context
    function() {
        sim({ pay: "confirm" });
        var _kv = {};
        _kv[$ "score"] = wechat_cloud_score_value(1500);
        eq("cloud set", wechat_cloud_set(json_stringify(_kv), ok_cb("cloud set")), WeChatResult.Ok);
        eq("cloud set empty", wechat_cloud_set("{}", fail_cb("cloud set empty", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        var _big = {};
        _big[$ "big"] = string_repeat("x", 1100);
        eq("cloud set too big", wechat_cloud_set(json_stringify(_big), fail_cb("cloud set too big", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("cloud set not an object", wechat_cloud_set("[1]", fail_cb("cloud set array", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        eq("cloud remove", wechat_cloud_remove("[\"old_key\"]", ok_cb("cloud remove")), WeChatResult.Ok);
        eq("cloud remove none", wechat_cloud_remove("[]", fail_cb("cloud remove none", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
    },
    function() {
        eq("open data post", wechat_open_data_post(json_stringify({ type: "friendRank", key: "score", title: "Friends" })), WeChatResult.Ok);
        eq("open data post bad json", wechat_open_data_post("nope"), WeChatResult.InvalidArgument);
        var _r = wechat_game_to_screen_rect(60, 200, 600, 800);
        eq("open data show", wechat_open_data_show(_r.x, _r.y, _r.width, _r.height), WeChatResult.Ok);
        eq("open data show bad size", wechat_open_data_show(0, 0, 0, 100), WeChatResult.InvalidArgument);
        show_debug_message("WXTEST OPENDATA SHOWN");
        step_timer = -60;   // time for the ranking to draw (the run checks its pixels)
    },
    // ---- device and UI
    function() {
        eq("clipboard set", wechat_clipboard_set("hello 微信", ok_cb("clipboard set")), WeChatResult.Ok);
        eq("modal", wechat_modal("Title", "Content", true, false, ok_cb("modal", function(_r) { check("modal confirmed", _r.confirm && !_r.cancel, json_stringify(_r)); })), WeChatResult.Ok);
        eq("modal while open", wechat_modal("Title", "Again", true, false, fail_cb("modal busy", WeChatResult.Busy)), WeChatResult.Busy);
        eq("network type", wechat_get_network_type(ok_cb("network type", function(_r) { eq("networkType", _r[$ "networkType"], "wifi"); })), WeChatResult.Ok);
        eq("load unknown subpackage", wechat_load_subpackage("no_such_package", fail_cb("load unknown subpackage", WeChatResult.Failed)), WeChatResult.Ok);
        eq("load empty subpackage name", wechat_load_subpackage("", fail_cb("load empty subpackage", WeChatResult.InvalidArgument)), WeChatResult.InvalidArgument);
        sim({ modal: "cancel", keyboard: "typed 文字" });
    },
    function() {
        eq("open data hide", wechat_open_data_hide(), WeChatResult.Ok);
        show_debug_message("WXTEST OPENDATA HIDDEN");
        check("SubpackageProgress events", seen(WeChatEvent.SubpackageProgress) >= 1, json_stringify(ev_count));
        eq("clipboard get", wechat_clipboard_get(ok_cb("clipboard get", function(_r) { eq("clipboard text", _r.data, "hello 微信"); })), WeChatResult.Ok);
        eq("modal cancelled", wechat_modal("Title", "Cancel me", true, false, ok_cb("modal cancelled", function(_r) { check("modal cancel", _r.cancel && !_r.confirm, json_stringify(_r)); })), WeChatResult.Ok);
        eq("keyboard", wechat_keyboard_show("abc", 20, false, ok_cb("keyboard", function(_r) { eq("keyboard value", _r.value, "typed 文字"); })), WeChatResult.Ok);
        eq("keyboard while open", wechat_keyboard_show("abc", 20, false, fail_cb("keyboard busy", WeChatResult.Busy)), WeChatResult.Busy);
    },
    function() {
        check("KeyboardInput event", seen(WeChatEvent.KeyboardInput) >= 1, json_stringify(ev_count));
        check("KeyboardConfirm event", seen(WeChatEvent.KeyboardConfirm) >= 1, json_stringify(ev_count));
        var _e = last_event(WeChatEvent.KeyboardComplete);
        check("KeyboardComplete event", _e != undefined && _e.value == "typed 文字", json_stringify(_e));
        store.shows = seen(WeChatEvent.Show);
        sim({ modal: "confirm", hide_show: true });
    },
    // ---- lifecycle
    function() {
        step_timer = -30;   // let the hide and show arrive
    },
    function() {
        check("Hide event", seen(WeChatEvent.Hide) >= 1, json_stringify(ev_count));
        check("Show after hide", seen(WeChatEvent.Show) > store.shows, json_stringify(ev_count));
        eq("no script Error events", seen(WeChatEvent.Error), 0);
    },
];
