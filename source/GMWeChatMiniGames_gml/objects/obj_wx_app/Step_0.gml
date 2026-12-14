frames++;
for (var i = 0; i < array_length(balls); i++) {
    var b = balls[i];
    b.x += b.vx; b.y += b.vy;
    if (b.x < 0 || b.x > room_width) b.vx = -b.vx;
    if (b.y < 0 || b.y > room_height) b.vy = -b.vy;
}
if (mouse_check_button_pressed(mb_left)) {
    taps++;
    audio_play_sound(snd_wx_tap, 1, false);
    array_push(balls, { x: mouse_x, y: mouse_y, vx: random_range(-6, 6), vy: random_range(-6, 6), s: 0.5 });
    if (taps > best_taps) {
        best_taps = taps;
        ini_open("wxsample.ini"); ini_write_real("stats", "best_taps", best_taps); ini_close();
    }
    show_debug_message("WXSAMPLE tap " + string(taps) + " at " + string(mouse_x) + "," + string(mouse_y) + " playing=" + string(audio_is_playing(snd_wx_tap)));
}
if (frames == 120) {
    show_debug_message("WXSAMPLE frame120 random_changes=" + string(random(1) != r1) + " fps=" + string(fps) + " surface=" + string(surface_exists(surf)) + " display=" + string(display_get_width()) + "x" + string(display_get_height()) + " window=" + string(window_get_width()) + "x" + string(window_get_height()));
}
