import { useState } from 'react'
import type { TimeControl, TimePreset } from '../types'

const TIME_PRESETS: TimePreset[] = [
  { label: '1+0', name: 'Bullet', time: 1, increment: 0 },
  { label: '3+0', name: 'Blitz', time: 3, increment: 0 },
  { label: '5+0', name: 'Blitz', time: 5, increment: 0 },
  { label: '10+0', name: 'Rapid', time: 10, increment: 0 },
]

interface TimeSelectionProps {
  onStart: (timeControl: TimeControl) => void
}

export function TimeSelection({ onStart }: TimeSelectionProps) {
  // Default to 5+0 preset (index 2)
  const defaultPresetIndex = 2
  const defaultPreset = TIME_PRESETS[defaultPresetIndex]

  const [selectedPreset, setSelectedPreset] = useState<number | null>(defaultPresetIndex)
  const [customMinutes, setCustomMinutes] = useState(defaultPreset.time.toString())
  const [customIncrement, setCustomIncrement] = useState(defaultPreset.increment.toString())
  const [error, setError] = useState<string | null>(null)

  const handlePresetClick = (index: number) => {
    setSelectedPreset(index)
    const preset = TIME_PRESETS[index]
    setCustomMinutes(preset.time.toString())
    setCustomIncrement(preset.increment.toString())
    setError(null)
  }

  const handleCustomMinutesChange = (value: string) => {
    setCustomMinutes(value)
    setSelectedPreset(null)
    setError(null)
  }

  const handleCustomIncrementChange = (value: string) => {
    setCustomIncrement(value)
    setSelectedPreset(null)
    setError(null)
  }

  const handleStartGame = () => {
    const minutes = parseFloat(customMinutes)
    const increment = parseFloat(customIncrement || '0')

    // Validation
    if (isNaN(minutes) || minutes <= 0) {
      setError('Please enter a valid time (greater than 0)')
      return
    }
    if (minutes > 999) {
      setError('Time cannot exceed 999 minutes')
      return
    }
    if (isNaN(increment) || increment < 0) {
      setError('Please enter a valid increment (0 or greater)')
      return
    }
    if (increment > 5999) {
      // 99:59 in seconds
      setError('Increment cannot exceed 99:59')
      return
    }

    const timeControl: TimeControl = {
      initialTime: minutes * 60 * 1000, // Convert minutes to milliseconds
      increment: increment * 1000, // Convert seconds to milliseconds
    }

    onStart(timeControl)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 p-4">
      <div className="w-full max-w-md rounded-xl border border-wood-border bg-gradient-to-b from-stone-700 to-stone-800 p-6 shadow-2xl sm:max-w-lg sm:p-8">
        {/* Chess icon */}
        <div className="mb-4 text-center text-5xl">♚</div>

        <h1 className="mb-2 text-center text-2xl font-bold text-stone-100 sm:text-3xl">
          Pass-and-Play Chess
        </h1>
        <p className="mb-6 text-center text-sm text-stone-400">
          Select a time control to begin
        </p>

        {/* Preset buttons */}
        <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {TIME_PRESETS.map((preset, index) => (
            <button
              key={preset.label}
              onClick={() => handlePresetClick(index)}
              className={`flex flex-col items-center rounded-lg p-3 transition-all sm:p-4 ${
                selectedPreset === index
                  ? 'bg-gradient-to-b from-wood-accent to-amber-700 text-white shadow-lg ring-2 ring-wood-light'
                  : 'bg-stone-600 text-stone-100 hover:bg-stone-500 hover:shadow-md'
              }`}
            >
              <span className="text-lg font-bold sm:text-xl">{preset.label}</span>
              <span className="text-xs opacity-80 sm:text-sm">{preset.name}</span>
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="mb-5 flex items-center">
          <div className="flex-1 border-t border-stone-600" />
          <span className="px-3 text-sm text-stone-500">or custom</span>
          <div className="flex-1 border-t border-stone-600" />
        </div>

        {/* Custom inputs */}
        <div className="mb-6 flex gap-4">
          <div className="flex-1">
            <label
              htmlFor="custom-time"
              className="mb-1.5 block text-sm font-medium text-stone-400"
            >
              Time (min)
            </label>
            <input
              id="custom-time"
              type="number"
              min="0.1"
              max="999"
              step="0.1"
              value={customMinutes}
              onChange={(e) => handleCustomMinutesChange(e.target.value)}
              placeholder="5"
              className="w-full rounded-lg border border-stone-600 bg-stone-700 px-4 py-3 font-clock text-lg text-stone-100 placeholder:text-stone-500 focus:border-wood-accent focus:outline-none focus:ring-2 focus:ring-wood-accent/50"
            />
          </div>
          <div className="flex-1">
            <label
              htmlFor="custom-increment"
              className="mb-1.5 block text-sm font-medium text-stone-400"
            >
              Increment (sec)
            </label>
            <input
              id="custom-increment"
              type="number"
              min="0"
              max="5999"
              step="1"
              value={customIncrement}
              onChange={(e) => handleCustomIncrementChange(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-stone-600 bg-stone-700 px-4 py-3 font-clock text-lg text-stone-100 placeholder:text-stone-500 focus:border-wood-accent focus:outline-none focus:ring-2 focus:ring-wood-accent/50"
            />
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-950/50 p-3 text-center text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Start button */}
        <button
          onClick={handleStartGame}
          className="w-full rounded-lg bg-gradient-to-b from-wood-accent to-amber-700 py-4 text-lg font-bold text-white shadow-lg transition-all hover:from-amber-500 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-wood-accent focus:ring-offset-2 focus:ring-offset-stone-800 active:scale-[0.99]"
        >
          Start Game
        </button>
      </div>
    </div>
  )
}
