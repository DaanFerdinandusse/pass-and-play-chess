import { Chess } from 'chess.js'

interface CapturedPieces {
  white: string[]
  black: string[]
}

// Standard chess piece counts
const INITIAL_PIECES = {
  p: 8, // pawns
  n: 2, // knights
  b: 2, // bishops
  r: 2, // rooks
  q: 1, // queen
  k: 1, // king (not capturable, but included for completeness)
}

// Unicode chess pieces
const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  white: {
    p: '♙',
    n: '♘',
    b: '♗',
    r: '♖',
    q: '♕',
    k: '♔',
  },
  black: {
    p: '♟',
    n: '♞',
    b: '♝',
    r: '♜',
    q: '♛',
    k: '♚',
  },
}

export function getCapturedPieces(game: Chess): CapturedPieces {
  const board = game.board()
  const currentPieces: Record<string, Record<string, number>> = {
    white: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
    black: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
  }

  // Count current pieces on the board
  for (const row of board) {
    for (const square of row) {
      if (square) {
        const color = square.color === 'w' ? 'white' : 'black'
        currentPieces[color][square.type]++
      }
    }
  }

  // Calculate captured pieces
  const captured: CapturedPieces = { white: [], black: [] }

  // For each color and piece type, add captured pieces to the array
  for (const color of ['white', 'black'] as const) {
    for (const [pieceType, initialCount] of Object.entries(INITIAL_PIECES)) {
      if (pieceType === 'k') continue // Kings can't be captured

      const capturedCount = initialCount - currentPieces[color][pieceType]
      for (let i = 0; i < capturedCount; i++) {
        captured[color].push(PIECE_SYMBOLS[color][pieceType])
      }
    }
  }

  // Sort captured pieces by value (queen, rook, bishop, knight, pawn)
  const pieceOrder = ['q', 'r', 'b', 'n', 'p']
  for (const color of ['white', 'black'] as const) {
    captured[color].sort((a, b) => {
      // Find the piece type for each symbol
      let typeA = '', typeB = ''
      for (const [type, symbol] of Object.entries(PIECE_SYMBOLS[color])) {
        if (symbol === a) typeA = type
        if (symbol === b) typeB = type
      }
      return pieceOrder.indexOf(typeA) - pieceOrder.indexOf(typeB)
    })
  }

  return captured
}