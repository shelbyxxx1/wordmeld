import { accuracyPercent, ROUND_COUNT, verdictFor } from './state.js';
import { formatClock } from './meld.js';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function renderHowTo() {
  return `
    <ol class="howto-list">
      <li class="howto-item"><span class="howto-number">1</span><p>Read a curious definition. Find its two source words among eight tiles.</p></li>
      <li class="howto-item"><span class="howto-number">2</span><p>Fuse both roots into one new made-up word. A miss costs 5; solve eight before 2:30.</p></li>
      <li class="howto-item"><span class="howto-number">3</span><p>Mouse: click two tiles; click again to undo. Keys: 1–8 select, Enter fuses, R restarts, H shows help.</p></li>
    </ol>
    <p class="score-note">100 for a meld · up to 50 for speed · +25 more for each first-try streak step</p>
  `;
}

function renderTitle() {
  return `
    <section class="game-frame title-screen">
      <header class="topbar">
        <div class="brand-lockup"><span class="brand-mark">✳</span><div><div class="brand-name">THE WORDMELD WORKSHOP</div><div class="brand-kicker">Field notes in the impossible</div></div></div>
        <span class="edition-tag">A pocket word game <span aria-hidden="true">·</span> No. 08</span>
      </header>
      <div class="twist-banner">Two words go in. One brand-new word comes out.</div>
      <div class="title-body">
        <div class="title-copy">
          <p class="eyebrow">A little wordplay workshop</p>
          <h1 class="wordmark">WORD<span>/</span>MELD</h1>
          <p class="title-deck">Name the wonderfully impossible. Pick two everyday words, press them together, and give a brand-new thing its first name.</p>
          <div class="title-aside"><span class="aside-spark">✳</span><span>Eight curious inventions. One very busy imagination.</span></div>
          <button class="primary-button" data-action="start">Open the workshop <span class="button-arrow">→</span></button>
        </div>
        <aside class="howto-card" aria-labelledby="howto-title">
          <h2 class="howto-title" id="howto-title">How to play</h2>
          ${renderHowTo()}
        </aside>
      </div>
      <footer class="title-footer"><span>Definitions from a world that isn’t here yet</span><span>8 rounds <span aria-hidden="true">✳</span> 2:30 total</span></footer>
    </section>
  `;
}

function renderTile(tile, state) {
  const selected = state.selected.includes(tile.id);
  const solved = state.mode === 'round-end' && selected;
  const fuseOrder = state.feedback?.kind === 'correct' ? state.selected.indexOf(tile.id) : -1;
  const disabled = state.mode !== 'play';
  return `
    <button class="tile${selected ? ' selected' : ''}${solved ? ' correct-tile' : ''}${fuseOrder === 0 ? ' fuse-first' : ''}${fuseOrder === 1 ? ' fuse-second' : ''}" data-tile="${tile.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''} aria-label="Tile ${tile.id + 1}: ${escapeHtml(tile.word)}">
      <span class="tile-number">WORD TILE</span>
      <span class="tile-word">${escapeHtml(tile.word)}</span>
      <span class="tile-key" aria-hidden="true">${tile.id + 1}</span>
    </button>
  `;
}

function renderFuseTray(state) {
  if (state.feedback?.kind === 'correct') {
    const points = state.feedback.points;
    return `
      <div class="fuse-tray correct-pop" aria-live="polite">
        <span class="fuse-spark" aria-hidden="true">✳</span>
        <span class="meld-word">${escapeHtml(state.feedback.meld)}</span>
        <span class="feedback-points">+${points.total} pts</span>
      </div>
    `;
  }
  if (state.feedback?.kind === 'wrong') {
    return `
      <div class="fuse-tray wrong-jolt" aria-live="polite">
        <span class="feedback-message wrong">FIZZLE — try another pair</span>
        <span class="feedback-hint">HINT: ${escapeHtml(state.feedback.hint)}</span>
      </div>
    `;
  }
  if (state.selected.length === 1) {
    const selected = state.round.tiles.find((tile) => tile.id === state.selected[0]);
    return `<div class="fuse-tray"><span class="meld-word">${escapeHtml(selected.word)}</span><span class="fuse-plus">+</span><span class="fuse-prompt">choose one more</span></div>`;
  }
  if (state.selected.length === 2) {
    const [firstId, secondId] = state.selected;
    const first = state.round.tiles.find((tile) => tile.id === firstId);
    const second = state.round.tiles.find((tile) => tile.id === secondId);
    return `<div class="fuse-tray"><span class="meld-word">${escapeHtml(first.word)}</span><span class="fuse-plus">+</span><span class="meld-word">${escapeHtml(second.word)}</span></div>`;
  }
  return `<div class="fuse-tray"><span class="fuse-prompt">Choose two words to spark a new one</span></div>`;
}

function renderFeedback(state) {
  if (state.feedback?.kind === 'wrong') {
    return `<div class="feedback-row"><span class="feedback-message wrong">−5 points. The fuse fizzled.</span><span class="feedback-hint">First letters: ${escapeHtml(state.feedback.hint)}</span></div>`;
  }
  if (state.feedback?.kind === 'correct') {
    const breakdown = state.feedback.points;
    return `<div class="feedback-row"><span class="feedback-message success">${state.feedback.firstTry ? 'First-try spark!' : 'Meld made!'}</span><span class="feedback-message success">100 + ${breakdown.time} speed + ${breakdown.streak} streak</span></div>`;
  }
  return `<div class="feedback-row"><span class="feedback-message">${state.selected.length === 0 ? 'Pick two tiles. Trust your word instincts.' : 'One more word and the fuse is ready.'}</span><span class="feedback-message">−5 for a miss</span></div>`;
}

