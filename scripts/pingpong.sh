#!/usr/bin/env bash
#
# Turn a short clip into a ping-pong animated AVIF for the art wall, plus the
# still frame used for reduced motion and older browsers.
#
#   scripts/pingpong.sh ~/Downloads/finalmushroom.mp4 mushroom
#
# writes src/content/art/mushroom.avif and src/content/art/mushroom.png.
# Settings below can be overridden per run, e.g.
#
#   HOLD_END=0.3 scripts/pingpong.sh ~/Downloads/finalmushroom.mp4 mushroom
#
# Needs ffmpeg built with libsvtav1 (brew install ffmpeg).

set -euo pipefail

# ---- Settings ---------------------------------------------------------------

# The pause, in seconds, at each turn-around. 0 reverses with no pause at all.
HOLD_START="${HOLD_START:-0.1}" # on the first frame, before playing forward
HOLD_END="${HOLD_END:-0.1}"     # on the last frame, before playing back

SIZE="${SIZE:-720}" # output width and height in px; ~2x the largest it's shown
CRF="${CRF:-38}"    # AV1 quality: lower is sharper and bigger (~30–45 is sane)

# ---- Encode -----------------------------------------------------------------

if [[ $# -ne 2 ]]; then
  echo "usage: $0 <input-video> <name>" >&2
  exit 1
fi

input="$1"
name="$2"
out_dir="$(cd "$(dirname "$0")/.." && pwd)/src/content/art"

frames="$(ffprobe -v error -count_frames -select_streams v:0 \
  -show_entries stream=nb_read_frames -of csv=p=0 "$input")"

# Forward, then backward. The backward half drops its first and last frames,
# because forward already ends on the one and the loop restarts on the other;
# keeping them would double each turn-around frame and add a pause of its own.
filter="[0:v]scale=${SIZE}:${SIZE}:flags=lanczos,split[f][r];
[f]tpad=start_mode=clone:start_duration=${HOLD_START}:stop_mode=clone:stop_duration=${HOLD_END}[fwd];
[r]reverse,trim=start_frame=1:end_frame=$((frames - 1)),setpts=PTS-STARTPTS[back];
[fwd][back]concat=n=2:v=1,format=yuv420p[out]"

ffmpeg -hide_banner -loglevel error -y -i "$input" \
  -filter_complex "$filter" -map '[out]' \
  -c:v libsvtav1 -crf "$CRF" -preset 4 -loop 0 \
  "$out_dir/$name.avif" 2> >(grep -v '^Svt\[info\]' >&2)

# The still is the first frame, so swapping to it never jumps.
ffmpeg -hide_banner -loglevel error -y -i "$input" -frames:v 1 "$out_dir/$name.png"

seconds="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out_dir/$name.avif" 2>/dev/null || true)"
echo "wrote $name.avif ($(du -k "$out_dir/$name.avif" | cut -f1) KB${seconds:+, ${seconds}s per loop}) and $name.png"
