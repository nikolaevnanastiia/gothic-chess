
const backRank = [
    'rook',
    'knight',
    'bishop',
    'queen',
    'king',
    'bishop',
    'knight',
    'rook',
];

export const createInitialPosition = () => {
    const pieces = [];

    for (let col = 0; col < 8; col++) {
        pieces.push({
            type: backRank[col],
            color: 'black',
            row: 0,
            col,
            flipped: backRank[col] === 'knight' && col === 6,
        });

        pieces.push({
            type: 'pawn',
            color: 'black',
            row: 1,
            col,
        });

        pieces.push({
            type: 'pawn',
            color: 'white',
            row: 6,
            col,
        });

        pieces.push({
            type: backRank[col],
            color: 'white',
            row: 7,
            col,
            flipped: backRank[col] === 'knight' && col === 6,
        });
    }

    return pieces;
};
