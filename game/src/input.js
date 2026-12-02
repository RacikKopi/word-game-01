// Kontrol pemain: ketik + Enter (atau klik KIRIM), tombol Ganti Kata, Mulai,
// dan Main Lagi. Semua aksi diteruskan ke main.js sebagai callback.
export function attachInput(actions) {
  const form = document.getElementById('answer-form');
  const input = document.getElementById('answer-input');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = '';
    input.focus();
    actions.submit(value);
  });
  document.getElementById('btn-skip').addEventListener('click', () => {
    input.focus();
    actions.skip();
  });
  document.getElementById('btn-start').addEventListener('click', () => actions.start());
  document.getElementById('btn-restart').addEventListener('click', () => actions.start());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && document.activeElement !== input) input.focus();
  });
  return { focusInput: () => input.focus() };
}
