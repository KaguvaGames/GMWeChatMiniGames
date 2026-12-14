// GMWeChatMiniGames on HTML5: two fixes for extgen's ExtensionCore in the web runner. This script is part of the extension
// (keep it with GMWeChatMiniGames_API when you copy the extension into a game). Its code runs once at game start.
//
// 1) GMWeChatMiniGames_API hands the extension function __GMWeChatMiniGames_invocation_handler to ExtensionCore's callback
//    dispatcher as a value. The HTML5 compiler turns an extension function used as a value into a variable lookup on
//    `self`, so the dispatcher got undefined and every callback failed ("unable to call function undefined").
//    The dispatcher is a static made on first use: making it here, inside a struct that has a field of that name
//    holding a real function, gives it a callable handler.
// 2) buffer_read(buffer_string) on HTML5 stops at the buffer's used size, and bytes written by the extension's
//    JavaScript don't move it: strings in callback results would read "". Filling the shared buffers once makes their
//    used size their full size.
// (A third fix, unique callback handles in a browser, is in ExtensionCore_api: tools/patch_extcore_web.pl.)
if (os_browser != browser_not_a_browser && extension_exists("GMWeChatMiniGames"))
{
    with ({ __GMWeChatMiniGames_invocation_handler: function(_address, _size) { return __GMWeChatMiniGames_invocation_handler(_address, _size); } })
    {
        __GMWeChatMiniGames_get_dispatcher();
    }
    var _ret = __ext_core_get_ret_buffer();
    buffer_fill(_ret, 0, buffer_u8, 0, buffer_get_size(_ret));
    var _async = __ext_core_get_async_buffer();
    buffer_fill(_async, 0, buffer_u8, 0, buffer_get_size(_async));
}
