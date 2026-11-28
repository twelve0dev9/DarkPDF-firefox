#!/usr/bin/env bash
set -euo pipefail

# Pinned upstream PDF.js generic distribution.
PDFJS_VERSION="6.5.438"
ARCHIVE_NAME="pdfjs-${PDFJS_VERSION}-dist.zip"
DOWNLOAD_URL="https://github.com/mozilla/pdf.js/releases/download/v${PDFJS_VERSION}/${ARCHIVE_NAME}"
EXPECTED_SHA256="fcbe9ba21d9911843e3502adc178a7f549a524a4055f887bedc942e5490c6ba1"

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
DEST_DIR="${ROOT_DIR}/pdfjs"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

for command in curl unzip sha256sum python3; do
    if ! command -v "${command}" >/dev/null 2>&1; then
        printf 'Missing required command: %s\n' "${command}" >&2
        exit 1
    fi
done

printf 'Downloading PDF.js %s...\n' "${PDFJS_VERSION}"
curl --fail --location --retry 3 "${DOWNLOAD_URL}" -o "${TMP_DIR}/${ARCHIVE_NAME}"

actual_sha256="$(sha256sum "${TMP_DIR}/${ARCHIVE_NAME}" | awk '{print $1}')"
if [[ "${actual_sha256}" != "${EXPECTED_SHA256}" ]]; then
    printf 'PDF.js archive checksum mismatch.\nExpected: %s\nActual:   %s\n' \
        "${EXPECTED_SHA256}" "${actual_sha256}" >&2
    exit 1
fi

mkdir -p "${TMP_DIR}/unpacked"
unzip -q "${TMP_DIR}/${ARCHIVE_NAME}" -d "${TMP_DIR}/unpacked"

test -f "${TMP_DIR}/unpacked/web/viewer.html"
test -f "${TMP_DIR}/unpacked/build/pdf.mjs"
test -f "${TMP_DIR}/unpacked/build/pdf.worker.mjs"

rm -rf "${DEST_DIR}"
mkdir -p "${DEST_DIR}"
cp -a "${TMP_DIR}/unpacked/build" "${DEST_DIR}/"
cp -a "${TMP_DIR}/unpacked/web" "${DEST_DIR}/"
cp "${TMP_DIR}/unpacked/LICENSE" "${DEST_DIR}/LICENSE"

# Inject DarkPDF's extension-page integration into the upstream viewer.
python3 - "${DEST_DIR}/web/viewer.html" <<'PY'
from pathlib import Path
import sys

viewer = Path(sys.argv[1])
html = viewer.read_text(encoding="utf-8")
marker = "</body>"
script = '<script src="../../scripts/viewer-integration.js"></script>'

if script not in html:
    if marker not in html:
        raise SystemExit("Could not locate </body> in the PDF.js viewer.")
    html = html.replace(marker, f"{script}\n{marker}", 1)
    viewer.write_text(html, encoding="utf-8")
PY

printf 'PDF.js %s installed in %s\n' "${PDFJS_VERSION}" "${DEST_DIR}"
