// Colonna sonora dello short 01/B "Il salvavita" (30 s): musica chiptune originale + effetti, sincronizzati coi tempi del video.
import { motore } from './audio-motore.js?v=3';
import { musicaEpica } from './audio-musica-epica.js?v=1';

export async function genera() {
  const A = motore(30), E = A.E, BPM = 150, ctx = A.ctx;

  /* ---- musica: epica da boss ---- */
  musicaEpica(A, { intro: [0, 6.4], missione: [6.4, 10.4], climax: [10.4, 13.1], menu: [17.4, 20.1], finale: [21.6, 30] });

  /* ---- effetti ---- */
  E.start(1.1); E.fruscio(2.0, .3); E.blip(3.2, 'C6'); E.conferma(4.6); E.fruscio(6.0, .35);
  // la corrente è saltata: suono di spegnimento, poi la torcia del telefono
  A.nota(6.3, 320, .7, { tipo: 'sawtooth', f2: 40, vol: .18, dest: A.effetti, rel: .3 });
  E.clic(6.8); E.blip(6.4, 'G5');
  for (let k = 0, tt = 7.05; tt < 10.2; tt += .608, k++) E.passo(tt, k);
  E.blip(10.6, 'C6'); E.blip(10.75, 'F6'); // "mmh?"
  A.rumore(11.5, .25, { filtro: 'bandpass', f: 500, f2: 1200, q: 1, vol: .12, curva: 'lin' }); // il braccio si alza
  // CLACK della leva e corrente che torna
  A.nota(12.4, 'C4', .05, { tipo: 'square', vol: .3, dest: A.effetti }); A.rumore(12.4, .08, { filtro: 'highpass', f: 1500, vol: .5 }); A.nota(12.47, 'G3', .05, { tipo: 'square', vol: .25, dest: A.effetti });
  A.nota(12.45, 60, .65, { tipo: 'sawtooth', f2: 120, vol: .12, dest: A.effetti });
  // BZZZZZT: la scossa al rallentatore (13,1 – 15,1 s)
  { const o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 110; m.frequency.value = 37; mg.gain.value = 90; m.connect(mg); mg.connect(o.frequency);
    g.gain.setValueAtTime(0, 13.1); g.gain.linearRampToValueAtTime(.22, 13.12); g.gain.setValueAtTime(.22, 14.6); g.gain.linearRampToValueAtTime(0, 15.1); o.connect(g); g.connect(A.effetti); o.start(13.1); o.stop(15.15); m.start(13.1); m.stop(15.15); }
  A.rumore(13.1, 2.0, { filtro: 'bandpass', f: 3000, q: .6, vol: .35, curva: 'lin' });
  for (let i = 0; i < 30; i++) A.rumore(13.1 + i * .065 + ((i * 7) % 5) / 100, .025, { filtro: 'highpass', f: 4000, vol: .3, pan: ((i * 3) % 5 - 2) / 2.5 });
  A.nota(14.3, 'C3', .06, { tipo: 'square', vol: .2, dest: A.effetti }); // la leva ricade
  [14.3, 14.42, 14.54].forEach(E.danno);
  E.gameover(15.6);
  E.blip(17.4, 'C6'); E.blip(18.6, 'E6'); E.conferma(19.3); E.fruscio(20.1, .5); E.squillo(20.9);
  return A.wav();
}
