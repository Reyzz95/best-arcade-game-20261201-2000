#!/usr/bin/env bash
# Run from the repository root on a machine permitted to bind localhost and launch Chrome.
set -euo pipefail
chrome_path="${CHROME_PATH:-$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome}"
capture_dir="$(mktemp -d /tmp/scrapstorm-capture.XXXXXX)"
node serve.ts --port 8080 >"$capture_dir/server.log" 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
for attempt in {1..40}; do
 if curl -fsS http://localhost:8080/ -o /dev/null; then break; fi
 sleep .1
done
for scene in start play surge end; do
 # Wait in real time so Chromium paints the canvas before taking the screenshot.
 "$chrome_path" --headless --no-sandbox --disable-gpu --disable-dev-shm-usage --no-first-run --no-default-browser-check --enable-logging=stderr --v=0 --user-data-dir="$capture_dir/profile-$scene" --screenshot="$capture_dir/$scene.png" --window-size=1280,720 --timeout=8000 "http://localhost:8080/?shot=$scene&seed=7" 2>"$capture_dir/$scene.log"
 if rg 'Uncaught|Failed to load' "$capture_dir/$scene.log"; then exit 1; fi
done
mkdir -p screenshots
if [ "$(stat -c%s "$capture_dir/start.png")" -le 262144 ]; then
 mv "$capture_dir/start.png" screenshots/1-start.png
else
 ffmpeg -loglevel error -y -i "$capture_dir/start.png" -q:v 3 screenshots/1-start.jpg
fi
index=2
for scene in play surge end; do
 ffmpeg -loglevel error -y -i "$capture_dir/$scene.png" -q:v 3 "screenshots/$index-$scene.jpg"
 index=$((index+1))
done
node --input-type=module <<'JS'
import {readdirSync,statSync,writeFileSync} from 'node:fs';
const names=readdirSync('screenshots').sort();
if(names.length!==4)throw Error('Expected exactly four captures');
for(const name of names)if(statSync(`screenshots/${name}`).size>262144)throw Error(`${name} exceeds cap`);
writeFileSync('shots.json',JSON.stringify(names.map(name=>({name,query:`?shot=${name.slice(2).split('.')[0]}&seed=7`})),null,2)+'\n');
JS
file screenshots/*
# Inspect all four captures before producing the dossier.
printf 'Capture logs: %s\n' "$capture_dir"
