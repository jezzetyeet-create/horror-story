#!/bin/bash
# One-time setup in a fresh cloud workspace. Usage: bash setup.sh /home/claude/q
set -e
W=${1:-/home/claude/q}; S=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W/shots" && cd "$W"
cp "$S"/* .
[ -d node_modules/three ] || { npm init -y >/dev/null; npm install -q three@0.170.0; }
pip install --break-system-packages -q kokoro-onnx soundfile playwright >/dev/null 2>&1 || true
[ -f kokoro.onnx ] || curl -sSL -o kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -f voices.bin ] || curl -sSL -o voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
which google-chrome >/dev/null || python3 -m playwright install chromium
fc-list | grep -qi "Noto Color Emoji" || echo "WARNING: no emoji font; stickers will not render"
echo "ready in $W"
