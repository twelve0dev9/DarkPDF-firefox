document.addEventListener("DOMContentLoaded", async () => {
    const checkbox = document.getElementById("auto-dark");
    const slider = document.getElementById("tint-slider");

    async function setBadge(text, tabId) {
        try {
            await browser.action.setBadgeText({ text, tabId });
            if (text) {
                setTimeout(() => {
                    browser.action.setBadgeText({ text: "", tabId }).catch(() => {});
                }, 500);
            }
        } catch (error) {
            console.debug("DarkPDF: unable to update toolbar badge.", error);
        }
    }

    function isPdfUrl(rawUrl) {
        if (!rawUrl) return false;

        try {
            return new URL(rawUrl).pathname.toLowerCase().endsWith(".pdf");
        } catch {
            return false;
        }
    }

    const [activeTab] = await browser.tabs.query({
        currentWindow: true,
        active: true
    });

    if (activeTab && isPdfUrl(activeTab.url)) {
        try {
            await browser.scripting.executeScript({
                target: { tabId: activeTab.id },
                files: ["scripts/toggle.js"]
            });
            await setBadge("✓", activeTab.id);
        } catch (error) {
            console.error("DarkPDF: Firefox could not inject the dark-mode overlay.", error);
            await setBadge("✕", activeTab.id);
        }
    } else if (activeTab) {
        await setBadge("✕", activeTab.id);
    }

    const stored = await browser.storage.sync.get([
        "checkbox-state",
        "slider-state"
    ]);

    if (stored["checkbox-state"] !== undefined) {
        checkbox.checked = stored["checkbox-state"];
    }

    if (stored["slider-state"] !== undefined) {
        const value = Number(stored["slider-state"]);
        if (Number.isInteger(value) && value >= 0 && value <= 2) {
            slider.value = String(value);
        }
    }

    slider.addEventListener("input", async () => {
        await browser.storage.sync.set({
            "slider-state": Number(slider.value)
        });
    });

    checkbox.addEventListener("change", async (event) => {
        await browser.storage.sync.set({
            "checkbox-state": event.target.checked
        });
    });
});
