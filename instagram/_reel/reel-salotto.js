// SEPROC – "La stanza dei guasti" · MAPPA: IL SALOTTO (inverno)
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 55, FILE = 'reel-salotto.mp4';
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
  parquet: pix(16, 16, x => { rumore(x, 16, 16, [140, 96, 62], 16, 1); x.fillStyle = 'rgba(60,35,18,.5)'; for (let j = 0; j < 16; j += 4) x.fillRect(0, j, 16, 1); x.fillRect(3, 0, 1, 4); x.fillRect(11, 4, 1, 4); x.fillRect(6, 8, 1, 4); x.fillRect(14, 12, 1, 4); }),
  muro: pix(16, 16, x => { rumore(x, 16, 16, [196, 204, 186], 10, 2); x.fillStyle = 'rgba(68,81,63,.12)'; for (let i = 0; i < 16; i += 4) x.fillRect(i, 0, 1, 16); }),
  soffitto: pix(16, 16, x => rumore(x, 16, 16, [224, 222, 214], 8, 4), [6, 6]),
  notte: pix(16, 16, x => { for (let j = 0; j < 16; j++) { x.fillStyle = `rgb(${18 + j * 2},${28 + j * 3},${58 + j * 4})`; x.fillRect(0, j, 16, 1); } x.fillStyle = '#EAF2FF'; [[2, 2], [7, 4], [12, 1], [4, 8], [10, 7], [14, 10], [1, 12]].forEach(([a, b]) => x.fillRect(a, b, 1, 1)); x.fillStyle = '#F4F7FA'; x.fillRect(0, 13, 16, 3); x.fillStyle = '#FFF7C8'; x.fillRect(12, 3, 2, 2); }),
  coperta: pix(8, 8, x => { rumore(x, 8, 8, [150, 50, 40], 14, 7); x.fillStyle = 'rgba(217,191,135,.7)'; x.fillRect(0, 2, 8, 1); x.fillRect(0, 5, 8, 1); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: sera d'inverno ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0x9FB8E0, 0x1A1C24, .14); scena.add(ambiente);
const lampadario = new THREE.PointLight(0xFFD49A, 5.5, 9, 1.4); lampadario.position.set(0, 2.55, 1.2); lampadario.castShadow = true; lampadario.shadow.mapSize.set(512, 512); scena.add(lampadario);
const luna = new THREE.PointLight(0x8FB0E0, 1.2, 4, 1.6); luna.position.set(-1.2, 1.9, -1.4); scena.add(luna);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), legno: lam(0xA9804E), legnoScuro: lam(0x6E4E30), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), grigio: lam(0x8A8F92), divano: lam(0x8C9A86), cuscino: lam(0xA3B09D), acqua: lam(C.acqua, { transparent: true, opacity: .8 }) };

// salotto: x -3..3, z -2..4, altezza 3.2
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.parquet.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  const parete = (w, x, z, ry) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), lam(0xffffff, { map: tm })); b.position.set(x, 1.6, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2); parete(6, 0, 4, Math.PI);
  // finestra con la neve (sopra il termosifone)
  const f = new THREE.Group(); f.position.set(-1.2, 1.85, -1.97); scena.add(f);
  const vetro = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ map: TEX.notte })); vetro.position.z = .01; f.add(vetro);
  [[1.5, .1, 0, .6], [1.5, .1, 0, -.6], [.1, 1.3, -.7, 0], [.1, 1.3, .7, 0], [.06, 1.1, 0, 0], [1.3, .06, 0, 0]].forEach(([a, b, px, py]) => cubo(a, b, .1, M.bianco, px, py, .04, f));
  cubo(1.6, .06, .2, M.bianco, 0, -.66, .1, f);
  // divano, tavolino, tappeto, coperta
  cubo(2.2, .45, .9, M.divano, 0.2, .3, 3.1); cubo(2.2, .6, .25, M.divano, 0.2, .75, 3.5); [-.95, 1.35].forEach(cx => cubo(.25, .55, .9, M.divano, cx, .5, 3.1));
  [-.35, .75].forEach(cx => cubo(.95, .15, .7, M.cuscino, cx, .6, 3.05)); cubo(.8, .08, .6, lam(0xffffff, { map: TEX.coperta }), 0.9, .7, 3.0);
  cubo(1.1, .08, .6, M.legno, 0.2, .42, 1.9); [[-.45, -.22], [.45, -.22], [-.45, .22], [.45, .22]].forEach(([a, b]) => cubo(.05, .38, .05, M.legnoScuro, 0.2 + a, .19, 1.9 + b));
  cubo(.12, .14, .12, lam(0xF4F4EE), 0.0, .53, 1.85); cubo(.06, .06, .06, lam(0x6B3E1E), 0.0, .62, 1.85); // tazza
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), lam(C.rosso)); tap.rotation.x = -Math.PI / 2; tap.position.set(0.2, .01, 2.1); tap.receiveShadow = true; scena.add(tap);
  // lampadario a sospensione
  cubo(.02, .55, .02, M.scuro, 0, 2.95, 1.2).castShadow = false; cubo(.5, .18, .5, M.salvia, 0, 2.65, 1.2).castShadow = false;
  // TV su mobile basso (parete sinistra)
  cubo(.45, .5, 1.6, M.legnoScuro, -2.75, .25, 1.6); cubo(.06, .6, 1.0, lam(0x111418), -2.85, .85, 1.6);
  // libreria
  cubo(.4, 2.0, .9, M.legno, 2.75, 1.0, 2.6); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) cubo(.25, .3, .12, lam([0xC33222, 0x44513F, 0xD9BF87, 0x3B6FB6, 0xA98545][(i + j) % 5]), 2.62, .35 + j * .45, 2.25 + i * .16);
}

