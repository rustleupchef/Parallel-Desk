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
        if (msg.data.length === 0) return;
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
        ctx.arc(mousePosition.x, mousePosition.y, 10, 0, 2 * Math.PI);
        ctx.fillStyle = 'red';
        ctx.fill();
    }

    const buttons = mouseData.fields[0].value;
    console.log(buttons);
    buttons.forEach(button => {
        if (button === "Left") {
            const element = document.elementFromPoint(mousePosition.x, mousePosition.y);
            dispatchMouseSequence(element, mousePosition.x, mousePosition.y);
            console.log(element);
        }
    });
}

function dispatchMouseSequence(element, x, y) {
    const eventProps = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        screenX: x,
        screenY: y,
        view: window,
    };

    const sequence = [
        new PointerEvent('pointerover', eventProps),
        new PointerEvent('pointerenter', { ...eventProps, bubbles: false }),
        new MouseEvent('mouseover', eventProps),
        new MouseEvent('mouseenter', { ...eventProps, bubbles: false }),
        new PointerEvent('pointermove', eventProps),
        new MouseEvent('mousemove', eventProps),
        new PointerEvent('pointerdown', eventProps),
        new MouseEvent('mousedown', eventProps),
        new PointerEvent('pointerup', eventProps),
        new MouseEvent('mouseup', eventProps),
        new MouseEvent('click', eventProps),
    ];

    sequence.forEach(event => element.dispatchEvent(event));
}

// Map server key names → KeyboardEvent properties
const KEY_MAP = {
    "A": { key: "a", code: "KeyA" },
    "B": { key: "b", code: "KeyB" },
    "C": { key: "c", code: "KeyC" },
    "D": { key: "d", code: "KeyD" },
    "E": { key: "e", code: "KeyE" },
    "F": { key: "f", code: "KeyF" },
    "G": { key: "g", code: "KeyG" },
    "H": { key: "h", code: "KeyH" },
    "I": { key: "i", code: "KeyI" },
    "J": { key: "j", code: "KeyJ" },
    "K": { key: "k", code: "KeyK" },
    "L": { key: "l", code: "KeyL" },
    "M": { key: "m", code: "KeyM" },
    "N": { key: "n", code: "KeyN" },
    "O": { key: "o", code: "KeyO" },
    "P": { key: "p", code: "KeyP" },
    "Q": { key: "q", code: "KeyQ" },
    "R": { key: "r", code: "KeyR" },
    "S": { key: "s", code: "KeyS" },
    "T": { key: "t", code: "KeyT" },
    "U": { key: "u", code: "KeyU" },
    "V": { key: "v", code: "KeyV" },
    "W": { key: "w", code: "KeyW" },
    "X": { key: "x", code: "KeyX" },
    "Y": { key: "y", code: "KeyY" },
    "Z": { key: "z", code: "KeyZ" },
    "1": { key: "1", code: "Digit1" },
    "2": { key: "2", code: "Digit2" },
    "3": { key: "3", code: "Digit3" },
    "4": { key: "4", code: "Digit4" },
    "5": { key: "5", code: "Digit5" },
    "6": { key: "6", code: "Digit6" },
    "7": { key: "7", code: "Digit7" },
    "8": { key: "8", code: "Digit8" },
    "9": { key: "9", code: "Digit9" },
    "0": { key: "0", code: "Digit0" },
    "Enter": { key: "Enter", code: "Enter" },
    "Escape": { key: "Escape", code: "Escape" },
    "Backspace": { key: "Backspace", code: "Backspace" },
    "Tab": { key: "Tab", code: "Tab" },
    "Space": { key: " ", code: "Space" },
    "-": { key: "-", code: "Minus" },
    "=": { key: "=", code: "Equal" },
    "[": { key: "[", code: "BracketLeft" },
    "]": { key: "]", code: "BracketRight" },
    "\\": { key: "\\", code: "Backslash" },
    ";": { key: ";", code: "Semicolon" },
    "'": { key: "'", code: "Quote" },
    "`": { key: "`", code: "Backquote" },
    ",": { key: ",", code: "Comma" },
    ".": { key: ".", code: "Period" },
    "/": { key: "/", code: "Slash" },
    "CapsLock": { key: "CapsLock", code: "CapsLock" },
    "F1": { key: "F1", code: "F1" }, "F2": { key: "F2", code: "F2" },
    "F3": { key: "F3", code: "F3" }, "F4": { key: "F4", code: "F4" },
    "F5": { key: "F5", code: "F5" }, "F6": { key: "F6", code: "F6" },
    "F7": { key: "F7", code: "F7" }, "F8": { key: "F8", code: "F8" },
    "F9": { key: "F9", code: "F9" }, "F10": { key: "F10", code: "F10" },
    "F11": { key: "F11", code: "F11" }, "F12": { key: "F12", code: "F12" },
    "→": { key: "ArrowRight", code: "ArrowRight" },
    "←": { key: "ArrowLeft", code: "ArrowLeft" },
    "↓": { key: "ArrowDown", code: "ArrowDown" },
    "↑": { key: "ArrowUp", code: "ArrowUp" },
    "Home": { key: "Home", code: "Home" },
    "End": { key: "End", code: "End" },
    "PageUp": { key: "PageUp", code: "PageUp" },
    "PageDown": { key: "PageDown", code: "PageDown" },
    "Delete": { key: "Delete", code: "Delete" },
};

