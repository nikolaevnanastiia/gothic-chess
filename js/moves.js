const isInsideBoard = (row, col) => (
    row >= 0 && row < 8 && col >= 0 && col < 8
);

const getBasicMoves = (piece, pieces) => {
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
            const direction = piece.color === 'white' ? 1 : -1;
            const startRow = piece.color === 'white' ? 1 : 6;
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

const getPieceAt = (pieces, row, col) => (
    pieces.find((piece) => piece.row === row && piece.col === col)
);

const getOpponent = (color) => (
    color === 'white' ? 'black' : 'white'
);

const isSquareAttacked = (pieces, row, col, byColor) => (
    pieces.some((piece) => {
        if (piece.color !== byColor) {
            return false;
        }

        if (piece.type === 'pawn') {
            const direction = piece.color === 'white' ? 1 : -1;

            return piece.row + direction === row
                && Math.abs(piece.col - col) === 1;
        }

        if (piece.type === 'king') {
            return Math.max(
                Math.abs(piece.row - row),
                Math.abs(piece.col - col)
            ) === 1;
        }

        return getBasicMoves(piece, pieces).some(
            (move) => move.row === row && move.col === col
        );
    })
);

export const isInCheck = (pieces, color) => {
    const king = pieces.find(
        (piece) => piece.type === 'king' && piece.color === color
    );

    if (!king) {
        return true;
    }

    return isSquareAttacked(
        pieces,
        king.row,
        king.col,
        getOpponent(color)
    );
};

export const applyMove = (pieces, piece, move) => {
    const isCastling = piece.type === 'king'
        && Math.abs(move.col - piece.col) === 2;

    const isEnPassant = piece.type === 'pawn'
        && move.col !== piece.col
        && !getPieceAt(pieces, move.row, move.col);

    const result = pieces
        .filter((item) => {
            if (item.row === move.row && item.col === move.col) {
                return false;
            }

            if (isEnPassant
                && item.row === piece.row
                && item.col === move.col) {
                return false;
            }

            return true;
        })
        .map((item) => {
            if (item !== piece) {
                return { ...item };
            }

            const promotion = piece.type === 'pawn'
                && (move.row === 0 || move.row === 7);

            return {
                ...item,
                row: move.row,
                col: move.col,
                moved: true,
                type: promotion ? 'queen' : item.type,
            };
        });

    if (isCastling) {
        const rookCol = move.col > piece.col ? 7 : 0;
        const newRookCol = move.col > piece.col ? 5 : 3;

        const rook = getPieceAt(result, piece.row, rookCol);

        if (rook && rook.type === 'rook') {
            rook.col = newRookCol;
            rook.moved = true;
        }
    }

    return result;
};

const getCastlingMoves = (piece, pieces) => {
    if (piece.type !== 'king'
        || piece.moved
        || isInCheck(pieces, piece.color)) {
        return [];
    }

    const moves = [];
    const opponent = getOpponent(piece.color);

    for (const rookCol of [0, 7]) {
        const rook = getPieceAt(pieces, piece.row, rookCol);

        if (!rook || rook.type !== 'rook'
            || rook.color !== piece.color || rook.moved) {
            continue;
        }

        const direction = rookCol > piece.col ? 1 : -1;
        const destinationCol = piece.col + direction * 2;

        let clear = true;

        for (
            let col = piece.col + direction;
            col !== rookCol;
            col += direction
        ) {
            if (getPieceAt(pieces, piece.row, col)) {
                clear = false;
                break;
            }
        }

        if (!clear || !isInsideBoard(piece.row, destinationCol)) {
            continue;
        }

        const safe = [1, 2].every((step) => (
            !isSquareAttacked(
                pieces,
                piece.row,
                piece.col + direction * step,
                opponent
            )
        ));

        if (safe) {
            moves.push({ row: piece.row, col: destinationCol });
        }
    }

    return moves;
};

export const getPossibleMoves = (
    piece,
    pieces,
    enPassant = null
) => {
    if (!piece) {
        return [];
    }

    const moves = getBasicMoves(piece, pieces);

    if (piece.type === 'pawn' && enPassant) {
        const direction = piece.color === 'white' ? 1 : -1;

        if (enPassant.row === piece.row + direction
            && Math.abs(enPassant.col - piece.col) === 1) {
            const capturedPawn = getPieceAt(
                pieces,
                piece.row,
                enPassant.col
            );

            if (capturedPawn
                && capturedPawn.type === 'pawn'
                && capturedPawn.color !== piece.color) {
                moves.push({
                    row: enPassant.row,
                    col: enPassant.col,
                });
            }
        }
    }

    moves.push(...getCastlingMoves(piece, pieces));

    return moves.filter((move) => {
        const target = getPieceAt(pieces, move.row, move.col);

        if (target?.type === 'king') {
            return false;
        }

        const nextPieces = applyMove(pieces, piece, move);

        return !isInCheck(nextPieces, piece.color);
    });
};

export const hasLegalMoves = (
    pieces,
    color,
    enPassant = null
) => (
    pieces
        .filter((piece) => piece.color === color)
        .some((piece) => (
            getPossibleMoves(piece, pieces, enPassant).length > 0
        ))
);
