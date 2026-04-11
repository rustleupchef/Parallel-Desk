let devices = [];

document.addEventListener('DOMContentLoaded', async () => {
    log("Popup loaded, fetching devices...");
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'http://localhost:3000/devices');
    xhr.onload = async function () {

        if (xhr.status === 200 && xhr.readyState === 4) {
            devices = JSON.parse(xhr.responseText);
            const mouseSelect = document.getElementById("mouse");
            const keyboardSelect = document.getElementById("keyboard");


            devices.forEach(device => {
                const option = document.createElement("option");
                option.value = JSON.stringify(device);
                option.textContent = `${device.vendorId}:${device.productId}`;

                if (device.usage === 6)
                    keyboardSelect.appendChild(option);

                if (device.usage === 2)
                    mouseSelect.appendChild(option);
            });
        }
    };
    xhr.send();

    document.getElementById("save-button").addEventListener("click", save);
    document.getElementById("toggle-button").addEventListener("click", toggle);
});

async function log(text) {
    let tabs = await browser.tabs.query({ active: true, currentWindow: true });
    let port = browser.tabs.connect(tabs[0].id, { name: "popup-port" });
    port.postMessage({ message: "LOG", data: text });
}

async function save() {
    log("Saving KBM data...");

    const keyboard = JSON.parse(document.getElementById("keyboard").value);
    const mouse = JSON.parse(document.getElementById("mouse").value);
    const speed = document.getElementById("speed").value;
    browser.runtime.sendMessage({ message: "SAVE", data: { keyboard, mouse, speed } });
}

async function toggle() {
    log("Toggling enabled state...");
    browser.runtime.sendMessage({ message: "TOGGLE" });
}