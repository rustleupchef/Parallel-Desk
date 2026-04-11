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

    if (msg.message === "ENABLED") {
        toggleEventBlocking(msg.enabled);
    }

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

const blockEvent = (event) => {
    event.stopPropagation();
    event.preventDefault();
    event.stopImmediatePropagation();
};

const eventsToBlock = [
    'click', 'dblclick', 'mousedown', 'mouseup', 'contextmenu',
    'keydown', 'keyup', 'keypress',
    'touchstart', 'touchend', 'touchmove',
    'pointerdown', 'pointerup', 'pointermove'
];

function toggleEventBlocking(enable) {
    eventsToBlock.forEach(eventType => {
        if (enable) {
            document.addEventListener(eventType, blockEvent, true);
        } else {
            document.removeEventListener(eventType, blockEvent, true);
        }
    });
}