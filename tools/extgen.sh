#!/bin/bash
# Regenerates the extgen glue after spec.gmidl changes, then re-applies the fixes extgen does not know about.
# Run from Git Bash on the laptop:   bash tools/extgen.sh
# extgen runs on a build machine over SSH (ssh alias windowspc, C:\SDKs\tools\extgen\extgen.exe, v1.eadec11 used for
# 1.0.0), in a scratch copy (C:\gmwx_extgen): only spec.gmidl, config.json and the extension .yy go there, and only the
# generated files come back:
#   - extensions/GMWeChatMiniGames/GMWeChatMiniGames.yy  (function list; then tools/patch_ext_yy.py)
#   - scripts/GMWeChatMiniGames_API/GMWeChatMiniGames_API.gml
#   - scripts/ExtensionCore_api/ExtensionCore_api.gml     (then tools/patch_extcore_web.pl)
#   - docs/extgen_docs.js
# The CMake / C++ files extgen also writes stay on the build machine: this extension has no native code.
set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HOST=${EXTGEN_HOST:-windowspc}
EXTGEN=${EXTGEN_EXE:-'C:\SDKs\tools\extgen\extgen.exe'}
P=source/GMWeChatMiniGames_gml
E=$P/extensions/GMWeChatMiniGames
cd "$ROOT"
ssh -o BatchMode=yes "$HOST" "if exist C:\\gmwx_extgen rmdir /s /q C:\\gmwx_extgen & mkdir C:\\gmwx_extgen"
tar cf - "$E/source/spec.gmidl" "$E/source/config.json" "$E/source/extgen.schema.json" "$E/GMWeChatMiniGames.yy" "$E/GMWeChatMiniGames.ext" |
    ssh -o BatchMode=yes "$HOST" "tar xf - -C C:/gmwx_extgen"
ssh -o BatchMode=yes "$HOST" "cd /d C:\\gmwx_extgen\\source\\GMWeChatMiniGames_gml\\extensions\\GMWeChatMiniGames\\source && $EXTGEN --config config.json"
ssh -o BatchMode=yes "$HOST" "cd /d C:\\gmwx_extgen && tar cf - $E/GMWeChatMiniGames.yy $P/scripts/GMWeChatMiniGames_API/GMWeChatMiniGames_API.gml $P/scripts/ExtensionCore_api/ExtensionCore_api.gml docs/extgen_docs.js" | tar xf -
python tools/patch_ext_yy.py "$E/GMWeChatMiniGames.yy"
perl tools/patch_extcore_web.pl "$P/scripts/ExtensionCore_api/ExtensionCore_api.gml"
echo "extgen: done (check git diff)"
