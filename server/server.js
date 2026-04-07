const http = require('http');
const HID = require('node-hid');
const fs = require('fs');

function transformMouseData(data) {
    return data;
}

function transformKeyboardData(data) {
    if (data.length < 8) {
        console.warn('Keyboard data buffer too short:', data);
        return null;
    }
    
    const modifiers = data[0];
    const keys = [];
    for (let i = 1; i <= 6; i++) {
        if (data[i] !== 0) {
            keys.push(data[i]);
        }
    }
    
    return {
        modifiers: modifiers,
        keys: keys
    };
}

const device = HID.devices();
const uniques = new Set();
const filteredDevices = device.filter(device => {
    const uniqueKey = `${device.vendorId}:${device.productId}`;
    if (uniques.has(uniqueKey)) {
        return false;
    } else {
        uniques.add(uniqueKey);
        return true;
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

            deviceData[i] = { data : data, type : type };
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