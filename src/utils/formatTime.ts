/**
 * Format time for display in chess clock
 * @param milliseconds Time remaining in milliseconds
 * @returns Formatted time string (mm:ss or m:ss.d when under 60 seconds)
 */
export function formatTime(milliseconds: number): string {
  // Handle negative time (shouldn't happen but safe fallback)
  if (milliseconds < 0) return '0:00.0';

  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  // Under 1 minute: show deciseconds (m:ss.d)
  if (totalSeconds < 60) {
    const deciseconds = Math.floor((milliseconds % 1000) / 100);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${deciseconds}`;
  }

  // 1 minute or more: show mm:ss
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}