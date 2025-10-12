#!/usr/bin/env bash
set -euo pipefail

API_URL=${API_URL:-http://localhost:3000}
PDF_PATH=${1:-examples/qr_assignment.pdf}

if [ ! -f "$PDF_PATH" ]; then
  echo "Sample PDF not found at $PDF_PATH" >&2
  exit 1
fi

echo "Uploading $PDF_PATH ..."
RESP=$(curl -s -F file=@"$PDF_PATH" "$API_URL/api/upload")
echo "Response: $RESP"
FILE_ID=$(echo "$RESP" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{console.log(JSON.parse(s).fileId||'')}catch(e){}})")
if [ -z "$FILE_ID" ]; then
  echo "Failed to get fileId" >&2
  exit 1
fi

echo "Polling results for fileId=$FILE_ID ..."
for i in $(seq 1 30); do
  curl -s "$API_URL/api/status?fileId=$FILE_ID" | jq . || true
  sleep 1
done

echo "Final results:" 
curl -s "$API_URL/api/results?fileId=$FILE_ID" | jq .


