#!/bin/bash
# Installs the narrator voice engine and its model. Safe to run more than once.
set -e
cd "$(dirname "$0")"
pip install --break-system-packages -q kokoro-onnx soundfile scipy numpy pillow || true
mkdir -p models
BASE=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s models/kokoro-v1.0.onnx ] || curl -sL -o models/kokoro-v1.0.onnx "$BASE/kokoro-v1.0.onnx"
[ -s models/voices-v1.0.bin ] || curl -sL -o models/voices-v1.0.bin "$BASE/voices-v1.0.bin"
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg) || true
echo "setup ok"
