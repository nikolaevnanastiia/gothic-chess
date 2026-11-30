const isInsideBoard = (row, col) => (
    row >= 0 && row < 8 && col >= 0 && col < 8
);

export const getPossibleMoves = (piece, pieces) => {
    const moves = [];

    const getPieceAt = (row, col) => (
        pieces.find((item) => item.row === row && item.col === col)
    );

    const addMove = (row, col) => {
        if (!isInsideBoard(row, col)) {
            return;
        }

        const target = getPieceAt(row, col);

        if (!target || target.color !== piece.color) {
            moves.push({ row, col });
        }
    };

    const addSlidingMoves = (directions) => {
        directions.forEach(([rowStep, colStep]) => {
            let row = piece.row + rowStep;
            let col = piece.col + colStep;

            while (isInsideBoard(row, col)) {
                const target = getPieceAt(row, col);

                if (target) {
                    if (target.color !== piece.color) {
                        moves.push({ row, col });
                    }
                    break;
                }

                moves.push({ row, col });
                row += rowStep;
                col += colStep;
            }
        });
    };

    switch (piece.type) {
        case 'pawn': {
            const direction = piece.color === 'white' ? -1 : 1;
            const startRow = piece.color === 'white' ? 6 : 1;
            const nextRow = piece.row + direction;

            if (isInsideBoard(nextRow, piece.col)
                && !getPieceAt(nextRow, piece.col)) {
                moves.push({ row: nextRow, col: piece.col });

                const doubleRow = piece.row + direction * 2;

                if (piece.row === startRow
                    && !getPieceAt(doubleRow, piece.col)) {
                    moves.push({ row: doubleRow, col: piece.col });
                }
            }

            [-1, 1].forEach((offset) => {
                const col = piece.col + offset;

                if (!isInsideBoard(nextRow, col)) {
                    return;
                }

                const target = getPieceAt(nextRow, col);

                if (target && target.color !== piece.color) {
                    moves.push({ row: nextRow, col });
                }
            });

            break;
        }

        case 'knight':
            [
                [-2, -1], [-2, 1],
                [-1, -2], [-1, 2],
                [1, -2], [1, 2],
                [2, -1], [2, 1],
            ].forEach(([rowStep, colStep]) => {
                addMove(piece.row + rowStep, piece.col + colStep);
            });
            break;

        case 'bishop':
            addSlidingMoves([
                [-1, -1], [-1, 1],
                [1, -1], [1, 1],
            ]);
            break;

        case 'rook':
            addSlidingMoves([
                [-1, 0], [1, 0],
                [0, -1], [0, 1],
            ]);
            break;

        case 'queen':
            addSlidingMoves([
                [-1, -1], [-1, 1],
                [1, -1], [1, 1],
                [-1, 0], [1, 0],
                [0, -1], [0, 1],
            ]);
            break;

        case 'king':
            [
                [-1, -1], [-1, 0], [-1, 1],
                [0, -1], [0, 1],
                [1, -1], [1, 0], [1, 1],
            ].forEach(([rowStep, colStep]) => {
                addMove(piece.row + rowStep, piece.col + colStep);
            });
            break;

        default:
            break;
    }

    return moves;
};