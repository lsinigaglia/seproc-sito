// Colonna sonora dello short 01/A "La caldaia" (30 s): musica chiptune originale + effetti, sincronizzati coi tempi del video.
import { motore, groove, melodia } from './audio-motore.js?v=3';

export async function genera() {
  const A = motore(30), E = A.E, BPM = 150;

  /* ---- musica ---- */
  // titolo e scelta del personaggio: tema allegro (0 – 6,4 s)
  melodia(A, 0, BPM, ['C5', 'E5', 'G5', 'E5', 'C5', 'E5', 'G5', 'C6', 'A4', 'C5', 'E5', 'C5', 'A4', 'C5', 'E5', 'A5', 'F4', 'A4', 'C5', 'A4', 'G4', 'B4', 'D5', 'G5', 'C5', 'G4', 'E4', 'G4', ['C5', 4]], { vol: .15 });
  groove(A, 0, 6.4, BPM, ['C3', 'G2', 'C3', 'G2', 'A2', 'E2', 'A2', 'E2', 'F2', 'C3', 'G2', 'D3', 'C3', 'G2', 'C3', 'C3'], { cassa: .45 });
  // missione: giro in La minore, furtivo (6,4 – 16,8 s), che si stringe quando la caldaia trema
  const giro = [['A4', 1], [null, 1], ['C5', 1], [null, 1], ['B4', 1], ['A4', 1], ['G#4', 1], [null, 1], ['A4', 1], [null, 1], ['E5', 1], [null, 1], ['D5', 1], ['C5', 1], ['B4', 2]];
  let t = 6.4; while (t < 14.3) t = melodia(A, t, BPM, giro, { vol: .11, fino: 14.3 });
  groove(A, 6.4, 14.3, BPM, ['A2', 'A2', 'C3', 'E2', 'F2', 'F2', 'E2', 'E2'], { cassa: .4, charleston: .06, rullante: .14 });
  groove(A, 14.3, 16.8, BPM, ['A2', 'A2', 'A2', 'A2', 'A#2', 'A#2', 'B2', 'B2'], { cassa: .55, charleston: .09, sedicesimi: true, rullante: .22 });
  for (let tt = 14.3, i = 0; tt < 16.8; tt += .1, i++) { const salita = Math.floor((tt - 14.3) / .4); A.nota(tt, 440 * 2 ** ((57 + salita + [0, 3, 7, 12][i % 4] + 12 - 69) / 12), .09, { tipo: 'pulse', vol: .09 }); }
  // menu del game over: sottofondo sospeso (20,4 – 23,1 s)
  for (let tt = 20.4, i = 0; tt < 23.1; tt += .2, i++) A.nota(tt, ['A3', 'C4', 'E4', 'C4'][i % 4], .18, { tipo: 'triangle', vol: .12 });
  // finale: tema allegro, si chiude su un accordo di Do (24,6 – 30 s)
  const fin = 24.6;
  melodia(A, fin, BPM, ['C5', 'D5', 'E5', 'G5', ['E5', 2], ['C5', 2], 'A4', 'C5', 'F5', 'E5', 'D5', 'B4', 'G4', 'B4', 'C5', 'E5', 'G5', 'C6', ['G5', 2], ['E5', 2]], { vol: .15 });
  groove(A, fin, fin + 4.8, BPM, ['C3', 'G2', 'E3', 'G2', 'F2', 'C3', 'G2', 'B2', 'C3', 'G2', 'C3', 'G2'], { cassa: .5 });
  ['C4', 'E4', 'G4', 'C5'].forEach(n => A.nota(fin + 4.8, n, 1.2, { tipo: 'pulse', vol: .07, rel: .5 })); A.nota(fin + 4.8, 'C3', 1.2, { tipo: 'triangle', vol: .3, rel: .5 }); A.cassa(fin + 4.8, .5);

  /* ---- effetti ---- */
  E.start(1.1); E.fruscio(2.0, .3); E.blip(3.2, 'C6'); E.conferma(4.6); E.fruscio(6.2, .35);
  E.blip(7.8, 'G5'); E.fruscio(7.8, .25);
  for (let k = 0, tt = 8.7; tt < 11.3; tt += .483, k++) E.passo(tt, k);
  for (let tt = 6.9; tt < 16.6; tt += 1.4) E.goccia(tt);
  E.clic(11.9); [12.6, 13.4, 14.0].forEach(E.nastro);
  E.rombo(14.3, 16.8, .34);
  for (let tt = 14.9, i = 0; tt < 16.8; tt += .25, i++) E.allarme(tt, i % 2 === 0);
  E.boom(16.8); E.tonfo(17.3); E.stelline(17.4, 19.9);
  [18.3, 18.42, 18.54].forEach(E.danno);
  E.gameover(18.6);
  E.blip(20.4, 'C6'); E.blip(21.6, 'E6'); E.conferma(22.3); E.fruscio(23.1, .5); E.squillo(23.9);
  return A.wav();
}
