# DarkPDF

DarkPDF applies a dark overlay to PDF documents using a WebExtension.

## Firefox port

This branch adapts the extension manifest and extension scripts to Firefox's
WebExtensions implementation:

- Uses Manifest V3 with Firefox's `background.scripts` configuration.
- Declares a Gecko extension ID and minimum Firefox version.
- Uses the promise-based `browser.*` APIs.
- Handles PDF URLs with URL parsing, including URLs with query strings.
- Handles script-injection failures without breaking the popup.

### Important Firefox PDF.js limitation

Firefox displays PDFs using its built-in PDF.js viewer, which runs in a
privileged internal page. Firefox does not generally allow third-party
extensions to inject scripts into privileged browser pages.

Consequently, the original DarkPDF overlay technique may be blocked when a PDF
is opened in Firefox's built-in viewer. The extension can install and its
settings/toolbar logic can run, but that does **not** guarantee that the overlay
can be injected into the native PDF viewer.

A fully functional Firefox implementation needs a different rendering
architecture, such as an extension-owned PDF.js viewer bundled with the
extension. Loading remote JavaScript libraries at runtime is not an acceptable
substitute for bundling the viewer.

## Install temporarily for testing

1. Download or clone this branch.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Select **Load Temporary Add-on**.
4. Select the repository's `manifest.json`.

Temporary add-ons are removed when Firefox restarts.

## Settings

The popup provides:

- Manual dark-mode toggle.
- Automatic dark mode preference.
- Three overlay intensity levels.
- Keyboard shortcut: `Ctrl+Shift+9` (or `Command+Shift+9` on macOS).

## Original project

The original extension was developed for Chrome and Microsoft Edge. Its
original README and demonstration assets are retained in the repository
history.

## Built with

- [Firefox WebExtensions](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions)
- [UIKit](https://getuikit.com/)
