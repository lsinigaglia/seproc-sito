// Motore audio per gli short SEPROC: musica chiptune originale ed effetti sonori "a blocchi",
// tutto sintetizzato (nessun campione esterno, quindi niente diritti d'autore). Rende un WAV stereo 48 kHz.
export const SR = 48000;
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
export function hz(n) { if (typeof n === 'number') return n; const m = n.match(/^([A-G]#?)(-?\d)$/); return 440 * 2 ** ((NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); }

export function motore(durata) {
  const ctx = new OfflineAudioContext(2, Math.ceil(durata * SR), SR);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .15;
  const master = ctx.createGain(); master.gain.value = 3.2; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
  comp.connect(master); master.connect(lim); lim.connect(ctx.destination);
  const musica = ctx.createGain(); musica.gain.value = .32; musica.connect(comp);
  const effetti = ctx.createGain(); effetti.gain.value = .75; effetti.connect(comp);
  // onda quadra al 25% (suono da console a 8 bit)
  const re = new Float32Array(32), im = new Float32Array(32); for (let n = 1; n < 32; n++) im[n] = 2 / (n * Math.PI) * Math.sin(n * Math.PI * .25);
  const impulso25 = ctx.createPeriodicWave(re, im);
  const nb = ctx.createBuffer(1, SR * 2, SR), nd = nb.getChannelData(0); let s = 7; for (let i = 0; i < nd.length; i++) { s = (s * 16807) % 2147483647; nd[i] = s / 1073741823.5 - 1; }

  const A = {
    ctx, musica, effetti,
    // nota di uno strumento: square / pulse / triangle / sawtooth / sine
    nota(t, n, d, { tipo = 'pulse', vol = .2, dest = musica, att = .004, rel = .04, f2, pan = 0, vib = 0 } = {}) {
      const o = ctx.createOscillator(); if (tipo === 'pulse') o.setPeriodicWave(impulso25); else o.type = tipo;
      const f = hz(n); o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(hz(f2), t + d);
      if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.value = f * vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + rel); }
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, Math.max(t + att, t + d - rel)); g.gain.linearRampToValueAtTime(0, t + d);
      const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(g); g.connect(p); p.connect(dest); o.start(t); o.stop(t + d + .02);
    },
    // rumore filtrato (batteria, passi, vapore, esplosioni)
    rumore(t, d, { filtro = 'bandpass', f = 1000, f2, q = 1, vol = .3, dest = effetti, att = .002, curva = 'exp', pan = 0 } = {}) {
      const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
      const fl = ctx.createBiquadFilter(); fl.type = filtro; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att);
      if (curva === 'exp') g.gain.exponentialRampToValueAtTime(.0005, t + d); else { g.gain.setValueAtTime(vol, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); }
      const p = ctx.createStereoPanner(); p.pan.value = pan; src.connect(fl); fl.connect(g); g.connect(p); p.connect(dest); src.start(t, (t * 7.31) % 1.5); src.stop(t + d + .02);
    },
    // batteria a 8 bit
    cassa(t, vol = .55) { A.nota(t, 140, .16, { tipo: 'sine', f2: 42, vol, rel: .1, att: .002 }); },
    rullante(t, vol = .22) { A.rumore(t, .13, { filtro: 'bandpass', f: 1900, q: .7, vol, dest: musica }); },
    charleston(t, vol = .08) { A.rumore(t, .035, { filtro: 'highpass', f: 7500, vol, dest: musica }); },
  };

  // effetti sonori in stile videogioco a blocchi (originali)
  const E = {
    passo(t, k = 0) { const r = .6 + ((k * 37) % 10) / 25; A.rumore(t, .07, { filtro: 'lowpass', f: 900 * r, vol: .35, pan: k % 2 ? .15 : -.15 }); A.nota(t, 95 * r, .05, { tipo: 'sine', vol: .25, dest: effetti }); },
    clic(t) { A.nota(t, 'A5', .04, { tipo: 'square', vol: .12, dest: effetti }); },
    blip(t, n = 'E6') { A.nota(t, n, .06, { tipo: 'square', vol: .1, dest: effetti }); },
    conferma(t) { A.nota(t, 'E5', .07, { tipo: 'square', vol: .13, dest: effetti }); A.nota(t + .07, 'B5', .12, { tipo: 'square', vol: .13, dest: effetti }); },
    start(t) { ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => A.nota(t + i * .06, n, .09, { tipo: 'square', vol: .12, dest: effetti })); },
    fruscio(t, d = .3) { A.rumore(t, d, { filtro: 'bandpass', f: 600, f2: 3000, q: .8, vol: .18, curva: 'lin' }); },
    nastro(t) { for (let i = 0; i < 6; i++) A.rumore(t + i * .055, .05, { filtro: 'bandpass', f: 2600 + (i % 3) * 500, q: 3, vol: .3, pan: .2 }); },
    goccia(t) { A.nota(t, 1500, .07, { tipo: 'sine', f2: 700, vol: .12, dest: effetti, pan: -.3 }); },
    rombo(t0, t1, vol = .3) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(46, t0); o.frequency.linearRampToValueAtTime(78, t1);
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.setValueAtTime(5, t0); l.frequency.linearRampToValueAtTime(14, t1); lg.gain.value = .5; l.connect(lg);
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(220, t0); fl.frequency.linearRampToValueAtTime(700, t1);
      const g = ctx.createGain(), m = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t1); m.gain.value = .6; lg.connect(m.gain);
      o.connect(fl); fl.connect(m); m.connect(g); g.connect(effetti); o.start(t0); o.stop(t1 + .02); l.start(t0); l.stop(t1 + .02); },
    allarme(t, alto = true) { A.nota(t, alto ? 'B5' : 'F5', .09, { tipo: 'square', vol: .09, dest: effetti }); },
    boom(t) { A.rumore(t, 2.4, { filtro: 'lowpass', f: 2600, f2: 70, q: .5, vol: 1.0, att: .003 }); A.nota(t, 90, 1.6, { tipo: 'sine', f2: 26, vol: .9, dest: effetti, rel: 1.2 });
      for (let i = 0; i < 26; i++) { const tt = t + .1 + i * .07 + ((i * 13) % 7) / 100; A.rumore(tt, .03, { filtro: 'highpass', f: 2500, vol: .18 * (1 - i / 26), pan: ((i * 7) % 5 - 2) / 3 }); } },
    tonfo(t) { A.nota(t, 80, .25, { tipo: 'sine', f2: 38, vol: .7, dest: effetti }); A.rumore(t, .2, { filtro: 'lowpass', f: 420, vol: .5 }); },
    stelline(t0, t1) { for (let t = t0, i = 0; t < t1; t += .32, i++) A.nota(t, ['E7', 'B6', 'G#6'][i % 3], .08, { tipo: 'square', vol: .05, dest: effetti, pan: i % 2 ? .4 : -.4 }); },
    danno(t) { A.nota(t, 'C4', .1, { tipo: 'square', f2: 'F3', vol: .16, dest: effetti }); A.rumore(t, .08, { filtro: 'bandpass', f: 900, vol: .2 }); },
    gameover(t) { [['G4', .22], ['F#4', .22], ['F4', .22], ['E4', .6]].reduce((tt, [n, d]) => { A.nota(tt, n, d, { tipo: 'pulse', vol: .16, dest: effetti, vib: d > .3 ? .01 : 0 }); return tt + d; }, t); A.nota(t + .88, 'C3', .7, { tipo: 'triangle', vol: .25, dest: effetti }); },
    squillo(t) { [0, .45].forEach(r => ['E6', 'G#6', 'E6', 'G#6'].forEach((n, i) => A.nota(t + r + i * .07, n, .06, { tipo: 'square', vol: .07, dest: effetti }))); },
  };
  A.E = E;

  A.wav = async function () {
    const buf = await ctx.startRendering(), n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1);
    const out = new ArrayBuffer(44 + n * 4), v = new DataView(out); let o = 0;
    const w = s => { for (const c of s) v.setUint8(o++, c.charCodeAt(0)); }, u32 = x => { v.setUint32(o, x, true); o += 4; }, u16 = x => { v.setUint16(o, x, true); o += 2; };
    w('RIFF'); u32(36 + n * 4); w('WAVE'); w('fmt '); u32(16); u16(1); u16(2); u32(SR); u32(SR * 4); u16(4); u16(16); w('data'); u32(n * 4);
    for (let i = 0; i < n; i++) { v.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); o += 2; v.setInt16(o, Math.max(-1, Math.min(1, R[i])) * 32767, true); o += 2; }
    return out;
  };
  return A;
}

