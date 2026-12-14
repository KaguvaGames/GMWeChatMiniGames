// Runs a WeChat Mini Game folder in wxsim inside headless Edge and checks it.
//   node tools/wxsim/run.mjs <mini game folder> <out folder> <steps.json> [sim url params, e.g. "platform=ios&ads=fail"]
//   env: WXSIM_PORT (http, default 8790), WXSIM_CDP (DevTools port, default 9457), WXSIM_HEADED=1 (show the browser)
// Steps (in order, one action per step; "name" labels checks):
//   {"wait": ms}                        {"tap": [x, y], "hold": ms}   (CSS px in the game screen)
//   {"key": "Space", "code": "Space"}   {"hide": true} / {"show": true} / {"menuShare": true}
//   {"shot": "name"}                    screenshot of the page -> <out>/name.png
//   {"eval": "js"}                      page expression (window.wxsim: logs, stats, ui, cmd(), tap()...), logged
//   {"cmd": ["calls", 50]}              a worker hook (calls, count, storage, files, evalTest, probe, gml...), logged
//   {"expect": "js", "match": "regex", "name": "..."}           a check now
//   {"waitFor": "js", "match": "regex", "timeout": ms, "name": "..."}   a check that may take a while
//   {"reload": true}                    reload the page (storage persists: same namespace)
// Writes <out>/console.txt and <out>/results.json; exit code 1 if a check failed.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [game, out, stepsFile, params = ''] = process.argv.slice(2);
const steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8'));
fs.mkdirSync(out, { recursive: true });
const port = Number(process.env.WXSIM_PORT || 8790), cdp = Number(process.env.WXSIM_CDP || 9457);
const server = spawn('python', [path.join(here, 'serve.py'), game, String(port)], { stdio: 'ignore' });
const profile = path.join(out, 'profile');
fs.rmSync(profile, { recursive: true, force: true });
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  ...(process.env.WXSIM_HEADED ? [] : ['--headless=new']), `--remote-debugging-port=${cdp}`, `--user-data-dir=${profile}`, '--no-first-run',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio',
  '--window-size=1000,1000', 'about:blank'], { stdio: 'ignore' });
const t0 = Date.now();
const stamp = () => ((Date.now() - t0) / 1000).toFixed(2).padStart(7) + 's ';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const logs = [], results = [];
let failed = 0;
function done(code) {
  fs.writeFileSync(path.join(out, 'console.txt'), logs.join('\n') + '\n');
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ params, results, failed }, null, 1));
  console.log(`wxsim: ${results.filter((r) => r.ok).length} passed, ${failed} failed -> ${out}`);
  for (const c of [edge, server]) {   // the whole tree: Edge leaves child processes that keep the DevTools port
    try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' }); else c.kill(); } catch {}
  }
  setTimeout(() => process.exit(code), 300);
}
let target;
for (let i = 0; i < 600 && !target; i++) {   // Edge can take a minute to start on a busy machine
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${cdp}/json`)).json()).find((t) => t.type === 'page'); } catch {}
}
if (!target) { logs.push('no browser on the DevTools port ' + cdp); done(2); await new Promise(() => {}); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.consoleAPICalled') logs.push(`${stamp()}[${msg.params.type}] ` + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
  if (msg.method === 'Runtime.exceptionThrown') logs.push('[exception] ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) return { error: r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text };
  return { value: r.result?.result?.value };
};
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 1000, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/game.json`); break; } catch { await sleep(100); } }
const url = `http://127.0.0.1:${port}/__sim/sim.html?ns=run&${params}`;
await send('Page.navigate', { url });
await sleep(500);
const str = (v) => (typeof v === 'string' ? v : JSON.stringify(v));
for (const s of steps) {
  if (s.wait) await sleep(s.wait);
  if (s.tap) await evaluate(`wxsim.tap(${s.tap[0]}, ${s.tap[1]}, ${s.hold || 150})`);
  if (s.key) await evaluate(`wxsim.key(${JSON.stringify(s.key)}, ${JSON.stringify(s.code || s.key)}, ${s.hold || 150})`);
  if (s.hide) await evaluate('wxsim.hide()');
  if (s.show) await evaluate('wxsim.show()');
  if (s.menuShare) await evaluate('wxsim.menuShare(false)');
  if (s.reload) { await send('Page.reload', {}); await sleep(800); }
  if (s.shot) {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(out, s.shot + '.png'), Buffer.from(r.result.data, 'base64'));
  }
  if (s.eval) { const r = await evaluate(s.eval); logs.push('[eval] ' + s.eval + ' => ' + str(r.error || r.value)); }
  if (s.cmd) { const r = await evaluate(`wxsim.cmd(${s.cmd.map((a) => JSON.stringify(a)).join(',')})`); logs.push('[cmd] ' + s.cmd[0] + ' => ' + str(r.error || r.value)); }
  if (s.expect || s.waitFor) {
    const expr = s.expect || s.waitFor, re = new RegExp(s.match || '.');
    const until = Date.now() + (s.waitFor ? (s.timeout || 20000) : 0);
    let r, okk = false;
    do {
      r = await evaluate(expr);
      okk = !r.error && re.test(str(r.value));
      if (!okk && Date.now() < until) await sleep(250);
    } while (!okk && Date.now() < until);
    const got = str(r.error || r.value);
    results.push({ name: s.name || expr, ok: okk, got: got && got.slice(0, 400) });
    if (!okk) failed++;
    logs.push(`[check] ${okk ? 'PASS' : 'FAIL'} ${s.name || expr} :: ${got && got.slice(0, 300)}`);
    console.log(`${okk ? 'PASS' : 'FAIL'} ${s.name || expr}${okk ? '' : ' :: ' + (got && got.slice(0, 200))}`);
  }
}
done(failed ? 1 : 0);
