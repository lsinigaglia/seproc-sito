// SEPROC – "La stanza dei guasti" · MAPPA: IL TERRAZZO (sera d'estate)
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 56, FILE = 'reel-terrazzo.mp4';
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7CC0EC };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(53); const CASO = Array.from({ length: 4096 }, () => R());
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
  cotto: pix(16, 16, x => { rumore(x, 16, 16, [176, 96, 62], 18, 1); x.fillStyle = 'rgba(70,35,20,.5)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); }),
  intonaco: pix(16, 16, x => rumore(x, 16, 16, [206, 150, 92], 14, 2)),
  citta: pix(64, 32, x => {
    for (let j = 0; j < 32; j++) { x.fillStyle = `rgb(${14 + j},${18 + j},${46 + j * 2})`; x.fillRect(0, j, 64, 1); }
    x.fillStyle = '#F2F4FF'; for (let i = 0; i < 26; i++) x.fillRect(Math.floor(caso(i + 900) * 64), Math.floor(caso(i + 950) * 12), 1, 1);
    x.fillStyle = '#FFF3C8'; x.fillRect(52, 3, 3, 3);
    const r = rng(9);
    for (let b = 0; b < 16; b++) { const bx = b * 4 + Math.floor(r() * 2), bw = 3 + Math.floor(r() * 3), bh = 6 + Math.floor(r() * 14); x.fillStyle = '#141826'; x.fillRect(bx, 32 - bh, bw, bh); x.fillStyle = '#FFCF70'; for (let k = 0; k < 4; k++) if (r() > .4) x.fillRect(bx + Math.floor(r() * bw), 32 - Math.floor(r() * bh), 1, 1); }
    x.fillStyle = '#1C2030'; x.fillRect(26, 14, 10, 18); x.beginPath(); x.arc(31, 14, 5, Math.PI, 0); x.fill(); // una cupola
  }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: sera d'estate in terrazzo ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x161A30);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 80); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0x8FA0D0, 0x3A2A20, .45); scena.add(ambiente);
const luna = new THREE.DirectionalLight(0xA8B8FF, .6); luna.position.set(-4, 8, 6); luna.castShadow = true; luna.shadow.mapSize.set(1024, 1024); Object.assign(luna.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); scena.add(luna);
const luceCasa = new THREE.PointLight(0xFFC880, 4, 6, 1.4); luceCasa.position.set(0.4, 1.4, -1.4); scena.add(luceCasa);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), ferro: lam(0x2A2E30), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), grigio: lam(0x9AA0A3), vaso: lam(0xB9683F), foglia: lam(0x4E7A4A), foglia2: lam(0x5E8C4E), acqua: lam(C.acqua, { transparent: true, opacity: .8 }), intonacoSotto: lam(0xC48E58) };

