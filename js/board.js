import { createInitialPosition } from './game.js';
import { getPossibleMoves } from './moves.js';

const board = document.querySelector('#chess-board');

const canvas = document.createElement('canvas');
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.display = 'block';

board.append(canvas);

const imageWidth = 1648;
const imageHeight = 928;

// Углы игрового поля на исходном изображении
const corners = {
    topLeft: { x: 465, y: 190 },
    topRight: { x: 1178, y: 190 },
    bottomLeft: { x: 407, y: 813 },
    bottomRight: { x: 1238, y: 813 },
};
const rowBoundaries = [
    190,
    263,
    337,
    412,
    488,
    566,
    645,
    726,
    813,
];

const getPoint = (row, col) => {
    const x = col / 8;
    const y = (rowBoundaries[row] - corners.topLeft.y)
        / (corners.bottomLeft.y - corners.topLeft.y);

    const topX = corners.topLeft.x * (1 - x)
        + corners.topRight.x * x;

    const bottomX = corners.bottomLeft.x * (1 - x)
        + corners.bottomRight.x * x;

    return {
        x: topX * (1 - y) + bottomX * y,
        y: corners.topLeft.y * (1 - y)
            + corners.bottomLeft.y * y,
    };
};

const drawBoardGrid = () => {
    const width = board.clientWidth;
    const height = board.clientHeight;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');

    // Повторяем масштабирование background-size: cover
    const scale = Math.max(
        width / imageWidth,
        height / imageHeight
    );

    const offsetX = (width - imageWidth * scale) / 2;
    const offsetY = (height - imageHeight * scale) / 2;

    const toScreen = (point) => ({
        x: point.x * scale + offsetX,
        y: point.y * scale + offsetY,
    });

    ctx.strokeStyle = 'rgba(255, 220, 100, 0)';
    ctx.lineWidth = 1.5;

    // Горизонтальные линии
    for (let row = 0; row <= 8; row++) {
        const start = toScreen(getPoint(row, 0));
        const end = toScreen(getPoint(row, 8));

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
    }

    // Вертикальные линии
    for (let col = 0; col <= 8; col++) {
        const start = toScreen(getPoint(0, col));
        const end = toScreen(getPoint(8, col));

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
    }
};

const pieces = createInitialPosition();
let selectedPiece = null;
const movesLayer = document.createElement('div');
movesLayer.className = 'moves-layer';
board.append(movesLayer);

const piecesLayer = document.createElement('div');
piecesLayer.className = 'pieces-layer';
board.append(piecesLayer);

const renderPieces = () => {
    piecesLayer.replaceChildren();

    const width = board.clientWidth;
    const height = board.clientHeight;

    const scale = Math.max(
        width / imageWidth,
        height / imageHeight
    );

    const offsetX = (width - imageWidth * scale) / 2;
    const offsetY = (height - imageHeight * scale) / 2;

    pieces.forEach((piece) => {
        const topLeft = getPoint(piece.row, piece.col);
        const topRight = getPoint(piece.row, piece.col + 1);
        const bottomLeft = getPoint(piece.row + 1, piece.col);
        const bottomRight = getPoint(piece.row + 1, piece.col + 1);

        const centerX = (
            topLeft.x + topRight.x + bottomLeft.x + bottomRight.x
        ) / 4;

        const cellWidth = (
            topRight.x - topLeft.x
            + bottomRight.x - bottomLeft.x
        ) / 2;

        const cellHeight = bottomLeft.y - topLeft.y;

        const image = document.createElement('img');

        image.src = `./assets/pieces/${piece.color}/${piece.type}.png`;
        image.alt = `${piece.color} ${piece.type}`;
        image.className = 'chess-piece';
        if (piece === selectedPiece) {
            image.classList.add('selected');
        }

        image.addEventListener('click', () => {
            if (piece.color !== 'white') {
                return;
            }

            selectedPiece = selectedPiece === piece ? null : piece;

            renderPieces();
        });

        image.style.left = `${centerX * scale + offsetX}px`;
        image.style.top = `${bottomLeft.y * scale + offsetY}px`;
        image.style.width = `${cellWidth * scale * 1.15}px`;
        image.style.height = `${cellHeight * scale * 1.8}px`;
        if (piece.flipped) {
            image.style.transform = 'translate(-50%, -100%) scaleX(-1)';
        }

        piecesLayer.append(image);
    });
};
const renderPossibleMoves = () => {
    movesLayer.replaceChildren();

    if (!selectedPiece) {
        return;
    }

    const moves = getPossibleMoves(selectedPiece, pieces);

    const width = board.clientWidth;
    const height = board.clientHeight;

    const scale = Math.max(
        width / imageWidth,
        height / imageHeight
    );

    const offsetX = (width - imageWidth * scale) / 2;
    const offsetY = (height - imageHeight * scale) / 2;

    moves.forEach(({ row, col }) => {
        const topLeft = getPoint(row, col);
        const topRight = getPoint(row, col + 1);
        const bottomLeft = getPoint(row + 1, col);
        const bottomRight = getPoint(row + 1, col + 1);

        const centerX = (
            topLeft.x + topRight.x + bottomLeft.x + bottomRight.x
        ) / 4;

        const centerY = (
            topLeft.y + topRight.y + bottomLeft.y + bottomRight.y
        ) / 4;

        const marker = document.createElement('div');
        marker.className = 'move-marker';

        marker.style.left = `${centerX * scale + offsetX}px`;
        marker.style.top = `${centerY * scale + offsetY}px`;

        movesLayer.append(marker);
    });
};

renderPieces();
renderPossibleMoves();

window.addEventListener('resize', renderPieces);
window.addEventListener('resize', renderPossibleMoves);

drawBoardGrid();

window.addEventListener('resize', drawBoardGrid);

export const refreshBoard = () => {
    drawBoardGrid();
    renderPieces();
    renderPossibleMoves();
};
