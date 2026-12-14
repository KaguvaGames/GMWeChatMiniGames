if (!variable_instance_exists(id, "lines")) exit;
draw_set_colour(c_white);
draw_set_halign(fa_left);
draw_set_valign(fa_top);
draw_text(16, 16, $"GMWeChatMiniGames autotest  pass {passes}  fail {fails}");
for (var _i = 0; _i < array_length(lines); _i++) draw_text(16, 48 + _i * 24, lines[_i]);
