#!/bin/bash

# Check if ImageMagick is installed
if ! command -v compare &> /dev/null; then
    echo "ERROR: ImageMagick is not installed."
    echo "Install it with: brew install imagemagick"
    exit 1
fi

BASELINE_DIR="screenshots/baseline"
CURRENT_DIR="screenshots/current"
DIFF_DIR="screenshots/diff"

if [ ! -d "$BASELINE_DIR" ]; then
    echo "ERROR: $BASELINE_DIR not found. Run 'npm run test:visual' first."
    exit 1
fi

if [ ! -d "$CURRENT_DIR" ]; then
    echo "ERROR: $CURRENT_DIR not found. Copy current screenshots before running compare."
    exit 1
fi

mkdir -p "$DIFF_DIR"

PASS_COUNT=0
FAIL_COUNT=0
THRESHOLD=500

for baseline_file in "$BASELINE_DIR"/*.png; do
    filename=$(basename "$baseline_file")
    current_file="$CURRENT_DIR/$filename"

    if [ ! -f "$current_file" ]; then
        echo "MISSING: $filename"
        ((FAIL_COUNT++))
        continue
    fi

    # Compare images with 5% fuzz tolerance
    diff_file="$DIFF_DIR/$filename"
    metric=$(compare -metric AE -fuzz 5% "$baseline_file" "$current_file" "$diff_file" 2>&1 || true)

    if [[ "$metric" =~ ^[0-9]+$ ]]; then
        if [ "$metric" -gt "$THRESHOLD" ]; then
            echo "FAIL: $filename (${metric} pixels differ, threshold: $THRESHOLD)"
            ((FAIL_COUNT++))
        else
            echo "PASS: $filename ($metric pixels differ)"
            ((PASS_COUNT++))
        fi
    else
        echo "ERROR: Could not compare $filename"
        ((FAIL_COUNT++))
    fi
done

echo ""
echo "=========================================="
echo "Results: $PASS_COUNT passed, $FAIL_COUNT failed"
echo "=========================================="

if [ "$FAIL_COUNT" -gt 0 ]; then
    exit 1
fi
