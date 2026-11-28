(() => {
    "use strict";

    const OVERLAY_ID = "darkpdf-overlay";
    const BUTTON_ID = "darkpdf-toggle";
    const shades = ["#bfbfbf", "#d9d9d9", "#f2f2f2"];

    let enabled = false;
    let overlay;
    let button;

    function getShade(value) {
        const index = Number(value);
        return Number.isInteger(index) && index >= 0 && index < shades.length
            ? shades[index]
            : shades[1];
    }

    function updateButton() {
        if (!button) return;
        button.textContent = enabled ? "DarkPDF: On" : "DarkPDF: Off";
        button.setAttribute("aria-pressed", String(enabled));
    }

    function applyOverlay() {
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = OVERLAY_ID;
            Object.assign(overlay.style, {
                position: "fixed",
                inset: "0",
                width: "100vw",
                height: "100vh",
                pointerEvents: "none",
                mixBlendMode: "difference",
                zIndex: "2147483646",
                backgroundColor: shades[1]
            });
            document.documentElement.appendChild(overlay);
        }

        browser.storage.sync.get("slider-state").then(({ "slider-state": value }) => {
            if (overlay) overlay.style.backgroundColor = getShade(value);
        });
    }

    function setEnabled(value) {
        enabled = Boolean(value);

        if (enabled) {
            applyOverlay();
        } else if (overlay) {
            overlay.remove();
            overlay = undefined;
        }

        updateButton();
    }

    function toggle() {
        setEnabled(!enabled);
    }

    function createButton() {
        if (button) return;

        button = document.createElement("button");
        button.id = BUTTON_ID;
        button.type = "button";
        button.textContent = "DarkPDF: Off";
        button.setAttribute("aria-pressed", "false");

        Object.assign(button.style, {
            position: "fixed",
            right: "20px",
            bottom: "20px",
            zIndex: "2147483647",
            padding: "9px 13px",
            border: "1px solid #777",
            borderRadius: "6px",
            background: "#242424",
            color: "#fff",
            font: "600 13px system-ui, sans-serif",
            cursor: "pointer",
            boxShadow: "0 2px 8px #0008"
        });

        button.addEventListener("click", toggle);
        document.documentElement.appendChild(button);
    }

    async function initialize() {
        createButton();

        const settings = await browser.storage.sync.get([
            "checkbox-state",
            "slider-state"
        ]);

        // Respect the automatic-mode preference when a PDF opens.
        setEnabled(settings["checkbox-state"] === true);
    }

    browser.runtime.onMessage.addListener((message) => {
        if (message?.type === "darkpdf-toggle") {
            toggle();
        }
    });

    browser.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "sync") return;

        if (changes["slider-state"] && overlay) {
            overlay.style.backgroundColor = getShade(
                changes["slider-state"].newValue
            );
        }

        if (changes["checkbox-state"]) {
            // Changing automatic mode updates the current viewer as well.
            setEnabled(changes["checkbox-state"].newValue === true);
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();
