import {
  advanceRound,
  createGameState,
  selectTile,
  startGame,
  submitFuse,
  toggleHelp,
} from './state.js';

export function bindInput(root, getState, setState) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action], button[data-tile]');
    if (!button) return;
    const state = getState();
    if (button.dataset.action === 'start') setState(startGame(state));
    else if (button.dataset.action === 'fuse') setState(submitFuse(state));
    else if (button.dataset.action === 'next') setState(advanceRound(state));
    else if (button.dataset.action === 'help') setState(toggleHelp(state));
    else if (button.dataset.action === 'close-help') setState(toggleHelp(state));
    else if (button.dataset.action === 'again') {
      setState(startGame(createGameState(state.seed)));
    } else if (button.dataset.tile !== undefined) {
      const tileId = Number(button.dataset.tile);
      let next = selectTile(state, tileId);
      if (next.selected.length === 2) next = submitFuse(next);
      setState(next);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const state = getState();
    const key = event.key.toLowerCase();
    if (key === 'r') {
      event.preventDefault();
      const restarted = createGameState(state.seed);
      setState(startGame(restarted));
      return;
    }
    if (key === 'h') {
      event.preventDefault();
      setState(toggleHelp(state));
      return;
    }
    if (key === 'escape' && state.helpOpen) {
      setState(toggleHelp(state));
      return;
    }
    if (event.key === 'Enter') {
      if (state.helpOpen) return;
      event.preventDefault();
      if (state.mode === 'title') setState(startGame(state));
      else if (state.mode === 'play' && state.selected.length === 2) setState(submitFuse(state));
      else if (state.mode === 'round-end') setState(advanceRound(state));
      else if (state.mode === 'game-over') setState(startGame(createGameState(state.seed)));
      return;
    }
    if (/^[1-8]$/.test(event.key) && !state.helpOpen && state.mode === 'play') {
      event.preventDefault();
      setState(selectTile(state, Number(event.key) - 1));
    }
  });
}
