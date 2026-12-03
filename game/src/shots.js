import {
  advanceRound,
  createGameState,
  selectTile,
  startGame,
  submitFuse,
} from './state.js';

function fuseCorrectPair(state) {
  const correctIds = state.round.tiles.filter((tile) => tile.correct).map((tile) => tile.id);
  let next = selectTile(state, correctIds[0]);
  next = selectTile(next, correctIds[1]);
  return submitFuse(next);
}

function fuseGuaranteedMiss(state) {
  const correctId = state.round.tiles.find((tile) => tile.correct).id;
  const decoyId = state.round.tiles.find((tile) => !tile.correct).id;
  let next = selectTile(state, correctId);
  next = selectTile(next, decoyId);
  return submitFuse(next);
}

export function makeShotState(scene, seed = 1) {
  if (!['start', 'play', 'end'].includes(scene)) throw new RangeError(`Unknown screenshot scene: ${scene}`);
  let state = createGameState(seed);
  if (scene === 'start') return state;

  state = startGame(state);
  if (scene === 'play') {
    for (let index = 0; index < 3; index += 1) {
      state = fuseCorrectPair(state);
      state = advanceRound(state);
    }
    return fuseCorrectPair(state);
  }
  if (scene === 'end') {
    for (let index = 0; index < state.rounds.length; index += 1) {
      if (index === 2 || index === 5) state = fuseGuaranteedMiss(state);
      state = fuseCorrectPair(state);
      state = advanceRound(state);
    }
  }
  return state;
}
