import { refreshBoard } from './board.js';
const playComputerButton = document.querySelector('#play-computer');
const loadingScreen = document.querySelector('#loading-screen');
const screenFade = document.querySelector('#screen-fade');
const loadingQuote = document.querySelector('.loading-quote');
const gameScreen = document.querySelector('#game-screen');
const settingsButton = document.querySelector('#settings');
const settingsModal = document.querySelector('#settings-modal');
const closeSettingsButton = document.querySelector('#close-settings');
const settingsOverlay = document.querySelector('.settings-overlay');
const timeOptions = document.querySelectorAll('.time-option');

playComputerButton.addEventListener('click', () => {
    screenFade.classList.add('visible');

    setTimeout(() => {
        loadingScreen.classList.remove('hidden');

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                loadingScreen.classList.add('visible');
            });
        });

        const text = loadingQuote.textContent.trim();
        loadingQuote.textContent = '';

        let index = 0;

        setTimeout(() => {
            const typing = setInterval(() => {
                loadingQuote.textContent += text[index];
                index++;

                if (index === text.length) {
                    clearInterval(typing);
                }
            }, 120);
        }, 4000);
        // Начинаем затухание заставки
        setTimeout(() => {
            loadingScreen.classList.remove('visible');

            // Ждём завершения затухания
            setTimeout(() => {
                const mainMenu = document.querySelector('#main-menu');

                mainMenu.classList.add('hidden');
                loadingScreen.classList.add('hidden');

                gameScreen.classList.remove('hidden');
                screenFade.classList.remove('visible');

                requestAnimationFrame(() => {
                    refreshBoard();
                });
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        gameScreen.classList.add('visible');
                    });
                });
            }, 2500);

        }, 8500);

    }, 2000);
});
settingsButton.addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
});

const closeSettings = () => {
    settingsModal.classList.add('hidden');
};

closeSettingsButton.addEventListener('click', closeSettings);

settingsOverlay.addEventListener('click', closeSettings);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !settingsModal.classList.contains('hidden')) {
        closeSettings();
    }
});
const savedTime = localStorage.getItem('chessTime') ?? '1200';

const updateTimeDisplay = (seconds) => {
    const time = Number(seconds) === 0
        ? '∞'
        : `${String(Math.floor(Number(seconds) / 60)).padStart(2, '0')}:00`;

    document.querySelector('#black-time').textContent = time;
    document.querySelector('#white-time').textContent = time;
};

timeOptions.forEach((option) => {
    option.classList.toggle('selected', option.dataset.time === savedTime);

    option.addEventListener('click', () => {
        const selectedTime = option.dataset.time;

        localStorage.setItem('chessTime', selectedTime);

        timeOptions.forEach((button) => {
            button.classList.toggle('selected', button === option);
        });

        updateTimeDisplay(selectedTime);
    });
});

updateTimeDisplay(savedTime);