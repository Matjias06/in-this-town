#!/bin/bash
# bash setup.sh          installs everything the skill needs, inside this folder (about 700 MB on disk, 350 MB to download)
# bash setup.sh --exact  also gets a listening model (about 480 MB more) for word times that are exact, and a check of every spoken word
set -euo pipefail
H="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; M="${TOWN_MODELS:-$H/voice/models}"; say(){ printf '\n\033[1m%s\033[0m\n' "$*"; }
command -v node >/dev/null || { echo "Node.js 22 or newer is missing. Mac: brew install node. Others: https://nodejs.org"; exit 1; }
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ] || { echo "Node.js 22 or newer is needed. You have $(node -v)"; exit 1; }
PY=$(command -v python3 || command -v python) || { echo "Python 3.9 or newer is missing. Get it at https://python.org"; exit 1; }
"$PY" -c 'import sys; sys.exit(sys.version_info < (3,9))' || { echo "Python 3.9 or newer is needed"; exit 1; }
say "1/3 the 3D engine"
cd "$H/engine"; npm install --loglevel=error --no-audit --no-fund
command -v ffmpeg >/dev/null || npm install --loglevel=error --no-audit --no-fund --no-save ffmpeg-static
say "2/3 the voice program"
VP="$H/.venv/bin/python"; [ -d "$H/.venv/Scripts" ] && VP="$H/.venv/Scripts/python.exe"
[ -x "$VP" ] || { "$PY" -m venv "$H/.venv"; [ -d "$H/.venv/Scripts" ] && VP="$H/.venv/Scripts/python.exe"; }
"$VP" -c 'import sherpa_onnx,numpy' 2>/dev/null || "$VP" -m pip install --quiet --disable-pip-version-check sherpa-onnx numpy
say "3/3 the free voices"
get(){ # get <folder> <url>: only unpacks a complete download
  [ -e "$M/$1/$3" ] && { echo "$1 is already here"; return; }
  mkdir -p "$M"; echo "downloading $1, this takes a few minutes"; curl -fsSL --retry 3 --connect-timeout 20 -o "$M/dl.part" "$2"; tar -xjf "$M/dl.part" -C "$M"; rm -f "$M/dl.part"; }
get kokoro-multi-lang-v1_0 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2 model.onnx
[ "${1:-}" = --exact ] && get sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 tokens.txt
say "Ready."
if ! { [ -d "/Applications/Google Chrome.app" ] || command -v google-chrome >/dev/null || command -v chromium >/dev/null || [ -e "/c/Program Files/Google/Chrome/Application/chrome.exe" ]; }; then echo "One thing left: install Google Chrome. The pictures are drawn in it."; fi
