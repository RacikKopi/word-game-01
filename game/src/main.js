// Boot: mode ?shot= untuk screenshot deterministik, atau mode main interaktif
// dengan timer 100 ms, penyimpanan skor terbaik, dan kontrol pemain.
import { BEST_KEY } from './config.js';
import { createGame, skipWord, startGame, submitWord, timeout } from './game.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // localStorage tidak tersedia (mis. mode privat) — skor terbaik sesi saja.
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

let state;
if (shot) {
  state = stageShot(shot, seed);
  render(state);
  requestAnimationFrame(() => {
    render(state);
    window.__shotReady = true;
  });
} else {
  state = createGame(Math.random);
  state.best = readBest();
  render(state);

  const input = attachInput({
    start: () => {
      startGame(state, readBest());
      render(state);
      input.focusInput();
    },
    submit: (value) => {
      submitWord(state, value);
      maybeSaveBest();
      render(state);
    },
    skip: () => {
      skipWord(state);
      render(state);
    },
  });
  input.focusInput();

  setInterval(() => {
    if (state.screen !== 'play') return;
    state.timeLeft = Math.max(0, state.timeLeft - 0.1);
    if (state.timeLeft <= 0) {
      timeout(state);
      maybeSaveBest();
    }
    render(state);
  }, 100);
}

function maybeSaveBest() {
  if (state.screen === 'over' && state.score > state.best) {
    state.best = state.score;
    writeBest(state.best);
  }
}
