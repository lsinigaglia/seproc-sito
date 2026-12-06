/* ---------- stato del gioco ---------- */
const ora = () => performance.now() / 1000;
const VISTE = {
  titolo: { p: [0, 2.4, 3.6], yaw: .08, pitch: -.15 },
  centro: { p: [0.1, 1.65, 3.0], yaw: 0.05, pitch: -0.02 },
  termosifone: { p: [-1.75, 1.65, 2.0], yaw: 1.57, pitch: -0.62 },
  lavello: { p: [1.75, 1.65, 1.2], yaw: -1.57, pitch: -0.45 },
  caldaia: { p: [0.4, 1.65, 0.9], yaw: 0, pitch: 0.05 },
  vicino: { p: [0.4, 1.65, 0.1], yaw: 0, pitch: -0.5 },
  caduto: { p: [0.4, 1.2, 1.7], yaw: 0, pitch: 0.32, roll: 0.3 },
};
let st;
function nuovoStato() {
  return {
    fase: 'titolo', dove: 'titolo', vite: 3, temp: 8, brina: .3, gelo: 0, acqua: false, acquaT: 0, manopolaGiri: 0, manopolaVia: false,
    cam: { da: VISTE.titolo, a: VISTE.titolo, t0: 0, dur: 0 }, look: { yaw: 0, pitch: 0 },
    braccio: null, occupatoFino: 0, coda: [], botti: [], banner: null, scosse: [], persi: [],
    visti: {}, boss: { attivo: false, sveglioT: 0, p: 0, valvola: 'chiusa', apertaT: 0, yes: false, reset: 0, brum: false, bipT: 0 },
    sbuffoT: -9, schizziT: -9, boomT: 0, colpiT: [], ultimoPasso: 0, sel: -1,
  };
}
st = nuovoStato();
const dopo = (s, fn) => st.coda.push({ t: ora() + s, fn });
const botto = (str, col = '#FFE27A', d = .9) => st.botti.push({ str, col, t0: ora(), d });
const scossa = (amp, d = .6) => st.scosse.push({ t0: ora(), d, amp });
function anima(tipo, dur) { st.braccio = { tipo, t0: ora(), dur }; st.occupatoFino = Math.max(st.occupatoFino, ora() + dur); }

function camAttuale(t) {
  const c = st.cam, k = liscia(seg(t, c.t0, c.t0 + c.dur || 1e-6)), a = c.da, b = c.a;
  let dy = b.yaw - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
  return { p: a.p.map((v, i) => lerp(v, b.p[i], k)), yaw: a.yaw + dy * k, pitch: lerp(a.pitch, b.pitch, k), roll: lerp(a.roll || 0, b.roll || 0, k), muove: c.dur > .7 && t < c.t0 + c.dur, k };
}
function vai(nome, dur = 1.5) {
  const t = ora(), c = camAttuale(t);
  st.cam = { da: { p: c.p, yaw: c.yaw + st.look.yaw, pitch: c.pitch + st.look.pitch, roll: c.roll }, a: VISTE[nome], t0: t, dur };
  st.look.yaw = st.look.pitch = 0; st.dove = nome; st.occupatoFino = Math.max(st.occupatoFino, t + dur * .8); aggiornaUI(true);
  if (nome === 'termosifone' && !st.visti.t) { st.visti.t = 1; dopo(dur * .7, () => mostraBanner('INDIZIO', 'Il termosifone')); }
  if (nome === 'lavello' && !st.visti.l) { st.visti.l = 1; dopo(dur * .7, () => mostraBanner('INDIZIO', "L'acqua calda")); }
  if (nome === 'caldaia' && !st.boss.attivo) svegliaBoss(dur);
}
function mostraBanner(testa, nome, rosso = false) { st.banner = { testa, nome, t0: ora(), rosso }; }

