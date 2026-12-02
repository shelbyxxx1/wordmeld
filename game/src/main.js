import { bindInput } from './input.js';
import { render } from './render.js';
import { createGameState, tickTimer } from './state.js';
import { makeShotState } from './shots.js';

const app = document.querySelector('#app');
const params = new URLSearchParams(window.location.search);
const requestedSeed = Number(params.get('seed') ?? 1);
const seed = Number.isFinite(requestedSeed) ? requestedSeed : 1;
const shot = params.get('shot');
let state = ['start', 'play', 'end'].includes(shot)
  ? makeShotState(shot, seed)
  : createGameState(seed);
let lastTick = performance.now();

function redraw() {
  render(state, app);
}

function update(next) {
  if (next === state) return;
  state = next;
  redraw();
}

bindInput(app, () => state, update);
redraw();

window.setInterval(() => {
  const now = performance.now();
  const elapsed = Math.min((now - lastTick) / 1000, 1);
  lastTick = now;
  update(tickTimer(state, elapsed));
}, 250);
