import type { Move, Square } from 'chess.js'

// Time control configuration
export interface TimeControl {
  initialTime: number // Starting time in milliseconds
  increment: number // Increment per move in milliseconds
}

// Preset time controls
export interface TimePreset {
  label: string // Display label (e.g., "5+0")
  name: string // Category name (e.g., "Blitz")
  time: number // Minutes
  increment: number // Seconds
}

// Player clock state
export interface ClockState {
  white: number // Remaining time in milliseconds
  black: number // Remaining time in milliseconds
}

// Game result
export interface GameResult {
  winner: 'white' | 'black' | 'draw'
  reason:
    | 'checkmate'
    | 'timeout'
    | 'resignation'
    | 'stalemate'
    | 'insufficient'
    | 'threefold'
    | 'fifty-move'
    | 'agreement'
}

// Game state
export interface GameState {
  position: string // FEN string
  turn: 'w' | 'b'
  isCheck: boolean
  isGameOver: boolean
  result: GameResult | null
  moveHistory: Move[] // For game history tracking
}

// Square highlighting
export type SquareStyles = Record<Square, React.CSSProperties>

// Screen routing
export type Screen = 'time-selection' | 'game'

// Player color
export type PlayerColor = 'white' | 'black'

// Pending promotion state
export interface PendingPromotion {
  from: Square
  to: Square
  color: PlayerColor
}
