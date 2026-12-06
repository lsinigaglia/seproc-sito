// SEPROC – "La stanza dei guasti" · MAPPA: LA CALDAIA (boss finale)
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 58, FILE = 'reel-caldaia.mp4';
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7CC0EC };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(41); const CASO = Array.from({ length: 4096 }, () => R());
const caso = i => CASO[((i % 4096) + 4096) % 4096];
const impulso = (t, t0, d) => t >= t0 && t < t0 + d ? 1 - (t - t0) / d : 0;


/* ---------- texture a pixel ---------- */
function pix(w, h, disegna, rip) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  if (rip) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rip); }
  return t;
}
function rumore(x, w, h, base, v, seme) { const r = rng(seme); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = (r() - .5) * v; x.fillStyle = `rgb(${base[0] + k},${base[1] + k},${base[2] + k})`; x.fillRect(i, j, 1, 1); } }
const TEX = {
  piastrelle: pix(16, 16, x => { rumore(x, 16, 16, [176, 168, 150], 12, 1); x.fillStyle = 'rgba(70,60,45,.45)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); x.fillStyle = 'rgba(120,60,40,.25)'; x.fillRect(1, 1, 7, 7); x.fillRect(9, 9, 7, 7); }),
  muro: pix(16, 16, x => { rumore(x, 16, 16, [190, 200, 192], 10, 2); x.fillStyle = 'rgba(68,81,63,.1)'; for (let i = 0; i < 16; i += 4) x.fillRect(i, 0, 1, 16); }),
  soffitto: pix(16, 16, x => rumore(x, 16, 16, [222, 220, 212], 8, 4), [6, 6]),
  notte: pix(16, 16, x => { for (let j = 0; j < 16; j++) { x.fillStyle = `rgb(${18 + j * 2},${28 + j * 3},${58 + j * 4})`; x.fillRect(0, j, 16, 1); } x.fillStyle = '#EAF2FF'; [[2, 2], [7, 4], [12, 1], [4, 8], [10, 7], [14, 10], [1, 12]].forEach(([a, b]) => x.fillRect(a, b, 1, 1)); x.fillStyle = '#F4F7FA'; x.fillRect(0, 13, 16, 3); x.fillStyle = '#FFF7C8'; x.fillRect(12, 3, 2, 2); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: casa d'inverno ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0x9FB8E0, 0x1A1C24, .16); scena.add(ambiente);
const lampada = new THREE.PointLight(0xFFD49A, 5, 9, 1.4); lampada.position.set(0, 2.45, 1.0); lampada.castShadow = true; lampada.shadow.mapSize.set(512, 512); scena.add(lampada);
const luna = new THREE.PointLight(0x8FB0E0, 1.0, 4, 1.6); luna.position.set(2.4, 1.9, 1.2); scena.add(luna);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), legno: lam(0xA9804E), legnoScuro: lam(0x6E4E30), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), grigio: lam(0x8A8F92), cromo: lam(0xC8D0D4), blu: lam(0x3B6FB6), ghiaccio: lam(0xDDF2FF, { emissive: 0x223344 }) };

// casa: x -3..3, z -2..4, altezza 3.2
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.piastrelle.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  const parete = (w, x, z, ry) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), lam(0xffffff, { map: tm })); b.position.set(x, 1.6, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2); parete(6, 0, 4, Math.PI);
  // finestra con la neve sopra il lavello (parete destra)
  const f = new THREE.Group(); f.position.set(2.97, 1.95, 1.2); f.rotation.y = -Math.PI / 2; scena.add(f);
  const vetro = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .8), new THREE.MeshBasicMaterial({ map: TEX.notte })); vetro.position.z = .01; f.add(vetro);
  [[1.3, .1, 0, .45], [1.3, .1, 0, -.45], [.1, 1.0, -.6, 0], [.1, 1.0, .6, 0], [.06, .8, 0, 0]].forEach(([a, b, px, py]) => cubo(a, b, .1, M.bianco, px, py, .04, f));
  for (let i = 0; i < 8; i++) cubo(.03, .06 + caso(i + 60) * .14, .03, M.ghiaccio, 2.92, 1.5 - (.03 + caso(i + 60) * .07), .7 + i * .14);
  // mobile del lavello con piano e vasca
  cubo(.65, .85, 1.4, lam(0x6F8A6A), 2.66, .425, 1.2); cubo(.7, .05, 1.45, lam(0xB9B6AE), 2.65, .875, 1.2);
  cubo(.46, .02, .58, lam(0x3A3F44), 2.65, .9, 1.2).castShadow = false;
  [[.5, .03, .04, 2.65, .91, .9], [.5, .03, .04, 2.65, .91, 1.5], [.04, .03, .6, 2.4, .91, 1.2], [.04, .03, .6, 2.9, .91, 1.2]].forEach(([a, b, c, px, py, pz]) => cubo(a, b, c, M.cromo, px, py, pz));
  // tavolo, sedie, mensola con le tazze
  cubo(1.2, .05, .8, M.legno, -1.2, .74, 2.9); [[-.55, -.35], [.55, -.35], [-.55, .35], [.55, .35]].forEach(([a, b]) => cubo(.05, .72, .05, M.legnoScuro, -1.2 + a, .36, 2.9 + b));
  cubo(.45, .05, .45, M.legnoScuro, -1.2, .46, 2.25); cubo(.45, .5, .05, M.legnoScuro, -1.2, .72, 2.05);
  cubo(1.0, .04, .25, M.legno, -0.9, 1.7, -1.88); [0, 1, 2].forEach(i => cubo(.1, .12, .1, lam([0xC33222, 0xF4F4EE, 0x3B6FB6][i]), -1.25 + i * .3, 1.78, -1.85));
  // lampadina appesa al filo
  cubo(.02, .5, .02, M.scuro, 0, 2.95, 1.0).castShadow = false;
}
const bulbo = cubo(.1, .13, .1, new THREE.MeshBasicMaterial({ color: 0xFFE9A8 }), 0, 2.64, 1.0); bulbo.castShadow = false;

/* ---------- termosifoni gelati sulla parete sinistra ---------- */
const TERMI = [-0.6, 1.9];
const brine = [];
TERMI.forEach(tz => {
  for (let i = 0; i < 9; i++) cubo(.2, .75, .12, lam(0xA9D6EE), -2.88, .52, tz - .56 + i * .14);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .8), new THREE.MeshBasicMaterial({ color: 0xE6F4FF, transparent: true, opacity: .3 })); b.position.set(-2.77, .52, tz); b.rotation.y = Math.PI / 2; scena.add(b); brine.push(b);
});
const MANOP = new THREE.Vector3(-2.86, .9, TERMI[0] + .72);
cubo(.05, .2, .05, M.cromo, MANOP.x, MANOP.y - .14, MANOP.z);
const manopola = cubo(.11, .11, .11, M.bianco, MANOP.x, MANOP.y, MANOP.z);

