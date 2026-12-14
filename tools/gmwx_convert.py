"""gmwx_convert.py - turn a GameMaker HTML5 export into a WeChat Mini Game project folder.

    python tools/gmwx_convert.py <html5 zip or folder> <out folder> [options]

Options:
  --appid ID              WeChat AppID (default: touristappid, the DevTools test id; a real one comes from your account)
  --name NAME             project name for WeChat DevTools (default: the HTML5 page title)
  --orientation o         portrait | landscape (default: from the canvas size)
  --project DIR           the GameMaker project folder: lets the tool check whether Yoga (flexpanel_*, UI layers) is used
  --yoga mode             auto | strip | keep (default auto: strip when --project shows no flexpanel/UI layers, else keep)
  --keep-ogg              keep .ogg next to .mp3 (WeChat on iOS cannot decode Ogg Vorbis; the adapter picks mp3)
  --cdn URL               serve sounds (and any file over --cdn-min KB) from URL: they are copied to <out>_cdn/ for you to
                          upload; the domain must be in your account's "downloadFile/request legal domains"
  --cdn-min KB            size threshold for --cdn (default 256)
  --main-limit MB         main package limit (default 4)
  --total-limit MB        all packages together (default 30)
  --open-data DIR         copy an open data context folder (e.g. the extension's opendata template) and register it
  --lib-version V         base library version for project.config.json (default 3.5.0)
  --loading-text TEXT     text of the native loading toast while start-up subpackages download
  --fit MODE              letterbox (default: the game keeps its aspect ratio, bars around it) | stretch

What it does (each step is reported; a runner pattern that is not found is an error, never a silent skip):
  1. reads index.html: the <canvas> size, the scripts in order, the inline start-up code;
  2. builds gmwx/gamemaker.js: every local script concatenated into one module (WeChat's require() gives each file its
     own scope, so the runner and extension files must share one), with eval() of extension init names replaced by a
     name table, Yoga's WebAssembly stripped or routed to WXWebAssembly, and gml_Script_* / extension functions
     exported to GameGlobal for asset_get_index and name lookups;
  3. copies html5game/ without what WeChat cannot use (index.html, favicon, splash, audio worklet, .ogg with an .mp3
     twin), renaming file types a WeChat package may not accept;
  4. moves assets into subpackages (loaded before GameMaker starts) or to a CDN when the main package is too big;
  5. writes game.js, game.json, project.config.json, gmwx/config.js and the adapter; prints the size report.
"""
import argparse, base64, io, json, os, re, shutil, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ADAPTER = os.path.join(ROOT, 'adapter', 'gmwx_adapter.js')
# File types a WeChat code package takes as-is (others are renamed with .bin and mapped by the adapter).
SAFE_EXT = {'.js', '.json', '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.svg', '.mp3', '.m4a', '.aac', '.wav',
            '.ogg', '.silk', '.mp4', '.txt', '.bin', '.ttf', '.otf', '.woff', '.wasm', '.br', '.atlas', '.fnt', '.plist',
            '.csv', '.xml', '.ini', '.astc', '.pkm', '.dds', '.ktx', '.unity3d', '.cer', '.obj', '.dae', '.fbx', '.mtl'}
SOUND_EXT = {'.mp3', '.ogg', '.m4a', '.aac', '.wav'}
MB = 1024 * 1024


class ConvertError(Exception):
    pass


def log(msg):
    print('gmwx: ' + msg)


def read_input(src):
    """{relative path: bytes} of the HTML5 export (zip or folder)."""
    files = {}
    if os.path.isfile(src) and src.lower().endswith('.zip'):
        with zipfile.ZipFile(src) as z:
            for n in z.namelist():
                if not n.endswith('/'):
                    files[n.replace('\\', '/')] = z.read(n)
    elif os.path.isdir(src):
        for d, _, fs in os.walk(src):
            for f in fs:
                p = os.path.join(d, f)
                files[os.path.relpath(p, src).replace('\\', '/')] = open(p, 'rb').read()
    else:
        raise ConvertError('input is neither a .zip nor a folder: ' + src)
    # a zip may hold everything under one top folder
    if 'index.html' not in files:
        tops = {p.split('/')[0] for p in files}
        if len(tops) == 1:
            t = tops.pop() + '/'
            files = {p[len(t):]: b for p, b in files.items()}
    if 'index.html' not in files:
        raise ConvertError('no index.html in the export: is this a GameMaker HTML5 build?')
    return files


