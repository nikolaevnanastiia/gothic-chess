import { refreshBoard, startComputerGame } from './board.js';
import { resetClock, startClock } from './clock.js';

const playComputerButton = document.querySelector('#play-computer');
const startGameModal = document.querySelector('#start-game-modal');
const playAsWhiteButton = document.querySelector('#play-as-white');
const goToSettingsButton = document.querySelector('#go-to-settings');
const loadingScreen = document.querySelector('#loading-screen');
const screenFade = document.querySelector('#screen-fade');
const loadingQuote = document.querySelector('.loading-quote');
const gameScreen = document.querySelector('#game-screen');
const settingsButton = document.querySelector('#settings');
const settingsModal = document.querySelector('#settings-modal');
const closeSettingsButton = document.querySelector('#close-settings');
const settingsOverlay = document.querySelector('.settings-overlay');
const timeOptions = document.querySelectorAll('.time-option');

const startGame = () => {
    startGameModal.classList.add('hidden');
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
                    resetClock(localStorage.getItem('chessTime') ?? '0');
                    refreshBoard();
                    startClock('white');
                    startComputerGame();
                });
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        gameScreen.classList.add('visible');
                    });
                });
            }, 2500);

        }, 8500);

    }, 2000);
};

playComputerButton.addEventListener('click', () => {
    startGameModal.classList.remove('hidden');
});

playAsWhiteButton.addEventListener('click', () => {
    localStorage.setItem('chessTime', '0');
    startGame();
});

goToSettingsButton.addEventListener('click', () => {
    startGameModal.classList.add('hidden');
    settingsModal.classList.remove('hidden');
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
const savedTime = localStorage.getItem('chessTime') ?? '0';

timeOptions.forEach((option) => {
    option.classList.toggle('selected', option.dataset.time === savedTime);

    option.addEventListener('click', () => {
        const selectedTime = option.dataset.time;

        localStorage.setItem('chessTime', selectedTime);

        timeOptions.forEach((button) => {
            button.classList.toggle('selected', button === option);
        });

        resetClock(selectedTime);
    });
});

resetClock(savedTime);