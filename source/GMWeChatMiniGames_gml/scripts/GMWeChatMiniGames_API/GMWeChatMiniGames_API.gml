// ##### extgen :: Auto-generated file do not edit!! #####

// #####################################################################
// # Macros
// #####################################################################

// #####################################################################
// # Enums
// #####################################################################

enum WeChatResult
{
    Ok = 0,
    NotWeChat = -1,
    InvalidArgument = -2,
    Unsupported = -3,
    Busy = -4,
    InvalidHandle = -5,
    NotReady = -6,
    Failed = -7
}

enum WeChatAdKind
{
    Rewarded = 0,
    Interstitial = 1,
    Banner = 2,
    Custom = 3
}

enum WeChatEvent
{
    Show = 0,
    Hide = 1,
    ShareMenu = 2,
    AudioInterruptionBegin = 3,
    AudioInterruptionEnd = 4,
    MemoryWarning = 5,
    NetworkChange = 6,
    KeyboardInput = 7,
    KeyboardConfirm = 8,
    KeyboardComplete = 9,
    AdLoad = 10,
    AdError = 11,
    AdClose = 12,
    AdResize = 13,
    SubpackageProgress = 14,
    WindowResize = 15,
    Error = 16,
    UserInfoButton = 17
}

// #####################################################################
// # Constructors
// #####################################################################

// #####################################################################
// # Codecs
// #####################################################################

// #####################################################################
// # Functions
// #####################################################################

// Skipping function wechat_is_available (no wrapper is required)


// Skipping function wechat_is_simulator (no wrapper is required)


// Skipping function wechat_get_version (no wrapper is required)


// Skipping function wechat_last_error (no wrapper is required)


