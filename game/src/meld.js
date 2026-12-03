export function fuse(wordA, wordB, puzzle) {
  if (typeof wordA !== 'string' || typeof wordB !== 'string' || !puzzle?.wordA || !puzzle?.wordB) return null;
  const selected = new Set([String(wordA).toUpperCase(), String(wordB).toUpperCase()]);
  if (selected.size !== 2) return null;
  const correct = new Set([puzzle.wordA.toUpperCase(), puzzle.wordB.toUpperCase()]);
  if (selected.size !== correct.size || [...selected].some((word) => !correct.has(word))) return null;
  return puzzle.meld;
}

export function timeBonus(secondsOnPuzzle) {
  return Math.max(0, Math.floor(50 * (1 - Math.max(0, secondsOnPuzzle) / 15)));
}

export function scoreMeld(secondsOnPuzzle, streakBefore, firstTry) {
  const speed = timeBonus(secondsOnPuzzle);
  const nextStreak = firstTry ? streakBefore + 1 : 0;
  const streakPoints = firstTry ? nextStreak * 25 : 0;
  return {
    base: 100,
    time: speed,
    streak: streakPoints,
    total: 100 + speed + streakPoints,
    nextStreak,
  };
}

export function formatClock(seconds) {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, '0')}`;
}
