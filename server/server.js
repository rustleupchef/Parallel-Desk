const http = require('http');
const HID = require('node-hid');
const fs = require('fs');

const HID_KEYCODES = {
    0x04: "A", 0x05: "B", 0x06: "C", 0x07: "D", 0x08: "E", 0x09: "F",
    0x0a: "G", 0x0b: "H", 0x0c: "I", 0x0d: "J", 0x0e: "K", 0x0f: "L",
    0x10: "M", 0x11: "N", 0x12: "O", 0x13: "P", 0x14: "Q", 0x15: "R",
    0x16: "S", 0x17: "T", 0x18: "U", 0x19: "V", 0x1a: "W", 0x1b: "X",
    0x1c: "Y", 0x1d: "Z",
    0x1e: "1", 0x1f: "2", 0x20: "3", 0x21: "4", 0x22: "5",
    0x23: "6", 0x24: "7", 0x25: "8", 0x26: "9", 0x27: "0",
    0x28: "Enter", 0x29: "Escape", 0x2a: "Backspace", 0x2b: "Tab",
    0x2c: "Space", 0x2d: "-", 0x2e: "=", 0x2f: "[", 0x30: "]",
    0x31: "\\", 0x33: ";", 0x34: "'", 0x35: "`", 0x36: ",",
    0x37: ".", 0x38: "/", 0x39: "CapsLock",
    0x3a: "F1", 0x3b: "F2", 0x3c: "F3", 0x3d: "F4", 0x3e: "F5",
    0x3f: "F6", 0x40: "F7", 0x41: "F8", 0x42: "F9", 0x43: "F10",
    0x44: "F11", 0x45: "F12",
    0x4f: "→", 0x50: "←", 0x51: "↓", 0x52: "↑",
    0x4a: "Home", 0x4b: "PageUp", 0x4c: "Delete",
    0x4d: "End", 0x4e: "PageDown",
    0xe0: "Left Ctrl", 0xe1: "Left Shift", 0xe2: "Left Alt",
    0xe3: "Left Meta", 0xe4: "Right Ctrl", 0xe5: "Right Shift",
    0xe6: "Right Alt", 0xe7: "Right Meta",
};

const MOUSE_BUTTONS = ["Left", "Right", "Middle", "Back", "Forward"];

function transformMouseData(data) {
    const interpreted = { type: "mouse_data", fields: [] };

    if (data.length >= 1) {
        const buttons = data[0];
        const pressed = MOUSE_BUTTONS.filter((_, i) => buttons & (1 << i));
        interpreted.fields.push({
            name: "Buttons",
            raw: `0x${buttons.toString(16).padStart(2, "0")}`,
            value: pressed.length ? pressed.join(" + ") : "None",
            bits: buttons.toString(2).padStart(8, "0"),
        });
    }
    if (data.length >= 3) {
        const dx = data[1] > 127 ? data[1] - 256 : data[1];
        const dy = data[2] > 127 ? data[2] - 256 : data[2];
        interpreted.fields.push({ name: "ΔX", raw: `0x${data[1].toString(16).padStart(2, "0")}`, value: `${dx > 0 ? "+" : ""}${dx} px` });
        interpreted.fields.push({ name: "ΔY", raw: `0x${data[2].toString(16).padStart(2, "0")}`, value: `${dy > 0 ? "+" : ""}${dy} px` });
    }
    if (data.length >= 4) {
        const wheel = data[3] > 127 ? data[3] - 256 : data[3];
        if (wheel !== 0) {
            interpreted.fields.push({ name: "Wheel", raw: `0x${data[3].toString(16).padStart(2, "0")}`, value: `${wheel > 0 ? "↑" : "↓"} ${Math.abs(wheel)}` });
        }
    }

    interpreted.hex = Array.from(data).map(b => b.toString(16).padStart(2, "0")).join(" ");
    return interpreted;
}

function transformKeyboardData(data) {
    const interpreted = { type: "keyboard_data", fields: [] };

    if (data.length >= 1) {
        const mods = data[0];
        const modNames = [];
        if (mods & 0x01) modNames.push("L-Ctrl");
        if (mods & 0x02) modNames.push("L-Shift");
        if (mods & 0x04) modNames.push("L-Alt");
        if (mods & 0x08) modNames.push("L-Meta");
        if (mods & 0x10) modNames.push("R-Ctrl");
        if (mods & 0x20) modNames.push("R-Shift");
        if (mods & 0x40) modNames.push("R-Alt");
        if (mods & 0x80) modNames.push("R-Meta");
        interpreted.fields.push({
            name: "Modifiers",
            raw: `0x${mods.toString(16).padStart(2, "0")}`,
            value: modNames.length ? modNames.join(" + ") : "None",
            bits: mods.toString(2).padStart(8, "0"),
        });
    }

    const keycodes = [];
    for (let i = 2; i < Math.min(data.length, 8); i++) {
        if (data[i] !== 0) {
            keycodes.push({
                raw: `0x${data[i].toString(16).padStart(2, "0")}`,
                key: HID_KEYCODES[data[i]] || `Unknown(${data[i]})`,
            });
        }
    }
    interpreted.fields.push({
        name: "Keys Pressed",
        raw: keycodes.map(k => k.raw).join(", ") || "0x00",
        value: keycodes.map(k => k.key).join(" + ") || "None",
    });

    interpreted.hex = Array.from(data).map(b => b.toString(16).padStart(2, "0")).join(" ");
    return interpreted;
}

const device = HID.devices();
const uniques = new Set();
const filteredDevices = device.filter(device => {
    const uniqueKey = `${device.vendorId}:${device.productId}`;
    if (uniques.has(uniqueKey)) {
        return false;
    } else {
        uniques.add(uniqueKey);
        return device.usage === 2 || device.usage === 6;
    }
});

const deviceData = new Array(filteredDevices.length);

console.log('Connected HID devices:', filteredDevices);

for (let i = 0; i < filteredDevices.length; i++) {
    try {
        const vendorID = filteredDevices[i].vendorId;
        const productID = filteredDevices[i].productId;
        const device = new HID.HID(vendorID, productID);

        let type = filteredDevices[i].usage;

        if (type === 2) {
            type = 'mouse';
        } else if (type === 6) {
            type = 'keyboard';
        }

        device.on('data', (data) => {
            if (type === 'mouse') {
                data = transformMouseData(data);
            } else if (type === 'keyboard') {
                data = transformKeyboardData(data);
            }

            deviceData[i] = { data: data, type: type };
        });
        device.on('error', (error) => {
            console.error(`Device error ${vendorID}:${productID}:`, error.message);
        });
    } catch (error) {
        console.error(`Failed to open device ${filteredDevices[i].vendorId}:${filteredDevices[i].productId}:`, error.message);
    }
}

const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/devices') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(filteredDevices));
    }

    if (req.method === 'GET' && req.url === '/data') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(deviceData));
        for (let i = 0; i < deviceData.length; i++) {
            deviceData[i] = null;
        }
    }

    if (req.method === "GET" && req.url === "/view") {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(fs.readFileSync('html/view.html', 'utf8'));
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});