const devices = [];

document.addEventListener('DOMContentLoaded', () => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'http://localhost:3000/devices', true);
    xhr.onload = function() {
        if (this.status === 200) {
            devices = JSON.parse(this.responseText);
            const mouseSelect = document.getElementById("mouse");
            const keyboardSelect = document.getElementById("keyboard");

            devices.forEach(device => {
                const option = document.createElement("option");
                option.value = `${device.vendorId}:${device.productId}`;
                option.textContent = `${device.vendorId}:${device.productId}`;
                mouseSelect.appendChild(option);
                keyboardSelect.appendChild(option.cloneNode(true));
            });
        }
    };
    xhr.send();
});

function save() {
    const endpoint = document.getElementById("endpoint").value;
    const keyboard = document.getElementById("keyboard").value;
    const mouse = document.getElementById("mouse").value;
}