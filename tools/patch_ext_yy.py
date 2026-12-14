"""Fills in the parts of GMWeChatMiniGames.yy that extgen does not write. Run it after every extgen run
(tools/extgen.sh does):
    python tools/patch_ext_yy.py source/GMWeChatMiniGames_gml/extensions/GMWeChatMiniGames/GMWeChatMiniGames.yy

- GMWeChatMiniGames is HTML5 only (a WeChat Mini Game is a converted HTML5 export): the .ext placeholder (extgen's
  function list) goes to no target, and GMWeChatMiniGames.js (kind 5, HTML5) mirrors every function with
  externalName gmwx_js_<name>.
- The JS file's init function (gmwx_js_ext_init) subscribes to WeChat's events at game start, so the first Show and
  anything before the game sets its event callback are kept.
Idempotent.
"""
import json, sys, copy

p = sys.argv[1]
d = json.load(open(p, encoding="utf-8"))
HTML5 = 32

d["description"] = "WeChat Mini Games (wx API) for GameMaker HTML5 games converted with tools/gmwx_convert.py"
d["license"] = "MIT"
d["extensionVersion"] = "1.0.0"
d["html5Props"] = True
d["HTML5CodeInjection"] = ""
d["options"] = []

ext = next(f for f in d["files"] if f["filename"] == "GMWeChatMiniGames.ext")
ext["copyToTargets"] = 0          # nothing native: the placeholder only carries extgen's function list
ext["ProxyFiles"] = []

funcs = []
for f in ext["functions"]:
    g = copy.deepcopy(f)
    g["externalName"] = "gmwx_js_" + f["name"].lstrip("_")
    g["kind"] = 5
    funcs.append(g)
assert any(f["name"] == "__GMWeChatMiniGames_invocation_handler" for f in funcs), "invocation handler missing"

js = {"$GMExtensionFile": "v1", "%Name": "", "constants": [], "copyToTargets": HTML5, "filename": "GMWeChatMiniGames.js",
      "final": "", "functions": funcs, "init": "gmwx_js_ext_init", "kind": 5, "name": "", "origname": "",
      "ProxyFiles": [], "resourceType": "GMExtensionFile", "resourceVersion": "2.0", "uncompress": False,
      "usesRunnerInterface": False}
d["files"] = [ext, js]
json.dump(d, open(p, "w", encoding="utf-8", newline="\n"), indent=2, ensure_ascii=False)
print("ok", len(funcs), "functions mirrored")
