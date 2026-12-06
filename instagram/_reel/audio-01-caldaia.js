// Colonna sonora dello short 01/A "La caldaia" (30 s): musica chiptune originale + effetti, sincronizzati coi tempi del video.
import { motore } from './audio-motore.js?v=3';
import { musicaEpica } from './audio-musica-epica.js?v=1';

export async function genera() {
  const A = motore(30), E = A.E, BPM = 150;

  /* ---- musica: epica da boss ---- */
  musicaEpica(A, { intro: [0, 6.4], missione: [6.4, 14.3], climax: [14.3, 16.8], menu: [20.4, 23.1], finale: [24.6, 30] });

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
