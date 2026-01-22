import { useState, useCallback, useMemo } from 'react'
import { Chessboard } from 'react-chessboard'
import type { Chess, Square } from 'chess.js'
import { isPromotionMove } from '../hooks/useChessGame'
import type { PendingPromotion } from '../types'

interface ChessBoardProps {
  game: Chess
  position: string
  turn: 'w' | 'b'
  isCheck: boolean
  isGameOver: boolean
  lastMove: { from: Square; to: Square } | null
  boardOrientation?: 'white' | 'black'
  getLegalMoves: (square: Square) => Square[]
  makeMove: (from: Square, to: Square, promotion?: string) => boolean
  setPendingPromotion: (promotion: PendingPromotion | null) => void
}

// Board styling for classic wood theme - using simple object literal
const boardStyle = {
  borderRadius: '6px',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
  border: '3px solid #8b6a47',
}

const lightSquareStyle = {
  backgroundColor: '#f0d9b5',
}

const darkSquareStyle = {
  backgroundColor: '#b58863',
}

// Highlight colors
const LEGAL_MOVE_COLOR = 'rgba(0, 0, 0, 0.15)'
const LEGAL_CAPTURE_COLOR = 'rgba(0, 0, 0, 0.25)'
const LAST_MOVE_COLOR = 'rgba(255, 255, 0, 0.4)'
const CHECK_COLOR = 'rgba(255, 0, 0, 0.5)'

// Custom square styles type that matches react-chessboard expectations
type CustomSquareStyles = Record<string, Record<string, string | number>>

export function ChessBoard({
  game,
  position,
  turn,
  isCheck,
  isGameOver,
  lastMove,
  boardOrientation = 'white',
  getLegalMoves,
  makeMove,
  setPendingPromotion,
}: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null)
  const [legalMoves, setLegalMoves] = useState<Square[]>([])

  // Find the king's square for check highlighting
  const kingSquare = useMemo((): Square | null => {
    if (!isCheck) return null
    const board = game.board()
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col]
        if (piece && piece.type === 'k' && piece.color === turn) {
          const file = String.fromCharCode(97 + col) // a-h
          const rank = String(8 - row) // 1-8
          return `${file}${rank}` as Square
        }
      }
    }
    return null
  }, [game, isCheck, turn])

  // Combine all square styles
  const squareStyles = useMemo((): CustomSquareStyles => {
    const styles: CustomSquareStyles = {}

    // Last move highlighting
    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: LAST_MOVE_COLOR }
      styles[lastMove.to] = { backgroundColor: LAST_MOVE_COLOR }
    }

    // Check highlighting
    if (kingSquare) {
      styles[kingSquare] = {
        ...styles[kingSquare],
        backgroundColor: CHECK_COLOR,
      }
    }

    // Legal move highlighting
    if (selectedSquare) {
      // Highlight the selected square
      styles[selectedSquare] = {
        ...styles[selectedSquare],
        backgroundColor: 'rgba(255, 255, 0, 0.5)',
      }

      // Highlight legal move targets
      for (const square of legalMoves) {
        const piece = game.get(square)
        styles[square] = {
          ...styles[square],
          background: piece
            ? `radial-gradient(circle, transparent 65%, ${LEGAL_CAPTURE_COLOR} 65%)`
            : `radial-gradient(circle, ${LEGAL_MOVE_COLOR} 25%, transparent 25%)`,
        }
      }
    }

    return styles
  }, [lastMove, kingSquare, selectedSquare, legalMoves, game])

  const handlePieceDragBegin = useCallback(
    (_piece: string, square: Square) => {
      setSelectedSquare(square)
      setLegalMoves(getLegalMoves(square))
    },
    [getLegalMoves]
  )

  const handlePieceDragEnd = useCallback(() => {
    setSelectedSquare(null)
    setLegalMoves([])
  }, [])

  const handlePieceDrop = useCallback(
    (sourceSquare: Square, targetSquare: Square): boolean => {
      // Clear selection
      setSelectedSquare(null)
      setLegalMoves([])

      // Check for promotion
      const promotionColor = isPromotionMove(game, sourceSquare, targetSquare)
      if (promotionColor) {
        // Set pending promotion - don't make the move yet
        setPendingPromotion({
          from: sourceSquare,
          to: targetSquare,
          color: promotionColor,
        })
        return true // Allow the visual move
      }

      // Make regular move
      return makeMove(sourceSquare, targetSquare)
    },
    [game, makeMove, setPendingPromotion]
  )

  // Handle square clicks for click-to-move
  const handleSquareClick = useCallback(
    (square: Square) => {
      // If game is over, do nothing
      if (isGameOver) return

      const piece = game.get(square)

      // If no piece is selected
      if (!selectedSquare) {
        // If clicked square has a piece of the current player, select it
        if (piece && piece.color === turn) {
          setSelectedSquare(square)
          setLegalMoves(getLegalMoves(square))
        }
        return
      }

      // If a piece is already selected
      if (selectedSquare === square) {
        // Clicking the same square deselects
        setSelectedSquare(null)
        setLegalMoves([])
        return
      }

      // If clicked square has a piece of the same color, switch selection
      if (piece && piece.color === turn) {
        setSelectedSquare(square)
        setLegalMoves(getLegalMoves(square))
        return
      }

      // If clicked square is a legal move destination, make the move
      if (legalMoves.includes(square)) {
        // Check for promotion
        const promotionColor = isPromotionMove(game, selectedSquare, square)
        if (promotionColor) {
          setPendingPromotion({
            from: selectedSquare,
            to: square,
            color: promotionColor,
          })
          // Clear selection
          setSelectedSquare(null)
          setLegalMoves([])
          return
        }

        // Make regular move
        const success = makeMove(selectedSquare, square)
        if (success) {
          setSelectedSquare(null)
          setLegalMoves([])
        }
      } else {
        // Clicked invalid square, clear selection
        setSelectedSquare(null)
        setLegalMoves([])
      }
    },
    [game, turn, selectedSquare, legalMoves, isGameOver, getLegalMoves, makeMove, setPendingPromotion]
  )

  // Determine if pieces should be draggable
  const arePiecesDraggable = !isGameOver

  return (
    <Chessboard
      position={position}
      onPieceDrop={handlePieceDrop}
      onPieceDragBegin={handlePieceDragBegin}
      onPieceDragEnd={handlePieceDragEnd}
      onSquareClick={handleSquareClick}
      boardOrientation={boardOrientation}
      boardWidth={560}
      arePiecesDraggable={arePiecesDraggable}
      customBoardStyle={boardStyle}
      customDarkSquareStyle={darkSquareStyle}
      customLightSquareStyle={lightSquareStyle}
      customSquareStyles={squareStyles}
    />
  )
}
