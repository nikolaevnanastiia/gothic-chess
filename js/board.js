import { createGame } from './game.js';
import { startClock, stopClock, setTimeoutHandler } from './clock.js';
import { getBestMove } from './ai.js';

const board = document.querySelector('#chess-board');

const boardCells = document.createElement('div');
boardCells.className = 'board-cells';
board.append(boardCells);

const getCellPosition = (row, col) => {
    const displayRow = playerColor === 'black' ? 7 - row : row;
    const displayCol = playerColor === 'black' ? 7 - col : col;

    return {
        x: (displayCol + 0.5) * 12.5,
        y: (displayRow + 0.5) * 12.5,
    };
};

let game = createGame();
let playerColor = 'white';
let computerColor = 'black';

export const setPlayerColor = (color) => {
    playerColor = color === 'black' ? 'black' : 'white';
    board.classList.toggle('flipped', playerColor === 'black');
    computerColor = playerColor === 'white' ? 'black' : 'white';
};
const moveCount = document.querySelector('#move-count');
const currentTurn = document.querySelector('#current-turn');
const resultModal = document.querySelector('#result-modal');
const resultTitle = document.querySelector('#result-title');
const resultReason = document.querySelector('#result-reason');
const resultWhitePoints = document.querySelector('#result-white-points');
const resultBlackPoints = document.querySelector('#result-black-points');
const resultMenu = document.querySelector('#result-menu');
const gameSettings = document.querySelector('#game-settings');
const exitModal = document.querySelector('#exit-modal');
const confirmExit = document.querySelector('#confirm-exit');
const cancelExit = document.querySelector('#cancel-exit');
const whitePoints = document.querySelector('#white-points');
const blackPoints = document.querySelector('#black-points');

const updateGameInfo = () => {
    moveCount.textContent = String(game.moveNumber).padStart(2, '0');

    currentTurn.textContent = game.turn === 'white'
        ? 'White'
        : 'Black';
    whitePoints.textContent = game.scores.white;
    blackPoints.textContent = game.scores.black;
};
let selectedPiece = null;
const showGameResult = () => {
    if (game.status === 'playing') {
        return;
    }

    stopClock();
    selectedPiece = null;

    resultTitle.textContent = game.winner === null
        ? 'Draw'
        : game.winner === playerColor
            ? 'Victory'
            : 'Defeat';

    const reasons = {
        checkmate: 'Checkmate',
        stalemate: 'Stalemate',
        timeout: 'Time Is Up',
    };

    resultReason.textContent = reasons[game.status];

    resultWhitePoints.textContent = game.scores.white;
    resultBlackPoints.textContent = game.scores.black;

    resultModal.classList.remove('hidden');
};
setTimeoutHandler((expiredColor) => {
    game.endByTimeout(expiredColor);
    showGameResult();
});

let computerThinking = false;
let computerTimerId = null;
resultMenu.addEventListener('click', () => {
    stopClock();
    cancelComputerMove();

    resultModal.classList.add('hidden');

    game = createGame();
    selectedPiece = null;
    computerThinking = false;

    document.querySelector('#game-screen').classList.add('hidden');
    document.querySelector('#main-menu').classList.remove('hidden');

    renderPieces();
    renderPossibleMoves();
    updateGameInfo();
});
gameSettings.addEventListener('click', () => {
    if (game.status !== 'playing') {
        return;
    }

    stopClock();
    cancelComputerMove();

    exitModal.classList.remove('hidden');
});

cancelExit.addEventListener('click', () => {
    exitModal.classList.add('hidden');
    startClock(game.turn);
    if (game.turn === computerColor && !computerThinking) {
        makeComputerMove();
    }
});

confirmExit.addEventListener('click', () => {
    stopClock();
    cancelComputerMove();

    exitModal.classList.add('hidden');

    game = createGame();
    selectedPiece = null;
    computerThinking = false;

    document.querySelector('#game-screen').classList.add('hidden');
    document.querySelector('#main-menu').classList.remove('hidden');

    renderPieces();
    renderPossibleMoves();
    updateGameInfo();
});

