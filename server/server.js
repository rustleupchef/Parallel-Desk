const http = require('http');
const HID = require('node-hid');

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
        device.on('data', (data) => {
            deviceData[i] = data;
            console.log(`Data from device ${vendorID}:${productID}:`, data);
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
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});