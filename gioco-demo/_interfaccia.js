/* ---------- interfaccia: HUD disegnato ---------- */
const hudC = document.getElementById('hud'), x = hudC.getContext('2d');
const PF = '"Press Start 2P"';
function testo(str, px, X, Y, col, allin = 'left', ombra = true) { x.font = `${px}px ${PF}`; x.textAlign = allin; x.textBaseline = 'alphabetic'; if (ombra) { x.fillStyle = 'rgba(0,0,0,.7)'; x.fillText(str, X + px / 8, Y + px / 8); } x.fillStyle = col; x.fillText(str, X, Y); }
function sprite(m, X, Y, s, col, ctx = x) { m.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { ctx.fillStyle = typeof col === 'object' ? col[c] : col; ctx.fillRect(X + i * s, Y + j * s, s, s); } })); }
const CUORE = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const FACCINA = ['..KKKK..', '.KKKKKK.', '.SSSSSS.', '.SWSSWS.', '.SSSSSS.', '.SMMMMS.', '..SSSS..'];
const ICONE = {
  nastro: { m: ['..GGGG..', '.GGGGGG.', 'GGG..GGG', 'GG....GG', 'GG....GG', 'GGG..GGG', '.GGGGGG.', '..GGGG..'], c: { G: '#9A9A9A' } },
  chiave: { m: ['.O....O.', '.OO..OO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...', '...OO...'], c: { O: '#C9A15A' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
function hud(t) {
  x.clearRect(0, 0, W, H);
  const g0 = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g0; x.fillRect(0, 0, W, H);
  if (st.fase === 'titolo' || st.fase === 'scelta') return;
  // freddo: velo azzurro e brina sugli angoli
  const c = seg(9 - st.temp, 0, 4);
  x.fillStyle = `rgba(120,170,230,${.08 + .07 * c})`; x.fillRect(0, 0, W, H);
  const R = 340 + 140 * c;
  for (let i = 0; i < 420; i++) { const ang = i % 4, d = Math.pow(caso(i * 3 + 7), 1.8) * R, a = caso(i * 3 + 8) * Math.PI / 2, q = 10 + Math.round(caso(i * 3 + 9) * 2) * 6; const px = Math.cos(a) * d, py = Math.sin(a) * d, X = ang % 2 ? W - px : px, Y = ang < 2 ? py : H - py; x.fillStyle = `rgba(232,245,255,${.5 * (1 - d / R)})`; x.fillRect(Math.round(X / 6) * 6, Math.round(Y / 6) * 6, q, q); }
  // vapore in faccia e schizzi
  const sb = t - st.sbuffoT; if (sb < 2.4) { x.fillStyle = `rgba(236,240,244,${.8 * seg(sb, .1, .35) * (1 - seg(sb, .9, 2.4))})`; x.fillRect(0, 0, W, H); }
  const sz = t - st.schizziT; if (sz < 2.2) for (let i = 0; i < 26; i++) { const X = caso(900 + i * 3) * W, Y = caso(901 + i * 3) * H, r = 18 + caso(902 + i * 3) * 50, al = 1 - seg(sz, 1.2, 2.2); x.fillStyle = `rgba(150,205,240,${.38 * al})`; x.fillRect(X - r, Y - r, r * 2, r * 2); x.fillStyle = `rgba(255,255,255,${.5 * al})`; x.fillRect(X - r * .5, Y - r * .6, r * .4, r * .4); }
  // BOOM
  if (st.boomT) { const d = t - st.boomT, f = impulso(t, st.boomT, .45); if (f > 0) { x.fillStyle = `rgba(255,160,60,${.8 * f})`; x.fillRect(0, 0, W, H); } x.fillStyle = `rgba(48,45,42,${.3 * seg(d, .3, 1.4)})`; x.fillRect(0, 0, W, H); }
  st.colpiT.forEach(c0 => { const d = impulso(t, c0, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  if (st.fase !== 'gioco') return;
  // mirino, cuori, SEPROC, termometro
  x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
  for (let i = 0; i < 3; i++) { const p = st.persi.find(q => q.i === i), lamp = p && t - p.t0 < .9 && Math.floor(t * 10) % 2; if (lamp) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, i < st.vite ? '#E8352A' : '#4a4a4a'); }
  x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
  { const g = st.temp, cc = seg(9 - g, 0, 4), col = `rgb(${Math.round(200 - 90 * cc)},${Math.round(230 - 20 * cc)},255)`;
    x.fillStyle = 'rgba(20,20,20,.75)'; x.fillRect(W / 2 - 135, 136, 270, 80);
    sprite(['.WW.', 'W..W', 'W..W', 'W.RW', 'WRRW', 'WRRW', 'RRRR', 'RRRR'], W / 2 - 115, 140, 9, { W: '#ffffff', R: col });
    const s = String(Math.round(g)); testo(s, 42, W / 2 - 45, 198, col); x.fillStyle = col; x.fillRect(W / 2 - 45 + s.length * 42 + 4, 158, 11, 11); testo('C', 42, W / 2 - 45 + s.length * 42 + 20, 198, col); }
  // barra della pressione (il boss)
  const b = st.boss;
  if (b.attivo && !st.boomT && t >= b.sveglioT) {
    const v = b.p, rossa = v > .85 && Math.floor(t * 8) % 2, Y = 250;
    x.fillStyle = 'rgba(15,10,10,.85)'; x.fillRect(60, Y, W - 120, 74);
    testo('PRESSIONE', 22, 82, Y + 48, '#FF5A45');
    x.fillStyle = '#3A1010'; x.fillRect(300, Y + 18, W - 390, 38);
    x.fillStyle = rossa ? '#FFE27A' : (v < .45 ? '#5BD08B' : '#E8352A'); x.fillRect(300, Y + 18, (W - 390) * v, 38);
    x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.strokeRect(300, Y + 18, W - 390, 38);
  }
  // cartello
  if (st.banner) { const bn = st.banner, d = t - bn.t0; if (d < 3.2) { const k = seg(d, 0, .35), u = 1 - seg(d, 2.8, 3.2), y = 360 - (1 - k) * 200;
    x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = bn.rosso ? '#C33222' : '#A98545'; x.fillRect(90, y, W - 180, 8);
    testo(bn.testa, 28, W / 2, y + 70, bn.rosso ? '#FF5A45' : '#D9BF87', 'center'); testo(bn.nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1; } }
  // onomatopee
  st.botti = st.botti.filter(q => t < q.t0 + q.d);
  st.botti.slice(-2).forEach((q, i, arr) => { const s = 1 + impulso(t, q.t0, q.d) * .8; x.save(); x.translate(W / 2, 720 - (arr.length - 1 - i) * 90); x.scale(s, s); testo(q.str, q.str === 'BOOM!' ? 80 : 58, 0, 0, q.col, 'center'); x.restore(); });
}

/* ---------- interfaccia: pulsanti ---------- */
const $ = id => document.getElementById(id);
const pannello = $('pannello'), barra = $('barra');
function schermo(nome) { ['titolo', 'scelta', 'fine', 'vinto'].forEach(n => $(n).classList.toggle('on', n === nome)); }
function icona(nome) { const cv = document.createElement('canvas'); cv.width = cv.height = 8; sprite(ICONE[nome].m, 0, 0, 1, ICONE[nome].c, cv.getContext('2d')); return cv.toDataURL(); }
const SLOTS = ['nastro', 'chiave', null, null, 'telefono'];
SLOTS.forEach((k, i) => { const b = document.createElement('button'); b.className = 'slot'; b.setAttribute('aria-label', k || 'vuoto'); if (k) { const im = new Image(); im.src = icona(k); b.appendChild(im); }
  b.onclick = e => { e.stopPropagation(); if (k === 'telefono') { chiamaSeproc(); return; } st.sel = st.sel === i ? -1 : i; SFX.ui(); aggiornaUI(true); }; barra.appendChild(b); });
{ const cv = document.createElement('canvas'); cv.width = cv.height = 8; sprite(FACCINA, 0, 0, 1, { K: '#2A3328', S: '#E0AC80', W: '#2A3328', M: '#5A3418' }, cv.getContext('2d')); $('cartaFdt').appendChild(cv); }
document.querySelectorAll('.barre').forEach(el => { for (let j = 0; j < 10; j++) { const i = document.createElement('i'); if (j < +el.dataset.v) i.className = el.dataset.c; el.appendChild(i); } });

function azioniPer() {
  const b = st.boss;
  if (st.dove === 'centro') return { dove: 'Dove vuoi andare?', chip: [['Termosifone', () => vai('termosifone')], ['Rubinetto', () => vai('lavello')], ['Caldaia', () => vai('caldaia')]] };
  const via = ['< Torna indietro', () => vai('centro'), 'indietro'];
  if (st.dove === 'termosifone') return { dove: 'IL TERMOSIFONE', lista: [['Tocca il termosifone', AZIONI.toccaTermo], ...(st.manopolaVia ? [] : [['Gira la manopola al massimo', AZIONI.giraManopola]]), ['Usa il nastro adesivo', AZIONI.nastroTermo], via] };
  if (st.dove === 'lavello') return { dove: 'IL RUBINETTO', lista: [st.acqua ? ['Chiudi il rubinetto', AZIONI.chiudiAcqua] : ["Apri l'acqua calda", AZIONI.apriAcqua], ['Usa il nastro adesivo', AZIONI.nastroAcqua], via] };
  if (st.dove === 'caldaia' || st.dove === 'vicino') {
    if (!b.attivo || ora() < b.sveglioT + 1.2) return { dove: 'LA CALDAIA', lista: [] };
    return { dove: 'BOSS: LA CALDAIA', lista: [['Premi RESET', AZIONI.premiReset], ...(b.valvola === 'aperta' ? [] : [['Apri lo scarico con la chiave', AZIONI.apriScarico]]), ...(b.valvola === 'nastro' ? [] : [['Chiudi lo scarico col nastro', AZIONI.nastroScarico]]), ['Dai un calcio alla caldaia', AZIONI.calcio], via] };
  }
  return { lista: [] };
}
let firmaUI = '';
function aggiornaUI(forza) {
  const occ = ora() < st.occupatoFino, b = st.boss;
  const firma = [st.fase, st.dove, occ, b.valvola, b.attivo, ora() < b.sveglioT + 1.2, st.acqua, st.manopolaVia, !!st.boomT, st.sel, b.p > .85].join('|');
  if (!forza && firma === firmaUI) return; firmaUI = firma;
  [...barra.children].forEach((s, i) => { s.classList.toggle('sel', i === st.sel); s.classList.toggle('chiama', i === 4 && st.fase === 'gioco' && b.p > .85 && !st.boomT); });
  barra.style.display = st.fase === 'gioco' && !st.boomT ? 'flex' : 'none'; $('suono').style.display = st.fase === 'gioco' ? 'block' : 'none';
  pannello.innerHTML = '';
  if (st.fase !== 'gioco' || st.boomT) return;
  const a = azioniPer(); if (a.dove) { const d = document.createElement('div'); d.className = 'dove'; d.textContent = a.dove; pannello.appendChild(d); }
  const riga = document.createElement('div'); riga.className = 'riga' + (a.chip ? ' chip' : ''); pannello.appendChild(riga);
  (a.chip || a.lista || []).forEach(([nome, fn, cls]) => { const bt = document.createElement('button'); bt.className = 'az' + (cls ? ' ' + cls : ''); bt.textContent = nome; bt.disabled = occ;
    bt.onclick = e => { e.stopPropagation(); if (ora() < st.occupatoFino) return; SFX.ui(); fn(); aggiornaUI(true); }; riga.appendChild(bt); });
}

/* ---------- comandi: trascina per guardarti intorno, tocca gli oggetti ---------- */
const gioco = $('gioco'), ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const nascosto = new THREE.MeshBasicMaterial({ visible: false });
const BERSAGLI = [['termosifone', [.5, 1, 1.4], [-2.82, .52, -.6]], ['termosifone', [.5, 1, 1.4], [-2.82, .52, 1.9]], ['lavello', [.9, 1.2, 1.6], [2.62, .8, 1.2]], ['caldaia', [1.4, 2.4, .7], [.4, 1.4, -1.68]]]
  .map(([n, d, p]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...d), nascosto); m.position.set(...p); m.userData.nome = n; scena.add(m); return m; });
let tocco = null;
gioco.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; tocco = { x: e.clientX, y: e.clientY, mosso: false }; });
gioco.addEventListener('pointermove', e => { if (!tocco || st.fase !== 'gioco') return; const dx = e.clientX - tocco.x, dy = e.clientY - tocco.y; if (Math.abs(dx) + Math.abs(dy) > 6) tocco.mosso = true;
  if (tocco.mosso) { const s = 2.4 / gioco.clientWidth; const lim = st.dove === 'centro' ? Math.PI : .9; st.look.yaw = clamp(st.look.yaw + dx * s, -lim, lim); st.look.pitch = clamp(st.look.pitch + dy * s * .8, -.7, .7); tocco.x = e.clientX; tocco.y = e.clientY; } });
gioco.addEventListener('pointerup', e => {
  const tc = tocco; tocco = null; if (!tc || tc.mosso) return;
  if (st.fase === 'titolo') { audio(); SFX.start(); st.fase = 'scelta'; schermo('scelta'); return; }
  if (st.fase !== 'gioco' || st.boomT || ora() < st.occupatoFino) return;
  const r = gioco.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(ndc, cam);
  const hit = ray.intersectObjects(BERSAGLI)[0]; if (!hit) return; const n = hit.object.userData.nome;
  if (n !== st.dove && !(n === 'caldaia' && st.dove === 'vicino')) { SFX.ui(); vai(n); }
});
window.addEventListener('keydown', e => { if (st.fase !== 'gioco') return; if (e.key === 'Escape' && st.dove !== 'centro' && ora() >= st.occupatoFino) vai('centro');
  if (e.key === 'ArrowLeft') st.look.yaw += .15; if (e.key === 'ArrowRight') st.look.yaw -= .15; if (e.key === 'ArrowUp') st.look.pitch += .1; if (e.key === 'ArrowDown') st.look.pitch -= .1; });
document.querySelectorAll('.carta.bloccata').forEach(c => c.onclick = e => { e.stopPropagation(); SFX.no(); c.classList.remove('trema'); void c.offsetWidth; c.classList.add('trema'); });
$('cartaFdt').onclick = e => { e.stopPropagation(); SFX.ui(); };
$('gioca').onclick = e => { e.stopPropagation(); audio(); SFX.start(); inizia(); };
$('riprova').onclick = e => { e.stopPropagation(); SFX.ui(); ricomincia(); };
$('chiamaFine').onclick = e => { e.stopPropagation(); st.fase = 'gioco'; chiamaSeproc(); };
$('rigioca').onclick = e => { e.stopPropagation(); SFX.ui(); ricomincia(); };
$('suono').onclick = e => { e.stopPropagation(); AU.on = !AU.on; if (AU.master) AU.master.gain.value = AU.on ? .55 : 0; $('suono').textContent = AU.on ? '🔊' : '🔇'; };

function inizia() {
  st.fase = 'gioco'; schermo(null); st.cam = { da: VISTE.titolo, a: VISTE.centro, t0: ora(), dur: 1.2 }; st.dove = 'centro';
  dopo(1.0, () => mostraBanner('MISSIONE', 'Scalda la casa')); aggiornaUI(true);
}
function ricomincia() {
  ['acqua', 'scarico', 'ronzio'].forEach(n => volume(n, 0));
  st = nuovoStato(); manRossa.rotation.y = 0; valvola.rotation.x = 0; caldaia.scale.set(1, 1, 1); inizia();
}

/* ---------- ciclo principale ---------- */
let prima = ora();
function ciclo() {
  const t = ora(), dt = Math.min(.05, t - prima); prima = t;
  const da = st.coda.filter(e => t >= e.t); st.coda = st.coda.filter(e => t < e.t); da.forEach(e => e.fn());
  aggiornaPressione(t, dt);
  // telecamera
  let v;
  if (st.fase === 'titolo' || st.fase === 'scelta') { v = { p: [Math.sin(t * .2) * .6, 2.3, 3.6], yaw: Math.sin(t * .2) * .12 + .05, pitch: -.14, roll: 0, muove: false }; }
  else v = camAttuale(t);
  let [px, py, pz] = v.p, roll = v.roll;
  if (v.muove) { const f = (t - st.cam.t0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; if (t - st.ultimoPasso > .48) { st.ultimoPasso = t; SFX.passo(); } }
  if (st.fase === 'gioco' && !st.boomT) { px += Math.sin(t * 43) * .006; py += Math.sin(t * 51) * .004; }
  st.scosse = st.scosse.filter(s => t < s.t0 + s.d); let sc = st.scosse.reduce((m, s) => m + impulso(t, s.t0, s.d) * s.amp, 0);
  if (st.boss.attivo && st.boss.valvola === 'nastro' && !st.boomT) sc += .4 * st.boss.p;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  if (!tocco && st.dove !== 'centro') { st.look.yaw *= .97; st.look.pitch *= .97; }
  cam.position.set(px, py, pz); cam.rotation.set(v.pitch + st.look.pitch, v.yaw + st.look.yaw, roll, 'YXZ'); cam.updateMatrixWorld(true);
  posaBraccio(t, v); mondo(t, dt);
  renderer.render(scena, cam); hud(t); aggiornaUI(false);
  requestAnimationFrame(ciclo);
}
await document.fonts.load(`30px ${PF}`).catch(() => {});
schermo('titolo'); requestAnimationFrame(ciclo);
