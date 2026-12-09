#!/usr/bin/env bash
# Serve the built SPA on the staging port (vite preview proxies /api -> :30012).
set -euo pipefail
SCRATCH="${SCRATCH:-$HOME/.hermes/profiles/remake/cache/scratch}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PIDFILE="$SCRATCH/fe.pid"
LOG="$SCRATCH/fe.log"

stop() {
  if [ -f "$PIDFILE" ]; then
    kill "$(cat "$PIDFILE")" 2>/dev/null || true
    rm -f "$PIDFILE"
  fi
}

case "${1:-start}" in
  stop)
    stop
    echo "stopped"
    ;;
  start)
    stop
    mkdir -p "$SCRATCH"
    cd "$ROOT/frontend"
    nohup npx vite preview --host 0.0.0.0 --port 30013 --strictPort >"$LOG" 2>&1 &
    echo $! >"$PIDFILE"
    sleep 4
    curl -s -o /dev/null -w "frontend http %{http_code}\n" -m 5 http://127.0.0.1:30013/ || true
    tail -5 "$LOG" || true
    ;;
esac
