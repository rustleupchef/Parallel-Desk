browser.runtime.onConnect.addListener(port => {
    if (port.name === "popup-port") {
        port.onMessage.addListener(msg => {
            if (msg.message === "LOG") {
                console.log(msg);
            }
        });
    }
});

browser.runtime.onMessage.addListener(msg => {
    if (msg.message === "KBM_DATA") {
        console.log("Received KBM data:", msg.data);
        executeData(msg.data);
    }

    if (msg.message === "LOG") {
        console.log(msg);
    }
});

async function executeData(data) {
}