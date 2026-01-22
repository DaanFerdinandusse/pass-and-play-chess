import type { PlayerColor } from '../types'

interface PromotionModalProps {
  color: PlayerColor
  onSelect: (piece: 'q' | 'r' | 'b' | 'n') => void
}

const PROMOTION_PIECES = [
  { key: 'q', label: 'Queen' },
  { key: 'r', label: 'Rook' },
  { key: 'b', label: 'Bishop' },
  { key: 'n', label: 'Knight' },
] as const

// Unicode chess piece symbols - using filled (black) symbols for both colors
const PIECE_SYMBOLS: Record<string, string> = {
  q: '\u265B', // ♛
  r: '\u265C', // ♜
  b: '\u265D', // ♝
  n: '\u265E', // ♞
}

export function PromotionModal({ color, onSelect }: PromotionModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/70 p-4">
      <div className="animate-scale-in rounded-xl border border-wood-border bg-gradient-to-b from-wood-light to-wood-dark p-6 shadow-2xl">
        <h2 className="mb-4 text-center text-lg font-bold text-stone-800">
          Choose Promotion
        </h2>
        <div className="flex gap-2">
          {PROMOTION_PIECES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onSelect(key)}
              className="group flex size-20 flex-col items-center justify-center rounded-lg border-2 border-wood-border bg-wood-light p-2 shadow-md transition-all hover:scale-105 hover:border-wood-accent hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-wood-accent focus:ring-offset-2 active:scale-100 sm:size-24"
              title={label}
            >
              <span
                className="text-4xl leading-none transition-transform group-hover:scale-110 sm:text-5xl"
                style={{
                  color: color === 'white' ? '#fff' : '#000',
                  textShadow: '0 2px 4px rgba(0,0,0,0.4)',
                  WebkitTextStroke: '1px #000',
                  WebkitTextFillColor: color === 'white' ? '#fff' : '#000',
                  paintOrder: 'stroke fill',
                }}
              >
                {PIECE_SYMBOLS[key]}
              </span>
              <span className="mt-1 text-xs font-medium text-stone-700 sm:text-sm">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
