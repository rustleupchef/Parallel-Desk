let enabled = false;
let keyboard = null;
let mouse = null;

browser.runtime.onMessage.addListener((msg) => {
    if (msg.message === "TOGGLE") {
        enabled = !enabled;
        console.log("Enabled:", enabled);
    }
    
    if (msg.message === "SAVE") {
        keyboard = msg.data.keyboard;
        mouse = msg.data.mouse;
        console.log("Saved KBM data:", { keyboard, mouse });
    }
});

setInterval(async () => {
    console.log("Checking for KBM data... Enabled:", enabled, "Keyboard:", keyboard, "Mouse:", mouse);
    if (!enabled) return;
    if (!keyboard || !mouse) return;
       try {
        const res = await fetch('http://localhost:3000/data');
        const data = await res.json();

        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        if (tabs[0]) {
            browser.tabs.sendMessage(tabs[0].id, { message: "KBM_DATA", data });
        }
    } catch (e) {
        console.error("Error fetching KBM data:", e);
    }
}, 100);