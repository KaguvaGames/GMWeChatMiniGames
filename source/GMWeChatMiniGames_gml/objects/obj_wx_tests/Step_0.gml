// Run the steps one after another
if (end_wait >= 0)
{
    end_wait--;
    if (end_wait == 0)
    {
        var _bad = 0;
        for (var _i = 0; _i < array_length(expected); _i++)
        {
            var _n = calls[$ expected[_i]] ?? 0;
            if (_n != 1) { _bad++; check("callback '" + expected[_i] + "' ran once", false, "ran " + string(_n) + " times"); }
        }
        check($"all {array_length(expected)} callbacks ran exactly once", _bad == 0);
        emit($"WXTEST DONE pass={passes} fail={fails}");
        end_wait = -1;
        step = 999999;
    }
    exit;
}
if (step >= array_length(steps)) exit;
if (step_timer < 0) { step_timer++; exit; }   // a step asked for a pause
if (step >= 0 && waiting > 0 && step_timer < 300) { step_timer++; exit; }
if (step >= 0 && waiting > 0) { check($"step {step} callbacks arrived", false, $"{waiting} still missing"); waiting = 0; }
step++;
step_timer = 0;
if (step < array_length(steps))
{
    emit($"-- step {step}");
    try { method(self, steps[step])(); }
    catch (_e) { check($"step {step} ran", false, string(_e.message)); }
}
else
{
    end_wait = 30;   // late or duplicate callbacks
}
