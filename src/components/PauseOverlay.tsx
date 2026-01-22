interface PauseOverlayProps {
  onResume: () => void
}

export function PauseOverlay({ onResume }: PauseOverlayProps) {
  return (
    <div className="absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center rounded-md bg-stone-900/85 backdrop-blur-sm">
      {/* Pause icon */}
      <div className="mb-4 flex gap-3">
        <div className="h-16 w-5 rounded bg-stone-300" />
        <div className="h-16 w-5 rounded bg-stone-300" />
      </div>

      {/* Text */}
      <span className="mb-6 text-3xl font-bold uppercase tracking-widest text-stone-100">
        Paused
      </span>

      {/* Resume button */}
      <button
        onClick={onResume}
        className="rounded-lg bg-gradient-to-b from-wood-accent to-amber-700 px-8 py-3 text-lg font-bold text-white shadow-lg transition-all hover:from-amber-500 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-wood-accent focus:ring-offset-2 focus:ring-offset-stone-900 active:scale-[0.98]"
      >
        ▶ Resume
      </button>
    </div>
  )
}