// terrazzo: x -3..3, z -2..3; facciata dietro, muretti ai lati, ringhiera davanti, la città sullo sfondo
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), lam(0xffffff, { map: TEX.cotto.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 5); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 0.5); p.receiveShadow = true; scena.add(p);
  const muro = (w, h, x, y, z, ry) => { const t = TEX.intonaco.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w, h); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(0xffffff, { map: t })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scena.add(m); return m; };
  muro(6, 4, 0, 2, -2, 0); muro(5, 2.4, -3, 1.2, 0.5, Math.PI / 2); muro(5, 2.4, 3, 1.2, 0.5, -Math.PI / 2);
  // porta-finestra illuminata da dentro e finestra
  cubo(1.1, 2.3, .06, M.bianco, 0.4, 1.15, -1.98); cubo(.9, 2.1, .02, lam(0xFFD9A0, { emissive: 0xFFB060, emissiveIntensity: .7 }), 0.4, 1.12, -1.95); cubo(.04, 2.1, .03, M.bianco, 0.4, 1.12, -1.94); cubo(.9, .04, .03, M.bianco, 0.4, 1.3, -1.94);
  cubo(.9, 1.0, .06, M.bianco, -1.9, 1.6, -1.98); cubo(.76, .86, .02, lam(0x2A3450, { emissive: 0x101830 }), -1.9, 1.6, -1.95);
  [[-2.45, 1.6], [-1.35, 1.6]].forEach(([sx, sy]) => cubo(.12, 1.0, .05, lam(0x4E6A4A), sx, sy, -1.93)); // persiane
  // ringhiera in ferro sul davanti
  cubo(6, .06, .08, M.ferro, 0, 1.02, 3.0); cubo(6, .05, .06, M.ferro, 0, .1, 3.0);
  for (let i = 0; i < 25; i++) cubo(.03, .95, .03, M.ferro, -2.95 + i * .245, .55, 3.0);
  cubo(6.2, .12, .4, lam(0xD8C8B0), 0, -.06, 3.0); // bordo del balcone
  // la città sullo sfondo
  const citta = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: TEX.citta })); citta.position.set(0, 4, 26); citta.rotation.y = Math.PI; scena.add(citta);
  // vasi con piante lungo la ringhiera, tavolino con due sedie in ferro
  [-2.4, -1.6, 1.0].forEach((vx, k) => { cubo(.4, .4, .4, M.vaso, vx, .2, 2.6); for (let i = 0; i < 6; i++) cubo(.22, .22, .22, i % 2 ? M.foglia : M.foglia2, vx + (caso(i + k * 9) - .5) * .3, .55 + (i % 3) * .18, 2.6 + (caso(i + 5 + k * 9) - .5) * .3); });
  cubo(.7, .04, .7, M.ferro, -1.6, .72, 0.6); cubo(.06, .7, .06, M.ferro, -1.6, .36, 0.6);
  [[-2.15, 0.6], [-1.05, 0.6]].forEach(([sx, sz]) => { cubo(.4, .04, .4, M.ferro, sx, .45, sz); cubo(.04, .45, .4, M.ferro, sx + (sx < -1.6 ? -.18 : .18), .7, sz); });
  // filo con lucine spente e mollette, stendino
  cubo(.6, .9, .03, M.grigio, -2.6, .45, -0.6).rotation.y = .6;
  // facciata sotto il terrazzo (si vede sporgendosi) e balcone del vicino
  const sotto = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), M.intonacoSotto); sotto.position.set(0, -3.1, 3.2); sotto.rotation.y = Math.PI; scena.add(sotto);
  cubo(6, .1, 1.4, lam(0xD8C8B0), 0, -3.0, 3.9); cubo(6, .05, .05, M.ferro, 0, -2.05, 4.55);
  for (let i = 0; i < 20; i++) cubo(.03, .95, .03, M.ferro, -2.9 + i * .3, -2.5, 4.55);
}

/* ---------- faretto esterno sopra la porta ---------- */
const FAR = new THREE.Vector3(0.4, 2.62, -1.9);
cubo(.2, .2, .1, M.ferro, FAR.x, FAR.y, FAR.z);
const coppa = cubo(.16, .14, .1, lam(0xEFE6C8, { transparent: true, opacity: .9 }), FAR.x, FAR.y - .1, FAR.z + .08);
const lampF = cubo(.06, .06, .06, lam(0x9A9480), FAR.x, FAR.y - .1, FAR.z + .08);
// sedia di plastica sotto il faretto
const sedia = new THREE.Group(); sedia.position.set(0.4, 0, -0.45); scena.add(sedia);
const plastica = lam(0xEDEDE6);
const seduta = cubo(.48, .05, .46, plastica, 0, .45, 0, sedia); cubo(.48, .45, .05, plastica, 0, .7, -.21, sedia);
const gambe = [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]].map(([a, b]) => { const g = new THREE.Group(); g.position.set(a, .45, b); sedia.add(g); cubo(.04, .45, .04, plastica, 0, -.22, 0, g); return g; });

