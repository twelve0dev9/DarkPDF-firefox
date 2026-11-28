// Tracks tabs where DarkPDF has already been applied automatically.
const processedTabs = new Set();

function isPdfUrl(rawUrl) {
    if (!rawUrl) return false;

    try {
        return new URL(rawUrl).pathname.toLowerCase().endsWith(".pdf");
    } catch {
        return false;
    }
}

async function setBadge(text, tabId) {
    try {
        await browser.action.setBadgeText({ text, tabId });
        if (text) {
            setTimeout(() => {
                browser.action.setBadgeText({ text: "", tabId }).catch(() => {});
            }, 1250);
        }
    } catch (error) {
        // Badge APIs are cosmetic; failure must not prevent the main operation.
        console.debug("DarkPDF: unable to update toolbar badge.", error);
    }
}

async function runScriptWithBadge(tabId) {
    try {
        await browser.scripting.executeScript({
            target: { tabId },
            files: ["scripts/toggle.js"]
        });

        processedTabs.add(tabId);
        await setBadge("✓", tabId);
    } catch (error) {
        console.error("DarkPDF: could not access this tab.", error);
        await setBadge("✕", tabId);
    }
}

// Keyboard shortcut: Ctrl/Command + Shift + 9.
browser.commands.onCommand.addListener(async (command) => {
    if (command !== "run-dark-mode") return;

    const [activeTab] = await browser.tabs.query({
        currentWindow: true,
        active: true
    });

    if (activeTab && isPdfUrl(activeTab.url)) {
        await runScriptWithBadge(activeTab.id);
    }
});

// Apply automatic dark mode when the user switches to a PDF tab.
browser.tabs.onActivated.addListener(async ({ tabId }) => {
    try {
        const tab = await browser.tabs.get(tabId);
        const { "checkbox-state": enabled } =
            await browser.storage.sync.get("checkbox-state");

        if (enabled === true && isPdfUrl(tab.url) && !processedTabs.has(tabId)) {
            await runScriptWithBadge(tabId);
        }
    } catch (error) {
        console.debug("DarkPDF: unable to process activated tab.", error);
    }
});

// Apply automatic dark mode when a tab navigates to a PDF.
browser.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
    if (!changeInfo.url || !isPdfUrl(changeInfo.url)) return;

    try {
        const { "checkbox-state": enabled } =
            await browser.storage.sync.get("checkbox-state");

        if (enabled === true) {
            // Navigation to a new PDF should be treated as a fresh document.
            processedTabs.delete(tabId);
            await runScriptWithBadge(tabId);
        }
    } catch (error) {
        console.debug("DarkPDF: unable to process updated tab.", error);
    }
});

browser.tabs.onRemoved.addListener((tabId) => {
    processedTabs.delete(tabId);
});
