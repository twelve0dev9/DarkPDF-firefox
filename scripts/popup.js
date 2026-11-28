document.addEventListener("DOMContentLoaded", async () => {
    const checkbox = document.getElementById("auto-dark");
    const slider = document.getElementById("tint-slider");
    const status = document.getElementById("popup-status");

    function showStatus(message, type = "warning") {
        status.textContent = message;
        status.hidden = false;
        status.className = "popup-status";
        if (type === "error") status.classList.add("is-error");
        if (type === "success") status.classList.add("is-success");
    }

    function isPdfUrl(rawUrl) {
        if (!rawUrl) return false;

        try {
            return new URL(rawUrl).pathname.toLowerCase().endsWith(".pdf");
        } catch {
            return false;
        }
    }

    try {
        const [activeTab] = await browser.tabs.query({
            currentWindow: true,
            active: true
        });

        if (!activeTab) {
            showStatus("DarkPDF could not identify the active tab.", "error");
        } else if (isPdfUrl(activeTab.url)) {
            // Firefox's built-in PDF.js viewer is a privileged page.
            // Avoid a guaranteed-to-fail executeScript() call and explain why.
            showStatus(
                "PDF detected, but Firefox blocks extensions from modifying its built-in PDF viewer. The dark overlay cannot be applied here yet.",
                "error"
            );
        } else {
            showStatus(
                "Open a PDF document to use DarkPDF. The current tab is not a PDF."
            );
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
            try {
                await browser.storage.sync.set({
                    "slider-state": Number(slider.value)
                });
            } catch (error) {
                console.error("DarkPDF: failed to save intensity setting.", error);
                showStatus("Could not save the intensity setting.", "error");
            }
        });

        checkbox.addEventListener("change", async (event) => {
            try {
                await browser.storage.sync.set({
                    "checkbox-state": event.target.checked
                });
            } catch (error) {
                console.error("DarkPDF: failed to save automatic mode setting.", error);
                showStatus("Could not save the automatic mode setting.", "error");
            }
        });
    } catch (error) {
        console.error("DarkPDF popup initialization failed:", error);
        showStatus("DarkPDF could not initialize. Check the extension's browser console for details.", "error");
    }
});