const makeComputerMove = () => {
    if (game.turn !== computerColor
        || game.status !== 'playing'
        || computerThinking
        || !exitModal.classList.contains('hidden')) {
        return;
    }

    computerThinking = true;

    const currentGame = game;

    computerTimerId = setTimeout(() => {
        computerTimerId = null;

        if (game !== currentGame
            || game.status !== 'playing'
            || !exitModal.classList.contains('hidden')) {
            computerThinking = false;
            return;
        }

        const bestMove = getBestMove(game, computerColor);

        if (bestMove) {
            game.move(bestMove.piece, bestMove.move);
        }

        computerThinking = false;
        selectedPiece = null;

        renderPieces();
        renderPossibleMoves();
        updateGameInfo();

        if (game.status === 'playing') {
            startClock(game.turn);
        } else {
            showGameResult();
        }
    }, 2000 + Math.random() * 2000);
};
const cancelComputerMove = () => {
    if (computerTimerId !== null) {
        clearTimeout(computerTimerId);
        computerTimerId = null;
    }

    computerThinking = false;
};
const movesLayer = document.createElement('div');
movesLayer.className = 'moves-layer';
boardCells.append(movesLayer);

const piecesLayer = document.createElement('div');
piecesLayer.className = 'pieces-layer';
boardCells.append(piecesLayer);

const renderPieces = () => {
    piecesLayer.replaceChildren();

    game.pieces.forEach((piece) => {
        const position = getCellPosition(piece.row, piece.col);

        const image = document.createElement('img');

        image.src = `./assets/pieces/${piece.color}/${piece.type}.png`;
        image.alt = `${piece.color} ${piece.type}`;
        image.className = 'chess-piece';
        image.style.zIndex = piece.row + 1;
        if (piece === selectedPiece) {
            image.classList.add('selected');
        }

        image.addEventListener('click', () => {
            if (computerThinking || game.turn !== playerColor) return;

            if (selectedPiece && selectedPiece.color !== piece.color) {
                if (game.move(selectedPiece, piece)) {
                    selectedPiece = null;
                    renderPieces();
                    renderPossibleMoves();
                    updateGameInfo();
                    if (game.status === 'playing') {
                        startClock(game.turn);
                        makeComputerMove();
                    } else {
                        showGameResult();
                    }
                    return;
                }
            }

            if (piece.color !== playerColor || piece.color !== game.turn) return;

            selectedPiece = selectedPiece === piece ? null : piece;

            renderPieces();
            renderPossibleMoves();
        });

        image.style.left = `${position.x}%`;
        image.style.top = `${position.y}%`;
        image.style.width = '12%';
        image.style.height = '12%';

        if (piece.flipped) {
            image.style.transform = 'translate(-50%, -50%) scaleX(-1)';
        }

        piecesLayer.append(image);
    });
};
const renderPossibleMoves = () => {
    movesLayer.replaceChildren();

    if (!selectedPiece) {
        return;
    }

    const moves = game.getMoves(selectedPiece);

    moves.forEach(({ row, col }) => {
        const position = getCellPosition(row, col);

        const marker = document.createElement('div');
        marker.className = 'move-marker';
        marker.style.pointerEvents = 'auto';
        marker.style.cursor = 'pointer';

        marker.addEventListener('click', () => {
            if (computerThinking || game.turn !== playerColor) {
                return;
            }

            if (game.move(selectedPiece, { row, col })) {
                selectedPiece = null;
                renderPieces();
                renderPossibleMoves();
                updateGameInfo();

                if (game.status === 'playing') {
                    startClock(game.turn);
                    makeComputerMove();
                } else {
                    showGameResult();
                }
            }
        });

        marker.style.left = `${position.x}%`;
        marker.style.top = `${position.y}%`;

        movesLayer.append(marker);
    });
};

renderPieces();
renderPossibleMoves();

window.addEventListener('resize', renderPieces);
window.addEventListener('resize', renderPossibleMoves);

export const refreshBoard = () => {
    renderPieces();
    renderPossibleMoves();
    updateGameInfo();
};
export const startComputerGame = () => {
    if (game.turn === computerColor && game.status === 'playing') {
        makeComputerMove();
    }
};
