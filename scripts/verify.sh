#!/usr/bin/env bash
# Proves one production image serves different API URLs. Expects the image to be built.
set -euo pipefail

IMAGE=${IMAGE:-next-env-example:latest}
CID=
cleanup() { [ -z "$CID" ] || docker rm -f "$CID" >/dev/null; }
trap cleanup EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "ok:   $*"; }

for url in https://api-a.example.com https://api-b.example.com; do
  CID=$(docker run -d -p 127.0.0.1::3000 -e EXTERNAL_API_URL="$url" "$IMAGE")
  addr=$(docker port "$CID" 3000/tcp)
  html=$(curl -fs --retry 20 --retry-delay 1 --retry-all-errors "http://$addr/")

  for path in /actuator/health /swagger-ui/index.html /v3/api-docs; do
    [[ $html == *"href=\"$url$path\""* ]] || fail "$url: missing API link $path"
  done
  pass "$url: top-level and nested API links use the runtime URL"

  [[ $html == *'href="/docs"'* ]] || fail "$url: internal link changed"
  pass "$url: internal link stays same-host"

  cleanup; CID=
done

if out=$(docker run --rm --entrypoint sh "$IMAGE" -c 'find /app -name ".env*" -not -path "*/node_modules/*"') && [ -z "$out" ]; then
  pass "image contains no .env file"
else
  fail "image contains: $out"
fi

# The name must not reach browser bundles either (it would if read client-side).
docker run --rm --entrypoint sh "$IMAGE" -c '[ -d /app/.next/static ] && ! grep -rq EXTERNAL_API_URL /app/.next/static' \
  || fail "EXTERNAL_API_URL found in the browser bundle"
pass "browser bundle does not reference EXTERNAL_API_URL"

# Next.js keeps listening when startup fails, but answers every request with a 500.
CID=$(docker run -d -p 127.0.0.1::3000 "$IMAGE")
addr=$(docker port "$CID" 3000/tcp)
status=000
for _ in $(seq 20); do
  [ "$status" != 000 ] && break
  sleep 1
  status=$(curl -s -o /dev/null -w '%{http_code}' "http://$addr/docs" || true)
done
logs=$(docker logs "$CID" 2>&1)
[ "$status" = 500 ] || fail "missing variable: expected HTTP 500, got $status"
[[ $logs == *"EXTERNAL_API_URL is not configured"* ]] || fail "missing variable: no clear error in logs"
pass "missing EXTERNAL_API_URL: HTTP 500 and a clear error in the logs"
