let enabled = false;
let keyboard = null;
let mouse = null;

browser.runtime.onMessage.addListener(async (msg) => {
    if (msg.message === "TOGGLE") {
        enabled = !enabled;
        console.log("Enabled:", enabled);

        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        if (tabs[0]) {
            browser.tabs.sendMessage(tabs[0].id, { message: "ENABLED", enabled });
        }
    }
    
    if (msg.message === "SAVE") {
        keyboard = msg.data.keyboard;
        mouse = msg.data.mouse;
        console.log("Saved KBM data:", { keyboard, mouse });
    }
});

setInterval(async () => {
    if (!enabled) return;
    if (!keyboard || !mouse) return;
       try {
        const res = await fetch('http://localhost:3000/data');
        const devices = await res.json();
        const filtered = devices.filter(device => {
            console.log("Checking device:", device);
            if (!device) {
                console.log("Is null");
                return false;
            }

            if (device.data.type === "keyboard") {
                console.log("Incorrect Keyboard");
                console.log("Device:", device);
                console.log("Keyboard:", keyboard);
                return device.vendorID == keyboard.vendorId && device.productID == keyboard.productId;
            }
            if (device.data.type === "mouse") {
                console.log("Incorrect Mouse");
                console.log("Device:", device);
                console.log("Mouse:", mouse);
                return device.vendorID == mouse.vendorId && device.productID == mouse.productId;
            }

            console.log("How did we get here?");

            return false;
        });

        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        if (tabs[0]) {
            browser.tabs.sendMessage(tabs[0].id, { message: "KBM_DATA", data : filtered });
        }
    } catch (e) {
        console.error("Error fetching KBM data:", e);
    }
}, 100);