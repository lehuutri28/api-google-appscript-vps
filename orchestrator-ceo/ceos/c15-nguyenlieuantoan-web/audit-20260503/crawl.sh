#!/bin/bash
set -u
BASE="https://nguyenlieuantoan.com"
SEEN=$(mktemp); QUEUE=$(mktemp); NEXT=$(mktemp)
echo "/" > "$QUEUE"
DEPTH=0; MAX_DEPTH=3
while [ "$DEPTH" -lt "$MAX_DEPTH" ] && [ -s "$QUEUE" ]; do
  echo "--- depth $DEPTH | queue=$(wc -l < "$QUEUE") ---" >&2
  : > "$NEXT"
  while IFS= read -r path; do
    [ -z "$path" ] && continue
    grep -Fxq "$path" "$SEEN" 2>/dev/null && continue
    echo "$path" >> "$SEEN"
    html=$(curl -s --max-time 12 "$BASE$path" 2>/dev/null) || continue
    # extract internal links
    echo "$html" | grep -oE 'href="(https?://nguyenlieuantoan\.com[^"]*|/[^"]*)"' \
      | sed -E 's|href="https?://nguyenlieuantoan\.com||; s|href="||; s|"$||' \
      | grep -vE '^(#|mailto:|tel:|javascript:)' \
      | sed -E 's|#.*$||' \
      | grep -vE '\.(jpg|jpeg|png|gif|webp|css|js|ico|svg|pdf|zip)(\?|$)' \
      | sort -u >> "$NEXT"
  done < "$QUEUE"
  sort -u "$NEXT" -o "$QUEUE"
  DEPTH=$((DEPTH+1))
done
sort -u "$SEEN" > urls-all.txt
wc -l urls-all.txt
