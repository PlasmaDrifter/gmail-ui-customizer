#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

VERSION=$(python3 -c 'import json; print(json.load(open("manifest.json", encoding="utf-8"))["version"])')
ZIP_NAME="gmail-ui-customizer-v${VERSION}.zip"
TMP_ZIP=".tmp-${ZIP_NAME}"
XPI_NAME="gmail-ui-customizer.xpi"

trap 'rm -f "$TMP_ZIP"' EXIT
zip -r -q "$TMP_ZIP" manifest.json background.js defaults.js modal.js content.js styles.css icons/icon-*.png
rm -f gmail-ui-customizer-v*.zip gmail-ui-customizer.xpi
mv "$TMP_ZIP" "$ZIP_NAME"
cp "$ZIP_NAME" "$XPI_NAME"

echo "AMO ZIP ready: $ZIP_NAME"
echo "XPI ready: $XPI_NAME"
