import { Clock } from './Clock'
import { GameControls } from './GameControls'
import type { ClockState } from '../types'

interface ClockPanelProps {
  // Clock props
  timeRemaining: ClockState
  activePlayer: 'w' | 'b' | null
  isPaused: boolean
  isGameOver: boolean
  turn: 'w' | 'b'
  boardOrientation: 'white' | 'black'

  // Captured pieces
  capturedPieces: {
    white: string[]
    black: string[]
  }

  // Control handlers
  onPause: () => void
  onResume: () => void
  onFlipBoard: () => void
  onResign: () => void
  onOfferDraw: () => void
}

export function ClockPanel({
  timeRemaining,
  activePlayer,
  isPaused,
  isGameOver,
  turn,
  boardOrientation,
  capturedPieces,
  onPause,
  onResume,
  onFlipBoard,
  onResign,
  onOfferDraw,
}: ClockPanelProps) {
  // Determine which player's info goes on top based on board orientation
  const topPlayer = boardOrientation === 'white' ? 'black' : 'white'
  const bottomPlayer = boardOrientation === 'white' ? 'white' : 'black'
  const topPlayerColor = topPlayer === 'white' ? 'w' : 'b'
  const bottomPlayerColor = bottomPlayer === 'white' ? 'w' : 'b'

  return (
    <div className="flex w-64 flex-col justify-between rounded-lg border border-wood-border bg-gradient-to-b from-stone-700 to-stone-800 p-4 shadow-lg md:w-72">
      {/* Top player section */}
      <div className="space-y-3">
        {/* Player name and turn indicator */}
        <div className="flex items-center gap-2">
          <div
            className={`size-3 rounded-full ${
              topPlayer === 'white' ? 'border border-stone-500 bg-stone-200' : 'bg-stone-900'
            }`}
          />
          <span className="text-lg font-semibold text-stone-100">
            {topPlayer === 'white' ? 'White' : 'Black'}
          </span>
          {turn === topPlayerColor && (
            <span className="ml-auto rounded bg-wood-accent/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-wood-accent">
              Turn
            </span>
          )}
        </div>

        {/* Clock */}
        <Clock
          time={timeRemaining[topPlayer]}
          isActive={activePlayer !== null && turn === topPlayerColor && !isPaused && !isGameOver}
          player={topPlayer}
        />

        {/* Captured pieces */}
        <div className="min-h-7">
          {capturedPieces[topPlayer].length > 0 && (
            <div className="flex flex-wrap gap-0.5 text-lg leading-none">
              {capturedPieces[topPlayer].map((piece, index) => (
                <span key={index} className="opacity-80">{piece}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Control buttons in the middle */}
      <div className="my-4 border-y border-stone-600/50 py-4">
        <GameControls
          isPaused={isPaused}
          isGameOver={isGameOver}
          activePlayer={activePlayer}
          onPause={onPause}
          onResume={onResume}
          onFlipBoard={onFlipBoard}
          onResign={onResign}
          onOfferDraw={onOfferDraw}
        />
      </div>

      {/* Bottom player section */}
      <div className="space-y-3">
        {/* Captured pieces */}
        <div className="min-h-7">
          {capturedPieces[bottomPlayer].length > 0 && (
            <div className="flex flex-wrap gap-0.5 text-lg leading-none">
              {capturedPieces[bottomPlayer].map((piece, index) => (
                <span key={index} className="opacity-80">{piece}</span>
              ))}
            </div>
          )}
        </div>

        {/* Clock */}
        <Clock
          time={timeRemaining[bottomPlayer]}
          isActive={activePlayer !== null && turn === bottomPlayerColor && !isPaused && !isGameOver}
          player={bottomPlayer}
        />

        {/* Player name and turn indicator */}
        <div className="flex items-center gap-2">
          <div
            className={`size-3 rounded-full ${
              bottomPlayer === 'white' ? 'border border-stone-500 bg-stone-200' : 'bg-stone-900'
            }`}
          />
          <span className="text-lg font-semibold text-stone-100">
            {bottomPlayer === 'white' ? 'White' : 'Black'}
          </span>
          {turn === bottomPlayerColor && (
            <span className="ml-auto rounded bg-wood-accent/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-wood-accent">
              Turn
            </span>
          )}
        </div>
      </div>
    </div>
  )
}