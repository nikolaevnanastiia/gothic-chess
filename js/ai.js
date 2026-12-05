
import { applyMove, getPossibleMoves, isInCheck } from './moves.js';

const SEARCH_DEPTH = 3;

const pieceValues = {
    pawn: 100,
    knight: 320,
    bishop: 330,
    rook: 500,
    queen: 900,
    king: 0,
};

const evaluatePosition = (pieces) => {
    return pieces.reduce((score, piece) => {
        const value = pieceValues[piece.type];

        return piece.color === 'white'
            ? score + value
            : score - value;
    }, 0);
};

const getAllMoves = (pieces, color) => {
    return pieces
        .filter((piece) => piece.color === color)
        .flatMap((piece) =>
            getPossibleMoves(piece, pieces).map((move) => ({
                piece,
                move,
            }))
        );
};

const minimax = (pieces, depth, alpha, beta, maximizing) => {
    const color = maximizing ? 'white' : 'black';
    const moves = getAllMoves(pieces, color);

    if (moves.length === 0) {
        if (isInCheck(pieces, color)) {
            return maximizing ? -100000 - depth : 100000 + depth;
        }

        return 0;
    }

    if (depth === 0) {
        return evaluatePosition(pieces);
    }

    if (maximizing) {
        let bestScore = -Infinity;

        for (const { piece, move } of moves) {
            const nextPieces = applyMove(pieces, piece, move);
            const score = minimax(nextPieces, depth - 1, alpha, beta, false);

            bestScore = Math.max(bestScore, score);
            alpha = Math.max(alpha, bestScore);

            if (beta <= alpha) {
                break;
            }
        }

        return bestScore;
    }

    let bestScore = Infinity;

    for (const { piece, move } of moves) {
        const nextPieces = applyMove(pieces, piece, move);
        const score = minimax(nextPieces, depth - 1, alpha, beta, true);

        bestScore = Math.min(bestScore, score);
        beta = Math.min(beta, bestScore);

        if (beta <= alpha) {
            break;
        }
    }

    return bestScore;
};

export const getBestMove = (game, computerColor = 'black') => {
    if (game.turn !== computerColor || game.status !== 'playing') {
        return null;
    }

    const moves = game.pieces
        .filter((piece) => piece.color === computerColor)
        .flatMap((piece) =>
            game.getMoves(piece).map((move) => ({ piece, move }))
        );

    let bestScore = computerColor === 'white' ? -Infinity : Infinity;
    let bestMoves = [];

    for (const { piece, move } of moves) {
        const nextPieces = applyMove(game.pieces, piece, move);

        const score = minimax(
            nextPieces,
            SEARCH_DEPTH - 1,
            -Infinity,
            Infinity,
            computerColor === 'black'
        );

        const isBetter = computerColor === 'white'
            ? score > bestScore
            : score < bestScore;

        if (isBetter) {
            bestScore = score;
            bestMoves = [{ piece, move }];
        } else if (score === bestScore) {
            bestMoves.push({ piece, move });
        }
    }

    if (bestMoves.length === 0) {
        return null;
    }

    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
};