/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_set_event_callback(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_set_event_callback(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_get_system_info_json (no wrapper is required)


// Skipping function wechat_get_launch_options_json (no wrapper is required)


// Skipping function wechat_get_menu_button_rect_json (no wrapper is required)


// Skipping function wechat_can_i_use (no wrapper is required)


/**
 * @param {String} _api_name
 * @param {String} _options_json
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_call(_api_name, _options_json, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _api_name, type: String
    if (!is_string(_api_name)) show_error($"{_GMFUNCTION_} :: _api_name expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_api_name));
    buffer_write(__args_buffer__, buffer_string, _api_name);

    // param: _options_json, type: String
    if (!is_string(_options_json)) show_error($"{_GMFUNCTION_} :: _options_json expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_options_json));
    buffer_write(__args_buffer__, buffer_string, _options_json);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_call(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_set_fps (no wrapper is required)


// Skipping function wechat_set_keep_screen_on (no wrapper is required)


// Skipping function wechat_trigger_gc (no wrapper is required)


// Skipping function wechat_exit (no wrapper is required)


/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_login(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_login(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_check_session(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_check_session(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_get_setting(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_get_setting(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {String} _scope
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_authorize(_scope, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _scope, type: String
    if (!is_string(_scope)) show_error($"{_GMFUNCTION_} :: _scope expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_scope));
    buffer_write(__args_buffer__, buffer_string, _scope);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_authorize(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {String} _lang
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_get_user_info(_lang, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _lang, type: String
    if (!is_string(_lang)) show_error($"{_GMFUNCTION_} :: _lang expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_lang));
    buffer_write(__args_buffer__, buffer_string, _lang);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_get_user_info(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Real} _x
 * @param {Real} _y
 * @param {Real} _width
 * @param {Real} _height
 * @param {String} _text
 * @returns {Real}
 */
function wechat_user_info_button_create(_x, _y, _width, _height, _text)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _x, type: Float64
    if (!is_numeric(_x)) show_error($"{_GMFUNCTION_} :: _x expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _x);

    // param: _y, type: Float64
    if (!is_numeric(_y)) show_error($"{_GMFUNCTION_} :: _y expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _y);

    // param: _width, type: Float64
    if (!is_numeric(_width)) show_error($"{_GMFUNCTION_} :: _width expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _width);

    // param: _height, type: Float64
    if (!is_numeric(_height)) show_error($"{_GMFUNCTION_} :: _height expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _height);

    // param: _text, type: String
    if (!is_string(_text)) show_error($"{_GMFUNCTION_} :: _text expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_text));
    buffer_write(__args_buffer__, buffer_string, _text);

    var __return_value__ = __wechat_user_info_button_create(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_user_info_button_show (no wrapper is required)


// Skipping function wechat_user_info_button_destroy (no wrapper is required)


/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_privacy_get_setting(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_privacy_get_setting(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_privacy_require(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_privacy_require(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_privacy_open_contract(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_privacy_open_contract(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_share_menu_show (no wrapper is required)


// Skipping function wechat_share_menu_hide (no wrapper is required)


// Skipping function wechat_share_set_content (no wrapper is required)


// Skipping function wechat_share (no wrapper is required)


/**
 * @param {Enum.WeChatAdKind} _kind
 * @param {String} _ad_unit_id
 * @param {Real} _x
 * @param {Real} _y
 * @param {Real} _width
 * @returns {Real}
 */
function wechat_ad_create(_kind, _ad_unit_id, _x, _y, _width)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _kind, type: enum WeChatAdKind

    if (!is_numeric(_kind)) show_error($"{_GMFUNCTION_} :: _kind expected number", true);
    buffer_write(__args_buffer__, buffer_s32, _kind);

    // param: _ad_unit_id, type: String
    if (!is_string(_ad_unit_id)) show_error($"{_GMFUNCTION_} :: _ad_unit_id expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_ad_unit_id));
    buffer_write(__args_buffer__, buffer_string, _ad_unit_id);

    // param: _x, type: Float64
    if (!is_numeric(_x)) show_error($"{_GMFUNCTION_} :: _x expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _x);

    // param: _y, type: Float64
    if (!is_numeric(_y)) show_error($"{_GMFUNCTION_} :: _y expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _y);

    // param: _width, type: Float64
    if (!is_numeric(_width)) show_error($"{_GMFUNCTION_} :: _width expected number", true);
    buffer_write(__args_buffer__, buffer_f64, _width);

    var __return_value__ = __wechat_ad_create(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Real} _handle
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_ad_load(_handle, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _handle, type: Int32
    if (!is_numeric(_handle)) show_error($"{_GMFUNCTION_} :: _handle expected number", true);
    buffer_write(__args_buffer__, buffer_s32, _handle);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_ad_load(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Real} _handle
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_ad_show(_handle, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _handle, type: Int32
    if (!is_numeric(_handle)) show_error($"{_GMFUNCTION_} :: _handle expected number", true);
    buffer_write(__args_buffer__, buffer_s32, _handle);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_ad_show(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_ad_hide (no wrapper is required)


// Skipping function wechat_ad_set_position (no wrapper is required)


// Skipping function wechat_ad_destroy (no wrapper is required)


/**
 * @param {String} _options_json
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_pay_currency(_options_json, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _options_json, type: String
    if (!is_string(_options_json)) show_error($"{_GMFUNCTION_} :: _options_json expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_options_json));
    buffer_write(__args_buffer__, buffer_string, _options_json);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_pay_currency(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {String} _options_json
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_pay_item(_options_json, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _options_json, type: String
    if (!is_string(_options_json)) show_error($"{_GMFUNCTION_} :: _options_json expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_options_json));
    buffer_write(__args_buffer__, buffer_string, _options_json);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_pay_item(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_pay_is_supported(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_pay_is_supported(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {String} _kv_json
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_cloud_set(_kv_json, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _kv_json, type: String
    if (!is_string(_kv_json)) show_error($"{_GMFUNCTION_} :: _kv_json expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_kv_json));
    buffer_write(__args_buffer__, buffer_string, _kv_json);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_cloud_set(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {String} _keys_json
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_cloud_remove(_keys_json, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _keys_json, type: String
    if (!is_string(_keys_json)) show_error($"{_GMFUNCTION_} :: _keys_json expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_keys_json));
    buffer_write(__args_buffer__, buffer_string, _keys_json);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_cloud_remove(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_open_data_post (no wrapper is required)


// Skipping function wechat_open_data_show (no wrapper is required)


// Skipping function wechat_open_data_hide (no wrapper is required)


// Skipping function wechat_vibrate (no wrapper is required)


/**
 * @param {String} _text
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_clipboard_set(_text, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _text, type: String
    if (!is_string(_text)) show_error($"{_GMFUNCTION_} :: _text expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_text));
    buffer_write(__args_buffer__, buffer_string, _text);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_clipboard_set(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_clipboard_get(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_clipboard_get(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_toast (no wrapper is required)


/**
 * @param {String} _title
 * @param {String} _content
 * @param {Bool} _show_cancel
 * @param {Bool} _editable
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_modal(_title, _content, _show_cancel, _editable, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _title, type: String
    if (!is_string(_title)) show_error($"{_GMFUNCTION_} :: _title expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_title));
    buffer_write(__args_buffer__, buffer_string, _title);

    // param: _content, type: String
    if (!is_string(_content)) show_error($"{_GMFUNCTION_} :: _content expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_content));
    buffer_write(__args_buffer__, buffer_string, _content);

    // param: _show_cancel, type: Bool
    if (!is_bool(_show_cancel)) show_error($"{_GMFUNCTION_} :: _show_cancel expected bool", true);
    buffer_write(__args_buffer__, buffer_bool, _show_cancel);

    // param: _editable, type: Bool
    if (!is_bool(_editable)) show_error($"{_GMFUNCTION_} :: _editable expected bool", true);
    buffer_write(__args_buffer__, buffer_bool, _editable);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_modal(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

// Skipping function wechat_loading_show (no wrapper is required)


// Skipping function wechat_loading_hide (no wrapper is required)


/**
 * @param {String} _default_value
 * @param {Real} _max_length
 * @param {Bool} _multiple
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_keyboard_show(_default_value, _max_length, _multiple, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _default_value, type: String
    if (!is_string(_default_value)) show_error($"{_GMFUNCTION_} :: _default_value expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_default_value));
    buffer_write(__args_buffer__, buffer_string, _default_value);

    // param: _max_length, type: Int32
    if (!is_numeric(_max_length)) show_error($"{_GMFUNCTION_} :: _max_length expected number", true);
    buffer_write(__args_buffer__, buffer_s32, _max_length);

    // param: _multiple, type: Bool
    if (!is_bool(_multiple)) show_error($"{_GMFUNCTION_} :: _multiple expected bool", true);
    buffer_write(__args_buffer__, buffer_bool, _multiple);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_keyboard_show(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_get_network_type(_callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_get_network_type(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/**
 * @param {String} _name
 * @param {Function} _callback
 * @returns {Real}
 */
function wechat_load_subpackage(_name, _callback)
{
    var __available__ = __GMWeChatMiniGames_is_available();
    if (!__available__) return;

    var __dispatcher__ = __GMWeChatMiniGames_get_dispatcher();

    var __args_buffer__ = __ext_core_get_args_buffer();

    // param: _name, type: String
    if (!is_string(_name)) show_error($"{_GMFUNCTION_} :: _name expected string", true);
    buffer_write(__args_buffer__, buffer_u32, string_byte_length(_name));
    buffer_write(__args_buffer__, buffer_string, _name);

    // param: _callback, type: Function
    if (!is_callable(_callback)) show_error($"{_GMFUNCTION_} :: _callback expected callable type", true);
    var _callback_handle = __ext_core_function_register(_callback, __dispatcher__);
    buffer_write(__args_buffer__, buffer_u64, _callback_handle);

    var __return_value__ = __wechat_load_subpackage(buffer_get_address(__args_buffer__), buffer_tell(__args_buffer__));

    return __return_value__;
}

/// @ignore
function __GMWeChatMiniGames_get_decoders()
{
    static __decoders__ = [];
    return __decoders__;
}
/// @ignore
function __GMWeChatMiniGames_get_dispatcher()
{
    static __dispatcher__ = new __GMNativeFunctionDispatcher(__GMWeChatMiniGames_invocation_handler, __GMWeChatMiniGames_get_decoders());
    return __dispatcher__;
}
/// @ignore
function __GMWeChatMiniGames_is_available()
{
    static __available__ = extension_exists("GMWeChatMiniGames");
    return __available__;
}
// #####################################################################
// # Exports
// #####################################################################

#export WeChatResult, WeChatAdKind, WeChatEvent, wechat_set_event_callback, wechat_call, wechat_login, wechat_check_session, wechat_get_setting, wechat_authorize, wechat_get_user_info, wechat_user_info_button_create, wechat_privacy_get_setting, wechat_privacy_require, wechat_privacy_open_contract, wechat_ad_create, wechat_ad_load, wechat_ad_show, wechat_pay_currency, wechat_pay_item, wechat_pay_is_supported, wechat_cloud_set, wechat_cloud_remove, wechat_clipboard_set, wechat_clipboard_get, wechat_modal, wechat_keyboard_show, wechat_get_network_type, wechat_load_subpackage
