# DarkPDF

DarkPDF adds a dark overlay to PDF documents.

## Firefox port

The Firefox version uses a bundled, extension-owned [Mozilla PDF.js](https://github.com/mozilla/pdf.js) viewer. This avoids injecting scripts into Firefox's protected built-in PDF viewer.

### Setup

The PDF.js distribution is downloaded from the official Mozilla release and is intentionally not committed to this repository.

On Ubuntu/Debian, install the required tools if needed:

```bash
sudo apt install curl unzip
```

Run the setup script from the repository root:

```bash
bash scripts/setup-pdfjs.sh
```

The script:
- Downloads the pinned PDF.js `v6.5.438` generic distribution.
- Verifies the archive against its SHA-256 checksum.
- Places the complete `build/` and `web/` distribution under `pdfjs/`.
- Adds DarkPDF's viewer integration script to the PDF.js viewer page.

The generated `pdfjs/` directory is ignored by Git. Run the setup script again after cloning the repository or updating the pinned PDF.js version.

### Load the extension

1. Run the PDF.js setup script.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Select **Load Temporary Add-on**.
4. Select this repository's `manifest.json`.

### Usage

- Navigate to an HTTP(S) URL ending in `.pdf`. DarkPDF redirects the top-level navigation to its bundled PDF.js viewer.
- Use the **DarkPDF: On/Off** button at the bottom-right of the viewer to toggle the overlay.
- The popup controls the automatic-mode preference and overlay intensity.
- Keyboard shortcut: `Ctrl+Shift+9` (or `Command+Shift+9` on macOS).

### Current limitations

- Automatic navigation interception currently detects top-level HTTP(S) URLs whose path ends in `.pdf`. PDFs served from extensionless URLs or opened from local `file://` paths are not automatically intercepted.
- The extension requests access to all websites so the extension-owned viewer can fetch PDF files from their original origins. Cross-origin servers, authentication flows, and unusual range-request configurations may still prevent some documents from loading.
- The PDF.js viewer distribution is kept separate from this repository to avoid committing hundreds of upstream files. The setup script pins its version and verifies its checksum.

## PDF.js

PDF.js is distributed under the Apache License 2.0. Its distribution also contains third-party components with their own license notices. The complete upstream distribution and notices are retained in the generated `pdfjs/` directory.

- [PDF.js repository](https://github.com/mozilla/pdf.js)
- [PDF.js v6.5.438 release](https://github.com/mozilla/pdf.js/releases/tag/v6.5.438)

## Install temporarily for testing

Temporary add-ons are removed when Firefox restarts. Repeat the setup step if the generated `pdfjs/` directory is missing, then reload the add-on from `about:debugging`.

## Original project

The original extension was developed for Chromium-based browsers. Its original demo assets and project history are retained in this repository.
