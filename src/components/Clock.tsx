import { formatTime } from '../utils/formatTime'

interface ClockProps {
  time: number // Time in milliseconds
  isActive: boolean
  player: 'white' | 'black'
}

export function Clock({ time, isActive, player }: ClockProps) {
  // Determine color based on time remaining
  const isLowTime = time < 30000 // Under 30 seconds
  const isCritical = time < 10000 // Under 10 seconds

  // Build class names based on state
  let bgClass: string
  let borderClass: string
  let textClass: string

  if (isActive) {
    if (isCritical) {
      bgClass = 'bg-gradient-to-b from-red-500 to-red-700'
      borderClass = 'border-red-400 shadow-red-500/30'
      textClass = 'text-white'
    } else if (isLowTime) {
      bgClass = 'bg-gradient-to-b from-orange-500 to-orange-700'
      borderClass = 'border-orange-400 shadow-orange-500/30'
      textClass = 'text-white'
    } else {
      bgClass = 'bg-gradient-to-b from-wood-accent to-amber-700'
      borderClass = 'border-wood-light shadow-amber-500/20'
      textClass = 'text-white'
    }
  } else {
    bgClass = 'bg-stone-800'
    borderClass = 'border-stone-600'
    textClass = 'text-stone-400'
  }

  return (
    <div
      className={`
        ${bgClass} ${borderClass} ${textClass}
        w-full rounded-lg border-2 px-4 py-3
        text-center font-clock text-3xl font-bold tracking-wider
        transition-all duration-200 ease-out
        ${isActive ? 'scale-[1.02] shadow-lg' : 'shadow-md'}
        ${isCritical && isActive ? 'animate-pulse-subtle' : ''}
      `}
      role="timer"
      aria-label={`${player} clock: ${formatTime(time)}`}
    >
      {formatTime(time)}
    </div>
  )
}
