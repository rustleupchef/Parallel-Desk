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
        toggleCanvas(msg.enabled);
    }

    if (msg.message === "KBM_DATA") {
        console.log("Received KBM data:", msg.data);
        executeData(msg.data);
    }

    if (msg.message === "LOG") {
        console.log(msg);
    }
});

function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

async function executeData(data) {
    data.forEach(device => {
        if (!device) return;

        if (device.data.type === "mouse") {
            if (!canvas) addCanvas();
            handleMouseData(device.data);
        }

        if (device.data.type === "keyboard") {
            handleKeyboardData(device.data);
        }
    });
}

let mouseSpeed = 1;
const mousePosition = { x: 0, y: 0 };
function handleMouseData(mouseData) {
    console.log(mouseSpeed);
    const positionChange = mouseData.fields[1];
    if (positionChange) {
        mousePosition.x += positionChange.dx * mouseSpeed || 0;
        mousePosition.y += positionChange.dy * mouseSpeed || 0;

        mousePosition.x = clamp(mousePosition.x, 0, canvas.offsetWidth);
        mousePosition.y = clamp(mousePosition.y, 0, canvas.offsetHeight);

        console.log(`Mouse moved: ΔX=${positionChange.dx}, ΔY=${positionChange.dy}`);

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.arc(mousePosition.x, mousePosition.y, 1, 0, 2 * Math.PI);
        ctx.fillStyle = 'red';
        ctx.fill();
    }
}

function handleKeyboardData(keyboardData) {
    // Implement keyboard data handling logic here
}

const blockEvent = (event) => {
    event.stopPropagation();
    event.preventDefault();
    event.stopImmediatePropagation();
};

const eventsToBlock = [
    'click', 'dblclick', 'mousedown', 'mouseup', 'contextmenu',
    'keydown', 'keyup', 'keypress',
    'touchstart', 'touchend', 'touchmove', 'wheel', 'scroll',
    'pointerdown', 'pointerup', 'pointermove',
];


let canvas = null;
function addCanvas() {
    if (canvas) {
        document.body.removeChild(canvas);
        canvas.remove();
        canvas = null;
    };
    const dupes = document.getElementById("mouse-pointer-canvas");
    if (dupes) {
        document.body.removeChild(dupes);
        dupes.remove();
    }

    canvas = document.createElement('canvas');
    canvas.id = "mouse-pointer-canvas";
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '999999';
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);
}

function toggleCanvas(enable) {
    if (enable) {
        if (!canvas) addCanvas();
    }
    else {
        mousePosition.x = 0;
        mousePosition.y = 0;

        if (canvas) {
            document.body.removeChild(canvas);
            canvas = null;
        }
    }
}

function toggleEventBlocking(enable) {
    eventsToBlock.forEach(eventType => {
        if (enable) {
            document.addEventListener(eventType, blockEvent, {passive : false});
        } else {
            document.removeEventListener(eventType, blockEvent, {passive : false});
        }
    });
}