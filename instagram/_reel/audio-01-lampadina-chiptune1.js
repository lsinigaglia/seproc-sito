// Colonna sonora dello short 01/C "La lampadina" (30 s): musica chiptune originale + effetti, sincronizzati coi tempi del video.
import { motore, groove, melodia } from './audio-motore.js?v=3';

export async function genera() {
  const A = motore(30), E = A.E, BPM = 150, ctx = A.ctx;
  const nuovo = old => 6.3 + (old - 35) / .85; // tempi del reel originale -> tempi dello short

  /* ---- musica ---- */
  melodia(A, 0, BPM, ['C5', 'E5', 'G5', 'E5', 'C5', 'E5', 'G5', 'C6', 'A4', 'C5', 'E5', 'C5', 'A4', 'C5', 'E5', 'A5', 'F4', 'A4', 'C5', 'A4', 'G4', 'B4', 'D5', 'G5', 'C5', 'G4', 'E4', 'G4', ['C5', 4]], { vol: .15 });
  groove(A, 0, 6.4, BPM, ['C3', 'G2', 'C3', 'G2', 'A2', 'E2', 'A2', 'E2', 'F2', 'C3', 'G2', 'D3', 'C3', 'G2', 'C3', 'C3'], { cassa: .45 });
  // missione luce: motivetto saltellante in Sol (6,4 – 15,1 s), si interrompe quando la lampadina va in pezzi
  const salti = ['G4', 'B4', 'D5', 'B4', 'C5', 'E5', 'D5', null, 'G4', 'B4', 'D5', 'G5', 'F#5', 'D5', ['E5', 2]];
  let t = 6.4; const stop = nuovo(42.6); while (t < stop) t = melodia(A, t, BPM, salti, { vol: .1, fino: stop });
  groove(A, 6.4, stop, BPM, ['G2', 'D2', 'G2', 'D2', 'C3', 'G2', 'D3', 'D2'], { cassa: .4, charleston: .06, rullante: .14, sedicesimi: false });
  // menu del game over
  const T = { over: 17.5, menu: 19.3, sposta: 20.5, premi: 21.2, bianco: 22.0, fine: 22.7 };
  for (let tt = T.menu, i = 0; tt < T.bianco; tt += .2, i++) A.nota(tt, ['A3', 'C4', 'E4', 'C4'][i % 4], .18, { tipo: 'triangle', vol: .12 });
  // finale
  const fin = 23.4;
  const f = melodia(A, fin, BPM, ['C5', 'D5', 'E5', 'G5', ['E5', 2], ['C5', 2], 'A4', 'C5', 'F5', 'E5', 'D5', 'B4', 'G4', 'B4', 'C5', 'E5', 'G5', 'C6', ['G5', 2], ['E5', 2]], { vol: .15 });
  groove(A, fin, f, BPM, ['C3', 'G2', 'E3', 'G2', 'F2', 'C3', 'G2', 'B2', 'C3', 'G2', 'C3', 'G2'], { cassa: .5 });
  ['C4', 'E4', 'G4', 'C5'].forEach(n => A.nota(f, n, 1.4, { tipo: 'pulse', vol: .07, rel: .6 })); A.nota(f, 'C3', 1.4, { tipo: 'triangle', vol: .3, rel: .6 }); A.cassa(f, .5);

  /* ---- effetti ---- */
  E.start(1.1); E.fruscio(2.0, .3); E.blip(3.2, 'C6'); E.conferma(4.6); E.fruscio(6.0, .35); E.blip(6.4, 'G5');
  // ronzio della lampada difettosa, con scatti quando sfarfalla
  { const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 100; fl.type = 'bandpass'; fl.frequency.value = 400; fl.Q.value = 2;
    g.gain.setValueAtTime(0, 6.3); g.gain.linearRampToValueAtTime(.05, 7.0); g.gain.setValueAtTime(.05, stop); g.gain.linearRampToValueAtTime(0, stop + .05); o.connect(fl); fl.connect(g); g.connect(A.effetti); o.start(6.3); o.stop(stop + .1); }
  for (let old = 35.05; old < 42.6; old += .02) { const prima = Math.sin(old * 19) * Math.sin(old * 7.3) > -.15, dopo = Math.sin((old + .02) * 19) * Math.sin((old + .02) * 7.3) > -.15; if (prima !== dopo) A.rumore(nuovo(old), .02, { filtro: 'highpass', f: 3000, vol: .12 }); }
  for (let k = 0, tt = nuovo(35.2); tt < nuovo(38.0); tt += .568, k++) E.passo(tt, k);
  E.clic(nuovo(38.3));
  // due salti per arrivare alla lampada
  for (const [su, giu] of [[39.2, 40.0], [40.4, 41.2]]) { A.nota(nuovo(su), 'C5', .22, { tipo: 'square', f2: 'C6', vol: .12, dest: A.effetti }); E.tonfo(nuovo(giu)); }
  E.clic(nuovo(41.3));
  // la chiave inglese lanciata, che gira in aria
  A.rumore(nuovo(42.0), .7, { filtro: 'bandpass', f: 700, f2: 2400, q: 2, vol: .3, curva: 'lin' });
  for (let i = 0; i < 6; i++) A.rumore(nuovo(42.0) + i * .11, .05, { filtro: 'bandpass', f: 1500, q: 4, vol: .15 });
  // CRASH: vetro in frantumi, scintille, buio
  const c = nuovo(42.6);
  A.rumore(c, .5, { filtro: 'highpass', f: 2500, vol: .6 }); A.nota(c, 70, .3, { tipo: 'sine', f2: 40, vol: .4, dest: A.effetti });
  for (let i = 0; i < 28; i++) { const tt = c + .03 + i * .045 + ((i * 7) % 5) / 200; A.nota(tt, 2600 + ((i * 431) % 2200), .05, { tipo: 'square', vol: .06 * (1 - i / 28), dest: A.effetti, pan: ((i * 3) % 5 - 2) / 2.5 }); A.rumore(tt, .03, { filtro: 'highpass', f: 5000, vol: .14 * (1 - i / 28) }); }
  A.nota(c + .1, 220, .5, { tipo: 'sawtooth', f2: 40, vol: .15, dest: A.effetti }); // la corrente va via
  // BONK: la chiave torna in testa
  const b = nuovo(43.4); A.nota(b, 520, .3, { tipo: 'sine', f2: 130, vol: .55, dest: A.effetti }); A.rumore(b, .06, { filtro: 'lowpass', f: 1200, vol: .35 });
  E.stelline(b + .2, 17.36); [b, b + .12, b + .24].forEach(E.danno);
  E.gameover(T.over);
  E.blip(T.menu, 'C6'); E.blip(T.sposta, 'E6'); E.conferma(T.premi); E.fruscio(T.bianco, .5); E.squillo(T.fine + .1);
  return A.wav();
}