/* ---------- termosifone freddo con valvolina di sfiato ---------- */
const TERM = new THREE.Vector3(-1.2, .55, -1.86);
for (let i = 0; i < 9; i++) cubo(.13, .8, .2, lam(0xA9D6EE), TERM.x - .56 + i * .14, TERM.y, TERM.z);
const VALV = new THREE.Vector3(TERM.x + .66, .9, -1.82);
cubo(.06, .06, .06, M.ottone, VALV.x - .04, VALV.y, VALV.z);
const valvolina = cubo(.04, .04, .08, M.ottone, VALV.x, VALV.y, VALV.z + .04);
const brina = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .8), new THREE.MeshBasicMaterial({ color: 0xE6F4FF, transparent: true, opacity: .25 })); brina.position.set(TERM.x, TERM.y, TERM.z + .11); scena.add(brina);
const pozza = cubo(1, .015, 1, M.acqua, VALV.x, .012, -1.4); pozza.castShadow = false;

/* ---------- caldaia sulla parete destra ---------- */
const CAL = new THREE.Vector3(2.92, 2.0, -0.8);
const caldaia = new THREE.Group(); caldaia.position.copy(CAL); caldaia.rotation.y = -Math.PI / 2; scena.add(caldaia);
cubo(.8, 1.0, .32, M.bianco, 0, 0, 0, caldaia);
cubo(.8, .22, .34, lam(0xE6E8E2), 0, -.4, 0, caldaia);
cubo(.16, .16, .02, lam(0xffffff), .2, -.4, .18, caldaia); cubo(.18, .02, .01, M.ottone, .2, -.32, .18, caldaia);
const agoC = cubo(.02, .07, .01, M.rosso, .2, -.4, .195, caldaia); agoC.geometry.translate(0, .03, 0);
const displayC = cubo(.22, .08, .01, new THREE.MeshBasicMaterial({ color: 0x55E08A }), -.15, -.4, .18, caldaia);
[-.25, -.08, .08, .25].forEach(dx => cubo(.05, .7, .05, M.ottone, dx, -.85, 0, caldaia));
const rubCarico = cubo(.09, .09, .05, lam(0x3B6FB6), -.08, -.95, .06, caldaia);
const scaricoSic = cubo(.05, .05, .2, M.grigio, .25, -1.15, .1, caldaia); // tubo della valvola di sicurezza

