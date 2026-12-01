
const blackTime = document.querySelector('#black-time');
const whiteTime = document.querySelector('#white-time');

const initialTime = Number(localStorage.getItem('chessTime') ?? '1200');

let remaining = {
    white: initialTime,
    black: initialTime,
};

let intervalId = null;
let activeColor = null;
let lastTick = 0;
let timeoutHandler = null;

export const setTimeoutHandler = (handler) => {
    timeoutHandler = handler;
};
const formatTime = (seconds) => {
    if (seconds === 0 && activeColor === null && remaining.white === 0 && remaining.black === 0) {
        return '∞';
    }

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const renderClock = () => {
    const unlimited = Number(localStorage.getItem('chessTime') ?? '1200') === 0;

    whiteTime.textContent = unlimited ? '∞' : formatTime(remaining.white);
    blackTime.textContent = unlimited ? '∞' : formatTime(remaining.black);
};

export const resetClock = (seconds) => {
    clearInterval(intervalId);
    intervalId = null;
    activeColor = null;

    remaining = {
        white: Number(seconds),
        black: Number(seconds),
    };

    renderClock();
};

export const startClock = (color) => {
    if (Number(localStorage.getItem('chessTime') ?? '1200') === 0) {
        return;
    }

    clearInterval(intervalId);

    activeColor = color;
    console.log('Clock started:', color, remaining);
    lastTick = Date.now();
    console.log('Clock:', {
        color,
        selectedTime: localStorage.getItem('chessTime'),
        remaining,
    });
    const tickingColor = color;

    intervalId = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - lastTick) / 1000);

        if (elapsed < 1) {
            return;
        }

        remaining[tickingColor] = Math.max(
            0,
            remaining[tickingColor] - elapsed
        );

        lastTick += elapsed * 1000;
        renderClock();

        if (remaining[tickingColor] === 0) {
            clearInterval(intervalId);
            intervalId = null;
            activeColor = null;

            if (timeoutHandler) {
                timeoutHandler(tickingColor);
            }
        }
    }, 250);
};

export const stopClock = () => {
    clearInterval(intervalId);
    intervalId = null;
    activeColor = null;
};
