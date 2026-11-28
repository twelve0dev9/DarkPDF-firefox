// This file runs in the target tab after browser.scripting.executeScript().
(async () => {
    const { "slider-state": storedValue } =
        await browser.storage.sync.get("slider-state");

    const parsedValue = Number(storedValue);
    const colorIndex =
        Number.isInteger(parsedValue) && parsedValue >= 0 && parsedValue <= 2
            ? parsedValue
            : 1;

    const existingOverlay = document.getElementById("darkDiv");

    // Clicking the extension again removes an existing overlay.
    if (existingOverlay) {
        existingOverlay.remove();
        return;
    }

    const sliderColors = ["#bfbfbf", "#d9d9d9", "#f2f2f2"];
    const overlay = document.createElement("div");

    overlay.id = "darkDiv";
    Object.assign(overlay.style, {
        position: "fixed",
        pointerEvents: "none",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        backgroundColor: sliderColors[colorIndex],
        mixBlendMode: "difference",
        zIndex: "2147483647"
    });

    (document.body || document.documentElement).appendChild(overlay);
})();
