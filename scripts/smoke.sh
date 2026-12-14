#!/usr/bin/env bash
# Starts the Docker image with placeholder books and checks every route, conversions included.
# Usage: scripts/smoke.sh <image>
set -euo pipefail
image="$1"
name="anaquel-smoke-$$"
base="http://127.0.0.1:4399"
trap 'docker logs "$name" || true; docker rm -f "$name" >/dev/null' EXIT

docker run -d --name "$name" -p 127.0.0.1:4399:4321 "$image" >/dev/null
docker exec "$name" node scripts/seed.mjs /books
for _ in $(seq 30); do curl -fs "$base/healthz" >/dev/null && break; sleep 1; done

page=$(curl -fs "$base/")
[ "$(grep -o 'class="slot"' <<<"$page" | wc -l)" -eq 40 ]
grep -q 'data-format="azw3"' <<<"$page"

# The shortest book keeps the conversions quick.
id=$(grep -oE 'data-book="[^"]+Metamorphosis' <<<"$page" | grep -oE '[0-9a-f]{12}' | tail -1)
for format in epub azw3 mobi docx txt pdf; do
  size=$(curl -fs --max-time 300 -o /dev/null -w '%{size_download}' "$base/api/books/$id/download?format=$format")
  echo "$format: $size bytes"
  [ "$size" -gt 1000 ]
done
[ "$(curl -s -o /dev/null -w '%{http_code}' "$base/api/books/$id/download?format=exe")" = 400 ]
echo "Smoke test passed"
