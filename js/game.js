import {
    applyMove,
    getPossibleMoves,
    hasLegalMoves,
    isInCheck,
} from './moves.js';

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
const pieceValues = {
    pawn: 1,
    knight: 3,
    bishop: 3,
    rook: 5,
    queen: 9,
    king: 0,
};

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
const hasMatingMaterial = (pieces, color) => {
    const ownPieces = pieces.filter(
        (piece) => piece.color === color && piece.type !== 'king'
    );

    if (ownPieces.length === 0) {
        return false;
    }

    const opponentPieces = pieces.filter(
        (piece) => piece.color !== color && piece.type !== 'king'
    );

    if (
        opponentPieces.length === 0
        && ownPieces.length === 1
        && ['bishop', 'knight'].includes(ownPieces[0].type)
    ) {
        return false;
    }

    return true;
};

export const createGame = () => {
    let pieces = createInitialPosition();
    let turn = 'white';
    let enPassant = null;
    let moveNumber = 1;
    let status = 'playing';
    let winner = null;
    let scores = {
        white: 0,
        black: 0,
    };

    return {
        get pieces() {
            return pieces;
        },

        get turn() {
            return turn;
        },

        get moveNumber() {
            return moveNumber;
        },

        get status() {
            return status;
        },
        get winner() {
            return winner;
        },
        get scores() {
            return { ...scores };
        },
        endByTimeout(expiredColor) {
            if (status !== 'playing') {
                return;
            }

            if (expiredColor !== 'white' && expiredColor !== 'black') {
                return;
            }

            const opponentColor = expiredColor === 'white' ? 'black' : 'white';

            status = 'timeout';

            winner = hasMatingMaterial(pieces, opponentColor)
                ? opponentColor
                : null;
        },
    

        getMoves(piece) {
            if (!piece || piece.color !== turn || status !== 'playing') {
                return [];
            }

            return getPossibleMoves(piece, pieces, enPassant);
        },

    move(piece, destination) {
        const move = this.getMoves(piece).find(
            (item) => item.row === destination.row
                && item.col === destination.col
        );

        if (!move) {
            return false;
        }
        let capturedPiece = pieces.find(
            (item) => item.row === move.row
                && item.col === move.col
                && item.color !== piece.color
        );

        if (
            !capturedPiece
            && piece.type === 'pawn'
            && move.col !== piece.col
        ) {
            capturedPiece = pieces.find(
                (item) => item.row === piece.row
                    && item.col === move.col
                    && item.color !== piece.color
                    && item.type === 'pawn'
            );
        }

        if (capturedPiece) {
            scores[piece.color] += pieceValues[capturedPiece.type];
        }

        pieces = applyMove(pieces, piece, move);

        enPassant = piece.type === 'pawn'
            && Math.abs(move.row - piece.row) === 2
            ? {
                row: (piece.row + move.row) / 2,
                col: piece.col,
            }
            : null;

        turn = turn === 'white' ? 'black' : 'white';

        if (turn === 'white') {
            moveNumber++;
        }

        if (!hasLegalMoves(pieces, turn, enPassant)) {
            status = isInCheck(pieces, turn)
                ? 'checkmate'
                : 'stalemate';

            if (status === 'checkmate') {
                winner = turn === 'white' ? 'black' : 'white';
            }
        }

        return true;
    },
    };
};

