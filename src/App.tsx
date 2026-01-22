import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Square } from 'chess.js'
import { ChessBoard } from './components/ChessBoard'
import { PromotionModal } from './components/PromotionModal'
import { ClockPanel } from './components/ClockPanel'
import { TimeSelection } from './components/TimeSelection'
import { PauseOverlay } from './components/PauseOverlay'
import { DrawOfferModal } from './components/DrawOfferModal'
import { GameResultModal } from './components/GameResultModal'
import { useChessGame } from './hooks/useChessGame'
import { useChessClock } from './hooks/useChessClock'
import { getCapturedPieces } from './utils/getCapturedPieces'
import type { TimeControl, Screen } from './types'

function App() {
  const [screen, setScreen] = useState<Screen>('time-selection')
  const [timeControl, setTimeControl] = useState<TimeControl | null>(null)
  const [drawOfferPending, setDrawOfferPending] = useState<'white' | 'black' | null>(null)

  const {
    game,
    position,
    turn,
    isCheck,
    isGameOver,
    result,
    lastMove,
    getLegalMoves,
    makeMove,
    pendingPromotion,
    setPendingPromotion,
    completePromotion,
    setExternalResult: setResult,
    reset: resetGame,
  } = useChessGame()

  const [boardOrientation, setBoardOrientation] = useState<'white' | 'black'>('white')

  // Calculate captured pieces
  const capturedPieces = useMemo(() => getCapturedPieces(game), [game])

  const handleTimeout = useCallback((player: 'w' | 'b') => {
    const winner = player === 'w' ? 'black' : 'white'
    setResult({
      winner,
      reason: 'timeout',
    })
  }, [setResult])

  // Use a default time control for clock hook initialization
  // The actual time control will be set when the game starts
  const clockTimeControl = timeControl || { initialTime: 300000, increment: 0 }

  const {
    timeRemaining,
    isPaused,
    activePlayer,
    start,
    switchTurn,
    pause,
    resume,
    stop,
    reset: resetClock,
  } = useChessClock(clockTimeControl, handleTimeout)

  const handleStartGame = (selectedTimeControl: TimeControl) => {
    setTimeControl(selectedTimeControl)
    resetGame()
    resetClock(selectedTimeControl)
    setBoardOrientation('white')
    setScreen('game')
  }

  const handleNewGame = () => {
    setTimeControl(null)
    resetGame()
    // Reset clock with a default value - will be overwritten when new game starts
    resetClock({ initialTime: 300000, increment: 0 })
    setDrawOfferPending(null)
    setScreen('time-selection')
  }

  const handleFlipBoard = () => {
    setBoardOrientation((prev) => (prev === 'white' ? 'black' : 'white'))
  }

  const handleResign = () => {
    const winner = turn === 'w' ? 'black' : 'white'
    setResult({
      winner,
      reason: 'resignation',
    })
  }

  const handleOfferDraw = () => {
    // Pause the game while draw offer is pending
    pause()
    // The offering player is the one whose turn it is
    const offeringPlayer = turn === 'w' ? 'white' : 'black'
    setDrawOfferPending(offeringPlayer)
  }

  const handleAcceptDraw = () => {
    setDrawOfferPending(null)
    setResult({
      winner: 'draw',
      reason: 'agreement',
    })
  }

  const handleDeclineDraw = () => {
    setDrawOfferPending(null)
    // Only resume if the game isn't over
    if (!isGameOver) {
      resume()
    }
  }

  // Stop clock when game ends
  useEffect(() => {
    if (isGameOver) {
      stop()
    }
  }, [isGameOver, stop])

  // Override makeMove to handle clock switching
  const makeMoveWithClock = (
    from: string,
    to: string,
    promotion?: string
  ): boolean => {
    const moveSuccessful = makeMove(from as Square, to as Square, promotion)
    if (moveSuccessful && !isGameOver) {
      // If this is the first move (no active player yet), start black's clock
      // Otherwise, switch to the next player's clock
      if (!activePlayer) {
        // First move completed - start black's clock
        start('b')
      } else {
        // Subsequent moves - switch turns normally
        switchTurn()
      }
    }
    return moveSuccessful
  }

  // Override completePromotion to handle clock switching
  const completePromotionWithClock = (piece: string) => {
    completePromotion(piece as 'q' | 'r' | 'b' | 'n')
    if (!isGameOver) {
      // If this is the first move (promotion on move 1 is unlikely but possible)
      if (!activePlayer) {
        start('b')
      } else {
        switchTurn()
      }
    }
  }

  // Time selection screen
  if (screen === 'time-selection') {
    return <TimeSelection onStart={handleStartGame} />
  }

  // Game screen
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 p-4">
      {/* Header with title and turn indicator */}
      <div className="mb-6 text-center">
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-stone-100">
          Pass-and-Play Chess
        </h1>
        <div className="flex items-center justify-center gap-2 text-lg">
          {isCheck && (
            <span className="animate-pulse-subtle rounded bg-red-900/50 px-2 py-0.5 font-bold text-red-400">
              Check!
            </span>
          )}
          <span className="text-stone-300">
            {turn === 'w' ? 'White' : 'Black'}&apos;s turn
          </span>
        </div>
      </div>

      {/* Main game layout - responsive: stacked on mobile, side-by-side on medium screens and up */}
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
        {/* Chess board with pause overlay */}
        <div className="relative">
          <ChessBoard
            game={game}
            position={position}
            turn={turn}
            isCheck={isCheck}
            isGameOver={isGameOver}
            lastMove={lastMove}
            boardOrientation={boardOrientation}
            getLegalMoves={getLegalMoves}
            makeMove={makeMoveWithClock}
            setPendingPromotion={setPendingPromotion}
          />
          {isPaused && !isGameOver && (
            <PauseOverlay onResume={resume} />
          )}
        </div>

        {/* Clock panel */}
        <ClockPanel
          timeRemaining={timeRemaining}
          activePlayer={activePlayer}
          isPaused={isPaused}
          isGameOver={isGameOver}
          turn={turn}
          boardOrientation={boardOrientation}
          capturedPieces={capturedPieces}
          onPause={pause}
          onResume={resume}
          onFlipBoard={handleFlipBoard}
          onResign={handleResign}
          onOfferDraw={handleOfferDraw}
        />
      </div>

      {/* Game result modal */}
      {isGameOver && result && (
        <GameResultModal result={result} onNewGame={handleNewGame} />
      )}

      {/* Promotion modal */}
      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={completePromotionWithClock}
        />
      )}

      {/* Draw offer modal */}
      {drawOfferPending && (
        <DrawOfferModal
          offeringPlayer={drawOfferPending}
          onAccept={handleAcceptDraw}
          onDecline={handleDeclineDraw}
        />
      )}
    </div>
  )
}

export default App