/* ---------- azioni ---------- */
const AZIONI = {
  toccaTermo() { anima('tocca', 1.3); dopo(.35, () => { botto('BRRR', '#BFE6FF', 1); SFX.brrr(); st.temp = Math.max(5, st.temp - .7); st.brina = Math.min(1, st.brina + .3); scossa(.15); }); },
  giraManopola() {
    anima('gira', 1.4); dopo(.2, () => { SFX.gnik(); botto('GNIK', '#ffffff', .5); }); dopo(.8, () => { SFX.gnik(); botto('GNIK', '#ffffff', .5); });
    if (st.manopolaGiri++ >= 1) dopo(1.3, () => { st.manopolaVia = true; st.manopolaViaT = ora(); SFX.crac(); botto('CRAC!'); scossa(.4); st.brina = 1; st.temp = Math.max(5, st.temp - .5); anima('manopola', 2.2); });
    else dopo(1.3, () => { botto('BRRR', '#BFE6FF', 1); SFX.brrr(); });
  },
  nastroTermo() { anima('nastro', 1.5); dopo(.2, SFX.scritch); dopo(.25, () => botto('SCRITCH', '#ffffff', .7)); dopo(1.5, () => { botto('BRRR', '#BFE6FF', 1); SFX.brrr(); }); },
  apriAcqua() {
    anima('gira', .9); dopo(.2, () => { SFX.gnik(); botto('GNIK', '#ffffff', .5); });
    dopo(.6, () => { st.acqua = true; st.acquaT = ora(); });
    dopo(1.0, () => { anima('mano', 1.8); });
    dopo(1.5, () => { botto('BRRRRR', '#BFE6FF', 1.2); SFX.brrr(); st.gelo = .55; st.temp = Math.max(5, st.temp - .7); scossa(.2); });
  },
  chiudiAcqua() { anima('gira', .8); dopo(.2, () => { SFX.gnik(); }); dopo(.5, () => { st.acqua = false; }); },
  nastroAcqua() {
    anima('nastro', 1.5); dopo(.2, SFX.scritch); dopo(.25, () => botto('SCRITCH', '#ffffff', .7));
    if (st.acqua) dopo(1.3, () => { st.schizziT = ora(); SFX.splash(); botto('SPLASH!', '#9FD0F0', 1); scossa(.5); anima('ripara', 1.4); st.temp = Math.max(5, st.temp - .5); });
  },
  premiReset() {
    if (st.dove !== 'vicino') vai('vicino', .7);
    const r = st.dove === 'vicino' ? 0 : .75;
    dopo(r, () => anima('premi', .55)); dopo(r + .28, () => { SFX.click(); botto('CLICK', '#ffffff', .45); st.boss.p = Math.min(.97, st.boss.p + .1); st.boss.reset++; st.resetLuceT = ora(); });
    dopo(r + .3, () => { if (st.boss.p >= .9 || st.boss.reset % 3 === 0) attaccoBoss(.5); });
    st.occupatoFino = Math.max(st.occupatoFino, ora() + r + .9);
  },
  apriScarico() {
    if (st.dove !== 'vicino') vai('vicino', .7);
    const r = st.dove === 'vicino' ? 0 : .75;
    dopo(r, () => anima('chiave', 1.3));
    if (st.boss.valvola === 'nastro') { dopo(r + .4, () => { SFX.gnik(); botto('GNEEK', '#ffffff', .6); }); dopo(r + 1.0, () => { SFX.no(); }); return; }
    dopo(r + .5, () => { SFX.gnik(); botto('GNIK', '#ffffff', .5); });
    dopo(r + .8, () => { st.boss.valvola = 'aperta'; st.boss.apertaT = ora(); st.boss.yes = false; botto('PSSSSSSH', '#BFE6FF', 1.4); });
  },
  nastroScarico() {
    if (st.dove !== 'vicino') vai('vicino', .7);
    const r = st.dove === 'vicino' ? 0 : .75;
    dopo(r, () => anima('nastro', 1.8)); dopo(r + .25, SFX.scritch); dopo(r + .3, () => botto('SCRITCH', '#ffffff', .7)); dopo(r + 1.0, SFX.scritch); dopo(r + 1.05, () => botto('SCRITCH', '#ffffff', .7));
    dopo(r + 1.6, () => { st.boss.valvola = 'nastro'; st.boss.brum = false; });
  },
  calcio() { anima('calcio', .7); dopo(.3, () => { SFX.bonk(); botto('BONK!'); scossa(.7, .5); st.boss.p = Math.min(.97, st.boss.p + .12); }); dopo(.7, () => { SFX.grrr(); botto('GRRRRR', '#FF5A45', .6); scossa(.3); }); },
};
function svegliaBoss(dur) {
  st.boss.attivo = true; st.boss.sveglioT = ora() + dur * .8; st.occupatoFino = Math.max(st.occupatoFino, ora() + dur + 1.8);
  dopo(dur * .8, () => { mostraBanner('BOSS FINALE', 'La caldaia', true); SFX.grrr(); scossa(.4, 1); });
  dopo(dur * .8 + 1.0, () => { SFX.pssh(.8, .25); botto('PSSSH!', '#ffffff', .8); });
}
function attaccoBoss(rit) {
  st.occupatoFino = Math.max(st.occupatoFino, ora() + rit + 2.2);
  dopo(rit, () => { SFX.grrr(); botto('GRRRRR', '#FF5A45', .6); scossa(.3); });
  dopo(rit + .7, () => { st.sbuffoT = ora(); SFX.pssh(1.4, .55); botto('PSSSSSH!', '#ffffff', 1); scossa(.9, 1); anima('ripara', 1.6); st.boss.p = Math.max(.5, st.boss.p - .15); });
  dopo(rit + .9, () => perdiVite(1));
}
function perdiVite(n) {
  for (let i = 0; i < n && st.vite > 0; i++) { st.vite--; st.persi.push({ i: st.vite, t0: ora() }); }
  st.colpiT.push(ora()); SFX.colpo();
  if (st.vite <= 0 && !st.boomT) dopo(1.6, gameOver);
}
function boom() {
  if (st.boomT) return; st.boomT = ora(); st.coda = []; st.braccio = null;
  SFX.boom(); botto('BOOM!', '#FF8A3A', 1.1); scossa(1.6, 1.2); perdiVite(Math.max(1, st.vite)); vai('caduto', .5);
  ['acqua', 'scarico', 'ronzio'].forEach(n => volume(n, 0));
  dopo(1.8, gameOver);
}
function gameOver() { if (st.fase !== 'gioco') return; st.fase = 'fine'; SFX.gameover(); schermo('fine'); aggiornaUI(true); }
function chiamaSeproc() {
  if (st.fase === 'titolo' || st.fase === 'scelta') return;
  st.fase = 'vinto'; ['acqua', 'scarico', 'ronzio'].forEach(n => volume(n, 0)); SFX.squillo(); SFX.vittoria(); schermo('vinto'); aggiornaUI(true);
}

