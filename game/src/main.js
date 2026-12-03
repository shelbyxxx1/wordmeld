import { bindInput } from './input.js';
import { render, renderTimer } from './render.js';
import { createGameState, tickTimer } from './state.js';
import { makeShotState } from './shots.js';

const app = document.querySelector('#app');
if (!app) throw new Error('Wordmeld needs a page element with id="app".');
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

if (!shot) {
  window.setInterval(() => {
    const now = performance.now();
    const elapsed = (now - lastTick) / 1000;
    lastTick = now;
    const next = tickTimer(state, elapsed);
    if (next.mode !== state.mode) update(next);
    else {
      state = next;
      renderTimer(state, app);
    }
  }, 250);
}
