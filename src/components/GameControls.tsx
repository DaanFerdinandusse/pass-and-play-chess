interface GameControlsProps {
  isPaused: boolean
  isGameOver: boolean
  activePlayer: 'w' | 'b' | null
  onPause: () => void
  onResume: () => void
  onFlipBoard: () => void
  onResign: () => void
  onOfferDraw: () => void
}

export function GameControls({
  isPaused,
  isGameOver,
  activePlayer,
  onPause,
  onResume,
  onFlipBoard,
  onResign,
  onOfferDraw,
}: GameControlsProps) {
  const buttonBase =
    'w-full rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-800'

  const primaryButton = `${buttonBase} bg-stone-600 text-stone-100 hover:bg-stone-500 active:bg-stone-700 focus:ring-stone-400`

  const accentButton = `${buttonBase} bg-wood-dark text-white hover:bg-wood-border active:bg-wood-dark focus:ring-wood-accent`

  const dangerButton = `${buttonBase} bg-red-800 text-red-100 hover:bg-red-700 active:bg-red-900 focus:ring-red-500`

  return (
    <div className="flex flex-col gap-2">
      {/* Pause/Resume */}
      {!isGameOver && (
        <button
          onClick={isPaused ? onResume : onPause}
          className={accentButton}
          disabled={!activePlayer}
        >
          {isPaused ? '▶ Resume' : '⏸ Pause'}
        </button>
      )}

      {/* Flip Board - always available */}
      <button onClick={onFlipBoard} className={primaryButton}>
        ↻ Flip Board
      </button>

      {/* Offer Draw - only during active game */}
      {!isGameOver && (
        <button onClick={onOfferDraw} className={primaryButton}>
          ½ Offer Draw
        </button>
      )}

      {/* Resign - only during active game */}
      {!isGameOver && (
        <button onClick={onResign} className={dangerButton}>
          ⚑ Resign
        </button>
      )}
    </div>
  )
}
