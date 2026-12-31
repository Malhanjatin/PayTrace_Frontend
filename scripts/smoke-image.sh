#!/usr/bin/env bash
# Starts an image as it runs in production and checks the few things that must never be wrong. It
# needs no backend. The full browser tests have already run in checks.yml.
#
#   scripts/smoke-image.sh <image>
set -euo pipefail

image="$1"
FRONTEND_PROXY_SECRET="$(openssl rand -hex 32)"
export FRONTEND_PROXY_SECRET
container="$(docker run --detach --publish 127.0.0.1::3000 --read-only --tmpfs /tmp --cap-drop ALL \
  --security-opt no-new-privileges:true --env FRONTEND_PROXY_SECRET --env API_URL=http://127.0.0.1:9 "$image")"
trap 'docker rm --force "$container" >/dev/null' EXIT
site="http://$(docker port "$container" 3000 | head -n 1)"

# Prints the status code of a request. The arguments go to curl.
status() {
  curl --silent --output /dev/null --max-time 5 --write-out '%{http_code}' "$@" || true
}

# Stops with a message if a check did not give the expected result.
expect() {
  if [ "$2" != "$3" ]; then
    echo "FAILED: $1. Expected $2, got $3." >&2
    docker logs "$container" >&2
    exit 1
  fi
  echo "ok: $1"
}

for _ in $(seq 1 30); do
  [ "$(status "$site/login")" = 200 ] && break
  sleep 1
done

expect "the login page opens" 200 "$(status "$site/login")"
expect "the dashboard needs a login" 307 "$(status "$site/dashboard")"
expect "a login without Origin is refused" 403 "$(status --request POST "$site/api/login")"
headers="$(curl --silent --head --max-time 5 "$site/login" | tr '[:upper:]' '[:lower:]')"
for header in content-security-policy strict-transport-security x-content-type-options; do
  expect "$header is sent" 1 "$(grep -c "^$header:" <<<"$headers" || true)"
done
