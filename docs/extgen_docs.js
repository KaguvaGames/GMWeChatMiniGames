/**
 * @function_partial wechat_is_available
 * @returns {Bool}
 * @function_end
 */

/**
 * @function_partial wechat_is_simulator
 * @returns {Bool}
 * @function_end
 */

/**
 * @function_partial wechat_get_version
 * @returns {String}
 * @function_end
 */

/**
 * @function_partial wechat_last_error
 * @returns {String}
 * @function_end
 */

/**
 * @function_partial wechat_set_event_callback
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_get_system_info_json
 * @returns {String}
 * @function_end
 */

/**
 * @function_partial wechat_get_launch_options_json
 * @returns {String}
 * @function_end
 */

/**
 * @function_partial wechat_get_menu_button_rect_json
 * @returns {String}
 * @function_end
 */

/**
 * @function_partial wechat_can_i_use
 * @param {String} name
 * @returns {Bool}
 * @function_end
 */

/**
 * @function_partial wechat_call
 * @param {String} api_name
 * @param {String} options_json
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_set_fps
 * @param {Real} fps
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_set_keep_screen_on
 * @param {Bool} keep_on
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_trigger_gc
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_exit
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_login
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_check_session
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_get_setting
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_authorize
 * @param {String} scope
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_get_user_info
 * @param {String} lang
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_user_info_button_create
 * @param {Real} x
 * @param {Real} y
 * @param {Real} width
 * @param {Real} height
 * @param {String} text
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_user_info_button_show
 * @param {Real} handle
 * @param {Bool} visible
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_user_info_button_destroy
 * @param {Real} handle
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_privacy_get_setting
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_privacy_require
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_privacy_open_contract
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_share_menu_show
 * @param {Bool} with_share_ticket
 * @param {Bool} timeline
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_share_menu_hide
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_share_set_content
 * @param {String} title
 * @param {String} image_url
 * @param {String} query
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_share
 * @param {String} title
 * @param {String} image_url
 * @param {String} query
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_ad_create
 * @param {Enum.WeChatAdKind} kind
 * @param {String} ad_unit_id
 * @param {Real} x
 * @param {Real} y
 * @param {Real} width
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_ad_load
 * @param {Real} handle
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_ad_show
 * @param {Real} handle
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_ad_hide
 * @param {Real} handle
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_ad_set_position
 * @param {Real} handle
 * @param {Real} x
 * @param {Real} y
 * @param {Real} width
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_ad_destroy
 * @param {Real} handle
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_pay_currency
 * @param {String} options_json
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_pay_item
 * @param {String} options_json
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_pay_is_supported
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_cloud_set
 * @param {String} kv_json
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_cloud_remove
 * @param {String} keys_json
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_open_data_post
 * @param {String} message_json
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_open_data_show
 * @param {Real} x
 * @param {Real} y
 * @param {Real} width
 * @param {Real} height
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_open_data_hide
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_vibrate
 * @param {String} style
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_clipboard_set
 * @param {String} text
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_clipboard_get
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_toast
 * @param {String} title
 * @param {String} icon
 * @param {Real} duration_ms
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_modal
 * @param {String} title
 * @param {String} content
 * @param {Bool} show_cancel
 * @param {Bool} editable
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_loading_show
 * @param {String} title
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_loading_hide
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_keyboard_show
 * @param {String} default_value
 * @param {Real} max_length
 * @param {Bool} multiple
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_get_network_type
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @function_partial wechat_load_subpackage
 * @param {String} name
 * @param {Function} callback
 * @returns {Real}
 * @function_end
 */

/**
 * @enum_partial WeChatResult
 * @member Ok
 * @member NotWeChat
 * @member InvalidArgument
 * @member Unsupported
 * @member Busy
 * @member InvalidHandle
 * @member NotReady
 * @member Failed
 * @enum_end
 */

/**
 * @enum_partial WeChatAdKind
 * @member Rewarded
 * @member Interstitial
 * @member Banner
 * @member Custom
 * @enum_end
 */

/**
 * @enum_partial WeChatEvent
 * @member Show
 * @member Hide
 * @member ShareMenu
 * @member AudioInterruptionBegin
 * @member AudioInterruptionEnd
 * @member MemoryWarning
 * @member NetworkChange
 * @member KeyboardInput
 * @member KeyboardConfirm
 * @member KeyboardComplete
 * @member AdLoad
 * @member AdError
 * @member AdClose
 * @member AdResize
 * @member SubpackageProgress
 * @member WindowResize
 * @member Error
 * @member UserInfoButton
 * @enum_end
 */