// schema ritmico di base: batteria e basso su una sezione [t0, t1) a un certo tempo
export function groove(A, t0, t1, bpm, basso, { cassa = .5, charleston = .07, sedicesimi = false, rullante = .2, vbasso = .28 } = {}) {
  const b = 60 / bpm;
  for (let t = t0, i = 0; t < t1 - .001; t += b / 2, i++) {
    const battuta = Math.floor(i / 8), pos = i % 8;
    if (pos === 0 || pos === 4) A.cassa(t, cassa);
    if (pos === 2 || pos === 6) A.rullante(t, rullante);
    A.charleston(t, charleston); if (sedicesimi) A.charleston(t + b / 4, charleston * .7);
    const nb = basso[(battuta * 4 + Math.floor(pos / 2)) % basso.length]; if (nb) A.nota(t, nb, b / 2 * .9, { tipo: 'triangle', vol: vbasso });
  }
}
export function melodia(A, t0, bpm, note, { vol = .15, tipo = 'pulse', unita = .5, pan = 0, fino = 1e9 } = {}) {
  const b = 60 / bpm * unita; let t = t0;
  for (const x of note) { const [n, durata = 1] = Array.isArray(x) ? x : [x]; if (t >= fino) break; if (n) A.nota(t, n, Math.min(b * durata * .92, fino - t), { tipo, vol, pan }); t += b * durata; }
  return t;
}
