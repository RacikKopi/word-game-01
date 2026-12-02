// Pemenggal suku kata Bahasa Indonesia (aturan praktis, cukup untuk rantai kata).
//
// Suku kata terakhir sebuah kata = onset suku kata terakhir + sisanya.
// - Vokal: a i u e o. Diftong akhir kata: ai, au, oi (mis. pan-tai, pu-lau).
// - Konsonan ganda: ng, ny, sy, kh dihitung satu unit.
// - Bila ada 2+ unit konsonan sebelum vokal terakhir, hanya unit terakhir yang
//   jadi onset suku kata terakhir (sisanya coda suku kata sebelumnya):
//   kan-tor (bukan kant-or), tang-ga, bang-sa.
const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);
const DIPHTHONGS = new Set(['ai', 'au', 'oi']);
const DIGRAPHS = new Set(['ng', 'ny', 'sy', 'kh']);

/** Unit-unit konsonan tepat sebelum posisi `at` (mundur sampai vokal/awal kata). */
function unitsBefore(word, at) {
  const units = [];
  let i = at - 1;
  while (i >= 0 && !VOWELS.has(word[i])) {
    if (i >= 1 && DIGRAPHS.has(word[i - 1] + word[i])) {
      units.unshift(word[i - 1] + word[i]);
      i -= 2;
    } else {
      units.unshift(word[i]);
      i -= 1;
    }
  }
  return units;
}

/** Suku kata terakhir dari sebuah kata (huruf kecil, tanpa spasi). */
export function lastSyllable(word) {
  const w = String(word).toLowerCase().replace(/[^a-z]/g, '');
  if (w.length === 0) return '';
  // Kata berakhir diftong: nukleusnya diftong itu, onset = unit konsonan sebelumnya.
  const tail2 = w.slice(-2);
  if (DIPHTHONGS.has(tail2)) {
    const units = unitsBefore(w, w.length - 2);
    const onset = units.length === 0 ? '' : units[units.length - 1];
    return onset + tail2;
  }
  // Cari vokal terakhir, onset = unit konsonan sebelumnya (hanya unit terakhir).
  let lastVowel = -1;
  for (let i = w.length - 1; i >= 0; i -= 1) {
    if (VOWELS.has(w[i])) { lastVowel = i; break; }
  }
  if (lastVowel === -1) return w;
  const units = unitsBefore(w, lastVowel);
  const start = units.length === 0 ? lastVowel : lastVowel - units[units.length - 1].length;
  return w.slice(start);
}
