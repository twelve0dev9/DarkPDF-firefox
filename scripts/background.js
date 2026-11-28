const PDF_VIEWER_URL = browser.runtime.getURL("pdfjs/web/viewer.html");

function isHttpPdfUrl(rawUrl) {
    if (!rawUrl) return false;

    try {
        const url = new URL(rawUrl);
        return (
            (url.protocol === "http:" || url.protocol === "https:") &&
            url.pathname.toLowerCase().endsWith(".pdf")
        );
    } catch {
        return false;
    }
}

// Redirect top-level HTTP(S) PDF navigations into the bundled PDF.js viewer.
// Firefox MV3 supports webRequestBlocking; this is Firefox-specific behavior.
browser.webRequest.onBeforeRequest.addListener(
    (details) => {
        if (!isHttpPdfUrl(details.url)) return {};

        const viewerUrl = new URL(PDF_VIEWER_URL);
        viewerUrl.searchParams.set("file", details.url);

        return { redirectUrl: viewerUrl.href };
    },
    {
        urls: ["http://*/*", "https://*/*"],
        types: ["main_frame"]
    },
    ["blocking"]
);

// The viewer page listens for this message and toggles its own overlay.
browser.commands.onCommand.addListener(async (command) => {
    if (command !== "run-dark-mode") return;

    try {
        const [activeTab] = await browser.tabs.query({
            currentWindow: true,
            active: true
        });

        if (activeTab?.id !== undefined) {
            await browser.tabs.sendMessage(activeTab.id, {
                type: "darkpdf-toggle"
            });
        }
    } catch (error) {
        console.debug("DarkPDF: no active viewer accepted the toggle.", error);
    }
});

// Remove any obsolete tab bookkeeping when tabs close.
browser.tabs.onRemoved.addListener(() => {});
