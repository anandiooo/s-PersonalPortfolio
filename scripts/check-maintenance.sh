#!/usr/bin/env bash
# Maintenance-switch smoke test. Runs `next start` twice — once per SITE_MODE —
# and prints the status + Location for every route the requirements name.
# Usage: bash scripts/check-maintenance.sh
set -u

PORT=3111
BASE="http://127.0.0.1:$PORT"

check() { # path -> "status  location"
  local path="$1"
  curl -s -o /dev/null -w "%{http_code} %{redirect_url}" "$BASE$path"
}

run_mode() {
  local mode="$1"
  echo "================ SITE_MODE=$mode ================"
  SITE_MODE="$mode" pnpm exec next start -p "$PORT" >/tmp/next-$mode.log 2>&1 &
  local pid=$!

  # Wait for the server to answer rather than sleeping a fixed amount.
  for _ in $(seq 1 60); do
    if curl -s -o /dev/null "$BASE/maintenance"; then break; fi
    sleep 0.5
  done

  for p in / /work/chiro /photography /maintenance /cv.pdf /robots.txt; do
    printf '%-16s -> %s\n' "$p" "$(check "$p")"
  done
  # A framework asset must never be redirected to the maintenance page.
  printf '%-16s -> %s\n' "/_next/static" "$(check /_next/static/chunks/nope.js)"

  kill "$pid" 2>/dev/null
  wait "$pid" 2>/dev/null
  echo
}

run_mode maintenance
run_mode normal