function renderHelp() {
  return `
    <div class="help-scrim" role="presentation">
      <section class="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div class="help-heading"><h2 id="help-title">How to play</h2><button class="text-button" data-action="close-help" aria-label="Close help">Close ×</button></div>
        ${renderHowTo()}
        <div class="help-bottom"><span class="micro-label">Two words in · one new word out</span><button class="primary-button fuse-button" data-action="close-help">Back to the tiles</button></div>
      </section>
    </div>
  `;
}

function renderPlay(state) {
  const timeClass = state.timeRemaining <= 20 ? ' urgent' : '';
  const current = state.roundIndex + 1;
  const solved = state.mode === 'round-end';
  return `
    <section class="game-frame play-screen">
      <header class="topbar">
        <div class="brand-lockup"><span class="brand-mark">✳</span><div class="brand-name">WORDMELD</div></div>
        <div class="stat-row" aria-label="Game status">
          <span class="round-tag">Round ${current} / ${ROUND_COUNT}</span>
          <span class="stat-chip">Score <strong>${state.score}</strong></span>
          <span class="stat-chip streak">Streak <strong>${state.streak}</strong></span>
          <span class="stat-chip timer${timeClass}">Time <strong>${formatClock(state.timeRemaining)}</strong></span>
        </div>
      </header>
      <div class="twist-banner">Two words go in. One brand-new word comes out.</div>
      <div class="play-layout">
        <article class="definition-card">
          <span class="clue-stamp"><span class="clue-mark">✳</span> Field note ${String(current).padStart(2, '0')}</span>
          <p class="definition">${escapeHtml(state.round.puzzle.clue)}</p>
          <div class="clue-foot"><span>Give this impossible thing a name</span><strong>Two words are hiding in the tray.</strong></div>
        </article>
        <section class="workshop-card" aria-label="Word tile workshop">
          <div class="tile-topline"><span class="eyebrow">Choose your ingredients</span><span class="tile-help">8 word tiles <span aria-hidden="true">·</span> 2 belong</span></div>
          ${renderFuseTray(state)}
          ${renderFeedback(state)}
          <div class="tile-grid" aria-label="Eight word tiles">${state.round.tiles.map((tile) => renderTile(tile, state)).join('')}</div>
          <div class="workshop-actions">
            <button class="text-button" data-action="help">? How to play</button>
            ${solved
              ? `<button class="primary-button fuse-button" data-action="next">${current === ROUND_COUNT ? 'See the results' : 'Next definition'} <span class="button-arrow">→</span></button>`
              : `<button class="primary-button fuse-button" data-action="fuse" ${state.selected.length !== 2 ? 'disabled' : ''}>Fuse the words <span class="button-arrow">✳</span></button>`}
          </div>
        </section>
      </div>
      <footer class="round-controls"><div class="control-keys"><span><strong>CLICK</strong> two tiles</span><span><strong>1–8</strong> select</span><span><strong>ENTER</strong> fuse</span><span><strong>R</strong> restart</span><span><strong>H</strong> help</span></div><span class="control-note">Misses reveal first letters · −5 points</span></footer>
      ${state.helpOpen ? renderHelp() : ''}
    </section>
  `;
}

function renderEnd(state) {
  const entries = state.history.map((entry, index) => `
    <li class="album-item"><strong>${escapeHtml(entry.meld)}</strong><span>${String(index + 1).padStart(2, '0')} · +${entry.points}</span></li>
  `).join('');
  const correct = `${state.correctCount} / ${ROUND_COUNT}`;
  return `
    <section class="game-frame end-screen">
      <header class="topbar">
        <div class="brand-lockup"><span class="brand-mark">✳</span><div class="brand-name">WORDMELD</div></div>
        <span class="edition-tag">Workshop complete <span aria-hidden="true">·</span> Field notes filed</span>
      </header>
      <div class="twist-banner">Two words go in. One brand-new word comes out.</div>
      <div class="end-body">
        <div class="end-copy">
          <p class="eyebrow">The labels are dry</p>
          <h1 class="end-title">A fine little<br>collection.</h1>
          <div class="final-score"><strong>${state.score}</strong><span>final points</span></div>
          <div class="end-stats">
            <div class="end-stat"><strong>${correct}</strong><span>Melds made</span></div>
            <div class="end-stat"><strong>${state.bestStreak}</strong><span>Best streak</span></div>
            <div class="end-stat"><strong>${accuracyPercent(state)}%</strong><span>Accuracy</span></div>
          </div>
          <p class="verdict">${escapeHtml(verdictFor(state))}</p>
          <button class="primary-button" data-action="again">Play again <span class="button-arrow">↻</span></button>
        </div>
        <aside class="album-card">
          <div class="album-heading"><span>Your impossible inventions</span><span>${state.history.length} made</span></div>
          <ol class="album-list">${entries || '<li class="album-empty">The next idea is only two words away.</li>'}</ol>
        </aside>
      </div>
      <footer class="end-footer"><span>Thanks for making a little room for the impossible</span><span>Press R to start again</span></footer>
    </section>
  `;
}

export function render(state, root) {
  if (state.mode === 'title') root.innerHTML = renderTitle();
  else if (state.mode === 'game-over') root.innerHTML = renderEnd(state);
  else root.innerHTML = renderPlay(state);
}

export function renderTimer(state, root) {
  const timer = root.querySelector('.timer');
  const timerValue = root.querySelector('.timer strong');
  if (!timer || !timerValue) return;
  timerValue.textContent = formatClock(state.timeRemaining);
  timer.classList.toggle('urgent', state.timeRemaining <= 20);
}
