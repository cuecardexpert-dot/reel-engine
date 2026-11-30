// Minimal Devanagari → IPA converter for Kokoro's Hindi voices (hf_alpha, hf_beta, hm_omega, hm_psi).
// Output uses only symbols in Kokoro's phoneme vocabulary (no ʱ / ɦ / dental marks: those are
// stripped the same way Kokoro's training phonemizer did). Write Hinglish voice text in Devanagari,
// e.g. "रिलायंस कोल को गैस में बदलना चाहता है".

const CONS = {
  क: 'k', ख: 'kʰ', ग: 'ɡ', घ: 'ɡ', ङ: 'ŋ',
  च: 'ʧ', छ: 'ʧʰ', ज: 'ʤ', झ: 'ʤ', ञ: 'ɲ',
  ट: 'ʈ', ठ: 'ʈʰ', ड: 'ɖ', ढ: 'ɖ', ण: 'ɳ',
  त: 't', थ: 'tʰ', द: 'd', ध: 'd', न: 'n',
  प: 'p', फ: 'pʰ', ब: 'b', भ: 'b', म: 'm',
  य: 'j', र: 'ɾ', ल: 'l', व: 'ʋ', श: 'ʃ', ष: 'ʃ', स: 's', ह: 'h',
  क़: 'q', ख़: 'x', ग़: 'ɣ', ज़: 'z', ड़: 'ɽ', ढ़: 'ɽ', फ़: 'f', य़: 'j',
};
// Base consonant + nukta (U+093C) → nukta form.
const NUKTA = {क: 'क़', ख: 'ख़', ग: 'ग़', ज: 'ज़', ड: 'ड़', ढ: 'ढ़', फ: 'फ़', य: 'य़'};
const VOWELS = {अ: 'ə', आ: 'aː', इ: 'ɪ', ई: 'iː', उ: 'ʊ', ऊ: 'uː', ऋ: 'ɾɪ', ए: 'eː', ऐ: 'ɛː', ओ: 'oː', औ: 'ɔː', ऑ: 'ɔ', ऍ: 'ɛ'};
const MATRAS = {'ा': 'aː', 'ि': 'ɪ', 'ी': 'iː', 'ु': 'ʊ', 'ू': 'uː', 'ृ': 'ɾɪ', 'े': 'eː', 'ै': 'ɛː', 'ो': 'oː', 'ौ': 'ɔː', 'ॉ': 'ɔ', 'ॅ': 'ɛ'};
const VIRAMA = '्';
const ANUSVARA = 'ं';
const CHANDRABINDU = 'ँ';
const VISARGA = 'ः';
const NASAL_FOR = (c) => {
  if (/^[kɡŋqxɣ]/.test(c)) return 'ŋ';
  if (/^[ʧʤɲ]/.test(c)) return 'ɲ';
  if (/^[ʈɖɳɽ]/.test(c)) return 'ɳ';
  if (/^[pbmf]/.test(c)) return 'm';
  if (/^[tdn]/.test(c)) return 'n';
  return null;
};

// One word → list of units: {c: consonant IPA, v: vowel IPA | 'ə' (inherent) | '' (virama)} or {v} for independent vowels,
// plus nasal markers attached to the preceding vowel.
const parseWord = (w) => {
  const units = [];
  const chars = [...w];
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    if (chars[i + 1] === '़' && NUKTA[ch]) {
      ch = NUKTA[ch];
      i++;
    }
    if (CONS[ch]) {
      units.push({c: CONS[ch], v: 'ə', inherent: true, nasal: ''});
    } else if (VOWELS[ch]) {
      units.push({c: '', v: VOWELS[ch], inherent: false, nasal: ''});
    } else if (MATRAS[ch] && units.length) {
      Object.assign(units[units.length - 1], {v: MATRAS[ch], inherent: false});
    } else if (ch === VIRAMA && units.length) {
      Object.assign(units[units.length - 1], {v: '', inherent: false});
    } else if ((ch === ANUSVARA || ch === CHANDRABINDU) && units.length) {
      units[units.length - 1].nasal = ch === ANUSVARA ? 'anusvara' : 'chandra';
      units[units.length - 1].inherent = false; // a nasalised schwa is pronounced
    } else if (ch === VISARGA && units.length) {
      units.push({c: 'h', v: '', inherent: false, nasal: ''});
    }
  }
  return units;
};

// Schwa deletion: drop a word-final inherent schwa (words longer than one unit), then scan right-to-left
// and drop an inherent schwa in the context V C _ C V.
const deleteSchwas = (u) => {
  const n = u.length;
  // …except after a Sanskrit-style conjunct ending in र/य/व (आंध्र → aːndɾə, वाक्य). English loanwords
  // ending in a cluster (ट्विस्ट, ड्राफ़्ट) drop it.
  const afterConjunct = n > 1 && u[n - 2].v === '' && u[n - 2].c && /^[ɾjʋ]$/.test(u[n - 1].c);
  if (n > 1 && u[n - 1].inherent && u[n - 1].c && !afterConjunct) u[n - 1].v = '';
  const hasV = (x) => x && x.v !== '';
  for (let i = n - 2; i >= 1; i--) {
    const cur = u[i];
    if (!cur.inherent || !cur.c) continue;
    const prev = u[i - 1];
    const next = u[i + 1];
    if (hasV(prev) && next && next.c && hasV(next)) cur.v = '';
  }
  return u;
};

// Word stress (without it the voice reads flat and monotone): stress the heaviest syllable
// (long vowel = 2, closed by a following bare consonant = +1); ties go to the rightmost non-final one.
// Grammatical words stay unstressed so content words stand out.
const FUNCTION_WORDS = new Set(['है', 'हैं', 'के', 'की', 'का', 'को', 'से', 'में', 'और', 'तो', 'ये', 'हो', 'ही', 'भी', 'पे', 'एक', 'जब', 'कि', 'ना', 'इस', 'उसे']);
const pickStress = (u) => {
  const syl = u.map((x, i) => ({i, x})).filter(({x}) => x.v !== '');
  if (syl.length === 0) return -1;
  if (syl.length === 1) return 0;
  const weight = ({i, x}) => (x.v.includes('ː') || x.nasal ? 2 : 1) + (u[i + 1] && u[i + 1].v === '' ? 1 : 0);
  const pool = syl.length >= 3 ? syl.slice(0, -1) : syl;
  let best = pool[0];
  for (const s of pool) if (weight(s) > weight(best) || (weight(s) === weight(best) && syl.length >= 3)) best = s;
  // A word-initial cluster (ट्विस्ट, ड्राफ़्ट, क्यों) is the onset, so the mark goes before all of it.
  return best === syl[0] ? 0 : best.i;
};

const wordToIpa = (w) => {
  const u = deleteSchwas(parseWord(w));
  const stressAt = FUNCTION_WORDS.has(w) ? -1 : pickStress(u);
  let out = '';
  u.forEach((x, i) => {
    if (i === stressAt) out += 'ˈ';
    out += x.c + x.v;
    if (x.nasal) {
      const next = u[i + 1];
      const homorganic = x.nasal === 'anusvara' && next ? NASAL_FOR(next.c) : null;
      out += homorganic ?? '̃';
    }
  });
  return out;
};

export const hindiToIpa = (text) =>
  text
    .normalize('NFC')
    .replace(/।/g, '.')
    .split(/(\s+|[.,!?;:—…"()])/)
    .map((tok) => (/[ऀ-ॿ]/.test(tok) ? wordToIpa(tok) : tok))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
