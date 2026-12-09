#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

VERSION=$(grep -m1 '"version"' manifest.json | sed -E 's/.*"version": "([^"]+)".*/\1/')
ZIP_NAME="gmail-ui-customizer-v${VERSION}.zip"
XPI_NAME="gmail-ui-customizer.xpi"

rm -f gmail-ui-customizer-v*.zip gmail-ui-customizer.xpi

zip -r -FS "$ZIP_NAME" manifest.json background.js defaults.js modal.js content.js styles.css icons/icon-*.png
cp "$ZIP_NAME" "$XPI_NAME"

echo "AMO ZIP ready: $ZIP_NAME"
echo "XPI ready: $XPI_NAME"