def parse_index(html):
    canvas = re.search(r'<canvas[^>]*id="canvas"[^>]*>', html)
    if not canvas:
        raise ConvertError('index.html has no <canvas id="canvas">')
    w = re.search(r'width="(\d+)"', canvas.group(0))
    h = re.search(r'height="(\d+)"', canvas.group(0))
    title = re.search(r'<title>(.*?)</title>', html, re.S)
    scripts, inline, remote = [], [], []
    for m in re.finditer(r'<script([^>]*)>(.*?)</script>', html, re.S | re.I):
        attrs, body = m.group(1), m.group(2)
        s = re.search(r'src="([^"]+)"', attrs)
        if s:
            u = s.group(1).split('?')[0]
            if re.match(r'^(https?:)?//', u):
                remote.append(u)
            else:
                scripts.append(u.lstrip('./'))
        elif body.strip():
            inline.append(body.strip())
    return {'width': int(w.group(1)) if w else 0, 'height': int(h.group(1)) if h else 0,
            'title': (title.group(1).strip() if title else 'GameMaker'), 'scripts': scripts, 'inline': inline, 'remote': remote}


def project_uses_yoga(project):
    hits = []
    for d, _, fs in os.walk(project):
        for f in fs:
            p = os.path.join(d, f)
            if f.endswith('.gml'):
                if re.search(r'\bflexpanel_\w+\s*\(', open(p, encoding='utf-8', errors='replace').read()):
                    hits.append(p)
            elif f.endswith('.yy') and os.sep + 'rooms' + os.sep in p:
                if 'GMRUILayer' in open(p, encoding='utf-8', errors='replace').read():
                    hits.append(p)
    return hits


