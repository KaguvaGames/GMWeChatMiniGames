/// Sample game used to prove the HTML5 -> WeChat Mini Game conversion: sprites, text, touch, sound, save, surfaces.
random_set_seed(current_time);  // seed once; never randomise() later (KNOWN web trap)
taps = 0;
balls = [];
for (var i = 0; i < 12; i++) {
    array_push(balls, { x: random(room_width), y: random(room_height), vx: random_range(-4, 4), vy: random_range(-4, 4), s: random_range(0.4, 1.0) });
}
ini_open("wxsample.ini");
runs = ini_read_real("stats", "runs", 0) + 1;
best_taps = ini_read_real("stats", "best_taps", 0);
ini_write_real("stats", "runs", runs);
ini_close();
surf = -1;
frames = 0;
show_debug_message("WXSAMPLE boot runs=" + string(runs) + " best=" + string(best_taps) + " os_browser=" + string(os_browser) + " room=" + string(room_width) + "x" + string(room_height));
r1 = random(1);
