import { makeRandom, shuffle } from './random.js';
import { pickDecoys, puzzles } from './puzzles.js';
import { fuse, scoreMeld } from './meld.js';

export const ROUND_COUNT = 8;
export const GAME_SECONDS = 150;

function buildRound(puzzle, random, roundIndex) {
  const words = [puzzle.wordA, puzzle.wordB, ...pickDecoys(puzzle, random)];
  return {
    puzzle,
    roundIndex,
    tiles: shuffle(words, random).map((word, tileIndex) => ({
      id: tileIndex,
      word,
      correct: word === puzzle.wordA || word === puzzle.wordB,
    })),
  };
}

export function createGameState(seed = 1) {
  const normalizedSeed = Number.isFinite(Number(seed)) ? Number(seed) >>> 0 : 1;
  const random = makeRandom(normalizedSeed);
  const rounds = shuffle(puzzles, random).slice(0, ROUND_COUNT)
    .map((puzzle, roundIndex) => buildRound(puzzle, random, roundIndex));

  return {
    seed: normalizedSeed,
    mode: 'title',
    rounds,
    roundIndex: 0,
    round: rounds[0],
    score: 0,
    elapsedSeconds: 0,
    timeRemaining: GAME_SECONDS,
    roundStartedAt: 0,
    roundAttempts: 0,
    attempts: 0,
    correctAttempts: 0,
    correctCount: 0,
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    selected: [],
    feedback: null,
    history: [],
    helpOpen: false,
  };
}

export function startGame(state) {
  if (state.mode !== 'title') return state;
  return { ...state, mode: 'play', roundStartedAt: state.elapsedSeconds };
}

export function selectTile(state, tileId) {
  if (state.mode !== 'play') return state;
  const tile = state.round.tiles.find((entry) => entry.id === tileId);
  if (!tile) return state;
  const selected = state.selected.includes(tileId)
    ? state.selected.filter((id) => id !== tileId)
    : state.selected.length < 2
      ? [...state.selected, tileId]
      : [state.selected[0], tileId];
  return { ...state, selected, feedback: null };
}

export function submitFuse(state) {
  if (state.mode !== 'play' || state.selected.length !== 2) return state;
  const [firstId, secondId] = state.selected;
  const first = state.round.tiles.find((tile) => tile.id === firstId);
  const second = state.round.tiles.find((tile) => tile.id === secondId);
  if (!first || !second) return { ...state, selected: [] };

  const totalAttempts = state.attempts + 1;
  const roundAttempts = state.roundAttempts + 1;
  const meld = fuse(first.word, second.word, state.round.puzzle);
  if (!meld) {
    return {
      ...state,
      score: state.score - 5,
      attempts: totalAttempts,
      roundAttempts,
      mistakes: state.mistakes + 1,
      streak: 0,
      selected: [],
      feedback: {
        kind: 'wrong',
        hint: `${state.round.puzzle.wordA[0]} + ${state.round.puzzle.wordB[0]}`,
      },
    };
  }

  const firstTry = roundAttempts === 1;
  const secondsOnPuzzle = state.elapsedSeconds - state.roundStartedAt;
  const points = scoreMeld(secondsOnPuzzle, state.streak, firstTry);
  const nextStreak = firstTry ? points.nextStreak : 0;
  const historyEntry = {
    clue: state.round.puzzle.clue,
    meld,
    points: points.total,
    firstTry,
    tries: roundAttempts,
  };
  return {
    ...state,
    mode: 'round-end',
    score: state.score + points.total,
    attempts: totalAttempts,
    roundAttempts,
    correctAttempts: state.correctAttempts + 1,
    correctCount: state.correctCount + 1,
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
    selected: [firstId, secondId],
    feedback: { kind: 'correct', meld, points, firstTry },
    history: [...state.history, historyEntry],
  };
}

export function advanceRound(state) {
  if (state.mode !== 'round-end') return state;
  if (state.roundIndex + 1 >= ROUND_COUNT) return { ...state, mode: 'game-over' };
  const roundIndex = state.roundIndex + 1;
  return {
    ...state,
    mode: 'play',
    roundIndex,
    round: state.rounds[roundIndex],
    roundStartedAt: state.elapsedSeconds,
    roundAttempts: 0,
    selected: [],
    feedback: null,
  };
}

export function tickTimer(state, deltaSeconds) {
  if (state.mode !== 'play' && state.mode !== 'round-end') return state;
  if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return state;
  const elapsed = Math.max(0, deltaSeconds);
  const timeRemaining = Math.max(0, state.timeRemaining - elapsed);
  const next = {
    ...state,
    elapsedSeconds: state.elapsedSeconds + elapsed,
    timeRemaining,
  };
  return timeRemaining === 0 ? { ...next, mode: 'game-over', helpOpen: false } : next;
}

export function toggleHelp(state) {
  if (state.mode !== 'play' && state.mode !== 'round-end') return state;
  return { ...state, helpOpen: !state.helpOpen };
}

export function accuracyPercent(state) {
  return state.attempts === 0 ? 0 : Math.round((state.correctAttempts / state.attempts) * 100);
}

export function verdictFor(state) {
  if (state.correctCount < ROUND_COUNT) return 'The clock caught your imagination mid-flight.';
  if (state.score >= 1300) return 'Eight impossible things, beautifully named.';
  if (state.score >= 900) return 'A fine cabinet of word-shaped curiosities.';
  return 'A promising first edition. Every miss made a better story.';
}
