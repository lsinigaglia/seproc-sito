/* ---------- effetti sonori (sintetizzati, niente file) ---------- */
const AU = { ctx: null, on: true, master: null, rumore: null, loop: {} };
function audio() {
  if (!AU.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    AU.ctx = new AC(); AU.master = AU.ctx.createGain(); AU.master.gain.value = AU.on ? .55 : 0; AU.master.connect(AU.ctx.destination);
    const b = AU.ctx.createBuffer(1, AU.ctx.sampleRate * 2, AU.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.rumore = b;
  }
  if (AU.ctx.state === 'suspended') AU.ctx.resume();
  return AU.ctx;
}
function tono({ f = 440, f2, tipo = 'square', dur = .1, vol = .2, att = .005, rit = 0, lfo = 0, lfoAmp = 0 }) {
  const c = audio(); if (!c) return; const t = c.currentTime + rit;
  const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  if (lfo) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = lfo; lg.gain.value = vol * lfoAmp; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(t + dur); }
  o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + dur + .02);
}
function fruscio({ dur = .3, vol = .3, filtro = 'bandpass', f = 1000, f2, q = 1, rit = 0, att = .01, lfo = 0 }) {
  const c = audio(); if (!c) return; const t = c.currentTime + rit;
  const s = c.createBufferSource(); s.buffer = AU.rumore; s.loop = true;
  const fl = c.createBiquadFilter(); fl.type = filtro; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  if (lfo) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = lfo; lg.gain.value = vol * .8; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(t + dur); }
  s.connect(fl); fl.connect(g); g.connect(AU.master); s.start(t, Math.random()); s.stop(t + dur + .02);
}
// suoni continui: acqua che scorre, vapore dallo scarico, ronzio della caldaia
function loopRumore(nome, filtro, f, q) {
  const c = audio(); if (!c || AU.loop[nome]) return AU.loop[nome];
  const s = c.createBufferSource(); s.buffer = AU.rumore; s.loop = true; const fl = c.createBiquadFilter(); fl.type = filtro; fl.frequency.value = f; fl.Q.value = q;
  const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(AU.master); s.start(); return (AU.loop[nome] = { g, fl });
}
function loopTono(nome, tipo, f, filtroF) {
  const c = audio(); if (!c || AU.loop[nome]) return AU.loop[nome];
  const o = c.createOscillator(); o.type = tipo; o.frequency.value = f; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filtroF;
  const g = c.createGain(); g.gain.value = 0; o.connect(fl); fl.connect(g); g.connect(AU.master); o.start(); return (AU.loop[nome] = { g, fl, o });
}
function volume(nome, v) { const l = AU.loop[nome]; if (l && AU.ctx) l.g.gain.setTargetAtTime(v, AU.ctx.currentTime, .08); }
const SFX = {
  ui: () => tono({ f: 660, dur: .06, vol: .1 }),
  no: () => { tono({ f: 220, dur: .08, vol: .12 }); tono({ f: 150, dur: .14, vol: .12, rit: .09 }); },
  start: () => [392, 523, 659, 784].forEach((f, i) => tono({ f, dur: .09, vol: .1, rit: i * .07 })),
  passo: () => fruscio({ dur: .07, vol: .12, filtro: 'lowpass', f: 380 }),
  click: () => { tono({ f: 1500, dur: .03, vol: .14 }); fruscio({ dur: .03, vol: .1, filtro: 'highpass', f: 3000 }); },
  gnik: () => { tono({ f: 900, f2: 1500, tipo: 'sawtooth', dur: .13, vol: .05 }); tono({ f: 1200, f2: 700, tipo: 'sawtooth', dur: .15, vol: .05, rit: .17 }); },
  brrr: () => { tono({ f: 82, tipo: 'sawtooth', dur: .9, vol: .16, lfo: 23, lfoAmp: .9 }); tono({ f: 123, tipo: 'square', dur: .9, vol: .05, lfo: 23, lfoAmp: .9 }); },
  scritch: () => [0, .16, .32].forEach(r => fruscio({ dur: .11, vol: .22, filtro: 'bandpass', f: 3800, q: 2, rit: r })),
  crac: () => { fruscio({ dur: .18, vol: .4, filtro: 'highpass', f: 1500 }); tono({ f: 300, f2: 90, dur: .12, vol: .14 }); },
  splash: () => fruscio({ dur: .9, vol: .45, filtro: 'bandpass', f: 1600, f2: 500, q: .6 }),
  pssh: (d = 1.2, v = .4) => fruscio({ dur: d, vol: v, filtro: 'highpass', f: 2400, att: .03 }),
  grrr: () => { tono({ f: 58, tipo: 'sawtooth', dur: .8, vol: .3, lfo: 9, lfoAmp: .8 }); tono({ f: 87, tipo: 'sawtooth', dur: .8, vol: .12, lfo: 9, lfoAmp: .8 }); },
  bonk: () => { tono({ f: 230, f2: 70, tipo: 'sine', dur: .28, vol: .5 }); fruscio({ dur: .06, vol: .3, filtro: 'lowpass', f: 900 }); },
  clonk: () => { tono({ f: 170, f2: 95, dur: .14, vol: .18 }); tono({ f: 120, dur: .1, vol: .12, rit: .1 }); },
  colpo: () => tono({ f: 540, f2: 110, dur: .4, vol: .16 }),
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tono({ f, dur: .12, vol: .12, rit: i * .09 })),
  bip: () => tono({ f: 1900, dur: .06, vol: .07 }),
  boom: () => { fruscio({ dur: 2.6, vol: .95, filtro: 'lowpass', f: 1200, f2: 70, att: .005 }); tono({ f: 95, f2: 28, tipo: 'sine', dur: 1.8, vol: .8 }); fruscio({ dur: .4, vol: .5, filtro: 'highpass', f: 2000, att: .005 }); },
  gameover: () => [392, 330, 262, 196].forEach((f, i) => tono({ f, dur: .26, vol: .14, rit: .2 + i * .26 })),
  squillo: () => [0, 1.1].forEach(r => { tono({ f: 440, tipo: 'sine', dur: .7, vol: .12, rit: r, lfo: 20, lfoAmp: .5 }); tono({ f: 480, tipo: 'sine', dur: .7, vol: .12, rit: r, lfo: 20, lfoAmp: .5 }); }),
  vittoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono({ f, dur: .16, vol: .12, rit: 2.3 + i * .12 })),
};