/* ---------- rubinetto ---------- */
cubo(.07, .24, .07, M.cromo, 2.88, 1.0, 1.2); cubo(.3, .05, .05, M.cromo, 2.74, 1.12, 1.2);
const manRossa = cubo(.09, .05, .09, M.rosso, 2.88, 1.0, 1.36), manBlu = cubo(.09, .05, .09, M.blu, 2.88, 1.0, 1.04);
const getto = cubo(.04, .2, .04, lam(C.acqua, { transparent: true, opacity: .85 }), 2.61, 1.0, 1.2); getto.castShadow = false;
const blocco = cubo(.3, .12, .34, M.ghiaccio, 2.65, .96, 1.2); blocco.castShadow = false;

/* ---------- il BOSS: la caldaia ---------- */
const CAL = new THREE.Vector3(0.4, 1.9, -1.78);
const caldaia = new THREE.Group(); caldaia.position.copy(CAL); scena.add(caldaia);
const matCorpo = lam(0xF4F4EE);
cubo(1.1, 1.4, .4, matCorpo, 0, 0, 0, caldaia);
cubo(1.1, .32, .42, lam(0xE2E4DE), 0, -.55, 0, caldaia);
const occhi = [-.24, .24].map(dx => cubo(.22, .08, .02, new THREE.MeshBasicMaterial({ color: 0x220808 }), dx, .32, .21, caldaia));
const ciglia = [-.24, .24].map(dx => { const c = cubo(.26, .04, .02, lam(0x2A2A2A), dx, .42, .21, caldaia); c.rotation.z = dx < 0 ? -.25 : .25; return c; });
for (let i = 0; i < 4; i++) cubo(.5, .03, .02, lam(0x3A3A3A), 0, .02 - i * .07, .21, caldaia);
cubo(.3, .3, .02, lam(0xffffff), -.24, -.55, .22, caldaia);
const ago = cubo(.025, .12, .01, M.rosso, -.24, -.55, .235, caldaia); ago.geometry.translate(0, .05, 0);
const tastoReset = cubo(.07, .07, .02, new THREE.MeshBasicMaterial({ color: 0x2A2A2A }), 0, -.55, .225, caldaia);
const display = cubo(.26, .1, .01, new THREE.MeshBasicMaterial({ color: 0x55E08A }), .24, -.55, .22, caldaia);
[-.36, -.12, .12, .36].forEach(dx => cubo(.06, .62, .06, M.ottone, dx, -1.02, 0, caldaia));
const SCAR = new THREE.Vector3(CAL.x + .36, CAL.y - 1.12, CAL.z + .1);
const valvola = cubo(.16, .05, .05, M.rosso, .36, -1.12, .055, caldaia);
const nastroV = cubo(.14, .14, .14, lam(0xA8A8A8), .36, -1.12, .04, caldaia); nastroV.castShadow = false;
const fiamme = new THREE.PointLight(0xFF7A2A, 0, 7, 1.2); fiamme.position.set(CAL.x, 1.4, CAL.z + 1.2); scena.add(fiamme);
const luceBoss = new THREE.PointLight(0xFF3A2A, 0, 4, 1.4); luceBoss.position.set(0, .2, .9); caldaia.add(luceBoss);

/* ---------- il personaggio (solo per la scelta) ---------- */
const P = new THREE.Group(); scena.add(P);
const pelle = lam(0xE0AC80), maglia = lam(C.rosso), tuta = lam(C.salvia), scarpe = lam(0x2B2420);
const busto = new THREE.Mesh(new THREE.BoxGeometry(.5, .72, .28), [maglia, maglia, maglia, maglia, lam(0xffffff, { map: TEX.fronteTuta }), maglia]); busto.position.y = 1.11; busto.castShadow = true; P.add(busto);
function arto(x, y, m1, m2, l) { const piv = new THREE.Group(); piv.position.set(x, y, 0); P.add(piv); cubo(.2, l * .6, .2, m1, 0, -l * .3, 0, piv); cubo(.2, l * .4, .2, m2, 0, -l * .8, 0, piv); return piv; }
const gS = arto(-.13, .75, tuta, scarpe, .75), gD = arto(.13, .75, tuta, scarpe, .75), bS = arto(-.36, 1.44, maglia, pelle, .7), bD = arto(.36, 1.44, maglia, pelle, .7);
const testaP = new THREE.Group(); testaP.position.y = 1.47; P.add(testaP);
const testa = new THREE.Mesh(new THREE.BoxGeometry(.46, .46, .46), [pelle, pelle, pelle, pelle, lam(0xffffff, { map: TEX.faccia }), pelle]); testa.position.y = .25; testaP.add(testa);
cubo(.5, .14, .5, lam(C.bosco), 0, .52, 0, testaP); cubo(.5, .05, .26, lam(C.bosco), 0, .46, .34, testaP); cubo(.1, .1, .02, lam(C.ottoneChiaro), 0, .53, .26, testaP);
const nP = new THREE.Group(); cubo(.22, .22, .08, lam(0x9A9A9A), 0, 0, 0, nP); nP.position.set(0, -.72, .1); bD.add(nP);
const SCELTA_Z = 1.6;
const faro = new THREE.SpotLight(0xFFF2D0, 30, 10, .45, .5, 1.2); faro.position.set(0, 3.1, SCELTA_Z + 1); faro.target.position.set(0, 0, SCELTA_Z); scena.add(faro, faro.target);
const pedana = cubo(1.2, .12, 1.2, lam(0x3A3A3A), 0, .06, SCELTA_Z);


