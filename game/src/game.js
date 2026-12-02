// Aturan Rantai Kata, tanpa DOM: state murni yang bisa diuji di Node dan dipakai
// layar judul, layar main, layar akhir, dan staging screenshot dengan cara sama.
import { WORDS } from './words.js';
import { lastSyllable } from './syllables.js';
import {
  CHALLENGE_BONUS, CHALLENGE_EVERY, COMBO_MAX, COMBO_STEP, LINKS_PER_LEVEL,
  LIVES, PINTAS_BONUS, SKIPS, TIME_MIN, TIME_PER_LEVEL, TIME_START,
} from './config.js';

const DICT = new Set(WORDS);

/** Bersihkan ketikan pemain: huruf kecil, hanya a-z. */
export function normalize(raw) {
  return String(raw ?? '').toLowerCase().replace(/[^a-z]/g, '');
}

/** Syarat lanjutan dari sebuah kata: suku kata terakhirnya, atau — bila suku itu
 *  buntu (tidak ada kata LAIN yang mengawalinya) — huruf terakhirnya (PINTAS).
 *  Kata itu sendiri tidak dihitung sebagai pengikutnya. */
export function requiredFor(word) {
  const syl = lastSyllable(word);
  const hasFollower = WORDS.some((w) => w.startsWith(syl) && w !== word);
  if (hasFollower) return { kind: 'syllable', value: syl };
  return { kind: 'pintas', value: word.slice(-1) };
}

/** Syarat yang benar-benar bisa dijawab dari state ini: bila semua pengikut suku
 *  kata sudah terpakai, turun ke PINTAS supaya permainan tidak pernah buntu. */
function effectiveRequired(state, word) {
  const req = requiredFor(word);
  if (req.kind === 'syllable') {
    const hasUnused = WORDS.some((w) => w.startsWith(req.value) && !state.used.has(w));
    if (!hasUnused) return { kind: 'pintas', value: word.slice(-1) };
  }
  return req;
}

export function describeRequired(required) {
  if (required.kind === 'pintas') return `huruf "${required.value.toUpperCase()}" (PINTAS)`;
  return `suku kata "${required.value.toUpperCase()}"`;
}

export function timeForLevel(level) {
  return Math.max(TIME_MIN, TIME_START - (level - 1) * TIME_PER_LEVEL);
}

function pickRandom(state, arr) {
  return arr[Math.floor(state.random() * arr.length)];
}

function candidates(state) {
  return WORDS.filter((w) => w.startsWith(state.required.value) && !state.used.has(w));
}

export function createGame(random) {
  return {
    screen: 'title',
    random: random ?? Math.random,
    current: null,
    required: null,
    used: new Set(),
    chain: [],
    score: 0,
    combo: 0,
    lives: LIVES,
    level: 1,
    links: 0,
    skips: SKIPS,
    challenge: null,
    timeLeft: TIME_START,
    timeMax: TIME_START,
    feedback: null,
    best: 0,
    overReason: null,
  };
}

function describeChallenge(challenge) {
  if (challenge.type === 'contain') return `harus mengandung huruf ${challenge.letter.toUpperCase()}`;
  if (challenge.type === 'avoid') return `tanpa huruf ${challenge.letter.toUpperCase()}`;
  return `minimal ${challenge.n} huruf`;
}

/** Pasang Tantangan untuk jawaban berikutnya bila gilirannya kelipatan 5.
 *  Tantangan dipilih hanya bila ada kata yang bisa menjawabnya. */
function setupChallenge(state) {
  state.challenge = null;
  if ((state.links + 1) % CHALLENGE_EVERY !== 0) return;
  const pool = candidates(state);
  if (pool.length === 0) return;
  const tries = [
    { type: 'contain', letter: 'r' }, { type: 'contain', letter: 's' },
    { type: 'contain', letter: 't' }, { type: 'contain', letter: 'n' },
    { type: 'avoid', letter: 'a' }, { type: 'avoid', letter: 'e' },
    { type: 'min', n: 7 }, { type: 'min', n: 6 },
  ];
  // Acak urutan coba supaya Tantangan tidak selalu sama.
  for (let i = tries.length - 1; i > 0; i -= 1) {
    const j = Math.floor(state.random() * (i + 1));
    [tries[i], tries[j]] = [tries[j], tries[i]];
  }
  for (const t of tries) {
    const ok = pool.some((w) => satisfiesChallenge(w, t));
    if (ok) { state.challenge = t; return; }
  }
}

function satisfiesChallenge(word, challenge) {
  if (challenge.type === 'contain') return word.includes(challenge.letter);
  if (challenge.type === 'avoid') return !word.includes(challenge.letter);
  return word.length >= challenge.n;
}

