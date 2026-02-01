let countEl = document.getElementById("count-el")
let logList = document.getElementById("log-list")
let count = 0

// Audio Context Setup
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const gainNode = audioCtx.createGain();
gainNode.gain.value = 0.1; // Low volume
gainNode.connect(audioCtx.destination);

// Initialize from LocalStorage
function init() {
    const storedCount = localStorage.getItem("count");
    if (storedCount) {
        count = parseInt(storedCount);
        countEl.textContent = count;
    }

    // Resume audio context on first interaction if suspended
    document.addEventListener('click', () => {
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }, { once: true });
}

function playBeep(frequency, type = 'square', duration = 0.1) {
    if (audioCtx.state === 'suspended') return;

    const oscillator = audioCtx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    oscillator.connect(gainNode);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

function increment() {
    count += 1
    countEl.textContent = count
    localStorage.setItem("count", count)
    playBeep(800, 'square', 0.05); // High beep
}

function save() {
    if (count === 0) return;

    // Create log entry like a terminal
    let listItem = document.createElement("li")
    listItem.textContent = `> LOG_ENTRY: ${count}`
    logList.prepend(listItem) // Newest on top

    // Play "Save" sound (sequenced)
    playBeep(400, 'sawtooth', 0.1);
    setTimeout(() => playBeep(600, 'sawtooth', 0.1), 100);

    // Reset
    countEl.textContent = 0
    count = 0;
    localStorage.setItem("count", 0)
}

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault(); // Prevent scrolling
        increment();
    } else if (e.code === 'Enter') {
        save();
    }
});

// Run Init
init();
