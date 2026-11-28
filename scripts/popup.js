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

    try {
        const [activeTab] = await browser.tabs.query({
            currentWindow: true,
            active: true
        });

        const viewerPrefix = browser.runtime.getURL("pdfjs/web/viewer.html");
        if (activeTab?.url?.startsWith(viewerPrefix)) {
            showStatus(
                "PDF.js viewer is active. Use the DarkPDF button at the bottom-right of the document to toggle the overlay.",
                "success"
            );
        } else {
            showStatus(
                "Open an HTTP(S) PDF in a browser tab. DarkPDF will redirect it to its bundled PDF.js viewer."
            );
        }

        const stored = await browser.storage.sync.get([
            "checkbox-state",
            "slider-state"
        ]);

        checkbox.checked = stored["checkbox-state"] === true;

        const value = Number(stored["slider-state"]);
        if (Number.isInteger(value) && value >= 0 && value <= 2) {
            slider.value = String(value);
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