/** Mulai permainan baru dari satu kata acak. */
export function startGame(state, best) {
  state.screen = 'play';
  state.score = 0;
  state.combo = 0;
  state.lives = LIVES;
  state.level = 1;
  state.links = 0;
  state.skips = SKIPS;
  state.used = new Set();
  state.chain = [];
  state.overReason = null;
  state.current = pickRandom(state, WORDS);
  state.used.add(state.current);
  state.chain.push(state.current);
  state.required = effectiveRequired(state, state.current);
  state.timeMax = timeForLevel(1);
  state.timeLeft = state.timeMax;
  state.best = best;
  setupChallenge(state);
  state.feedback = {
    kind: 'info',
    text: `Kata awal: "${state.current}". Lanjutkan dengan ${describeRequired(state.required)}.`,
  };
  return state;
}

function loseLife(state, text) {
  state.lives -= 1;
  state.combo = 0;
  state.timeLeft = state.timeMax;
  if (state.lives <= 0) {
    state.screen = 'over';
    state.overReason = text;
    state.feedback = { kind: 'bad', text };
  } else {
    state.feedback = { kind: 'bad', text: `${text} Nyawa tersisa: ${state.lives}.` };
  }
}

/** Jawaban pemain. Mengembalikan { ok, points?, reason?, text }. */
export function submitWord(state, raw) {
  if (state.screen !== 'play') return { ok: false, reason: 'not-playing', text: '' };
  const word = normalize(raw);
  if (word.length === 0) return { ok: false, reason: 'empty', text: 'Ketik sebuah kata dulu.' };
  if (word.length < 2) return { ok: false, reason: 'short', text: 'Kata terlalu pendek.' };
  if (!DICT.has(word)) {
    loseLife(state, `"${word}" tidak ada di kamus.`);
    return { ok: false, reason: 'nodict', text: state.feedback.text };
  }
  if (state.used.has(word)) {
    loseLife(state, `"${word}" sudah dipakai.`);
    return { ok: false, reason: 'used', text: state.feedback.text };
  }
  if (!word.startsWith(state.required.value)) {
    loseLife(state, `"${word}" tidak diawali ${describeRequired(state.required)}.`);
    return { ok: false, reason: 'prefix', text: state.feedback.text };
  }
  if (state.challenge && !satisfiesChallenge(word, state.challenge)) {
    loseLife(state, `Tantangan tidak terpenuhi: kata ${describeChallenge(state.challenge)}.`);
    return { ok: false, reason: 'challenge', text: state.feedback.text };
  }
  const mult = Math.min(COMBO_MAX, 1 + state.combo * COMBO_STEP);
  let points = Math.round(word.length * 10 * mult);
  const bonuses = [];
  if (state.required.kind === 'pintas') { points += PINTAS_BONUS; bonuses.push(`Pintas +${PINTAS_BONUS}`); }
  if (state.challenge) { points += CHALLENGE_BONUS; bonuses.push(`Tantangan +${CHALLENGE_BONUS}`); }
  state.score += points;
  state.combo += 1;
  state.links += 1;
  state.used.add(word);
  state.chain.push(word);
  state.current = word;
  state.required = effectiveRequired(state, word);
  state.level = Math.floor(state.links / LINKS_PER_LEVEL) + 1;
  state.timeMax = timeForLevel(state.level);
  state.timeLeft = state.timeMax;
  state.challenge = null;
  setupChallenge(state);
  state.feedback = {
    kind: 'good',
    text: `Benar! "${word}" +${points} (kombo x${mult.toFixed(1)}${bonuses.length > 0 ? `, ${bonuses.join(', ')}` : ''}).`,
  };
  return { ok: true, points, text: state.feedback.text };
}

/** Waktu habis di giliran ini: nyawa berkurang, kata yang sama tetap ditagih. */
export function timeout(state) {
  if (state.screen !== 'play') return;
  loseLife(state, 'Waktu habis!');
}

/** Ganti kata saat ini dengan kata acak lain (jatah terbatas). */
export function skipWord(state) {
  if (state.screen !== 'play') return false;
  if (state.skips <= 0) {
    state.feedback = { kind: 'info', text: 'Jatah Ganti Kata sudah habis.' };
    return false;
  }
  const rest = WORDS.filter((w) => !state.used.has(w));
  if (rest.length === 0) return false;
  state.skips -= 1;
  state.combo = 0;
  state.current = pickRandom(state, rest);
  state.used.add(state.current);
  state.chain.push(state.current);
  state.required = effectiveRequired(state, state.current);
  state.timeLeft = state.timeMax;
  state.challenge = null;
  setupChallenge(state);
  state.feedback = { kind: 'info', text: `Kata diganti: "${state.current}". Lanjutkan dengan ${describeRequired(state.required)}.` };
  return true;
}

/** Teks Tantangan yang sedang aktif, atau null. */
export function challengeText(state) {
  if (!state.challenge) return null;
  return `TANTANGAN: kata berikutnya ${describeChallenge(state.challenge)} (+${CHALLENGE_BONUS})`;
}