def patch_runner(js, yoga_mode, report):
    """Patches on GameMaker's runner script (obfuscated names differ per runtime; only stable strings are matched)."""
    # 1. eval(): used for extension init/final function names and a custom loading-bar function name
    n = len(re.findall(r'(?<![\w$.])eval\(', js))
    js = re.sub(r'(?<![\w$.])eval\(', '__gmwx_eval(', js)
    report.append('eval() calls routed to the name table: %d' % n)

    # 2. Yoga (flexpanel_* / UI layers): a browserify bundle with a base64 WebAssembly blob, started at load
    a = js.find('///NO_OBFUSCATE_START')
    b = js.find('///NO_OBFUSCATE_END')
    req = re.search(r"(const|var|let)\s+([\w$]+)\s*=\s*require\('/yoga-wasm-base64-csm\.js'\)\s*;", js)
    if a < 0 or b < 0 or not req or 'yoga-wasm-base64-csm' not in js[a:b]:
        if 'yoga' in js.lower():
            raise ConvertError('Yoga bundle markers not found: this runtime packs Yoga differently, update patch_runner()')
        report.append('Yoga: not in this runner')
        return js, None
    bundle = js[a:b]
    wasm = None
    if yoga_mode == 'strip':
        js = js[:a] + '/* gmwx: Yoga (flexpanel) engine removed */\n' + js[b + len('///NO_OBFUSCATE_END'):]
        js = js.replace(req.group(0), '%s %s=function(){return new Promise(function(){})}; /* gmwx: Yoga removed, flexpanel_* will not work */' % (req.group(1), req.group(2)))
        report.append('Yoga: stripped (%d KB)' % (len(bundle) // 1024))
    else:
        m = re.search(r'data:application/octet-stream;base64,([A-Za-z0-9+/=]+)', bundle)
        if not m:
            raise ConvertError('Yoga: base64 wasm not found in the bundle')
        wasm = base64.b64decode(m.group(1))
        # the bundle assigns the global "require"; in WeChat that would replace the module loader
        if not re.search(r'(^|[\s;])require=\(function\(\)', bundle):
            raise ConvertError('Yoga: browserify "require=" prelude not found')
        bundle2 = re.sub(r'(^|[\s;])require=\(function\(\)', r'\1var __gmwx_require=(function()', bundle, count=1)
        js = js[:a] + bundle2 + js[b:]
        js = js.replace(req.group(0), '%s %s=__gmwx_require(\'/yoga-wasm-base64-csm.js\');' % (req.group(1), req.group(2)))
        report.append('Yoga: kept, wasm (%d KB) written to gmwx/yoga.wasm for WXWebAssembly' % (len(wasm) // 1024))
    return js, wasm


def top_level_functions(js):
    """Function declarations at the top level: those at column 0 in a formatted file (nested ones are indented);
    in a minified file (no column-0 declarations), every declaration (names that are not global stay undefined)."""
    names = re.findall(r'^function\s+([A-Za-z_$][\w$]*)\s*\(', js, re.M)
    if not names:
        names = re.findall(r'(?:^|[;}\n])\s*function\s+([A-Za-z_$][\w$]*)\s*\(', js)
    return sorted(set(names))


def runtime_scripts(files, idx):
    """JS files the runner loads itself with <script src> at start (extension files, html5game/tph_<Ext>.js...):
    every .js in the export that index.html does not load, except the audio worklet."""
    return sorted(p for p in files if p.lower().endswith('.js') and p not in idx['scripts']
                  and '/sound/worklets/' not in p.lower())


def build_gamemaker_js(files, idx, yoga_mode, report):
    parts, ext_names, wasm = [], [], None
    runner_found = False
    for s in idx['scripts'] + idx['runtime_scripts']:
        if s not in files:
            raise ConvertError('index.html loads %s but the export does not contain it' % s)
        js = files[s].decode('utf-8-sig')
        if 'GameMaker_Init' in js and 'function GameMaker_Init' in js:
            js, wasm = patch_runner(js, yoga_mode, report)
            runner_found = True
            gml = sorted(set(re.findall(r'function\s+(gml_Script_[\w$]+)\s*\(', js)))
            report.append('runner %s: %d KB, %d gml_Script functions exported' % (s, len(js) // 1024, len(gml)))
            ext_names += gml
        else:
            names = top_level_functions(js)
            ext_names += names
            if re.search(r'(?<![\w$.])eval\(|new Function\(', js):
                report.append('WARNING: %s uses eval/new Function, which WeChat forbids' % s)
            js = re.sub(r'(?<![\w$.])eval\(', '__gmwx_eval(', js)
            report.append('extension script %s: %d KB, %d functions' % (s, len(js) // 1024, len(names)))
        parts.append('/* ---- %s ---- */\n%s\n' % (s, js))
    if not runner_found:
        raise ConvertError('the GameMaker runner (function GameMaker_Init) is not in any script of index.html')
    header = (
        '/* gmwx: GameMaker HTML5 runner + extension scripts in one module (generated by gmwx_convert.py) */\n'
        'var window = GameGlobal.window, document = GameGlobal.document;\n'
        'var __gmwx_names = {};\n'
        'function __gmwx_eval(s) {\n'
        '  s = String(s).trim();\n'
        '  if (/^[A-Za-z_$][\\w$]*$/.test(s)) {\n'
        '    if (__gmwx_names[s] !== undefined) return __gmwx_names[s];\n'
        '    if (s in GameGlobal) return GameGlobal[s];\n'
        '  }\n'
        '  console.error("[gmwx] eval is not available in WeChat: " + s.slice(0, 80));\n'
        '  return undefined;\n'
        '}\n')
    names = sorted(set(ext_names + ['GameMaker_Init']))
    footer = ['/* ---- exports ---- */']
    footer.append('__gmwx_names = {' + ','.join('%s:(typeof %s!=="undefined"?%s:undefined)' % (n, n, n) for n in names) + '};')
    footer.append('(function (n) { for (var k in n) if (n[k] !== undefined && !(k in GameGlobal)) GameGlobal[k] = n[k]; })(__gmwx_names);')
    for body in idx['inline']:
        footer.append('/* inline script from index.html */\n' + body)
    return header + '\n'.join(parts) + '\n'.join(footer) + '\n', wasm


def plan_assets(files, idx, args, report):
    """{out path: bytes} for package assets plus the asset map, the cdn files and dropped files."""
    keep, amap, cdn, dropped = {}, {}, {}, []
    scripts = set(idx['scripts']) | set(idx['runtime_scripts'])
    names = set(files)
    for p, data in sorted(files.items()):
        low = p.lower()
        base, ext = os.path.splitext(low)
        if p in scripts or low in ('index.html', 'favicon.ico', 'options.ini') or low.endswith('/splash.png') \
                or '/sound/worklets/' in low or low.endswith('.html'):
            dropped.append(p)
            continue
        if ext == '.ogg' and not args.keep_ogg and (os.path.splitext(p)[0] + '.mp3') in names:
            dropped.append(p)
            continue
        out = p
        if ext not in SAFE_EXT:
            out = p + '.bin'
            amap[p] = {'path': out}
        if args.cdn and (ext in SOUND_EXT or len(data) >= args.cdn_min * 1024):
            cdn[p] = data
            amap[p] = {'url': args.cdn.rstrip('/') + '/' + p}
            continue
        keep[out] = (p, data)
    report.append('dropped (not used in WeChat): %d files, %d KB: %s' % (
        len(dropped), sum(len(files[p]) for p in dropped) // 1024, ', '.join(dropped[:8]) + (' ...' if len(dropped) > 8 else '')))
    if cdn:
        report.append('CDN: %d files, %d KB -> upload %s_cdn/ to %s' % (len(cdn), sum(len(v) for v in cdn.values()) // 1024, args.out, args.cdn))
    return keep, amap, cdn


def size_of(d):
    t = 0
    for dd, _, fs in os.walk(d):
        for f in fs:
            t += os.path.getsize(os.path.join(dd, f))
    return t


def write(path, data):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'wb') as f:
        f.write(data if isinstance(data, bytes) else data.encode('utf-8'))


def convert(args):
    report = []
    files = read_input(args.src)
    idx = parse_index(files['index.html'].decode('utf-8', 'replace'))
    idx['runtime_scripts'] = runtime_scripts(files, idx)
    if idx['remote']:
        report.append('WARNING: index.html loads remote scripts, which WeChat cannot run: ' + ', '.join(idx['remote']))
    yoga = args.yoga
    if yoga == 'auto':
        if args.project:
            hits = project_uses_yoga(args.project)
            yoga = 'keep' if hits else 'strip'
            report.append('Yoga check of %s: %s' % (args.project, ('used by ' + ', '.join(hits[:3])) if hits else 'not used'))
        else:
            yoga = 'keep'
            report.append('Yoga: no --project given, keeping it (pass --project to strip it when unused)')
    gm_js, wasm = build_gamemaker_js(files, idx, yoga, report)
    keep, amap, cdn = plan_assets(files, idx, args, report)

    out = args.out
    if os.path.exists(out):
        # only ever delete a folder this tool made
        if not os.path.exists(os.path.join(out, 'gmwx', 'config.js')) and os.listdir(out):
            raise ConvertError('%s exists and was not made by gmwx_convert.py: refusing to overwrite it' % out)
        shutil.rmtree(out)
    os.makedirs(out)

    w, h = idx['width'], idx['height']
    orientation = args.orientation or ('landscape' if w > h else 'portrait')
    code = {'game.js': None, 'gmwx/gmwx_adapter.js': open(ADAPTER, encoding='utf-8').read(), 'gmwx/gamemaker.js': gm_js}
    if wasm:
        code['gmwx/yoga.wasm'] = wasm
    main_bytes = sum(len(v.encode('utf-8') if isinstance(v, str) else v) for v in code.values() if v) + 4096
    asset_bytes = sum(len(d) for _, d in keep.values())
    limit = args.main_limit * MB
    subpackages, preload = [], []
    if main_bytes + asset_bytes > limit:
        # assets go to subpackages, each filled up to the main-package limit (a safe size for any one package)
        chunk, n, cur = {}, 0, 0
        groups = []
        for o, (p, d) in sorted(keep.items(), key=lambda kv: kv[0]):
            if cur + len(d) > limit - 64 * 1024 and chunk:
                groups.append(chunk); chunk, cur = {}, 0
            chunk[o] = (p, d); cur += len(d)
        if chunk:
            groups.append(chunk)
        newkeep = {}
        for i, g in enumerate(groups):
            name = 'gmwx_assets%d' % (i + 1)
            root = name + '/'
            subpackages.append({'name': name, 'root': root})
            preload.append(name)
            write(os.path.join(out, root, 'game.js'), '// gmwx asset subpackage: GameMaker files only\n')
            for o, (p, d) in g.items():
                newkeep[root + o] = (p, d)
                amap[p] = {'pkg': name, 'path': root + o}
        keep = newkeep
        report.append('main package would be %.2f MB (> %d MB): %d asset subpackage(s), loaded before GameMaker starts'
                      % ((main_bytes + asset_bytes) / MB, args.main_limit, len(groups)))
    for o, (p, d) in keep.items():
        write(os.path.join(out, o), d)
    for p, d in cdn.items():
        write(os.path.join(out + '_cdn', p), d)

    cfg = {'bundledScripts': idx['runtime_scripts'], 'title': idx['title'], 'canvasWidth': w, 'canvasHeight': h, 'assets': amap, 'preloadPackages': preload,
           'loadingText': args.loading_text, 'fit': args.fit}
    if wasm:
        cfg['wasm'] = 'gmwx/yoga.wasm'
    code['gmwx/config.js'] = '/* generated by gmwx_convert.py */\nGameGlobal.__gmwx_config = ' + json.dumps(cfg, indent=1, ensure_ascii=False) + ';\n'
    code['game.js'] = ("/* WeChat Mini Game entry, generated by gmwx_convert.py from a GameMaker HTML5 export */\n"
                       "require('./gmwx/config.js');\n"
                       "require('./gmwx/gmwx_adapter.js');\n"
                       "require('./gmwx/gamemaker.js');\n"
                       "GameGlobal.__gmwx.boot(function () {});\n")
    for k, v in code.items():
        write(os.path.join(out, k), v)

    game = {'deviceOrientation': orientation, 'showStatusBar': False,
            'networkTimeout': {'request': 60000, 'connectSocket': 60000, 'uploadFile': 60000, 'downloadFile': 60000}}
    if subpackages:
        game['subpackages'] = subpackages
    if args.open_data:
        od = os.path.join(out, 'opendata')
        shutil.copytree(args.open_data, od)
        game['openDataContext'] = 'opendata'
        report.append('open data context: %s -> opendata/' % args.open_data)
    write(os.path.join(out, 'game.json'), json.dumps(game, indent=2))
    pcfg = {'description': 'GameMaker game converted by GMWeChatMiniGames', 'compileType': 'minigame', 'libVersion': args.lib_version,
            'appid': args.appid, 'projectname': args.name or idx['title'],
            'setting': {'urlCheck': False, 'es6': False, 'enhance': False, 'postcss': False, 'minified': False,
                        'compileHotReLoad': False, 'uglifyFileName': False, 'ignoreUploadUnusedFiles': True},
            'packOptions': {'ignore': [], 'include': []}, 'condition': {}, 'editorSetting': {'tabIndent': 'insertSpaces', 'tabSize': 2}}
    write(os.path.join(out, 'project.config.json'), json.dumps(pcfg, indent=2))

    # size report
    total = size_of(out)
    subs = {s['name']: size_of(os.path.join(out, s['root'])) for s in subpackages}
    main = total - sum(subs.values())
    report.append('main package: %.2f MB (limit %d MB)' % (main / MB, args.main_limit))
    for k, v in subs.items():
        report.append('subpackage %s: %.2f MB' % (k, v / MB))
    report.append('all packages: %.2f MB (limit %d MB)' % (total / MB, args.total_limit))
    errors = []
    if main > args.main_limit * MB:
        errors.append('main package over %d MB' % args.main_limit)
    if total > args.total_limit * MB:
        errors.append('all packages over %d MB: use --cdn for sounds and big files' % args.total_limit)
    for r in report:
        log(r)
    if errors:
        raise ConvertError('; '.join(errors))
    log('done: %s (orientation %s, canvas %dx%d). Open the folder in WeChat DevTools, or run tools/wxsim.' % (out, orientation, w, h))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('src')
    ap.add_argument('out')
    ap.add_argument('--appid', default='touristappid')
    ap.add_argument('--name', default='')
    ap.add_argument('--orientation', choices=['portrait', 'landscape'])
    ap.add_argument('--project', default='')
    ap.add_argument('--yoga', choices=['auto', 'strip', 'keep'], default='auto')
    ap.add_argument('--keep-ogg', action='store_true')
    ap.add_argument('--cdn', default='')
    ap.add_argument('--cdn-min', type=int, default=256)
    ap.add_argument('--main-limit', type=int, default=4)
    ap.add_argument('--total-limit', type=int, default=30)
    ap.add_argument('--open-data', default='')
    ap.add_argument('--lib-version', default='3.5.0')
    ap.add_argument('--loading-text', default='Loading')
    ap.add_argument('--fit', choices=['letterbox', 'stretch'], default='letterbox')
    args = ap.parse_args()
    args.out = os.path.abspath(args.out)
    try:
        convert(args)
    except ConvertError as e:
        print('gmwx: ERROR: %s' % e, file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
