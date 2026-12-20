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
# The image ships calibre, so the help page must say conversions are on.
curl -fs "$base/help" | grep -q 'class="state on"'

# The shortest book keeps the conversions quick.
id=$(grep -oE 'data-book="[^"]+Metamorphosis' <<<"$page" | grep -oE '[0-9a-f]{12}' | tail -1)
# A GET only serves what POST /convert has made, so links elsewhere cannot start calibre.
[ "$(curl -s -o /dev/null -w '%{http_code}' "$base/api/books/$id/download?format=azw3")" = 409 ]
for format in epub azw3 mobi docx txt pdf; do
  if [ "$format" != epub ]; then
    curl -fs --max-time 300 -X POST -H 'Content-Type: application/json' -d "{\"format\":\"$format\"}" \
      "$base/api/books/$id/convert" >/dev/null
  fi
  size=$(curl -fs -o /dev/null -w '%{size_download}' "$base/api/books/$id/download?format=$format")
  echo "$format: $size bytes"
  [ "$size" -gt 1000 ]
done
[ "$(curl -s -o /dev/null -w '%{http_code}' "$base/api/books/$id/download?format=exe")" = 400 ]

# Other formats come back in as epubs.
docx=$(mktemp)
curl -fs -o "$docx" "$base/api/books/$id/download?format=docx"
curl -fs --max-time 300 -X POST -H 'Content-Type: application/octet-stream' --data-binary "@$docx" \
  "$base/api/books?from=docx&name=Smoke.docx" | grep -q '\.epub"'
rm -f "$docx"
# A DOCX that points at a file on the server is refused, not converted.
bad=$(mktemp -d)
mkdir -p "$bad/word/_rels"
printf '%s' '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>' >"$bad/[Content_Types].xml"
printf '%s' '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body/></w:document>' >"$bad/word/document.xml"
printf '%s' '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="file:///proc/1/environ" TargetMode="External"/></Relationships>' >"$bad/word/_rels/document.xml.rels"
(cd "$bad" && python3 -c "import zipfile,os; z=zipfile.ZipFile('x.docx','w'); [z.write(p) for p in ['[Content_Types].xml','word/document.xml','word/_rels/document.xml.rels']]")
curl -s --max-time 60 -X POST -H 'Content-Type: application/octet-stream' --data-binary "@$bad/x.docx" \
  "$base/api/books?from=docx&name=Bad.docx" | grep -q '"unsafe"'
rm -rf "$bad"
[ "$(curl -fs "$base/" | grep -o 'class="slot"' | wc -l)" -eq 41 ]
[ "$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'Content-Type: application/octet-stream' --data-binary x "$base/api/books?from=html")" = 415 ]
# Licences: the fonts' OFL is served, and the image carries its NOTICE.
curl -fs "$base/licenses.txt" | grep -q "SIL OPEN FONT LICENSE"
docker exec "$name" test -s /usr/share/doc/anaquel/NOTICE
echo "Smoke test passed"
