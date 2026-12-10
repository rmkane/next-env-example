#!/usr/bin/env bash
# Proves one production image serves different API URLs. Expects the image to be built.
set -euo pipefail

IMAGE=${IMAGE:-next-env-example:latest}
CID=
cleanup() { [ -z "$CID" ] || docker rm -f "$CID" >/dev/null; }
trap cleanup EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "ok:   $*"; }

for env in staging prod; do
  users=https://users.$env.example.com
  billing=https://billing.$env.example.com

  CID=$(docker run -d -p 127.0.0.1::3000 -e USERS_API_URL="$users" -e BILLING_API_URL="$billing" "$IMAGE")
  addr=$(docker port "$CID" 3000/tcp)
  html=$(curl -fs --retry 20 --retry-delay 1 --retry-all-errors "http://$addr/")

  for url in "$users" "$billing"; do
    for path in /actuator/health /swagger-ui/index.html /v3/api-docs; do
      # Once in the props tree and once in the context tree.
      count=$(grep -oF "href=\"$url$path\"" <<<"$html" | wc -l || true)
      [ "$count" -eq 2 ] || fail "$env: expected 2 links to $url$path, found $count"
    done
  done
  pass "$env: links to both APIs, top-level and nested, use the runtime URLs"

  [[ $html == *'href="/docs"'* ]] || fail "$env: internal link changed"
  pass "$env: internal link stays same-host"

  cleanup; CID=
done

if out=$(docker run --rm --entrypoint sh "$IMAGE" -c 'find /app -name ".env*" -not -path "*/node_modules/*"') && [ -z "$out" ]; then
  pass "image contains no .env file"
else
  fail "image contains: $out"
fi

# The names must not reach browser bundles either (they would if read client-side).
docker run --rm --entrypoint sh "$IMAGE" -c '[ -d /app/.next/static ] && ! grep -rqE "(USERS|BILLING)_API_URL" /app/.next/static' \
  || fail "API URL variable found in the browser bundle"
pass "browser bundle does not reference the API URL variables"

# Next.js keeps listening when startup fails, but answers every request with a 500.
CID=$(docker run -d -p 127.0.0.1::3000 -e USERS_API_URL=https://users.example.com "$IMAGE")
addr=$(docker port "$CID" 3000/tcp)
status=000
for _ in $(seq 20); do
  [ "$status" != 000 ] && break
  sleep 1
  status=$(curl -s -o /dev/null -w '%{http_code}' "http://$addr/docs" || true)
done
logs=$(docker logs "$CID" 2>&1)
[ "$status" = 500 ] || fail "missing variable: expected HTTP 500, got $status"
[[ $logs == *"BILLING_API_URL is not configured"* ]] || fail "missing variable: no clear error in logs"
pass "one missing variable: HTTP 500 and a clear error in the logs"