/* ---------- il mondo, frame per frame ---------- */
const vC = new THREE.Vector3(), vD = new THREE.Vector3();
function sfarfallio(t) { const c = t % 2.9; return c < .5 ? (Math.sin(c * 60) * Math.sin(c * 17) > 0 ? 1 : .25) : 1; }
function aggiornaPressione(t, dt) {
  const b = st.boss; if (!b.attivo || st.boomT || st.fase !== 'gioco') return;
  if (t < b.sveglioT + 1.2) { b.p = .65 * liscia(seg(t, b.sveglioT, b.sveglioT + 1.2)); return; }
  if (b.valvola === 'aperta') {
    b.p = Math.max(.22, b.p - .2 * dt);
    if (b.p <= .32 && !b.yes) { b.yes = true; dopo(.2, () => { botto('YES!', '#5BD08B', 1); SFX.yes(); anima('yes', 1.1); }); }
    if (t - b.apertaT > 7) { b.valvola = 'chiusa'; SFX.clonk(); botto('CLONK', '#ffffff', .6); }
  } else if (b.valvola === 'nastro') {
    b.p += .075 * dt;
    if (b.p > .7 && !b.brum) { b.brum = true; SFX.grrr(); botto('BRRUUUM', '#FF5A45', 1.4); }
  } else b.p += .01 * dt;
  if (b.p > .85 && t - b.bipT > .35) { b.bipT = t; SFX.bip(); }
  if (b.p >= 1) { b.p = 1; boom(); }
}
function mondo(t, dt) {
  const fl = sfarfallio(t), spenta = !!st.boomT;
  lampada.intensity = spenta ? 0 : 5 * fl;
  bulbo.material.color.setHex(!spenta && fl > .6 ? 0xFFE9A8 : 0x55503A);
  fiamme.intensity = st.boomT ? (6 * impulso(t, st.boomT, .8) + 2.2 + Math.sin(t * 13) * .5 + Math.sin(t * 31) * .3) : 0;
  // indizi
  manopola.visible = !st.manopolaVia; manopola.rotation.x = st.braccio && st.braccio.tipo === 'gira' && st.dove === 'termosifone' ? (t - st.braccio.t0) * 3 : 0;
  brine.forEach(b => { b.material.opacity = .25 + .5 * st.brina; });
  manRossa.rotation.y += ((st.acqua ? 2.4 : 0) - manRossa.rotation.y) * Math.min(1, dt * 8);
  getto.visible = st.acqua; blocco.visible = false; getto.position.x = 2.61 + Math.sin(t * 40) * .004;
  // boss
  const b = st.boss, p = b.p, on = b.attivo && !st.boomT && t >= b.sveglioT, rabbia = on && (p > .85 || b.valvola === 'nastro' || t - st.sbuffoT < 1.4);
  const pulsa = .5 + .5 * Math.sin(t * (rabbia ? 18 : 5));
  occhi.forEach(o => o.material.color.setRGB(on ? .6 + .4 * pulsa : .13, on ? .08 * pulsa : .03, .03));
  ciglia.forEach(c => { c.visible = on; c.position.y = .42 - (rabbia ? .03 : 0); });
  luceBoss.intensity = on ? (rabbia ? 3 + 3 * pulsa : 1.2 + pulsa) : 0;
  ago.rotation.z = 2.2 - p * 4 + (rabbia ? Math.sin(t * 40) * .12 : 0);
  display.material.color.setHex(st.boomT ? 0x111111 : (p > .8 && Math.floor(t * 6) % 2 ? 0xFF4433 : 0x55E08A));
  const premuto = st.resetLuceT && t - st.resetLuceT < .2;
  tastoReset.material.color.setHex(premuto ? 0xFFE27A : 0x2A2A2A); tastoReset.position.z = .225 - (premuto ? .012 : 0);
  const scuoti = on ? (t - b.sveglioT < 1 ? .012 : 0) + (rabbia ? .01 : 0) + (b.valvola === 'nastro' ? .03 * p : 0) : 0;
  caldaia.position.set(CAL.x + Math.sin(t * 60) * scuoti, CAL.y + Math.cos(t * 47) * scuoti * .6, CAL.z);
  const gonfio = on && b.valvola === 'nastro' ? 1 + .05 * p * pulsa : 1; caldaia.scale.set(gonfio, gonfio, gonfio);
  matCorpo.color.setHex(0xF4F4EE).lerp(new THREE.Color(0x2A2624), st.boomT ? .8 * seg(t, st.boomT, st.boomT + .3) : 0);
  valvola.rotation.x += ((b.valvola === 'aperta' ? 1.4 : 0) - valvola.rotation.x) * Math.min(1, dt * 6);
  nastroV.visible = b.valvola === 'nastro' && !st.boomT; const nv = .8 + 1.4 * p * (b.valvola === 'nastro' ? 1 : 0) + (rabbia ? Math.sin(t * 30) * .08 : 0); nastroV.scale.set(nv, nv, nv);
  // suoni continui
  if (AU.ctx && st.fase === 'gioco') {
    loopRumore('acqua', 'bandpass', 1300, .7); loopRumore('scarico', 'highpass', 2600, .5); const r = loopTono('ronzio', 'sawtooth', 46, 240);
    volume('acqua', st.acqua ? .14 : 0); volume('scarico', b.valvola === 'aperta' && b.p > .23 ? .22 : 0);
    volume('ronzio', on ? .05 + .25 * p * p : 0); if (r) r.o.frequency.setTargetAtTime(46 + 30 * p, AU.ctx.currentTime, .2);
  }
  // particelle
  const acqua = [], vapore = [], fiato = [], brina = [], fuoco = [], detriti = [], fumo = [];
  if (st.acqua) for (let i = 0; i < 24; i++) { const k = ((t * 2.2) + i / 24) % 1, a = caso(i) * 6.28; acqua.push([2.61 + Math.cos(a) * k * .12, .92 + k * .1 - k * k * .12, 1.2 + Math.sin(a) * k * .12, 1 - k]); }
  if (t - st.schizziT < 1.2) for (let i = 0; i < 90; i++) { const k = ((t - st.schizziT) * 1.8 + i / 90) % 1; acqua.push([2.6 - k * 1.2 + (caso(i) - .5) * .3, 1.05 + k * .9 - k * k * 1.2, 1.2 + (caso(i + 5) - .5) * k * 1.2, 1]); }
  if (st.fase === 'gioco' && !st.boomT) { const ciclo = (t % 2.2) / 1.0; if (ciclo < 1) for (let i = 0; i < 14; i++) { const k = ciclo; vC.set((caso(i) - .5) * .08 * (1 + k * 2), -.17 + (caso(i + 3) - .5) * .04 + k * .07, -.32 - k * .3); cam.localToWorld(vC); fiato.push([vC.x, vC.y, vC.z, (.35 + k * .5) * (1 - k)]); } }
  if (st.manopolaVia && t - st.manopolaViaT < 1) for (let i = 0; i < 30; i++) { const k = seg(t, st.manopolaViaT, st.manopolaViaT + 1), a = caso(i + 90) * 6.28, v = .2 + caso(i + 120) * .4; brina.push([MANOP.x + Math.cos(a) * v * k, MANOP.y + (caso(i + 150) - .3) * v * k, MANOP.z + Math.sin(a) * v * k, 1 - k]); }
  if (on && t - b.sveglioT < 1.2 && t > b.sveglioT) for (let i = 0; i < 40; i++) { const k = ((t - b.sveglioT) * 1.6 + i / 40) % 1; vapore.push([CAL.x + (caso(i) - .5) * .8 * (1 + k), CAL.y + .75 + k * .3, CAL.z + .2 + k * .8, .5 + k * 1.5]); }
  if (t - st.sbuffoT < 1.2) { cam.getWorldPosition(vD); for (let i = 0; i < 160; i++) { const k = ((t - st.sbuffoT) * 2.2 + i / 160) % 1; vC.set(CAL.x, CAL.y + .1, CAL.z + .25).lerp(vD, k); vapore.push([vC.x + (caso(i) - .5) * .9 * k, vC.y + (caso(i + 4) - .5) * .7 * k, vC.z, .6 + k * 2.2]); } }
  if (on && b.valvola === 'aperta' && b.p > .23) for (let i = 0; i < 100; i++) { const a = ((t * 1.6) + i / 100) % .6; acqua.push([SCAR.x + (caso(i) - .5) * a * .5, Math.max(.02, SCAR.y - a * a * 4.9), SCAR.z + .05 + a * .6, 1]); if (i % 3 === 0) vapore.push([SCAR.x + (caso(i + 2) - .5) * a, SCAR.y + a * .5, SCAR.z + a * .8, .5 + a * 2]); }
  if (on && b.valvola === 'nastro' && p > .5) for (let i = 0; i < 40; i++) { const k = ((t * 1.5) + i / 40) % 1, lato = i % 2 ? 1 : -1; vapore.push([CAL.x + lato * (.6 + k * .5), CAL.y + .4 + (caso(i) - .5) * .6 + k * .3, CAL.z + .1 + k * .5, (.4 + k) * seg(p, .5, .8)]); }
  if (st.boomT) {
    const d = t - st.boomT;
    if (d >= 1.4) for (let i = 0; i < 40; i++) { const k = ((t * .7) + i / 40) % 1; fuoco.push([CAL.x + (caso(i + 700) - .5) * 1.2, CAL.y - .6 + k * 1.2, CAL.z + .3 + caso(i + 750) * .3, (.6 + caso(i) * .6) * (1 - k)]); }
    if (d < 1.4) for (let i = 0; i < 160; i++) { const a = caso(i + 800) * 6.28, bb = caso(i + 900) * 3.14, v = (1.5 + caso(i + 950) * 2.5) * Math.min(1, d * 4); fuoco.push([CAL.x + Math.cos(a) * Math.sin(bb) * v * .5, CAL.y + Math.cos(bb) * v * .4, CAL.z + .3 + Math.abs(Math.sin(a)) * v * .9, (1.6 - d) * (.6 + caso(i) * .8)]); }
    for (let i = 0; i < 40; i++) { const a = caso(i + 1000) * 6.28, v = 2 + caso(i + 1050) * 2.5, dd = Math.min(d, 1.2); detriti.push([CAL.x + Math.cos(a) * v * dd * .6, Math.max(.05, CAL.y + (caso(i + 1100) * 3) * dd - 4.9 * dd * dd), CAL.z + .3 + Math.abs(Math.sin(a)) * v * dd, 1, d * 8 * caso(i)]); }
    for (let i = 0; i < 220; i++) { const a = caso(i + 1200) * 6.28, k = Math.min(1, d * .9 + caso(i + 1300) * .2); fumo.push([CAL.x + Math.cos(a) * (.3 + caso(i + 1250) * 2.2) * k, .3 + caso(i + 1350) * 2.6 * k + Math.min(d, 6) * .1, CAL.z + .4 + caso(i + 1400) * 2.4 * k, (1 + caso(i) * 1.5) * Math.min(1, d * 2)]); }
  }
  metti(PT.acqua, acqua); metti(PT.vapore, vapore); metti(PT.fiato, fiato); metti(PT.brina, brina); metti(PT.fuoco, fuoco); metti(PT.detriti, detriti); metti(PT.fumo, fumo);
}

