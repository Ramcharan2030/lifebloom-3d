#!/usr/bin/env bash
# Encode raw AI clips for the web.
# Usage: bash scripts/encode.sh [raw_dir=media/raw] [out_dir=public/media]
# Naming in raw_dir:
#   transitions: 01-02.mp4   -> out/transitions/01-02{,-720}.mp4 + posters
#   timelapse:   timelapse-04-living.mp4 -> out/timelapse/04-living{,-720}.mp4 (all-intra for scrubbing)
set -euo pipefail
RAW="${1:-media/raw}"
OUT="${2:-public/media}"
mkdir -p "$OUT/transitions" "$OUT/timelapse" "$OUT/posters"

for f in "$RAW"/*.mp4; do
  [ -e "$f" ] || continue
  name="$(basename "$f" .mp4)"
  if [[ "$name" == timelapse-* ]]; then
    base="${name#timelapse-}"
    # every frame a keyframe -> smooth scrubbing
    ffmpeg -y -v error -i "$f" -an -vf "scale=-2:1080" -c:v libx264 -preset veryfast -crf 20 -g 1 -pix_fmt yuv420p -movflags +faststart "$OUT/timelapse/$base.mp4"
    ffmpeg -y -v error -i "$f" -an -vf "scale=-2:720"  -c:v libx264 -preset veryfast -crf 22 -g 1 -pix_fmt yuv420p -movflags +faststart "$OUT/timelapse/$base-720.mp4"
  else
    ffmpeg -y -v error -i "$f" -an -vf "scale=-2:1080" -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -movflags +faststart "$OUT/transitions/$name.mp4"
    ffmpeg -y -v error -i "$f" -an -vf "scale=-2:720"  -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -movflags +faststart "$OUT/transitions/$name-720.mp4"
    ffmpeg -y -v error -i "$f" -frames:v 1 -q:v 3 "$OUT/posters/$name-first.jpg"
    ffmpeg -y -v error -sseof -0.1 -i "$f" -frames:v 1 -q:v 3 "$OUT/posters/$name-last.jpg"
  fi
  echo "encoded $name"
done
