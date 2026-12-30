#!/bin/sh
set -e

cd /app/backend
/app/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

# Wait briefly for FastAPI to bind
i=0
while [ $i -lt 30 ]; do
  if python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')" 2>/dev/null; then
    break
  fi
  i=$((i + 1))
  sleep 0.5
done

cd /app/frontend
export HOSTNAME=0.0.0.0
export PORT="${PORT:-3000}"

trap "kill $BACKEND_PID 2>/dev/null || true" EXIT INT TERM
exec node /app/frontend/server.js