/* ---------- unità esterna del condizionatore ---------- */
const UE = new THREE.Vector3(2.15, 0, -1.6);
const unita = new THREE.Group(); unita.position.copy(UE); scena.add(unita);
cubo(1.0, .72, .38, lam(0xE4E4DC), 0, .4, 0, unita); cubo(1.0, .04, .38, M.grigio, 0, .02, 0, unita);
cubo(.5, .5, .02, M.ferro, -.18, .42, .2, unita);
const ventola = new THREE.Group(); ventola.position.set(-.18, .42, .2); unita.add(ventola);
for (let i = 0; i < 3; i++) { const p = cubo(.08, .22, .01, lam(0x5A5E60), 0, 0, .01, ventola); p.geometry.translate(0, .1, 0); p.rotation.z = i * 2.094; }
cubo(.2, .3, .02, lam(0xC9CED2), .32, .42, .2, unita);
// tubo della condensa: dall'unità alla ringhiera, finisce sopra il vuoto
const TUBO_FINE = new THREE.Vector3(2.55, .98, 3.12);
const puntiTubo = [[2.5, .3, -1.4], [2.55, .06, -1.0], [2.55, .06, 2.7], [2.55, .98, 2.95], TUBO_FINE.toArray()];
for (let i = 0; i < puntiTubo.length - 1; i++) { const a = new THREE.Vector3(...puntiTubo[i]), b = new THREE.Vector3(...puntiTubo[i + 1]), m = a.clone().lerp(b, .5), l = a.distanceTo(b); const t = cubo(.04, .04, l, lam(0xEFEFE8), m.x, m.y, m.z); t.lookAt(b); }
const cannuccia = new THREE.Group(); scena.add(cannuccia);
cubo(.025, .025, .6, lam(0xF2F2EE), 0, 0, .3, cannuccia); for (let i = 0; i < 4; i++) cubo(.028, .028, .05, M.rosso, 0, 0, .08 + i * .15, cannuccia);
cubo(.06, .06, .08, lam(0x9A9A9A), 0, 0, 0, cannuccia); // nastro
cannuccia.visible = false;
// il vicino di sotto: luce che si accende e la scopa che sbuca
const luceVicino = new THREE.PointLight(0xFFD08A, 0, 5, 1.4); luceVicino.position.set(2.0, -2.2, 4.0); scena.add(luceVicino);
const finestraVicino = cubo(1.0, 1.2, .03, lam(0x2A3450, { emissive: 0x000000 }), 1.8, -2.5, 3.21);
const scopa = new THREE.Group(); scena.add(scopa);
cubo(.04, 1.8, .04, lam(0xC9A06A), 0, 0, 0, scopa); cubo(.3, .2, .08, lam(0xD8B060), 0, .95, 0, scopa); for (let i = 0; i < 6; i++) cubo(.03, .14, .03, lam(0xC89A40), -.12 + i * .05, 1.1, 0, scopa);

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