function posaBraccio(t, camInfo) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  if (camInfo.muove) { const f = t * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  const a = st.braccio;
  if (a && t < a.t0 + a.dur) {
    const u = (t - a.t0) / a.dur, e = liscia(seg(t, a.t0, a.t0 + .3)) * (1 - seg(t, a.t0 + a.dur - .3, a.t0 + a.dur)), w = (t - a.t0) * 7;
    switch (a.tipo) {
      case 'tocca': dx = .1; dy = lerp(-.2, -.17, e); dz = lerp(-.45, -.62, e); rz = Math.sin(t * 45) * .06 * e; break;
      case 'gira': dx = .12; dy = lerp(-.2, -.12, e); dz = lerp(-.45, -.6, e); rz = Math.sin((t - a.t0) * 6) * .35 * e; break;
      case 'mano': dx = lerp(.13, .06, e); dz = lerp(-.45, -.62, e); rz = Math.sin(t * 50) * .05 * e; break;
      case 'nastro': att = 'nastro'; dx = .1 + Math.sin(w) * .05 * e; dy = -.2 + Math.cos(w) * .04 * e; dz = lerp(-.45, -.62, e); rz = Math.sin(w) * .3 * e; break;
      case 'chiave': att = 'chiave'; dx = .1; dy = lerp(-.2, -.15, e); dz = lerp(-.45, -.6, e); rz = Math.sin((t - a.t0) * 8) * .35 * e; break;
      case 'premi': dx = .07; dy = -.14; dz = -.5 - Math.sin(u * Math.PI) * .14; rx = .2; break;
      case 'ripara': dx = .02 + Math.sin(t * 9) * .02; dy = -.09; dz = -.33; break;
      case 'yes': dx = .1; dy = -.16 + Math.abs(Math.sin((t - a.t0) * 9)) * .07; dz = -.42; rx = .6; break;
      case 'manopola': att = 'manopola'; dx = lerp(.12, .05, e); dy = -.1; dz = lerp(-.6, -.38, e); rx = .3 * e; break;
      case 'calcio': dy = -.2 - .2 * Math.sin(u * Math.PI); break;
    }
  }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = st.fase === 'gioco' && !st.boomT;
  matMano.color.setHex(0xE0AC80).lerp(new THREE.Color(0x8FB8E8), st.gelo);
}
