if (!surface_exists(surf)) surf = surface_create(256, 64);
surface_set_target(surf);
draw_clear_alpha(c_black, 0.4);
draw_set_colour(c_yellow);
draw_text(8, 8, "surface ok " + string(frames));
surface_reset_target();

for (var i = 0; i < array_length(balls); i++) {
    var b = balls[i];
    draw_sprite_ext(spr_wx_logo, 0, b.x, b.y, b.s, b.s, frames + i * 30, c_white, 1);
}
draw_set_colour(c_white);
draw_text(24, 24, "GameMaker on WeChat\ntaps " + string(taps) + "  best " + string(best_taps) + "  runs " + string(runs) + "\nfps " + string(fps));
draw_surface(surf, 24, 120);