/* ---------- prima persona: braccio, piede e attrezzi ---------- */
const vm = new THREE.Group(); cam.add(vm);
const braccio = new THREE.Group(); vm.add(braccio);
const matManica = lam(C.rosso), matMano = lam(0xE0AC80);
cubo(.085, .085, .4, matManica, 0, 0, .12, braccio); cubo(.08, .08, .11, matMano, 0, 0, -.13, braccio);
const presa = new THREE.Group(); presa.position.set(0, .02, -.2); presa.scale.setScalar(.65); braccio.add(presa);
const ATT = {
  nastro: (() => { const g = new THREE.Group(); cubo(.16, .16, .06, lam(0x9A9A9A), 0, .04, 0, g); cubo(.07, .07, .065, lam(0xCFCFCF), 0, .04, 0, g); return g; })(),
  cannuccia: (() => { const g = new THREE.Group(); cubo(.03, .3, .03, lam(0xF2F2EE), 0, .12, 0, g); for (let i = 0; i < 3; i++) cubo(.032, .04, .032, M.rosso, 0, .02 + i * .1, 0, g); return g; })(),
  coppa: (() => { const g = new THREE.Group(); cubo(.14, .12, .1, lam(0xEFE6C8), 0, .06, 0, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
const piede = new THREE.Group(); vm.add(piede);
cubo(.12, .12, .3, lam(C.salvia), 0, .1, .05, piede); cubo(.13, .08, .2, lam(0x2B2420), 0, -.02, -.12, piede);
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { acqua: pool(220, C.acqua, .04, .85), polvere: pool(40, 0xBFB6A6, .07, .7), lucciole: pool(10, 0xE8FF80, .03, .9) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 42.6, over: 42.8, menu: 45.3, fine: 50.0,
  sedia: 18.0, calcio: 26.0, stacca: 37.9, luceSotto: 39.4, scopa: 40.0,
  cuori: [21.2, 31.0, 42.0], falliti: [20.6, 30.4],
};
const POV = [
  [10.0, 0, 1.65, 1.8, 3.1416, -0.05, 0],
  [11.0, 0, 1.65, 1.8, 3.6, 0.05, 0],
  [11.8, 0, 1.65, 1.8, 2.6, 0.0, 0],
  [12.4, 0, 1.65, 1.8, 0.4, 0.1, 0],
  [14.6, 0.4, 1.65, 0.0, 0, 0.5, 0],
  [15.2, 0.4, 1.65, 0.0, 0, 0.5, 0],
  [16.0, 0.4, 2.15, -0.35, 0, 0.32, 0],
  [17.9, 0.4, 2.15, -0.35, 0, 0.32, 0],
  [18.5, 0.35, 0.55, -0.4, 0.15, 0.95, 0.35],
  [20.8, 0.35, 0.55, -0.4, 0.15, 0.95, 0.35],
  [22.2, 0.4, 1.65, -0.2, -0.6, 0.0, 0],
  [24.8, 1.45, 1.65, -0.1, -0.49, -0.42, 0],
  [25.6, 1.45, 1.65, -0.1, -0.49, -0.48, 0],
  [27.8, 1.45, 1.65, -0.1, -0.49, -0.48, 0],
  [28.4, 1.4, 1.6, 0.25, -0.45, -0.38, 0.06],
  [31.6, 1.4, 1.6, 0.25, -0.45, -0.38, 0.06],
  [32.4, 1.4, 1.65, 0.4, 3.0, -0.05, 0],
  [34.8, 2.35, 1.65, 2.35, 3.14, -0.55, 0],
  [37.9, 2.35, 1.65, 2.35, 3.14, -0.55, 0],
  [38.6, 2.4, 1.8, 2.7, 3.14, -1.15, 0],
  [43.5, 2.4, 1.8, 2.7, 3.14, -1.15, 0],
];
const CAMMINI = [[12.4, 14.6], [22.2, 24.8], [32.4, 34.8]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  if (fra(t, 16.0, 17.9)) { py += Math.sin(t * 13) * .015; roll += Math.sin(t * 7) * .03; } // in equilibrio sulla sedia
  const sc = impulso(t, T.sedia + .4, .8) * .7 + impulso(t, T.calcio, .6) * .5 + (fra(t, T.calcio, 30) ? .15 : 0) + impulso(t, 41.0, .5) * .4;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: sale sulla sedia e svita la coppa del faretto
  if (fra(t, 16.2, T.sedia)) { const k = liscia(seg(t, 16.2, 16.6)); dx = .1; dy = lerp(-.2, -.07, k); dz = lerp(-.45, -.6, k); rx = .55 * k; rz = (Math.sin((t - 16.2) * 6) * .3) * k; if (t > 17.2) att = 'coppa'; }
  if (fra(t, T.sedia, 21.4)) { att = t < 19.5 ? 'coppa' : null; const k = seg(t, T.sedia, T.sedia + .4); dx = .13 + .1 * Math.sin(k * 3); dy = -.05 - .1 * k; rx = .9 * (1 - k); }
  // M3: attacca la cannuccia al tubo con il nastro
  if (fra(t, 35.0, 35.6)) att = 'cannuccia';
  if (fra(t, 35.6, 37.7)) { att = 'nastro'; const f = (t - 35.6) * 9; dx = .1 + Math.cos(f) * .03; dy = -.15 + Math.sin(f) * .03; dz = -.58; rx = .2; }
  if (fra(t, T.stacca, T.nero)) { dx = .14; dy = -.24; rx = 0; }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  // M2: il calcio
  const kc = fra(t, 25.5, 26.4) ? Math.sin(seg(t, 25.5, 26.4) * Math.PI) : 0;
  piede.visible = kc > 0.01; piede.position.set(.02, -.42 + kc * .18, -.3 - kc * .3); piede.rotation.set(-.3 + kc * .3, 0, 0);
  vm.visible = t >= T.pov && t < T.nero;
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3();
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  luna.intensity = buioScelta ? .15 : .6; ambiente.intensity = buioScelta ? .15 : .45; luceCasa.intensity = buioScelta ? 1 : 4;

  /* M1 – faretto spento, coppa svitata, sedia che cede */
  coppa.visible = t < 17.2;
  coppa.rotation.z = fra(t, 16.4, 17.2) ? (t - 16.4) * 3 : 0;
  lampF.material.emissive?.setHex(0x000000);
  const ks = seg(t, T.sedia, T.sedia + .35);
  gambe.forEach((g, i) => { g.rotation.set((i < 2 ? -1 : 1) * 1.2 * ks, 0, (i % 2 ? 1 : -1) * .8 * ks); });
  seduta.position.y = .45 - .35 * ks; sedia.rotation.z = .25 * ks;

  /* M2 – unità esterna: rumorosa, poi impazzisce dopo il calcio */
  const forte = t >= T.calcio ? 1 : 0;
  const vib = .006 + forte * .02;
  unita.position.set(UE.x + Math.sin(t * 70) * vib, (forte ? Math.abs(Math.sin(t * 9)) * .06 : 0), UE.z + (forte ? .25 * seg(t, T.calcio, 29) : 0));
  unita.rotation.y = forte ? Math.sin(t * 5) * .08 : 0;
  ventola.rotation.z = t * (12 + forte * 25);

  /* M3 – cannuccia, tubo che si stacca, vicino */
  cannuccia.visible = t >= 35.6 && t < 43.5;
  if (t < T.stacca) { cannuccia.position.copy(TUBO_FINE); cannuccia.rotation.set(.5, 0, 0); }
  else { const k = seg(t, T.stacca, T.stacca + .6); cannuccia.position.set(TUBO_FINE.x + Math.sin(t * 6) * .2 * k, TUBO_FINE.y - .2 * k, TUBO_FINE.z + .1 * k); cannuccia.rotation.set(.5 + 1.0 * k + Math.sin(t * 8) * .3 * k, Math.sin(t * 5) * .5 * k, 0); }
  const lv = t >= T.luceSotto ? 1 : 0;
  luceVicino.intensity = lv * 5; finestraVicino.material.emissive.setHex(lv ? 0xFFB060 : 0x000000);
  scopa.visible = t >= T.scopa;
  if (scopa.visible) { const k = liscia(seg(t, T.scopa, T.scopa + .8)); scopa.position.set(2.4 + Math.sin(t * 9) * .12 * k, -3.6 + 3.2 * k + Math.abs(Math.sin(t * 10)) * .12 * k, 3.55); scopa.rotation.set(-.15, 0, Math.sin(t * 9) * .15); }

  /* particelle */
  const acqua = [], polvere = [], lucc = [];
  // gocce dal tubo della condensa
  if (t < T.stacca) for (let i = 0; i < 4; i++) { const k = (t * .8 + i / 4) % 1; acqua.push([TUBO_FINE.x, TUBO_FINE.y - .05 - k * 2.9, TUBO_FINE.z + .1 + k * .05, .8]); }
  // getto dalla cannuccia staccata, giù verso il balcone del vicino
  if (fra(t, T.stacca, 43.5)) for (let i = 0; i < 160; i++) {
    const vita = .9, nasc = T.stacca + (i / 160) * vita; if (t < nasc) continue; const a = (t - nasc) % vita;
    const ang = Math.sin(t * 4 + i * .1) * .6;
    acqua.push([TUBO_FINE.x + Math.sin(ang) * a * .6, TUBO_FINE.y + a * .15 - a * a * 6, TUBO_FINE.z + .15 + a * .6]);
  }
  if (fra(t, T.sedia + .3, T.sedia + 1.4)) for (let i = 0; i < 40; i++) { const k = seg(t, T.sedia + .3, T.sedia + 1.4), a = caso(i) * 6.28; polvere.push([.4 + Math.cos(a) * k * .7, .05 + caso(i + 3) * .3 * (1 - k), -0.45 + Math.sin(a) * k * .7, 1.2 * (1 - k)]); }
  for (let i = 0; i < 10; i++) lucc.push([-2.4 + caso(i) * 1.4 + Math.sin(t * .7 + i) * .3, .6 + caso(i + 5) * 1.0 + Math.sin(t * 1.1 + i) * .2, 2.0 + caso(i + 9) * .8, Math.sin(t * 3 + i) > 0 ? 1 : .3]);
  metti(PT.acqua, acqua); metti(PT.polvere, polvere); metti(PT.lucciole, lucc);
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
  cannuccia: { m: ['...WW...', '...RR...', '...WW...', '...RR...', '...WW...', '...RR...', '...WW...', '...RR...'], c: { W: '#F2F2EE', R: '#C33222' } },
  telecomando: { m: ['..WWWW..', '..WRRW..', '..WWWW..', '..WKKW..', '..WKKW..', '..WWWW..', '..WKWW..', '..WWWW..'], c: { W: '#F4F4EE', R: '#C33222', K: '#333333' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'cannuccia', null, null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', cannuccia: 'Cannuccia' };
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
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 300, 900, 600, 80); testo('MAPPA: IL TERRAZZO', 32, W / 2, 955, '#ffffff', 'center');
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
  if (t < T.nero) {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
    const perse = T.cuori.filter(c => t >= c).length;
    for (let i = 0; i < 3; i++) { const viva = i < 3 - perse, appena = fra(t, T.cuori[2 - i], T.cuori[2 - i] + .9); if (appena && Math.floor(t * 10) % 2) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, viva ? '#E8352A' : '#4a4a4a'); }
    x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
    const sel = fra(t, 35.0, 35.6) ? 1 : fra(t, 35.6, 37.7) ? 0 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Accendi la luce esterna'], [T.m2, 'Zittisci il motore'], [T.m3, 'Sistema lo scarico']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    if (fra(t, 10.5, 12.4)) botto('CRI CRI', 10.5, 1.9, '#D8E8A0');
    botto('CRAC!', T.sedia + .1, .9);
    for (let c = 22.6; c < T.calcio; c += 1.1) botto('BRRRM', c, .7, '#cccccc');
    botto('BONK!', T.calcio, .7);
    for (let c = T.calcio + .7; c < 30.2; c += .55) botto('BRRRRRRM!', c, .5, '#ffffff');
    if (fra(t, 34.8, 35.4)) botto('PLIC', 34.8, .6, '#BFE6FF');
    botto('SPLASH!', T.stacca + .3, .9, '#BFE6FF');
    botto('TOC!', 40.9, .5, '#ffffff'); botto('TOC!', 41.5, .5, '#ffffff');
    T.falliti.forEach(t0 => {
      if (!fra(t, t0, t0 + 2.2)) return;
      const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
      x.save(); x.globalAlpha = u; x.translate(W / 2, 880); x.rotate(-.06); x.scale(sc, sc);
      x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
      testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center'); x.restore(); x.globalAlpha = 1;
    });
  }
  T.cuori.forEach(c => { const d = impulso(t, c, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  if (t >= T.over && t < T.fine) {
    x.fillStyle = `rgba(0,0,0,${.6 * seg(t, T.over, T.over + .4)})`; x.fillRect(0, 0, W, H);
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(0.6, 1.3, -1.5); cam.fov = 72; cam.updateProjectionMatrix(); }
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
