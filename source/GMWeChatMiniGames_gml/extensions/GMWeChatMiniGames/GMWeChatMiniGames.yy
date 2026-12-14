{
  "$GMExtension": "",
  "%Name": "GMWeChatMiniGames",
  "androidactivityinject": null,
  "androidclassname": "GMWeChatMiniGames",
  "androidcodeinjection": "",
  "androidinject": null,
  "androidmanifestinject": null,
  "androidPermissions": [],
  "androidProps": true,
  "androidsourcedir": "",
  "author": "",
  "classname": "GMWeChatMiniGames",
  "copyToTargets": -1,
  "description": "WeChat Mini Games (wx API) for GameMaker HTML5 games converted with tools/gmwx_convert.py",
  "exportToGame": true,
  "extensionVersion": "1.0.0",
  "files": [
    {
      "$GMExtensionFile": "v1",
      "%Name": "",
      "constants": [],
      "copyToTargets": 0,
      "filename": "GMWeChatMiniGames.ext",
      "final": "",
      "functions": [
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_is_available",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_is_available",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_is_available",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_is_simulator",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_is_simulator",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_is_simulator",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_version",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "__EXT_NATIVE__wechat_get_version",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_get_version",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_last_error",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "__EXT_NATIVE__wechat_last_error",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_last_error",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_set_event_callback",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_set_event_callback",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_set_event_callback",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_system_info_json",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "__EXT_NATIVE__wechat_get_system_info_json",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_get_system_info_json",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_launch_options_json",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "__EXT_NATIVE__wechat_get_launch_options_json",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_get_launch_options_json",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_menu_button_rect_json",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "__EXT_NATIVE__wechat_get_menu_button_rect_json",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_get_menu_button_rect_json",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_can_i_use",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} name\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_can_i_use",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_can_i_use",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_call",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_call",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_call",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_set_fps",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} fps\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_set_fps",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_set_fps",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_set_keep_screen_on",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} keep_on\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_set_keep_screen_on",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_set_keep_screen_on",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_trigger_gc",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_trigger_gc",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_trigger_gc",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_exit",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_exit",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_exit",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_login",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_login",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_login",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_check_session",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_check_session",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_check_session",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_get_setting",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_get_setting",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_get_setting",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_authorize",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_authorize",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_authorize",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_get_user_info",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_get_user_info",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_get_user_info",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_user_info_button_create",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_user_info_button_create",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_user_info_button_create",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_user_info_button_show",
          "argCount": 2,
          "args": [
            2,
            2
          ],
          "documentation": "@param {Real} handle\r\n@param {Real} visible\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_user_info_button_show",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_user_info_button_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_user_info_button_destroy",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} handle\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_user_info_button_destroy",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_user_info_button_destroy",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_privacy_get_setting",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_privacy_get_setting",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_privacy_get_setting",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_privacy_require",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_privacy_require",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_privacy_require",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_privacy_open_contract",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_privacy_open_contract",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_privacy_open_contract",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share_menu_show",
          "argCount": 2,
          "args": [
            2,
            2
          ],
          "documentation": "@param {Real} with_share_ticket\r\n@param {Real} timeline\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_share_menu_show",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_share_menu_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share_menu_hide",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_share_menu_hide",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_share_menu_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share_set_content",
          "argCount": 3,
          "args": [
            1,
            1,
            1
          ],
          "documentation": "@param {String} title\r\n@param {String} image_url\r\n@param {String} query\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_share_set_content",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_share_set_content",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share",
          "argCount": 3,
          "args": [
            1,
            1,
            1
          ],
          "documentation": "@param {String} title\r\n@param {String} image_url\r\n@param {String} query\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_share",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_share",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_ad_create",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_ad_create",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_ad_create",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_ad_load",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_ad_load",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_ad_load",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_ad_show",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_ad_show",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_ad_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_ad_hide",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} handle\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_ad_hide",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_ad_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_ad_set_position",
          "argCount": 4,
          "args": [
            2,
            2,
            2,
            2
          ],
          "documentation": "@param {Real} handle\r\n@param {Real} x\r\n@param {Real} y\r\n@param {Real} width\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_ad_set_position",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_ad_set_position",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_ad_destroy",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} handle\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_ad_destroy",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_ad_destroy",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_pay_currency",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_pay_currency",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_pay_currency",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_pay_item",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_pay_item",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_pay_item",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_pay_is_supported",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_pay_is_supported",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_pay_is_supported",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_cloud_set",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_cloud_set",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_cloud_set",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_cloud_remove",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_cloud_remove",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_cloud_remove",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_open_data_post",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} message_json\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_open_data_post",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_open_data_post",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_open_data_show",
          "argCount": 4,
          "args": [
            2,
            2,
            2,
            2
          ],
          "documentation": "@param {Real} x\r\n@param {Real} y\r\n@param {Real} width\r\n@param {Real} height\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_open_data_show",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_open_data_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_open_data_hide",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_open_data_hide",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_open_data_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_vibrate",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} style\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_vibrate",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_vibrate",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_clipboard_set",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_clipboard_set",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_clipboard_set",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_clipboard_get",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_clipboard_get",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_clipboard_get",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_toast",
          "argCount": 3,
          "args": [
            1,
            1,
            2
          ],
          "documentation": "@param {String} title\r\n@param {String} icon\r\n@param {Real} duration_ms\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_toast",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_toast",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_modal",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_modal",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_modal",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_loading_show",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} title\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_loading_show",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_loading_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_loading_hide",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_loading_hide",
          "help": "",
          "hidden": false,
          "kind": 4,
          "name": "wechat_loading_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_keyboard_show",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_keyboard_show",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_keyboard_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_get_network_type",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_get_network_type",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_get_network_type",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_load_subpackage",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "__EXT_NATIVE__wechat_load_subpackage",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__wechat_load_subpackage",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__GMWeChatMiniGames_invocation_handler",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _buffer_ptr\r\n@param {Real} _buffer_size",
          "externalName": "__EXT_NATIVE__GMWeChatMiniGames_invocation_handler",
          "help": "",
          "hidden": true,
          "kind": 4,
          "name": "__GMWeChatMiniGames_invocation_handler",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        }
      ],
      "init": "",
      "kind": 4,
      "name": "",
      "origname": "",
      "ProxyFiles": [],
      "resourceType": "GMExtensionFile",
      "resourceVersion": "2.0",
      "uncompress": false,
      "usesRunnerInterface": false
    },
    {
      "$GMExtensionFile": "v1",
      "%Name": "",
      "constants": [],
      "copyToTargets": 32,
      "filename": "GMWeChatMiniGames.js",
      "final": "",
      "functions": [
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_is_available",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_is_available",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_is_available",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_is_simulator",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_is_simulator",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_is_simulator",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_version",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "gmwx_js_wechat_get_version",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_get_version",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_last_error",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "gmwx_js_wechat_last_error",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_last_error",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_set_event_callback",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_set_event_callback",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_set_event_callback",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_system_info_json",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "gmwx_js_wechat_get_system_info_json",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_get_system_info_json",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_launch_options_json",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "gmwx_js_wechat_get_launch_options_json",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_get_launch_options_json",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_get_menu_button_rect_json",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {String}",
          "externalName": "gmwx_js_wechat_get_menu_button_rect_json",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_get_menu_button_rect_json",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 1
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_can_i_use",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} name\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_can_i_use",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_can_i_use",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_call",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_call",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_call",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_set_fps",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} fps\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_set_fps",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_set_fps",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_set_keep_screen_on",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} keep_on\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_set_keep_screen_on",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_set_keep_screen_on",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_trigger_gc",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_trigger_gc",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_trigger_gc",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_exit",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_exit",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_exit",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_login",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_login",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_login",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_check_session",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_check_session",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_check_session",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_get_setting",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_get_setting",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_get_setting",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_authorize",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_authorize",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_authorize",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_get_user_info",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_get_user_info",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_get_user_info",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_user_info_button_create",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_user_info_button_create",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_user_info_button_create",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_user_info_button_show",
          "argCount": 2,
          "args": [
            2,
            2
          ],
          "documentation": "@param {Real} handle\r\n@param {Real} visible\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_user_info_button_show",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_user_info_button_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_user_info_button_destroy",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} handle\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_user_info_button_destroy",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_user_info_button_destroy",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_privacy_get_setting",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_privacy_get_setting",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_privacy_get_setting",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_privacy_require",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_privacy_require",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_privacy_require",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_privacy_open_contract",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_privacy_open_contract",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_privacy_open_contract",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share_menu_show",
          "argCount": 2,
          "args": [
            2,
            2
          ],
          "documentation": "@param {Real} with_share_ticket\r\n@param {Real} timeline\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_share_menu_show",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_share_menu_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share_menu_hide",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_share_menu_hide",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_share_menu_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share_set_content",
          "argCount": 3,
          "args": [
            1,
            1,
            1
          ],
          "documentation": "@param {String} title\r\n@param {String} image_url\r\n@param {String} query\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_share_set_content",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_share_set_content",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_share",
          "argCount": 3,
          "args": [
            1,
            1,
            1
          ],
          "documentation": "@param {String} title\r\n@param {String} image_url\r\n@param {String} query\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_share",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_share",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_ad_create",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_ad_create",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_ad_create",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_ad_load",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_ad_load",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_ad_load",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_ad_show",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_ad_show",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_ad_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_ad_hide",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} handle\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_ad_hide",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_ad_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_ad_set_position",
          "argCount": 4,
          "args": [
            2,
            2,
            2,
            2
          ],
          "documentation": "@param {Real} handle\r\n@param {Real} x\r\n@param {Real} y\r\n@param {Real} width\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_ad_set_position",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_ad_set_position",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_ad_destroy",
          "argCount": 1,
          "args": [
            2
          ],
          "documentation": "@param {Real} handle\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_ad_destroy",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_ad_destroy",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_pay_currency",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_pay_currency",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_pay_currency",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_pay_item",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_pay_item",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_pay_item",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_pay_is_supported",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_pay_is_supported",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_pay_is_supported",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_cloud_set",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_cloud_set",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_cloud_set",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_cloud_remove",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_cloud_remove",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_cloud_remove",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_open_data_post",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} message_json\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_open_data_post",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_open_data_post",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_open_data_show",
          "argCount": 4,
          "args": [
            2,
            2,
            2,
            2
          ],
          "documentation": "@param {Real} x\r\n@param {Real} y\r\n@param {Real} width\r\n@param {Real} height\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_open_data_show",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_open_data_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_open_data_hide",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_open_data_hide",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_open_data_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_vibrate",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} style\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_vibrate",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_vibrate",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_clipboard_set",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_clipboard_set",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_clipboard_set",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_clipboard_get",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_clipboard_get",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_clipboard_get",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_toast",
          "argCount": 3,
          "args": [
            1,
            1,
            2
          ],
          "documentation": "@param {String} title\r\n@param {String} icon\r\n@param {Real} duration_ms\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_toast",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_toast",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_modal",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_modal",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_modal",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_loading_show",
          "argCount": 1,
          "args": [
            1
          ],
          "documentation": "@param {String} title\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_loading_show",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_loading_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "wechat_loading_hide",
          "argCount": 0,
          "args": [],
          "documentation": "@returns {Real}",
          "externalName": "gmwx_js_wechat_loading_hide",
          "help": "",
          "hidden": false,
          "kind": 5,
          "name": "wechat_loading_hide",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_keyboard_show",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_keyboard_show",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_keyboard_show",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_get_network_type",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_get_network_type",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_get_network_type",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__wechat_load_subpackage",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _arg_buffer\r\n@param {Real} _arg_buffer_length\r\n@returns {Real}",
          "externalName": "gmwx_js_wechat_load_subpackage",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__wechat_load_subpackage",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        },
        {
          "$GMExtensionFunction": "",
          "%Name": "__GMWeChatMiniGames_invocation_handler",
          "argCount": 2,
          "args": [
            1,
            2
          ],
          "documentation": "@param {Pointer} _buffer_ptr\r\n@param {Real} _buffer_size",
          "externalName": "gmwx_js_GMWeChatMiniGames_invocation_handler",
          "help": "",
          "hidden": true,
          "kind": 5,
          "name": "__GMWeChatMiniGames_invocation_handler",
          "resourceType": "GMExtensionFunction",
          "resourceVersion": "2.0",
          "returnType": 2
        }
      ],
      "init": "gmwx_js_ext_init",
      "kind": 5,
      "name": "",
      "origname": "",
      "ProxyFiles": [],
      "resourceType": "GMExtensionFile",
      "resourceVersion": "2.0",
      "uncompress": false,
      "usesRunnerInterface": false
    }
  ],
  "gradleinject": null,
  "hasConvertedCodeInjection": true,
  "helpfile": "",
  "HTML5CodeInjection": "",
  "html5Props": true,
  "IncludedResources": [],
  "installdir": "",
  "iosCocoaPodDependencies": "",
  "iosCocoaPods": "",
  "ioscodeinjection": "",
  "iosdelegatename": "",
  "iosplistinject": "",
  "iosProps": true,
  "iosSystemFrameworkEntries": [],
  "iosThirdPartyFrameworkEntries": [],
  "license": "MIT",
  "maccompilerflags": "",
  "maclinkerflags": "",
  "macsourcedir": "",
  "name": "GMWeChatMiniGames",
  "options": [],
  "optionsFile": "options.json",
  "packageId": "",
  "parent": {
    "name": "GMWeChatMiniGames",
    "path": "folders/GMWeChatMiniGames.yy"
  },
  "productId": "",
  "resourceType": "GMExtension",
  "resourceVersion": "2.0",
  "sourcedir": "",
  "supportedTargets": -1,
  "tvosclassname": null,
  "tvosCocoaPodDependencies": "",
  "tvosCocoaPods": "",
  "tvoscodeinjection": "",
  "tvosdelegatename": null,
  "tvosmaccompilerflags": "",
  "tvosmaclinkerflags": "",
  "tvosplistinject": null,
  "tvosProps": false,
  "tvosSystemFrameworkEntries": [],
  "tvosThirdPartyFrameworkEntries": []
}