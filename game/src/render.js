// Menggambar state ke DOM: tiga layar (judul, main, akhir) dan semua angka yang
// pemain baca — skor, kombo, nyawa, level, timer, kata, syarat, Tantangan,
// umpan balik, dan rantai kata sejauh ini.
import { challengeText, describeRequired } from './game.js';

const $ = (id) => document.getElementById(id);

let lastChainLength = -1;

function hearts(lives) {
  return '♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives));
}

function renderTitle(state) {
  $('best-title').textContent = String(state.best);
}

function renderPlay(state) {
  $('stat-score').textContent = String(state.score);
  $('stat-combo').textContent = `x${(1 + Math.min(state.combo, 10) * 0.2).toFixed(1)}`;
  $('stat-lives').textContent = hearts(state.lives);
  $('stat-level').textContent = String(state.level);
  $('stat-links').textContent = String(state.links);
  const frac = Math.max(0, state.timeLeft / state.timeMax);
  $('timer-fill').style.width = `${Math.round(frac * 100)}%`;
  $('timer-fill').classList.toggle('low', state.timeLeft <= 5);
  $('timer-text').textContent = `${Math.ceil(state.timeLeft)} dtk`;
  $('current-word').textContent = state.current ?? '—';
  const req = state.required;
  $('required-badge').textContent = req ? req.value.toUpperCase() : '—';
  $('required-badge').classList.toggle('pintas', !!req && req.kind === 'pintas');
  $('required-note').textContent = req
    ? (req.kind === 'pintas'
      ? 'Suku kata itu buntu — lanjut dengan huruf terakhirnya (PINTAS, +25)!'
      : 'Kata berikutnya harus diawali suku kata ini:')
    : '';
  const ch = challengeText(state);
  $('challenge-card').hidden = ch === null;
  if (ch) $('challenge-text').textContent = ch;
  $('skip-count').textContent = String(state.skips);
  $('btn-skip').disabled = state.skips <= 0;
  const fb = $('feedback');
  fb.textContent = state.feedback ? state.feedback.text : '';
  fb.className = `feedback ${state.feedback ? state.feedback.kind : ''}`;
  if (state.chain.length !== lastChainLength) {
    lastChainLength = state.chain.length;
    const list = $('chain-list');
    list.innerHTML = '';
    const shown = state.chain.slice(-14);
    if (state.chain.length > 14) {
      const dots = document.createElement('span');
      dots.className = 'chain-dot';
      dots.textContent = '…';
      list.appendChild(dots);
    }
    shown.forEach((word, i) => {
      const chip = document.createElement('span');
      chip.className = 'chain-chip' + (i === shown.length - 1 ? ' latest' : '');
      chip.textContent = word;
      list.appendChild(chip);
    });
  }
}

function renderOver(state) {
  $('final-score').textContent = String(state.score);
  $('final-best').textContent = String(Math.max(state.best, state.score));
  $('final-links').textContent = String(state.links);
  $('final-words').textContent = state.chain.join(' → ');
  $('over-reason').textContent = state.overReason ?? '';
}

/** Gambar seluruh layar dari state. Dipanggil tiap perubahan dan tiap tik timer. */
export function render(state) {
  $('screen-title').hidden = state.screen !== 'title';
  $('screen-play').hidden = state.screen !== 'play';
  $('screen-over').hidden = state.screen !== 'over';
  if (state.screen === 'title') renderTitle(state);
  if (state.screen === 'play') renderPlay(state);
  if (state.screen === 'over') renderOver(state);
  const status = $('status');
  if (status && state.feedback) status.textContent = state.feedback.text;
}
