import type { GameResult } from '../types'

interface GameResultModalProps {
  result: GameResult
  onNewGame: () => void
}

function getResultMessage(result: GameResult): { title: string; subtitle: string } {
  const { winner, reason } = result

  // Determine the title based on winner
  let title: string

  if (winner === 'draw') {
    title = 'Draw'
  } else {
    title = `${winner === 'white' ? 'White' : 'Black'} wins!`
  }

  // Determine the subtitle based on reason
  let subtitle: string
  switch (reason) {
    case 'checkmate':
      subtitle = 'by checkmate'
      break
    case 'timeout':
      subtitle = 'on time'
      break
    case 'resignation':
      subtitle = 'by resignation'
      break
    case 'stalemate':
      subtitle = 'by stalemate'
      break
    case 'insufficient':
      subtitle = 'by insufficient material'
      break
    case 'threefold':
      subtitle = 'by threefold repetition'
      break
    case 'fifty-move':
      subtitle = 'by fifty-move rule'
      break
    case 'agreement':
      subtitle = 'by agreement'
      break
    default:
      subtitle = ''
  }

  return { title, subtitle }
}

export function GameResultModal({ result, onNewGame }: GameResultModalProps) {
  const { title, subtitle } = getResultMessage(result)

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm animate-scale-in rounded-xl border border-wood-border bg-gradient-to-b from-stone-700 to-stone-800 p-8 text-center shadow-2xl">

        {/* Title */}
        <h2 className="text-3xl font-bold text-stone-100">{title}</h2>

        {/* Subtitle */}
        {subtitle && (
          <p className="mt-2 text-lg text-stone-400">{subtitle}</p>
        )}

        {/* New Game button */}
        <button
          onClick={onNewGame}
          className="mt-8 w-full rounded-lg bg-gradient-to-b from-wood-accent to-amber-700 px-8 py-4 text-lg font-bold text-white shadow-lg transition-all hover:from-amber-500 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-wood-accent focus:ring-offset-2 focus:ring-offset-stone-800 active:scale-[0.98]"
        >
          New Game
        </button>
      </div>
    </div>
  )
}
