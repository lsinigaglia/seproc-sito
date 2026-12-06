// Musica "epica da boss" per gli short SEPROC: chiptune originale in Re minore, composta qui (nessun brano esistente).
// Si adatta alle sezioni di ogni short: { intro, missione: [t0, t1], climax: [t0, t1], menu: [t0, t1], finale: [t0, t1] }.
const BPM = 168, B = 60 / BPM, OTTAVO = B / 2, SEDICESIMO = B / 4, BATTUTA = B * 4;
const mid = m => 440 * 2 ** ((m - 69) / 12);
// accordi (fondamentale MIDI) e giro principale: Rem – Sib – Do – La
const D = 50, Bb = 46, C = 48, A_ = 45, F = 41, G = 43;
const GIRO = [D, Bb, C, A_], GIRO_SCURO = [D, D, Bb, A_];

function potenza(A, t, rad, d, vol = .07) { // accordo "di potenza": fondamentale, quinta, ottava
  [0, 7, 12].forEach((s, i) => A.nota(t, mid(rad + 24 + s), d, { tipo: i === 1 ? 'square' : 'pulse', vol, rel: .03 }));
}
function piatto(A, t, vol = .25) { A.rumore(t, 1.1, { filtro: 'highpass', f: 5000, vol, dest: A.musica }); }
function batteria(A, t0, t1, { pieno = true, rullo = false } = {}) {
  for (let t = t0, i = 0; t < t1 - .001; t += SEDICESIMO, i++) {
    const p = i % 16;
    if (p % 4 === 0) A.cassa(t, .55);                    // cassa in quattro
    if (pieno && (p === 4 || p === 12)) A.rullante(t, .26);
    if (rullo && p % 2 === 1) A.rullante(t, .12);
    A.charleston(t, p % 2 ? .04 : .08);
  }
}
function bassoGalop(A, t0, t1, giro, vol = .3) { // basso a ottave alternate, in sedicesimi
  for (let t = t0, i = 0; t < t1 - .001; t += SEDICESIMO, i++) {
    const rad = giro[Math.floor((t - t0) / BATTUTA) % giro.length];
    A.nota(t, mid(rad - 12 + (i % 2 ? 12 : 0)), SEDICESIMO * .85, { tipo: 'triangle', vol });
  }
}
function stacchi(A, t0, t1, giro, vol = .06) { // accordi ritmati sul levare
  for (let t = t0, i = 0; t < t1 - .001; t += OTTAVO, i++) if ([0, 3, 6].includes(i % 8)) potenza(A, t, giro[Math.floor((t - t0) / BATTUTA) % giro.length], OTTAVO * .8, vol);
}
function canta(A, t0, t1, note, vol = .13) { // melodia: [nota MIDI o null, durata in ottavi]
  let t = t0; while (t < t1 - .01) for (const [n, d] of note) { if (t >= t1 - .01) break; const dd = Math.min(d * OTTAVO, t1 - t); if (n) A.nota(t, mid(n), dd * .92, { tipo: 'pulse', vol, vib: d >= 4 ? .012 : 0 }); t += d * OTTAVO; }
}
// temi
const TEMA_EROE = [[74, 4], [69, 2], [77, 2], [76, 4], [74, 2], [72, 2], [70, 4], [72, 2], [74, 2], [73, 6], [null, 2]];
const TEMA_TESO = [[62, 2], [null, 1], [62, 1], [65, 2], [null, 2], [64, 2], [62, 2], [61, 4], [62, 2], [null, 1], [62, 1], [69, 2], [null, 2], [67, 2], [65, 2], [64, 4]];
const FANFARA = [[74, 2], [78, 2], [81, 4], [79, 2], [78, 2], [76, 4], [74, 2], [76, 2], [78, 2], [81, 2], [86, 8]];

export function musicaEpica(A, s) {
  // titolo: tre colpi drammatici, poi rullata
  if (s.intro) {
    const [i0, i1] = s.intro, colpi = [i0, i0 + .54, i0 + 1.07];
    colpi.forEach((t, k) => { potenza(A, t, D - (k === 2 ? 2 : 0), .45, .09); A.nota(t, mid(D - 12), .45, { tipo: 'triangle', vol: .35 }); A.cassa(t, .7); piatto(A, t, .18); });
    for (let t = i0 + 1.45; t < i0 + 2.0; t += .045) A.rullante(t, .08 + .2 * (t - i0 - 1.45) / .55);
    // scelta del personaggio: si parte
    const s0 = i0 + 2.0; piatto(A, s0, .25);
    batteria(A, s0, i1); bassoGalop(A, s0, i1, GIRO); stacchi(A, s0, i1, GIRO); canta(A, s0, i1, TEMA_EROE);
  }
  // missione: stesso motore, più cupo e un filo più basso per lasciare spazio agli effetti
  if (s.missione) { const [m0, m1] = s.missione; batteria(A, m0, m1); bassoGalop(A, m0, m1, GIRO_SCURO, .26); canta(A, m0, m1, TEMA_TESO, .09); }
  // climax: rullata continua, arpeggi che salgono di semitono in semitono
  if (s.climax) {
    const [c0, c1] = s.climax; batteria(A, c0, c1, { rullo: true }); bassoGalop(A, c0, c1, [D], .3); piatto(A, c0, .2);
    for (let t = c0, i = 0; t < c1 - .001; t += SEDICESIMO, i++) { const su = Math.floor((t - c0) / (B * 2)); A.nota(t, mid(74 + su + [0, 3, 7, 12][i % 4]), SEDICESIMO * .9, { tipo: 'pulse', vol: .08 + .04 * (t - c0) / (c1 - c0) }); }
  }
  // menu del game over: pulsazione cupa
  if (s.menu) { const [u0, u1] = s.menu; for (let t = u0, i = 0; t < u1 - .001; t += OTTAVO, i++) { A.nota(t, mid(i % 8 < 4 ? 38 : 34), OTTAVO * .7, { tipo: 'triangle', vol: .22 }); if (i % 4 === 0) A.cassa(t, .3); } }
  // finale: fanfara trionfale in Re maggiore, chiusa da un accordo lungo
  if (s.finale) {
    const [f0, f1] = s.finale, fine = f1 - 1.5, GIRO_MAG = [D, G, A_, D];
    piatto(A, f0, .25); batteria(A, f0, fine); bassoGalop(A, f0, fine, GIRO_MAG); stacchi(A, f0, fine, GIRO_MAG, .05);
    const majPot = (t, r, d, v) => [0, 7, 12, 16].forEach((x, i) => A.nota(t, mid(r + 24 + x), d, { tipo: i % 2 ? 'square' : 'pulse', vol: v, rel: .5 }));
    canta(A, f0, fine, FANFARA, .14);
    majPot(fine, D, 1.4, .06); A.nota(fine, mid(D - 12), 1.4, { tipo: 'triangle', vol: .35, rel: .6 }); A.cassa(fine, .7); piatto(A, fine, .3);
  }
}