/* ---------- prima persona: braccio e attrezzi ---------- */
const vm = new THREE.Group(); cam.add(vm);
const braccio = new THREE.Group(); vm.add(braccio);
const matManica = lam(C.rosso), matMano = lam(0xE0AC80);
cubo(.085, .085, .4, matManica, 0, 0, .12, braccio); cubo(.08, .08, .11, matMano, 0, 0, -.13, braccio);
const presa = new THREE.Group(); presa.position.set(0, .02, -.2); presa.scale.setScalar(.65); braccio.add(presa);
const ATT = {
  chiave: (() => { const g = new THREE.Group(); cubo(.04, .32, .04, M.ottone, 0, .12, 0, g); cubo(.12, .05, .04, M.ottone, 0, .3, 0, g); cubo(.03, .06, .04, M.ottone, -.05, .34, 0, g); cubo(.03, .06, .04, M.ottone, .05, .34, 0, g); return g; })(),
  nastro: (() => { const g = new THREE.Group(); cubo(.16, .16, .06, lam(0xA8A8A8), 0, .06, 0, g); cubo(.07, .07, .07, lam(0x4A3A2A), 0, .06, 0, g); return g; })(),
  manopola: (() => { const g = new THREE.Group(); cubo(.15, .15, .15, M.bianco, 0, .08, 0, g); cubo(.04, .04, .04, M.cromo, 0, -.02, 0, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { acqua: pool(200, C.acqua, .045, .85), vapore: pool(200, 0xE8EEF2, .12, .55), fiato: pool(20, 0xF2F6FA, .06, .35), brina: pool(60, 0xE8F6FF, .05, .8), fuoco: pool(160, 0xFF8A3A, .14, .9), detriti: pool(40, 0xEDEDE6, .1), fumo: pool(220, 0x6E6862, .2, .8) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1, r = 0] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(r, r * .7, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, ind1: 11.5, ind2: 16.0, nero: 42.9, over: 43.0, menu: 45.5, fine: 50.2,
  tocco: 13.8, rosso: 18.4, mano: 19.2, chiude: 20.6,
  boss: 22.4, reset: [25.2, 25.8, 26.4], grrr: 26.6, sbuffo: 27.2,
  scarico: 31.0, sfiata: [31.3, 33.3], yes: 33.6, nastro: [35.0, 35.7], sale: 36.5, brum: 39.0, boom: 41.8,
  cuori: [27.4, 42.0, 42.0], falliti: [],
};
// temperatura: fa freddo, e gli indizi lo confermano
function temperatura(t) { return 8 - 1 * seg(t, T.tocco, T.tocco + 1) - 1 * seg(t, T.mano, T.mano + 1); }
// la barra del boss è la pressione della caldaia
function pressione(t) {
  if (t < T.boss) return 0;
  let v = .65 * liscia(seg(t, T.boss + .3, T.boss + 1.5)) + .08 * T.reset.filter(c => t >= c).length - .1 * seg(t, T.sbuffo, T.sbuffo + .6);
  if (t >= T.sfiata[0]) v = lerp(.79, .25, liscia(seg(t, T.sfiata[0], T.sfiata[1])));
  if (t >= T.sale) v = Math.min(1, lerp(.25, 1, Math.pow(seg(t, T.sale, T.boom - .4), 1.4)));
  return v + (fra(t, T.grrr, T.sbuffo) ? .02 * Math.sin(t * 30) : 0);
}
const POV = [
  [10.0, 0, 1.65, 3.0, 0, -0.05, 0],
  [11.0, 0, 1.65, 3.0, 0.5, 0.0, 0],
  [11.6, 0, 1.65, 3.0, 0.9, -0.1, 0],
  [13.4, -1.75, 1.65, 2.0, 1.57, -0.7, 0],
  [15.4, -1.75, 1.65, 2.0, 1.57, -0.7, 0],
  [16.4, -0.6, 1.65, 1.9, 0.3, 0.0, 0],
  [17.8, 1.75, 1.65, 1.2, -1.57, -0.5, 0],
  [20.8, 1.75, 1.65, 1.2, -1.57, -0.5, 0],
  [22.4, 0.4, 1.65, 1.3, 0.0, 0.06, 0],
  [24.4, 0.4, 1.65, 1.3, 0.0, 0.06, 0],
  [25.0, 0.4, 1.65, 0.2, 0.0, -0.25, 0],
  [27.2, 0.4, 1.65, 0.2, 0.0, -0.25, 0],
  [27.7, 0.4, 1.6, 0.8, 0.0, 0.12, 0.1],
  [29.4, 0.4, 1.6, 0.8, 0.0, 0.12, 0.1],
  [30.4, 0.4, 1.65, -0.2, 0.0, -0.42, 0],
  [35.9, 0.4, 1.65, -0.2, 0.0, -0.42, 0],
  [36.6, 0.4, 1.65, 0.9, 0.0, 0.05, 0],
  [41.8, 0.4, 1.65, 0.9, 0.0, 0.05, 0],
  [42.3, 0.4, 1.2, 1.7, 0.0, 0.32, 0.3],
  [50.0, 0.4, 1.2, 1.7, 0.0, 0.32, 0.3],
];
const CAMMINI = [[11.6, 13.4], [15.4, 17.8], [20.8, 22.4]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  // brividi di freddo
  const brr = t >= T.pov && t < T.boom ? 1.4 : 0;
  px += Math.sin(t * 43) * .006 * brr; py += Math.sin(t * 51) * .004 * brr;
  const trema = t >= T.sale && t < T.boom ? .15 + .5 * seg(t, T.sale, T.boom) : 0;
  const sc = impulso(t, T.boss, 1.0) * .4 + impulso(t, T.grrr, .6) * .3 + impulso(t, T.sbuffo, 1.0) * .9 + impulso(t, T.boom, 1.2) * 1.6 + trema * .5;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // indizio 1: tocca il termosifone gelato
  if (fra(t, T.tocco, T.tocco + 1.3)) { const k = liscia(seg(t, T.tocco, T.tocco + .4)) * (1 - seg(t, T.tocco + 1.0, T.tocco + 1.3)); dx = .1; dy = lerp(-.2, -.17, k); dz = lerp(-.45, -.62, k); rz = Math.sin(t * 45) * .06 * k; }
  // indizio 2: apre l'acqua calda, è gelata
  if (fra(t, T.rosso - .4, T.rosso + .5)) { const k = liscia(seg(t, T.rosso - .4, T.rosso)); dx = .12; dy = lerp(-.2, -.12, k); dz = lerp(-.45, -.6, k); rz = Math.sin((t - T.rosso) * 6) * .3 * k; }
  if (fra(t, T.mano, T.chiude)) { const k = liscia(seg(t, T.mano, T.mano + .4)) * (1 - seg(t, T.chiude - .3, T.chiude)); dx = lerp(.13, .06, k); dz = lerp(-.45, -.62, k); rz = Math.sin(t * 50) * .05 * k; }
  // BOSS, attacco 1: preme il tasto di reset a ripetizione
  if (fra(t, 24.8, T.sbuffo)) { const c = T.reset.find(r => fra(t, r - .25, r + .15)); const k = c ? Math.sin(seg(t, c - .25, c + .15) * Math.PI) : 0; dx = .07; dy = -.14; dz = -.5 - k * .14; rx = .2; }
  if (fra(t, T.sbuffo, T.sbuffo + 1.6)) { dx = .02 + Math.sin(t * 9) * .02; dy = -.09; dz = -.33; } // si ripara dal vapore
  // attacco 2: apre lo scarico con la chiave, la pressione scende
  if (fra(t, 30.2, T.sfiata[1])) { att = 'chiave'; const k = liscia(seg(t, 30.2, T.scarico)); dx = .1; dy = lerp(-.2, -.15, k); dz = lerp(-.45, -.6, k); rz = fra(t, T.scarico, T.scarico + .6) ? Math.sin((t - T.scarico) * 8) * .35 : 0; }
  if (fra(t, T.yes - .2, T.nastro[0] - .3)) { const k = Math.abs(Math.sin((t - T.yes) * 9)); dx = .1; dy = -.16 + k * .07; dz = -.42; rx = .6; } // pugno in alto: YES!
  // ...e per sicurezza ci mette il nastro
  if (fra(t, T.nastro[0] - .3, T.sale)) { att = 'nastro'; const k = liscia(seg(t, T.nastro[0] - .3, T.nastro[0])), w = (t - T.nastro[0]) * 7; dx = .1 + Math.sin(w) * .05 * k; dy = -.2 + Math.cos(w) * .04 * k; dz = lerp(-.45, -.62, k); rz = Math.sin(w) * .3 * k; }
  if (fra(t, T.sale + .3, T.boom)) { dx = .12 + Math.sin(t * 30) * .01 * seg(t, T.brum, T.boom); dy = -.22; }
  if (fra(t, T.boom, T.nero)) { dx = .02 + Math.sin(t * 7) * .04; dy = -.1; dz = -.34; }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
  const blu = new THREE.Color(0x8FB8E8), nero = new THREE.Color(0x1C1C1C), gelo = .55 * seg(t, T.mano + .4, T.chiude), sporco = .55 * seg(t, T.boom, T.boom + .2);
  matMano.color.setHex(0xE0AC80).lerp(blu, gelo).lerp(nero, sporco); matManica.color.setHex(C.rosso).lerp(nero, sporco);
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3(), vB = new THREE.Vector3();
function sfarfallio(t) { const c = t % 2.9; return c < .5 ? (Math.sin(c * 60) * Math.sin(c * 17) > 0 ? 1 : .25) : 1; }
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  const fl = sfarfallio(t), spenta = t >= T.boom;
  lampada.intensity = buioScelta ? 1.0 : (spenta ? 0 : 5 * fl);
  bulbo.material.color.setHex(!spenta && (buioScelta || fl > .6) ? 0xFFE9A8 : 0x55503A);
  ambiente.intensity = buioScelta ? .2 : .16;
  luna.intensity = 1.0;
  fiamme.intensity = t >= T.boom ? (6 * impulso(t, T.boom, .8) + 2.2 + Math.sin(t * 13) * .5 + Math.sin(t * 31) * .3) : 0;

  /* indizi: termosifoni gelati, acqua gelata */
  manopola.visible = true; manopola.rotation.x = 0;
  brine.forEach((b, i) => { b.material.opacity = .45 + (i === 1 ? .2 * seg(t, T.tocco, T.tocco + .8) : 0); });
  manRossa.rotation.y = 2.4 * seg(t, T.rosso, T.rosso + .5) * (1 - seg(t, T.chiude - .2, T.chiude + .3));
  getto.visible = fra(t, T.rosso + .4, T.chiude + .2); blocco.visible = false;
  getto.material.color.setHex(C.acqua); getto.scale.set(1, 1, 1); getto.position.x = 2.61 + Math.sin(t * 40) * .004;

  /* BOSS: la caldaia */
  const bossOn = t >= T.boss && t < T.boom, p = pressione(t), rabbia = (t >= T.grrr && t < T.sbuffo + .5) || (t >= T.sale + 1 && t < T.boom);
  const pulsa = .5 + .5 * Math.sin(t * (rabbia ? 18 : 5));
  occhi.forEach(o => o.material.color.setRGB(bossOn ? .6 + .4 * pulsa : .13, bossOn ? .08 * pulsa : .03, .03));
  ciglia.forEach(c => { c.visible = bossOn; c.position.y = .42 - (rabbia ? .03 : 0); });
  luceBoss.intensity = bossOn ? (rabbia ? 3 + 3 * pulsa : 1.2 + pulsa) : 0;
  ago.rotation.z = 2.2 - p * 4 + (rabbia ? Math.sin(t * 40) * .12 : 0);
  display.material.color.setHex(t >= T.boom ? 0x111111 : (p > .8 && Math.floor(t * 6) % 2 ? 0xFF4433 : 0x55E08A));
  tastoReset.material.color.setHex(T.reset.some(c => fra(t, c, c + .2)) ? 0xFFE27A : 0x2A2A2A);
  tastoReset.position.z = .225 - (T.reset.some(c => fra(t, c - .05, c + .15)) ? .012 : 0);
  const scuoti = (t >= T.boss && t < T.boss + 1 ? .012 : 0) + (fra(t, T.grrr, T.sbuffo + .4) ? .02 : 0) + (t >= T.sale && t < T.boom ? .004 + .03 * seg(t, T.sale, T.boom) : 0);
  caldaia.position.set(CAL.x + Math.sin(t * 60) * scuoti, CAL.y + Math.cos(t * 47) * scuoti * .6, CAL.z);
  const gonfio = t >= T.boom ? 1 : 1 + .05 * seg(t, T.sale + 1, T.boom) * pulsa;
  caldaia.scale.set(gonfio, gonfio, gonfio);
  matCorpo.color.setHex(0xF4F4EE).lerp(new THREE.Color(0x2A2624), .8 * seg(t, T.boom, T.boom + .3));
  valvola.rotation.x = t >= T.scarico ? 1.4 * seg(t, T.scarico, T.scarico + .5) : 0;
  nastroV.visible = t >= T.nastro[0] && t < T.boom;
  const nv = (t < T.nastro[1] ? .8 : 1) + 1.3 * seg(t, T.sale, T.boom) + (rabbia ? Math.sin(t * 30) * .1 : 0); nastroV.scale.set(nv, nv, nv);

  /* particelle */
  const acqua = [], vapore = [], fiato = [], brina = [], fuoco = [], detriti = [], fumo = [];
  // acqua del rubinetto che schizza nella vasca
  if (fra(t, T.rosso + .4, T.chiude)) for (let i = 0; i < 24; i++) { const k = ((t * 2.2) + i / 24) % 1, a = caso(i) * 6.28; acqua.push([2.61 + Math.cos(a) * k * .12, .92 + k * .1 - k * k * .12, 1.2 + Math.sin(a) * k * .12, 1 - k]); }
  // fiato che si condensa
  if (t >= T.pov && t < T.boom) { const ciclo = (t % 2.2) / 1.0; if (ciclo < 1) for (let i = 0; i < 14; i++) { const k = ciclo; vA.set((caso(i) - .5) * .08 * (1 + k * 2), -.17 + (caso(i + 3) - .5) * .04 + k * .07, -.32 - k * .3); cam.localToWorld(vA); fiato.push([vA.x, vA.y, vA.z, (.35 + k * .5) * (1 - k)]); } }
  // il boss si sveglia: sbuffo dall'alto
  if (fra(t, T.boss + .3, T.boss + 1.3)) for (let i = 0; i < 40; i++) { const k = ((t - T.boss) * 1.6 + i / 40) % 1; vapore.push([CAL.x + (caso(i) - .5) * .8 * (1 + k), CAL.y + .75 + k * .3, CAL.z + .2 + k * .8, .5 + k * 1.5]); }
  // attacco del boss: getto di vapore in faccia
  if (fra(t, T.sbuffo, T.sbuffo + 1.2)) { cam.getWorldPosition(vB); for (let i = 0; i < 160; i++) { const k = ((t - T.sbuffo) * 2.2 + i / 160) % 1; vA.set(CAL.x, CAL.y + .1, CAL.z + .25).lerp(vB, k); vapore.push([vA.x + (caso(i) - .5) * .9 * k, vA.y + (caso(i + 4) - .5) * .7 * k, vA.z, .6 + k * 2.2]); } }
  // lo scarico: acqua e vapore verso il basso, la pressione scende
  if (fra(t, T.sfiata[0], T.sfiata[1] + .4)) for (let i = 0; i < 120; i++) { const vita = .6, nasc = T.sfiata[0] + (i / 120) * vita; if (t < nasc) continue; const a = (t - nasc) % vita, f = 1 - seg(t, T.sfiata[1], T.sfiata[1] + .4);
    acqua.push([SCAR.x + (caso(i) - .5) * a * .5, Math.max(.02, SCAR.y - a * a * 4.9), SCAR.z + .05 + a * .6, f]); if (i % 3 === 0) vapore.push([SCAR.x + (caso(i + 2) - .5) * a, SCAR.y + a * .5, SCAR.z + a * .8, (.5 + a * 2) * f]); }
  // pressione che risale: sbuffi dalle giunture
  if (fra(t, T.sale + .8, T.boom)) for (let i = 0; i < 40; i++) { const k = ((t * 1.5) + i / 40) % 1, lato = i % 2 ? 1 : -1; vapore.push([CAL.x + lato * (.6 + k * .5), CAL.y + .4 + (caso(i) - .5) * .6 + k * .3, CAL.z + .1 + k * .5, (.4 + k) * seg(t, T.sale + .8, T.brum + .5)]); }
  // BOOM: fuoco, pezzi di caldaia, fumo che riempie la stanza
  if (t >= T.boom) {
    const d = t - T.boom;
    if (d >= 1.4) for (let i = 0; i < 40; i++) { const k = ((t * .7) + i / 40) % 1; fuoco.push([CAL.x + (caso(i + 700) - .5) * 1.2, CAL.y - .6 + k * 1.2, CAL.z + .3 + caso(i + 750) * .3, (.6 + caso(i) * .6) * (1 - k)]); }
    if (d < 1.4) for (let i = 0; i < 160; i++) { const a = caso(i + 800) * 6.28, b = caso(i + 900) * 3.14, v = (1.5 + caso(i + 950) * 2.5) * Math.min(1, d * 4); fuoco.push([CAL.x + Math.cos(a) * Math.sin(b) * v * .5, CAL.y + Math.cos(b) * v * .4, CAL.z + .3 + Math.abs(Math.sin(a)) * v * .9, (1.6 - d) * (.6 + caso(i) * .8)]); }
    for (let i = 0; i < 40; i++) { const a = caso(i + 1000) * 6.28, v = 2 + caso(i + 1050) * 2.5, dd = Math.min(d, 1.2); detriti.push([CAL.x + Math.cos(a) * v * dd * .6, Math.max(.05, CAL.y + (caso(i + 1100) * 3) * dd - 4.9 * dd * dd), CAL.z + .3 + Math.abs(Math.sin(a)) * v * dd, 1, d * 8 * caso(i)]); }
    for (let i = 0; i < 220; i++) { const a = caso(i + 1200) * 6.28, k = Math.min(1, d * .9 + caso(i + 1300) * .2); fumo.push([CAL.x + Math.cos(a) * (.3 + caso(i + 1250) * 2.2) * k, .3 + caso(i + 1350) * 2.6 * k + d * .1, CAL.z + .4 + caso(i + 1400) * 2.4 * k, (1 + caso(i) * 1.5) * Math.min(1, d * 2)]); }
  }
  metti(PT.acqua, acqua); metti(PT.vapore, vapore); metti(PT.fiato, fiato); metti(PT.brina, brina); metti(PT.fuoco, fuoco); metti(PT.detriti, detriti); metti(PT.fumo, fumo);
}

/* ---------- scelta del personaggio ---------- */
function sceltaPersonaggio(t) {
  P.position.set(0, .12, SCELTA_Z); P.rotation.y = Math.sin(t * .9) * .55;
  bD.rotation.x = fra(t, 6.2, 7.6) ? -2.6 + Math.sin(t * 12) * .35 : (fra(t, T.conferma, T.pov) ? -2.9 : 0);
  bS.rotation.x = 0; gD.rotation.x = gS.rotation.x = 0; testaP.rotation.x = Math.sin(t * 1.3) * .05;
  if (fra(t, T.conferma, T.conferma + .5)) P.position.y += Math.sin(seg(t, T.conferma, T.conferma + .5) * Math.PI) * .35;
  const k = seg(t, 9.0, T.pov), a = Math.sin(t * .25) * .25;
  const lontano = new THREE.Vector3(Math.sin(a) * 5.4, 1.3, SCELTA_Z + Math.cos(a) * 5.4), occhi = new THREE.Vector3(0, 1.8, SCELTA_Z + .15);
  cam.position.lerpVectors(lontano, occhi, liscia(k)); cam.lookAt(0, 1.05 + .7 * k, SCELTA_Z - 3 * k);
  cam.fov = 50; cam.updateProjectionMatrix();
}

/* ---------- interfaccia ---------- */
const out = document.getElementById('out'), x = out.getContext('2d');
const PF = '"Press Start 2P"';
function testo(str, px, X, Y, col, allin = 'left', ombra = true) { x.font = `${px}px ${PF}`; x.textAlign = allin; x.textBaseline = 'alphabetic'; if (ombra) { x.fillStyle = 'rgba(0,0,0,.7)'; x.fillText(str, X + px / 8, Y + px / 8); } x.fillStyle = col; x.fillText(str, X, Y); }
function sprite(m, X, Y, s, col) { m.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { x.fillStyle = typeof col === 'object' ? col[c] : col; x.fillRect(X + i * s, Y + j * s, s, s); } })); }
const CUORE = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const ICONE = {
  nastro: { m: ['..GGGG..', '.GGGGGG.', 'GGG..GGG', 'GG....GG', 'GG....GG', 'GGG..GGG', '.GGGGGG.', '..GGGG..'], c: { G: '#9A9A9A' } },
  chiave: { m: ['.O....O.', '.OO..OO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...', '...OO...'], c: { O: '#C9A15A' } },
  chiave: { m: ['.O....O.', '.OO..OO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...', '...OO...'], c: { O: '#C9A15A' } },
  spina: { m: ['..G..G..', '..G..G..', '.WWWWWW.', '.WWWWWW.', '.WWWWWW.', '..WWWW..', '...KK...', '...KK...'], c: { G: '#9AA3A8', W: '#F4F4EE', K: '#222222' } },
  telecomando: { m: ['..WWWW..', '..WRRW..', '..WWWW..', '..WKKW..', '..WKKW..', '..WWWW..', '..WKWW..', '..WWWW..'], c: { W: '#F4F4EE', R: '#C33222', K: '#333333' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'chiave', null, null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', chiave: 'Chiave inglese', spina: 'Spina' };
const FACCINA = ['..KKKK..', '.KKKKKK.', '.SSSSSS.', '.SWSSWS.', '.SSSSSS.', '.SMMMMS.', '..SSSS..'];

function gocceSchermo(n, seme, alfa = 1) {
  for (let i = 0; i < n; i++) {
    const X = caso(seme + i * 3) * W, Y = caso(seme + i * 3 + 1) * H, r = 18 + caso(seme + i * 3 + 2) * 50;
    x.fillStyle = `rgba(150,205,240,${.38 * alfa})`; x.fillRect(X - r, Y - r, r * 2, r * 2);
    x.fillStyle = `rgba(255,255,255,${.5 * alfa})`; x.fillRect(X - r * .5, Y - r * .6, r * .4, r * .4);
  }
}

function hud(t) {
  if (t < T.scelta) {
    x.globalAlpha = 1 - seg(t, T.scelta - .5, T.scelta);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, W, H);
    testo('LA STANZA', 78, W / 2, 740, '#D9BF87', 'center'); testo('DEI GUASTI', 78, W / 2, 850, '#D9BF87', 'center');
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 300, 900, 600, 80); testo('MAPPA: LA CALDAIA', 32, W / 2, 955, '#ffffff', 'center');
    if (Math.floor(t * 2) % 2 === 0 || t > 2.6) testo(t > 2.6 ? '> START <' : 'PREMI START', 36, W / 2, 1100, t > 2.6 ? '#FFE27A' : '#ffffff', 'center');
    x.globalAlpha = 1; return;
  }
  if (t < T.pov) {
    x.globalAlpha = seg(t, T.scelta, T.scelta + .5) * (1 - seg(t, 9.2, 9.7));
    testo('SCEGLI IL', 54, W / 2, 250, '#ffffff', 'center'); testo('PERSONAGGIO', 54, W / 2, 330, '#ffffff', 'center');
    [0, 1, 2].forEach(i => {
      const X = 290 + i * 250, Y = 420, sel = i === 0;
      x.fillStyle = sel ? 'rgba(68,81,63,.95)' : 'rgba(30,30,30,.85)'; x.fillRect(X - 95, Y, 190, 190);
      x.strokeStyle = sel ? (fra(t, T.conferma, T.conferma + .8) && Math.floor(t * 10) % 2 ? '#ffffff' : '#FFE27A') : '#555'; x.lineWidth = sel ? 8 : 5; x.strokeRect(X - 95, Y, 190, 190);
      if (sel) sprite(FACCINA, X - 56, Y + 38, 14, { K: '#2A3328', S: '#E0AC80', W: '#2A3328', M: '#5A3418' });
      else { testo('?', 70, X, Y + 130, '#666', 'center', false); x.fillStyle = '#777'; x.fillRect(X + 40, Y + 140, 34, 26); x.fillRect(X + 47, Y + 124, 6, 18); x.fillRect(X + 61, Y + 124, 6, 18); x.fillRect(X + 47, Y + 122, 20, 6); }
    });
    testo('<  IL FAI-DA-TE  >', 40, W / 2, 1300, '#FFE27A', 'center');
    [['CORAGGIO', 10, '#5BD08B'], ['ESPERIENZA', 1, '#E8352A'], ['PAZIENZA', 2, '#E8352A']].forEach(([n, v, col], i) => {
      const Y = 1370 + i * 70; testo(n, 24, 130, Y + 30, '#ffffff');
      for (let j = 0; j < 10; j++) { x.fillStyle = j < v ? col : '#333'; x.fillRect(520 + j * 42, Y + 4, 34, 30); }
    });
    testo('ATTREZZO: NASTRO ADESIVO', 24, 130, 1620, '#D9BF87');
    if (t < T.conferma) { if (Math.floor(t * 2) % 2 === 0) testo('PREMI A PER SCEGLIERE', 28, W / 2, 1720, '#ffffff', 'center'); }
    else testo('SELEZIONATO!', 44, W / 2, 1730, '#5BD08B', 'center');
    x.globalAlpha = 1;
    x.fillStyle = `rgba(0,0,0,${seg(t, 9.4, T.pov)})`; x.fillRect(0, 0, W, H);
    return;
  }
  const entra = 1 - seg(t, T.pov, T.pov + .8); if (entra > 0) { x.fillStyle = `rgba(0,0,0,${entra})`; x.fillRect(0, 0, W, H); }
  // acqua sullo schermo: dopo il getto del rubinetto e alla fine con la doccia
  // freddo: velo azzurro, bordi gelati e cristalli di brina sullo schermo
  if (t >= T.pov && t < T.nero) {
    const c = seg(9 - temperatura(t), 0, 4);
    x.fillStyle = `rgba(120,170,230,${.1 + .08 * c})`; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,230,255,0)'); g.addColorStop(1, `rgba(215,236,255,${.45 + .25 * c})`); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // brina che cresce dagli angoli: quadratini più fitti vicino ai bordi
    const R = 380 + 160 * c;
    for (let i = 0; i < 520; i++) {
      const ang = i % 4, d = Math.pow(caso(i * 3 + 7), 1.8) * R, a = caso(i * 3 + 8) * Math.PI / 2, q = 10 + Math.round(caso(i * 3 + 9) * 2) * 6;
      const px = Math.cos(a) * d, py = Math.sin(a) * d, X = ang % 2 ? W - px : px, Y = ang < 2 ? py : H - py;
      x.fillStyle = `rgba(232,245,255,${.55 * (1 - d / R)})`; x.fillRect(Math.round(X / 6) * 6, Math.round(Y / 6) * 6, q, q);
    }
  }
  if (fra(t, T.sbuffo, T.sbuffo + 2.4)) { const a = .8 * seg(t, T.sbuffo + .1, T.sbuffo + .35) * (1 - seg(t, T.sbuffo + .9, T.sbuffo + 2.4)); x.fillStyle = `rgba(236,240,244,${a})`; x.fillRect(0, 0, W, H); }
  if (t < T.nero) {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
    const perse = T.cuori.filter(c => t >= c).length;
    for (let i = 0; i < 3; i++) { const viva = i < 3 - perse, appena = fra(t, T.cuori[2 - i], T.cuori[2 - i] + .9); if (appena && Math.floor(t * 10) % 2) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, viva ? '#E8352A' : '#4a4a4a'); }
    x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
    // termometro
    { const g = temperatura(t), c = seg(9 - g, 0, 4), col = `rgb(${Math.round(200 - 90 * c)},${Math.round(230 - 20 * c)},255)`, lamp = g < 6 && Math.floor(t * 4) % 2;
      x.fillStyle = 'rgba(20,20,20,.75)'; x.fillRect(W / 2 - 135, 136, 270, 80);
      sprite(['.WW.', 'W..W', 'W..W', 'W.RW', 'WRRW', 'WRRW', 'RRRR', 'RRRR'], W / 2 - 115, 140, 9, { W: '#ffffff', R: col });
      const s = String(Math.round(g)); testo(s, 42, W / 2 - 45, 198, lamp ? '#ffffff' : col); x.fillStyle = lamp ? '#ffffff' : col; x.fillRect(W / 2 - 45 + s.length * 42 + 4, 158, 11, 11); testo('C', 42, W / 2 - 45 + s.length * 42 + 20, 198, lamp ? '#ffffff' : col); }
    const sel = fra(t, 30.2, T.sfiata[1]) ? 1 : fra(t, T.nastro[0] - .3, T.sale) ? 0 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.ind1, 'INDIZIO 1/2', 'Il termosifone'], [T.ind2, 'INDIZIO 2/2', "L'acqua calda"], [T.boss, 'BOSS FINALE', 'La caldaia']].forEach(([t0, testa, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(testa, 28, W / 2, y + 70, i === 2 ? '#FF5A45' : '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    botto('BRRR', T.tocco + .2, 1.0, '#BFE6FF');
    botto('GNIK', T.rosso, .5, '#ffffff');
    botto('BRRRRR', T.mano + .4, 1.2, '#BFE6FF');
    T.reset.forEach(c => botto('CLICK', c, .45, '#ffffff'));
    botto('GRRRRR', T.grrr, .6, '#FF5A45');
    botto('PSSSSSH!', T.sbuffo, 1.0, '#ffffff');
    botto('GNIK', T.scarico, .5, '#ffffff');
    botto('PSSSSSSH', T.sfiata[0], 1.4, '#BFE6FF');
    botto('YES!', T.yes, 1.0, '#5BD08B');
    T.nastro.forEach(c => botto('SCRITCH', c, .6, '#ffffff'));
    botto('BRRUUUM', T.brum, 1.4, '#FF5A45');
    // barra del boss: la pressione
    if (t >= T.boss && t < T.boom) {
      const v = pressione(t), rossa = v > .85 && Math.floor(t * 8) % 2, Y = 1340;
      x.fillStyle = 'rgba(15,10,10,.85)'; x.fillRect(100, Y, W - 200, 74);
      testo('PRESSIONE', 22, 122, Y + 48, '#FF5A45');
      x.fillStyle = '#3A1010'; x.fillRect(340, Y + 18, W - 470, 38);
      x.fillStyle = rossa ? '#FFE27A' : (v < .45 ? '#5BD08B' : '#E8352A'); x.fillRect(340, Y + 18, (W - 470) * v, 38);
      x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.strokeRect(340, Y + 18, W - 470, 38);
    }
    T.falliti.forEach(t0 => {
      if (!fra(t, t0, t0 + 2.2)) return;
      const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
      x.save(); x.globalAlpha = u; x.translate(W / 2, 880); x.rotate(-.06); x.scale(sc, sc);
      x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
      testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center'); x.restore(); x.globalAlpha = 1;
    });
  }
  T.cuori.forEach(c => { const d = impulso(t, c, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  if (t >= T.boom && t < T.fine) {
    const f = impulso(t, T.boom, .45); if (f > 0) { x.fillStyle = `rgba(255,160,60,${.8 * f})`; x.fillRect(0, 0, W, H); }
    x.fillStyle = `rgba(48,45,42,${.3 * seg(t, T.boom + .3, T.boom + 1.4)})`; x.fillRect(0, 0, W, H);
    if (fra(t, T.boom, T.boom + 1.0)) { const k = 1 + impulso(t, T.boom, 1.0) * 1.2; x.save(); x.translate(W / 2, 700); x.scale(k, k); testo('BOOM!', 80, 0, 0, '#FF8A3A', 'center'); x.restore(); }
  }
  if (t >= T.over && t < T.fine) {
    x.fillStyle = `rgba(0,0,0,${.35 * seg(t, T.over, T.over + .4)})`; x.fillRect(0, 0, W, H);
    x.globalAlpha = liscia(seg(t, T.over, T.over + .8)); testo('GAME OVER', 96, W / 2, 760, '#E8352A', 'center'); testo('Hai finito le vite.', 32, W / 2, 850, '#ffffff', 'center');
    for (let i = 0; i < 3; i++) sprite(CUORE, W / 2 - 150 + i * 100, 920, 12, '#4a4a4a');
    x.globalAlpha = 1;
    if (t >= T.menu) {
      const scelta = t >= T.menu + 1.7 ? 1 : 0, premuto = fra(t, T.menu + 2.9, T.menu + 3.9);
      ['Riprova da solo', 'Chiama SEPROC'].forEach((v, i) => {
        const Y = 1120 + i * 150, on = i === scelta;
        x.fillStyle = on ? (premuto && Math.floor(t * 8) % 2 ? '#5E8C4E' : '#44513F') : 'rgba(40,40,40,.9)'; x.fillRect(170, Y, W - 340, 116);
        x.strokeStyle = on ? '#FFE27A' : '#666'; x.lineWidth = 6; x.strokeRect(170, Y, W - 340, 116);
        testo(v, 38, W / 2, Y + 76, on ? '#ffffff' : '#999999', 'center'); if (on) testo('>', 44, 205, Y + 78, '#FFE27A');
      });
    }
  }
  if (t >= T.menu + 3.9) { const f = t < T.fine ? seg(t, T.menu + 3.9, T.fine) : 1 - seg(t, T.fine, T.fine + .5); if (t >= T.fine) finale(t); x.fillStyle = `rgba(255,255,255,${f})`; x.fillRect(0, 0, W, H); }
}
function arch(peso, px) { x.font = `${peso} ${px}px Archivo`; try { x.fontStretch = 'expanded'; } catch (e) {} }
function finale(t) {
  x.fillStyle = CSS.carta; x.fillRect(0, 0, W, H);
  x.globalAlpha = liscia(seg(t, T.fine + .2, T.fine + 1)); x.textAlign = 'center';
  x.fillStyle = CSS.salvia; arch(800, 120); x.fillText('SEPROC', W / 2, 600);
  x.font = '700 30px Lato'; try { x.fontStretch = 'normal'; } catch (e) {} x.fillText('IMPIANTI E MANUTENZIONI · ROMA', W / 2, 660);
  x.fillStyle = CSS.ottone; x.fillRect(W / 2 - 220, 715, 440, 6);
  x.fillStyle = CSS.bosco; arch(800, 74); x.fillText('Il fai-da-te', W / 2, 880); x.fillText('ha perso.', W / 2, 965);
  x.fillStyle = CSS.rosso; x.fillText('Chiama chi vince.', W / 2, 1070);
  const p = 1 + .04 * Math.sin(t * 5);
  x.save(); x.translate(W / 2, 1240); x.scale(p, p); x.fillStyle = CSS.rosso; x.beginPath(); x.roundRect(-330, -70, 660, 140, 70); x.fill(); x.fillStyle = '#fff'; arch(800, 66); x.fillText('333 759 9212', 0, 24); x.restore();
  x.fillStyle = CSS.bosco; arch(700, 40); x.fillText('seproctermica.it', W / 2, 1400);
  const fm = ['..KKKK..', '.KKKKKK.', '..SSSS..', '..S.S...', '..SSSS..', '.RRGGRR.', 'S.RGGR.S', '..GGGG..', '..G..G..', '..D..D..'];
  sprite(fm.map((r, j) => j === 6 && Math.floor(t * 3) % 2 ? 'S.RGGR..' : r), W / 2 - 48, 1490, 12, { K: CSS.bosco, S: '#E0AC80', R: CSS.rosso, G: CSS.salvia, D: '#2B2420' });
  x.globalAlpha = 1; x.textAlign = 'left';
}

/* ---------- un fotogramma ---------- */
export function fotogramma(t) {
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(0.3, 1.5, -1.5); cam.fov = 72; cam.updateProjectionMatrix(); }
  else if (t < T.pov) { sceltaPersonaggio(t); vm.visible = false; }
  else { const v = pov(t); cam.position.set(v.px, v.py, v.pz); cam.rotation.set(v.pitch, v.yaw, v.roll, 'YXZ'); cam.fov = 66; cam.updateProjectionMatrix(); vistaPrimaPersona(t); }
  cam.updateMatrixWorld(true);
  mondo(t);
  renderer.render(scena, cam);
  x.imageSmoothingEnabled = false;
  // effetto caldo: l'immagine ondeggia a strisce, sempre di più col caldo
  const amp = 0;
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  for (let y = 0; y < LH; y += 4) { const off = Math.sin(y * .09 + t * 7) * amp * (y / LH); x.drawImage(gl, 0, y, LW, 4, off, y * (H / LH), W, 4 * (H / LH)); }
  const g = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  hud(t);
}

/* ---------- comandi ---------- */
await document.fonts.load(`30px ${PF}`); await document.fonts.load('800 60px Archivo'); await document.fonts.load('700 30px Lato');
const cursore = document.getElementById('tempo'), lt = document.getElementById('t'), stato = document.getElementById('stato');
cursore.max = DURATA;
let gioca = false, t0 = 0;
function mostra(t) { fotogramma(t); cursore.value = t; lt.textContent = t.toFixed(1) + ' s'; }
cursore.oninput = () => { gioca = false; mostra(+cursore.value); };
document.getElementById('play').onclick = () => { gioca = !gioca; t0 = performance.now() / 1000 - +cursore.value; (function f() { if (!gioca) return; const t = performance.now() / 1000 - t0; if (t > DURATA) { gioca = false; return; } mostra(t); requestAnimationFrame(f); })(); };
window.__foto = async (t, nome) => { mostra(t); await fetch('/?nome=' + nome, { method: 'POST', body: JSON.stringify({ png: out.toDataURL('image/png') }) }); };
window.__esporta = async function () {
  const { Muxer, ArrayBufferTarget } = await import('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs');
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: FPS }, fastStart: 'in-memory' });
  const enc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { stato.textContent = 'Errore: ' + e.message; } });
  enc.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: 10_000_000, framerate: FPS, latencyMode: 'quality', avc: { format: 'avc' } });
  const N = DURATA * FPS;
  for (let i = 0; i < N; i++) {
    fotogramma(i / FPS);
    const fr = new VideoFrame(out, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    enc.encode(fr, { keyFrame: i % (FPS * 2) === 0 }); fr.close();
    while (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 5));
    if (i % 30 === 0) { stato.textContent = `Esporto ${Math.round(i / N * 100)}%`; await new Promise(r => setTimeout(r, 0)); }
  }
  await enc.flush(); muxer.finalize();
  const buf = muxer.target.buffer;
  await fetch('/?nome=' + FILE, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: buf });
  stato.textContent = `Fatto: ${(buf.byteLength / 1e6).toFixed(1)} MB`;
  return buf.byteLength;
};
document.getElementById('esporta').onclick = () => window.__esporta();
mostra(0);
window.__pronto = true;
