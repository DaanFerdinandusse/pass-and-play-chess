interface DrawOfferModalProps {
  offeringPlayer: 'white' | 'black'
  onAccept: () => void
  onDecline: () => void
}

export function DrawOfferModal({
  offeringPlayer,
  onAccept,
  onDecline,
}: DrawOfferModalProps) {
  const playerName = offeringPlayer === 'white' ? 'White' : 'Black'

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm animate-scale-in rounded-xl border border-wood-border bg-gradient-to-b from-stone-700 to-stone-800 p-6 shadow-2xl">
        {/* Icon */}
        <div className="mb-4 text-center text-4xl">
          ½
        </div>

        {/* Title */}
        <h2 className="mb-2 text-center text-2xl font-bold text-stone-100">
          Draw Offered
        </h2>

        {/* Description */}
        <p className="mb-6 text-center text-stone-400">
          {playerName} offers a draw.
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onDecline}
            className="flex-1 rounded-lg bg-stone-600 px-6 py-3 font-semibold text-stone-100 transition-all hover:bg-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2 focus:ring-offset-stone-800 active:scale-[0.98]"
          >
            Decline
          </button>
          <button
            onClick={onAccept}
            className="flex-1 rounded-lg bg-gradient-to-b from-green-600 to-green-700 px-6 py-3 font-semibold text-white shadow-md transition-all hover:from-green-500 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-stone-800 active:scale-[0.98]"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