/* ---------- ciabatta, stufetta e albero di Natale ---------- */
const CIAB = new THREE.Vector3(-1.95, .03, 0.35);
const ciabatta = cubo(.5, .05, .12, M.bianco, CIAB.x, CIAB.y, CIAB.z); ciabatta.rotation.y = .3;
const ciabatta2 = cubo(.4, .05, .11, M.bianco, CIAB.x + .3, .03, CIAB.z + .35); ciabatta2.rotation.y = -.4;
cubo(.3, .02, .02, M.bianco, CIAB.x + .15, .03, CIAB.z + .2).rotation.y = 1.0;
const bruciatura = new THREE.Mesh(new THREE.CircleGeometry(.4, 10), new THREE.MeshBasicMaterial({ color: 0x15110E, transparent: true, opacity: 0 })); bruciatura.rotation.x = -Math.PI / 2; bruciatura.position.set(CIAB.x, .015, CIAB.z); scena.add(bruciatura);
const spine = [0, 1, 2, 3].map(i => cubo(.05, .05, .07, M.bianco, 0, 0, 0));
const SPINE_DA = [[-1.4, .05, 1.2], [-2.4, .05, -.9], [-2.55, .05, 1.0], [-1.7, .05, 1.6]];
const SPINE_A = [0, 1, 2, 3].map(i => i < 3 ? [CIAB.x - .15 + i * .14, .07, CIAB.z - .02 + i * .04] : [CIAB.x + .3, .07, CIAB.z + .35]);
// stufetta elettrica
const stufa = new THREE.Group(); stufa.position.set(-1.3, 0, 1.35); stufa.rotation.y = -.5; scena.add(stufa);
cubo(.5, .55, .2, M.grigio, 0, .3, 0, stufa);
const resist = [0, 1, 2].map(i => cubo(.38, .04, .03, new THREE.MeshBasicMaterial({ color: 0x331A10 }), 0, .2 + i * .14, .11, stufa));
const luceStufa = new THREE.PointLight(0xFF6A2A, 0, 2.2, 1.6); luceStufa.position.set(0, .35, .3); stufa.add(luceStufa);
// albero di Natale con lucine
const ALB = new THREE.Vector3(-2.35, 0, -1.25);
cubo(.25, .3, .25, lam(0x8A5A2E), ALB.x, .15, ALB.z);
[[1.0, .35], [.8, .75], [.6, 1.1], [.4, 1.4], [.2, 1.62]].forEach(([w, y]) => cubo(w, .35, w, lam(0x2F6A3A), ALB.x, y + .15, ALB.z));
cubo(.12, .12, .12, lam(0xFFD24D, { emissive: 0x886600 }), ALB.x, 1.95, ALB.z);
const luciAlbero = [[0xFF5544, .4, .5, .3], [0x66BBFF, -.3, 1.0, .4], [0xFFD24D, .3, 1.4, -.2]].map(([c, dx, y, dz]) => { const l = new THREE.PointLight(c, 3, 7, 1.1); l.position.set(ALB.x + dx + .5, y, ALB.z + dz + .5); scena.add(l); return l; });
// ghiaccioli sotto il davanzale e brina sul vetro
for (let i = 0; i < 10; i++) cubo(.03, .08 + caso(i + 60) * .18, .03, lam(0xD8F0FF, { emissive: 0x223344 }), -1.85 + i * .14, 1.12 - (.04 + caso(i + 60) * .09), -1.86);
[[-1.75, 2.3], [-.65, 1.45], [-1.7, 1.4]].forEach(([fx, fy]) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(.4, .3), new THREE.MeshBasicMaterial({ color: 0xE8F4FF, transparent: true, opacity: .55 })); b.position.set(fx, fy, -1.955); scena.add(b); });
const lucine = [];
for (let i = 0; i < 16; i++) { const a = i * 2.4, h = .45 + (i / 16) * 1.25, r = .5 - (i / 16) * .38; lucine.push(cubo(.05, .05, .05, new THREE.MeshBasicMaterial({ color: [0xFF4433, 0xFFD24D, 0x55BBFF, 0x66EE88][i % 4] }), ALB.x + Math.cos(a) * r, h, ALB.z + Math.sin(a) * r)); }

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
  spina: (() => { const g = new THREE.Group(); cubo(.08, .08, .11, M.bianco, 0, .04, -.02, g); cubo(.012, .012, .06, M.grigio, -.02, .04, -.1, g); cubo(.012, .012, .06, M.grigio, .02, .04, -.1, g); cubo(.02, .02, .2, lam(0x222222), 0, .04, .12, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { acqua: pool(260, C.acqua, .045, .85), vapore: pool(160, 0xE8EEF2, .12, .55), fiato: pool(20, 0xF2F6FA, .06, .35), scintille: pool(80, 0xFFE27A, .04), fumo: pool(80, 0x3A3A3A, .14, .8) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 40.9, over: 41.4, menu: 43.9, fine: 48.6,
  sfiato: 18.4, valvola: 28.4, buio: 40.9, crac: 40.9,
  spine: [35.4, 36.6, 37.8, 39.0], bzzt: 40.3,
  cuori: [21.2, 31.0, 40.55], falliti: [20.6, 30.4],
};
// temperatura: fa freddo, e sempre di più
function temperatura(t) { return 8 - 1.5 * seg(t, 20.6, 21.6) - 1.5 * seg(t, 30.4, 31.4) + 1 * seg(t, 35.5, 39.5); }
const POV = [
  [10.0, 0, 1.65, 3.0, 0, -0.05, 0],
  [11.0, 0, 1.65, 3.0, 0.6, 0.0, 0],
  [11.8, 0, 1.65, 3.0, -0.8, 0.05, 0],
  [12.4, 0, 1.65, 3.0, 0.2, -0.05, 0],
  [14.8, -0.9, 1.65, -0.35, -0.25, -0.55, 0],
  [16.4, -0.9, 1.65, -0.35, -0.25, -0.55, 0],
  [18.4, -0.9, 1.65, -0.35, -0.25, -0.55, 0],
  [18.9, -0.85, 1.6, 0.0, -0.1, -0.2, 0.1],
  [21.8, -0.85, 1.6, 0.0, -0.1, -0.2, 0.1],
  [22.8, -0.8, 1.65, 0.2, -1.1, -0.05, 0],
  [25.2, 1.35, 1.65, -0.1, -1.2, -0.12, 0],
  [25.6, 1.35, 1.65, -0.1, -1.2, -0.25, 0],
  [26.8, 1.35, 1.65, -0.1, -1.2, -0.25, 0],
  [27.4, 1.3, 1.65, 0.15, 0.3, -0.05, 0],
  [28.1, 1.3, 1.65, 0.15, 0.3, -0.05, 0],
  [28.6, 1.25, 1.65, 0.2, -1.2, -0.22, 0],
  [31.8, 1.2, 1.6, 0.45, -1.15, -0.2, 0.08],
  [32.6, 1.1, 1.65, 0.55, 0.6, -0.1, 0],
  [34.6, -1.2, 1.65, 1.05, 0.5, -0.7, 0],
  [40.2, -1.2, 1.65, 1.05, 0.5, -0.7, 0],
  [40.8, -1.15, 1.6, 1.3, 0.55, -0.35, 0.05],
  [42.5, -1.15, 1.6, 1.3, 0.2, -0.05, 0.05],
  [46.0, -1.15, 1.55, 1.3, 0.1, -0.05, 0.05],
];
const CAMMINI = [[12.4, 14.8], [22.8, 25.2], [32.6, 34.6]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  // brividi di freddo
  const brr = t >= T.pov ? 1.6 : 0;
  px += Math.sin(t * 43) * .006 * brr; py += Math.sin(t * 51) * .004 * brr;
  const sc = impulso(t, T.sfiato, .8) * .5 + impulso(t, T.valvola, .8) * .5 + impulso(t, T.bzzt, .9) * .6;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: tocca il termosifone, poi apre la valvolina con la chiave
  if (fra(t, 15.2, 16.4)) { const k = liscia(seg(t, 15.2, 15.6)); dx = .1; dy = lerp(-.2, -.15, k); dz = lerp(-.45, -.6, k); rz = Math.sin(t * 40) * .05 * k; }
  if (fra(t, 16.6, T.sfiato)) { att = 'chiave'; const k = liscia(seg(t, 16.6, 17.0)); dx = .11; dy = lerp(-.2, -.16, k); dz = lerp(-.45, -.58, k); rz = (Math.sin((t - 16.6) * 6) * .2 + .1) * k; }
  if (fra(t, T.sfiato, 21.6)) dy -= .35 * seg(t, T.sfiato, T.sfiato + .3) * (1 - seg(t, 21.2, 21.6));
  // M2: apre il rubinetto di carico e lo lascia aperto
  if (fra(t, 25.6, 26.8)) { const k = liscia(seg(t, 25.6, 26.0)); dx = .1; dy = lerp(-.2, -.16, k); dz = lerp(-.45, -.6, k); rz = (Math.sin((t - 25.6) * 5) * .2) * k; }
  if (fra(t, T.valvola, 31.6)) dy -= .35 * seg(t, T.valvola, T.valvola + .3) * (1 - seg(t, 31.2, 31.6));
  // M3: attacca quattro spine alle ciabatte
  T.spine.forEach(s0 => { if (fra(t, s0 - .6, s0 + .2)) { att = 'spina'; const k = Math.sin(seg(t, s0 - .6, s0 + .2) * Math.PI); dx = .1; dy = -.2 + k * .04; dz = -.48 - k * .12; rx = .6; } });
  if (fra(t, T.bzzt, T.bzzt + .9)) { dx = .1 + Math.sin(t * 90) * .02; dy = -.15 + Math.cos(t * 70) * .02; dz = -.55; }
  if (fra(t, T.buio + .2, T.nero)) { dx = .09; dy = -.15 + Math.sin(t * 9) * .01; rx = .2; } // si sfrega le mani dal freddo
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
  const nero = new THREE.Color(0x1C1C1C), sporco = t >= T.bzzt + .3 ? .6 : 0;
  matMano.color.setHex(0xE0AC80).lerp(nero, sporco); matManica.color.setHex(C.rosso).lerp(nero, sporco * .7);
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3();
function sfarfallio(t) { const c = t % 3.1; return c < .45 ? (Math.sin(c * 60) * Math.sin(c * 17) > 0 ? 1 : .3) : 1; }
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  const corrente = t < T.buio ? 1 : 0;
  lampadario.intensity = buioScelta ? 1.2 : 0;
  ambiente.intensity = buioScelta ? .2 : .14;
  luciAlbero.forEach((l, i) => { l.intensity = corrente && !buioScelta ? 3.2 * (.7 + .3 * Math.sin(t * 2.2 + i * 2.1)) : (buioScelta ? 1 : 0); });
  luna.intensity = 0;

  /* M1 – valvolina di sfiato: girata, poi getto d'acqua */
  valvolina.rotation.z = fra(t, 17.0, T.sfiato) ? (t - 17) * 4 : (t >= T.sfiato ? 6 : 0);
  valvolina.position.z = VALV.z + .04 + (t >= T.sfiato ? .03 : 0);
  brina.material.opacity = .5;
  const pz = t >= T.sfiato ? .2 + .9 * liscia(seg(t, T.sfiato + .2, 21.5)) : 0; pozza.scale.set(pz, 1, pz * .8); pozza.visible = t >= T.sfiato;

  /* M2 – caldaia: la pressione sale finché scatta la valvola di sicurezza */
  rubCarico.rotation.z = t >= 25.9 ? 1.4 : 0;
  const p = t < 25.9 ? .5 : Math.min(3.2, .5 + 2.7 * seg(t, 25.9, T.valvola));
  agoC.rotation.z = 2.2 - p * 1.3 + (t >= 27.6 && t < T.valvola ? Math.sin(t * 40) * .1 : 0);
  displayC.material.color.setHex(p > 2.6 && Math.floor(t * 6) % 2 ? 0xFF4433 : (corrente ? 0x55E08A : 0x111111));
  caldaia.position.x = CAL.x + (fra(t, 27.4, 29.5) ? Math.sin(t * 60) * .006 : 0);

  /* M3 – spine attaccate, ciabatta che fuma, blackout */
  spine.forEach((sp, i) => { const s0 = T.spine[i], k = seg(t, s0 - .5, s0); const a = SPINE_DA[i], b = SPINE_A[i]; sp.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); });
  const stufaOn = t >= T.spine[0] && t < T.buio;
  resist.forEach((r, i) => r.material.color.setHex(stufaOn ? (Math.sin(t * 3 + i) > -.5 ? 0xFF7A2A : 0xCC4A1A) : 0x331A10));
  luceStufa.intensity = stufaOn ? 2.4 : 0;
  const alberoOn = t < T.buio || false;
  lucine.forEach((l, i) => {
    let on = alberoOn && (Math.floor(t * 2 + i * .7) % 3 !== 0);
    if (t >= T.buio) on = t < T.buio + .15 * (16 - i) && Math.floor(t * 10) % 2 === 0; // si spengono una a una
    l.visible = on;
  });
  bruciatura.material.opacity = t >= T.bzzt + .2 ? .8 : 0;

  /* particelle */
  const acqua = [], vapore = [], fiato = [], sc = [], fumo = [];
  // getto dalla valvolina di sfiato (acqua calda + vapore) verso il giocatore
  if (fra(t, T.sfiato, 22.2)) for (let i = 0; i < 140; i++) {
    const vita = .5, nasc = T.sfiato + (i / 140) * vita; if (t < nasc) continue; const a = (t - nasc) % vita, f = 1 - seg(t, 21.5, 22.2);
    acqua.push([VALV.x + a * 1.2 + (caso(i) - .5) * .15 * a * 3, Math.max(.02, VALV.y + a * .8 - a * a * 4.9), VALV.z + .1 + a * 2.3 * (.7 + caso(i + 5) * .5), f]);
    if (i % 3 === 0) vapore.push([VALV.x + a * .8, VALV.y + a * .9, VALV.z + .1 + a * 1.4, (.5 + a * 2) * f]);
  }
  // valvola di sicurezza: sbuffo d'acqua e vapore dal tubo sotto la caldaia
  const sic = vA.set(CAL.x - .2, CAL.y - 1.15, CAL.z + .25);
  if (fra(t, T.valvola, 32.0)) for (let i = 0; i < 120; i++) {
    const vita = .6, nasc = T.valvola + (i / 120) * vita; if (t < nasc) continue; const a = (t - nasc) % vita, f = 1 - seg(t, 31.2, 32);
    acqua.push([sic.x - a * 1.8, Math.max(.02, sic.y - a * a * 4.9 + a * .5), sic.z + (caso(i) - .5) * a * 1.2, f]);
    if (i % 2 === 0) vapore.push([sic.x - a * 1.2, sic.y + a * 1.2, sic.z + (caso(i + 3) - .5) * a, (.6 + a * 2.5) * f]);
  }
  // fiato che si condensa quando fa freddo
  const freddo = 1;
  if (t >= T.pov && freddo > 0) { const ciclo = (t % 2.2) / 1.0; if (ciclo < 1) for (let i = 0; i < 14; i++) { const k = ciclo; vA.set((caso(i) - .5) * .08 * (1 + k * 2), -.17 + (caso(i + 3) - .5) * .04 + k * .07, -.32 - k * .3); cam.localToWorld(vA); fiato.push([vA.x, vA.y, vA.z, (.35 + k * .5) * freddo * (1 - k)]); } }
  // ciabatta: fumo, scintille, buio
  if (fra(t, 39.4, 44)) for (let i = 0; i < 30; i++) { const k = ((t - 39.4) * .5 + i / 30) % 1; fumo.push([CIAB.x + (caso(i) - .5) * .3 + k * .2, .05 + k * 1.3, CIAB.z + (caso(i + 9) - .5) * .3, (.4 + k) * (1 - seg(t, 43, 44))]); }
  if (fra(t, T.bzzt, T.bzzt + 1.1)) for (let i = 0; i < 70; i++) { const k = ((t - T.bzzt) * 2.4 + caso(i)) % 1, a = caso(i + 400) * 6.28, v = .3 + caso(i + 450) * .7; sc.push([CIAB.x + Math.cos(a) * v * k, .06 + Math.abs(Math.sin(a)) * v * k * 1.2 - k * k * .4, CIAB.z + Math.sin(a) * v * k, 1 - k]); }
  metti(PT.acqua, acqua); metti(PT.vapore, vapore); metti(PT.fiato, fiato); metti(PT.scintille, sc); metti(PT.fumo, fumo);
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
const SLOT = ['nastro', 'chiave', 'spina', null, 'telefono'];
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
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 300, 900, 600, 80); testo('MAPPA: IL SALOTTO', 32, W / 2, 955, '#ffffff', 'center');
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
    const sel = fra(t, 16.6, T.sfiato) ? 1 : fra(t, 34.8, T.spine[3] + .2) ? 2 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Scalda il termosifone'], [T.m2, 'Ricarica la caldaia'], [T.m3, 'Accendi la stufetta']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    if (fra(t, 15.3, 16.3)) botto('BRRR', 15.3, 1.0, '#BFE6FF');
    botto('PSSSSH!', T.sfiato, 1.0, '#BFE6FF');
    if (fra(t, 27.4, 28.2)) botto('FIU FIU', 27.4, .8, '#ffffff');
    botto('PSSSSH!', T.valvola, 1.0, '#BFE6FF');
    T.spine.forEach(c => botto('CLICK', c, .5, '#ffffff'));
    botto('BZZZT!', T.bzzt, 1.0);
    T.falliti.forEach(t0 => {
      if (!fra(t, t0, t0 + 2.2)) return;
      const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
      x.save(); x.globalAlpha = u; x.translate(W / 2, 880); x.rotate(-.06); x.scale(sc, sc);
      x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
      testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center'); x.restore(); x.globalAlpha = 1;
    });
  }
  T.cuori.forEach(c => { const d = impulso(t, c, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  if (t >= T.nero && t < T.fine) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); } // taglio netto su nero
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(-1.0, 1.1, -1.2); cam.fov = 72; cam.updateProjectionMatrix(); }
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
