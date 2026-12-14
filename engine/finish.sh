#!/bin/bash
# Join rendered shots, mix voice + music, make the full file and a <3.8 MB upload copy.
# usage: bash finish.sh PREFIX "Title For File"   (run in the work folder after render.py shots)
set -e
PRE=$1; NAME=$2
N=$(python3 -c "import json;print(len(json.load(open('durs.json'))))")
: > list.txt; for i in $(seq 0 $((N-1))); do echo "file 'shots/${PRE}${i}.mp4'" >> list.txt; done
LEN=$(python3 -c "import json;print(round(sum(json.load(open('durs.json'))),2))")
ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -c copy joined.mp4
ffmpeg -loglevel error -y -i voice.wav -i music.wav -filter_complex "[0:a]aformat=channel_layouts=stereo,volume=1.1,asplit=2[v1][v2];[1:a]volume=0.3[m];[m][v1]sidechaincompress=threshold=0.05:ratio=3:attack=15:release=250[md];[md][v2]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map "[a]" -ar 44100 mix.wav
ffmpeg -loglevel error -y -i joined.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -t $LEN -movflags +faststart "$NAME - Quobble.mp4"
# upload copy: two-pass, budget 3.2 MB total
VB=$(python3 -c "print(int((3.2*8*1024*1024/$LEN - 64000)/1000))")k
ffmpeg -loglevel error -y -i "$NAME - Quobble.mp4" -c:v libx264 -preset slow -b:v $VB -pass 1 -an -f mp4 /dev/null
ffmpeg -loglevel error -y -i "$NAME - Quobble.mp4" -c:v libx264 -preset slow -b:v $VB -pass 2 -c:a aac -b:a 64k -movflags +faststart "/home/claude/$NAME.mp4"
ls -la "$NAME - Quobble.mp4" "/home/claude/$NAME.mp4"
