import { useState, useCallback, useMemo } from 'react'
import { Chess, type Square, type Move } from 'chess.js'
import type { GameResult, PendingPromotion, PlayerColor } from '../types'

interface UseChessGameReturn {
  // Game state
  game: Chess
  position: string
  turn: 'w' | 'b'
  isCheck: boolean
  isCheckmate: boolean
  isStalemate: boolean
  isDraw: boolean
  isGameOver: boolean
  result: GameResult | null
  moveHistory: Move[]
  lastMove: { from: Square; to: Square } | null

  // Actions
  makeMove: (from: Square, to: Square, promotion?: string) => boolean
  reset: () => void

  // Legal moves
  getLegalMoves: (square: Square) => Square[]

  // Promotion handling
  pendingPromotion: PendingPromotion | null
  setPendingPromotion: (promotion: PendingPromotion | null) => void
  completePromotion: (piece: 'q' | 'r' | 'b' | 'n') => boolean

  // External result setting (for timeout, resignation, etc.)
  setExternalResult: (result: GameResult) => void
}

export function useChessGame(): UseChessGameReturn {
  const [game, setGame] = useState(() => new Chess())
  const [moveHistory, setMoveHistory] = useState<Move[]>([])
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null)
  const [externalResult, setExternalResult] = useState<GameResult | null>(null)

  const position = game.fen()
  const turn = game.turn()
  const isCheck = game.isCheck()
  const isCheckmate = game.isCheckmate()
  const isStalemate = game.isStalemate()
  const isDraw = game.isDraw()
  const isGameOver = game.isGameOver() || externalResult !== null

  // Compute game result
  const result = useMemo((): GameResult | null => {
    if (externalResult) return externalResult

    if (isCheckmate) {
      return {
        winner: turn === 'w' ? 'black' : 'white',
        reason: 'checkmate',
      }
    }

    if (isStalemate) {
      return { winner: 'draw', reason: 'stalemate' }
    }

    if (isDraw) {
      if (game.isInsufficientMaterial()) {
        return { winner: 'draw', reason: 'insufficient' }
      }
      if (game.isThreefoldRepetition()) {
        return { winner: 'draw', reason: 'threefold' }
      }
      // 50-move rule
      return { winner: 'draw', reason: 'fifty-move' }
    }

    return null
  }, [externalResult, isCheckmate, isStalemate, isDraw, turn, game])

  const makeMove = useCallback(
    (from: Square, to: Square, promotion?: string): boolean => {
      if (isGameOver) return false

      try {
        const newGame = new Chess(game.fen())
        const move = newGame.move({ from, to, promotion })
        if (move) {
          setGame(newGame)
          setMoveHistory((prev) => [...prev, move])
          setLastMove({ from, to })
          return true
        }
      } catch {
        // Invalid move
      }
      return false
    },
    [game, isGameOver]
  )

  const reset = useCallback(() => {
    setGame(new Chess())
    setMoveHistory([])
    setLastMove(null)
    setPendingPromotion(null)
    setExternalResult(null)
  }, [])

  const getLegalMoves = useCallback(
    (square: Square): Square[] => {
      const moves = game.moves({ square, verbose: true })
      return moves.map((m) => m.to)
    },
    [game]
  )

  const completePromotion = useCallback(
    (piece: 'q' | 'r' | 'b' | 'n'): boolean => {
      if (!pendingPromotion) return false

      const success = makeMove(pendingPromotion.from, pendingPromotion.to, piece)
      setPendingPromotion(null)
      return success
    },
    [pendingPromotion, makeMove]
  )

  const handleSetExternalResult = useCallback((result: GameResult) => {
    setExternalResult(result)
  }, [])

  return {
    game,
    position,
    turn,
    isCheck,
    isCheckmate,
    isStalemate,
    isDraw,
    isGameOver,
    result,
    moveHistory,
    lastMove,
    makeMove,
    reset,
    getLegalMoves,
    pendingPromotion,
    setPendingPromotion,
    completePromotion,
    setExternalResult: handleSetExternalResult,
  }
}

// Helper to check if a move is a promotion
export function isPromotionMove(game: Chess, from: Square, to: Square): PlayerColor | null {
  const piece = game.get(from)
  if (!piece || piece.type !== 'p') return null

  const targetRank = to[1]
  if (piece.color === 'w' && targetRank === '8') return 'white'
  if (piece.color === 'b' && targetRank === '1') return 'black'

  return null
}
