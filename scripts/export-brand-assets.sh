#!/bin/bash
# export-brand-assets.sh — renders the ClefSteps brand SVGs to PNG promo assets.
# Requires Google Chrome (headless) on macOS. Output: brand/png/
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SVG="$ROOT/brand/svg"
PNG="$ROOT/brand/png"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p "$PNG"

render() { # $1 svg file, $2 width, $3 height, $4 scale, $5 out name
  "$CHROME" --headless=new --disable-gpu \
    --default-background-color=00000000 \
    --force-device-scale-factor="$4" \
    --window-size="$2,$3" \
    --screenshot="$PNG/$5" \
    "file://$SVG/$1" 2>/dev/null | grep -o "written to file.*" || true
  echo "  $5  ($(( $2 * $4 ))×$(( $3 * $4 )))"
}

echo "Rendering ClefSteps brand assets:"
render clefsteps-mark.svg       512  512  2 clefsteps-mark-1024.png
render clefsteps-mark-white.svg 512  512  2 clefsteps-mark-white-1024.png
render clefsteps-mark-black.svg 512  512  2 clefsteps-mark-black-1024.png
render clefsteps-logo-dark.svg  1320 340  2 clefsteps-logo-dark-2640.png
render clefsteps-logo-light.svg 1320 340  2 clefsteps-logo-light-2640.png
render clefsteps-promo-1080.svg 1080 1080 1 clefsteps-promo-1080.png

echo "Done → $PNG"