const MODIFIER_KEY_MAP = {
    "L-Ctrl": { key: "Control", code: "ControlLeft" },
    "R-Ctrl": { key: "Control", code: "ControlRight" },
    "L-Shift": { key: "Shift", code: "ShiftLeft" },
    "R-Shift": { key: "Shift", code: "ShiftRight" },
    "L-Alt": { key: "Alt", code: "AltLeft" },
    "R-Alt": { key: "Alt", code: "AltRight" },
    "L-Meta": { key: "Meta", code: "MetaLeft" },
    "R-Meta": { key: "Meta", code: "MetaRight" },
};

const previousKeys = new Set();
const previousModifiers = new Set();

function handleKeyboardData(keyboardData) {
    const modifiers = new Set(keyboardData.fields[0]?.value ?? []);
    const currentKeys = new Set(keyboardData.fields[1]?.value ?? []);

    // Debug — remove once confirmed working
    if (modifiers.size > 0) console.log("Active modifiers:", [...modifiers]);

    const ctrlKey  = [...modifiers].some(m => m.includes("Ctrl"));
    const shiftKey = [...modifiers].some(m => m.includes("Shift"));
    const altKey   = [...modifiers].some(m => m.includes("Alt"));
    const metaKey  = [...modifiers].some(m => m.includes("Meta"));

    const target = document.activeElement ?? document.body;
    const baseEventProps = { bubbles: true, cancelable: true, ctrlKey, shiftKey, altKey, metaKey };
    const isEditable = target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

    // Newly pressed modifiers → keydown
    for (const mod of modifiers) {
        if (!previousModifiers.has(mod)) {
            const mapped = MODIFIER_KEY_MAP[mod];
            if (!mapped) continue;
            target.dispatchEvent(new KeyboardEvent('keydown', { ...baseEventProps, key: mapped.key, code: mapped.code }));
        }
    }

    // Released modifiers → keyup
    for (const mod of previousModifiers) {
        if (!modifiers.has(mod)) {
            const mapped = MODIFIER_KEY_MAP[mod];
            if (!mapped) continue;
            target.dispatchEvent(new KeyboardEvent('keyup', { ...baseEventProps, key: mapped.key, code: mapped.code }));
        }
    }

    // Newly pressed keys → keydown
    for (const keyName of currentKeys) {
        if (!previousKeys.has(keyName)) {
            const mapped = KEY_MAP[keyName];
            if (!mapped) continue;

            const key = getKey(mapped, shiftKey);
            target.dispatchEvent(new KeyboardEvent('keydown', { ...baseEventProps, key, code: mapped.code }));

            if (mapped.key.length === 1) {
                if (isEditable && !ctrlKey && !metaKey) {
                    const setter = getNativeValueSetter(target);
                    if (setter) {
                        setter.call(target, (target.value ?? '') + key);
                        target.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                }

            } else if (mapped.key === 'Backspace') {
                if (isEditable) {
                    const setter = getNativeValueSetter(target);
                    if (setter) {
                        setter.call(target, (target.value ?? '').slice(0, -1));
                        target.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                }

            } else if (mapped.key === 'Enter') {
                if (isEditable) {
                    const setter = getNativeValueSetter(target);
                    if (setter) {
                        const newValue = target.tagName === 'TEXTAREA'
                            ? (target.value ?? '') + '\n'
                            : target.value;
                        setter.call(target, newValue);
                        target.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                }
                if (target.tagName !== 'TEXTAREA') {
                    const form = target.closest('form');
                    if (form) {
                        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                    } else {
                        target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                    }
                }
            }
        }
    }

    // Released keys → keyup
    for (const keyName of previousKeys) {
        if (!currentKeys.has(keyName)) {
            const mapped = KEY_MAP[keyName];
            if (!mapped) continue;
            const key = getKey(mapped, shiftKey);
            target.dispatchEvent(new KeyboardEvent('keyup', { ...baseEventProps, key, code: mapped.code }));
        }
    }

    previousKeys.clear();
    currentKeys.forEach(k => previousKeys.add(k));
    previousModifiers.clear();
    modifiers.forEach(m => previousModifiers.add(m));
}

const SHIFT_MAP = {
    "1": "!", "2": "@", "3": "#", "4": "$", "5": "%",
    "6": "^", "7": "&", "8": "*", "9": "(", "0": ")",
    "-": "_", "=": "+", "[": "{", "]": "}", "\\": "|",
    ";": ":", "'": "\"", "`": "~", ",": "<", ".": ">", "/": "?",
};

function getKey(mapped, shiftKey) {
    if (!shiftKey) return mapped.key;
    // Letters
    if (mapped.key.length === 1 && mapped.key >= 'a' && mapped.key <= 'z') {
        return mapped.key.toUpperCase();
    }
    // Symbols
    return SHIFT_MAP[mapped.key] ?? mapped.key;
}

function getNativeValueSetter(element) {
    if (element.tagName === 'INPUT') {
        return Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    }
    if (element.tagName === 'TEXTAREA') {
        return Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    }
    return null;
}

const blockEvent = (event) => {
    if (!event.isTrusted) return;
    event.stopPropagation();
    event.preventDefault();
    event.stopImmediatePropagation();
};

const eventsToBlock = [
    'click', 'dblclick', 'mousedown', 'mouseup', 'contextmenu',
    'mousemove', 'mouseover', 'mouseout', 'mouseenter', 'mouseleave',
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
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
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
            document.addEventListener(eventType, blockEvent, { passive: false, capture: true });
        } else {
            document.removeEventListener(eventType, blockEvent, { passive: false, capture: true });
        }
    });
}