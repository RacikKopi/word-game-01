// Adegan screenshot di balik ?shot=start|play|end (dengan &seed=N).
// Tiap adegan memainkan aturan yang sama dari nol dengan autopilot sederhana —
// memilih kata yang sah dari kamus — sehingga frame-nya adalah permainan sungguhan
// dan seed yang sama selalu memberi frame yang sama.
import { WORDS } from './words.js';
import { createGame, skipWord, startGame, submitWord } from './game.js';

/** RNG deterministik (mulberry32) untuk staging yang bisa diulang. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function candidates(state) {
  return WORDS.filter((w) => w.startsWith(state.required.value) && !state.used.has(w)
    && (!state.challenge
      || (state.challenge.type === 'contain' && w.includes(state.challenge.letter))
      || (state.challenge.type === 'avoid' && !w.includes(state.challenge.letter))
      || (state.challenge.type === 'min' && w.length >= state.challenge.n)));
}

function autopilotCorrect(state, steps) {
  for (let i = 0; i < steps; i += 1) {
    const opts = candidates(state);
    if (opts.length === 0) break;
    const word = opts[Math.floor(state.random() * opts.length)];
    const res = submitWord(state, word);
    if (!res.ok) break;
  }
}

function autopilotWrong(state, steps) {
  for (let i = 0; i < steps; i += 1) {
    const wrong = WORDS.find((w) => !w.startsWith(state.required.value) && !state.used.has(w));
    if (!wrong) break;
    submitWord(state, wrong);
    if (state.screen !== 'play') break;
  }
}

/** Siapkan `state` ke adegan bernama (start, play, end; selain itu start). */
export function stageShot(name, seed) {
  const state = createGame(seededRandom(seed));
  state.best = 0;
  if (name !== 'play' && name !== 'end') {
    return state; // layar judul, permainan belum dimulai
  }
  startGame(state, 0);
  if (name === 'play') {
    autopilotCorrect(state, 9);
    state.timeLeft = state.timeMax * 0.6; // timer tampak berjalan, bukan penuh
    return state;
  }
  autopilotCorrect(state, 3);
  autopilotWrong(state, 3);
  return state;
}

export { skipWord };
