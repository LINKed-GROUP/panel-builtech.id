#!/usr/bin/env bash
# Start/stop the staging backend. Credentials come from the environment
# (DB_PASS) or are read from the legacy config at runtime; never written to disk.
set -euo pipefail
SCRATCH="${SCRATCH:-$HOME/.hermes/profiles/remake/cache/scratch}"
BACKEND_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PIDFILE="$SCRATCH/be.pid"
LOG="$SCRATCH/be.log"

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
    cd "$BACKEND_DIR/backend"
    if [ -z "${DB_PASS:-}" ]; then
      DB_PASS="$(php -r 'include "/home/lazuardidimas/playground/panel_builtech/mainconfig.php"; echo $wkwk["pass"];' 2>/dev/null || true)"
    fi
    DB_PASS="$DB_PASS" nohup "$BACKEND_DIR/backend/server" >"$LOG" 2>&1 &
    echo $! >"$PIDFILE"
    sleep 3
    curl -s -m 5 "http://127.0.0.1:${PORT:-30012}/api/v1/health" || true
    echo
    tail -5 "$LOG" || true
    ;;
esac
