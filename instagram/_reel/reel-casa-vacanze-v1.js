// SEPROC – "La stanza dei guasti" · MAPPA: CASA VACANZE
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 57, FILE = 'reel-casa-vacanze.mp4';
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7CC0EC };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(61); const CASO = Array.from({ length: 4096 }, () => R());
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
  parquet: pix(16, 16, x => { rumore(x, 16, 16, [190, 150, 104], 14, 1); x.fillStyle = 'rgba(90,60,30,.4)'; for (let j = 0; j < 16; j += 4) x.fillRect(0, j, 16, 1); x.fillRect(5, 0, 1, 4); x.fillRect(12, 4, 1, 4); x.fillRect(2, 8, 1, 4); x.fillRect(9, 12, 1, 4); }),
  piastrelle: pix(16, 16, x => { rumore(x, 16, 16, [214, 226, 222], 10, 3); x.fillStyle = 'rgba(80,100,100,.4)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); }),
  muro: pix(16, 16, x => rumore(x, 16, 16, [238, 232, 220], 8, 2)),
  soffitto: pix(16, 16, x => rumore(x, 16, 16, [236, 234, 228], 6, 4), [6, 6]),
  coperta: pix(8, 8, x => { rumore(x, 8, 8, [236, 232, 222], 8, 7); x.fillStyle = '#44513F'; x.fillRect(0, 6, 8, 1); }),
  quadro: pix(12, 9, x => { x.fillStyle = '#8FC0E0'; x.fillRect(0, 0, 12, 5); x.fillStyle = '#2E6FA0'; x.fillRect(0, 5, 12, 4); x.fillStyle = '#F4E2B0'; x.fillRect(0, 7, 12, 2); x.fillStyle = '#FFF3A8'; x.fillRect(9, 1, 2, 2); x.fillStyle = '#C33222'; x.fillRect(3, 4, 2, 1); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: monolocale di sera ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0xF0E6D4, 0x3A3026, .35); scena.add(ambiente);
const lampadario = new THREE.PointLight(0xFFE2B0, 5.5, 9, 1.4); lampadario.position.set(-0.6, 2.75, 1.2); lampadario.castShadow = true; lampadario.shadow.mapSize.set(512, 512); scena.add(lampadario);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), legno: lam(0xC9A06A), legnoScuro: lam(0x7A5634), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), cromo: lam(0xC9CED2), acqua: lam(C.acqua, { transparent: true, opacity: .8 }) };

// monolocale: x -3..3, z -2..4; bagno nell'angolo destro dietro una parete
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.parquet.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.8), lam(0xffffff, { map: TEX.piastrelle.clone() })); pb.material.map.wrapS = pb.material.map.wrapT = THREE.RepeatWrapping; pb.material.map.repeat.set(2, 3); pb.material.map.needsUpdate = true;
  pb.rotation.x = -Math.PI / 2; pb.position.set(2.2, .005, -0.6); pb.receiveShadow = true; scena.add(pb);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  const parete = (w, x, z, ry, h = 3.2, y = 1.6, doppia = false) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(0xffffff, { map: tm, side: doppia ? THREE.DoubleSide : THREE.FrontSide })); b.position.set(x, y, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); return b; };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2);
  parete(1.9, -2.05, 4, Math.PI); parete(3.1, 1.45, 4, Math.PI); parete(1.0, -0.6, 4, Math.PI, 1.0, 2.7); // parete d'ingresso con il vano della porta
  parete(1.95, 1.4, -1.02, Math.PI / 2, 3.2, 1.6, true); // parete del bagno (passaggio tra z 0 e 0.8)
  cubo(1.6, .2, .1, M.bianco, 2.2, 2.7, 0.8); // architrave
  // letto matrimoniale a sinistra
  cubo(1.7, .35, 2.1, M.legno, -1.8, .18, -0.95); cubo(1.7, 1.0, .1, M.legnoScuro, -1.8, .7, -1.97);
  cubo(1.6, .2, 2.0, M.bianco, -1.8, .45, -0.95); cubo(1.64, .06, 1.4, lam(0xffffff, { map: TEX.coperta }), -1.8, .57, -0.6);
  cubo(.6, .14, .35, M.bianco, -2.2, .62, -1.7); cubo(.6, .14, .35, M.bianco, -1.4, .62, -1.7);
  cubo(.5, .1, .3, M.salvia, -1.8, .62, -0.2); // asciugamani piegati
  // quadro, tavolino con cesto di benvenuto, pianta, portavaligie
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .75), lam(0xffffff, { map: TEX.quadro })); q.position.set(-1.8, 1.75, -1.96); scena.add(q);
  cubo(.9, .06, .9, M.legno, 0.3, .74, 1.8); cubo(.06, .72, .06, M.legnoScuro, 0.3, .36, 1.8);
  cubo(.35, .14, .25, lam(0xC9A06A), 0.3, .84, 1.8); [[.22, .95, 1.78, 0xF08A24], [.38, .95, 1.82, 0x6E9E3A], [.3, .97, 1.72, 0xC33222]].forEach(([a, b, c2, col]) => cubo(.1, .1, .1, lam(col), a, b, c2));
  [[-.25, 2.3], [.85, 2.3]].forEach(([a, b]) => { cubo(.4, .05, .4, M.salvia, a, .46, b); cubo(.4, .45, .05, M.salvia, a, .7, b + .2); });
  cubo(.35, .35, .35, lam(0xB9683F), 2.6, .18, 3.5); for (let i = 0; i < 6; i++) cubo(.22, .22, .22, lam(i % 2 ? 0x4E7A4A : 0x5E8C4E), 2.6 + (caso(i) - .5) * .25, .5 + (i % 3) * .2, 3.5 + (caso(i + 5) - .5) * .25);
  cubo(.6, .5, .4, M.legnoScuro, 1.9, .25, 3.6);
  // lampada a sospensione
  cubo(.02, .4, .02, M.scuro, -0.6, 3.0, 1.2).castShadow = false; cubo(.45, .16, .45, M.salvia, -0.6, 2.82, 1.2).castShadow = false;
}

/* ---------- bagno: applique, specchio, lavandino, wc, doccia ---------- */
const APP = new THREE.Vector3(2.95, 1.98, -0.25);
cubo(.04, .7, .5, lam(0xBFD4DC), 2.97, 1.5, -0.25); // specchio
cubo(.08, .08, .3, M.cromo, 2.94, APP.y, APP.z);
const bulboVecchio = cubo(.07, .08, .07, lam(0x8A8676), 2.88, APP.y - .06, APP.z);
const bulboNuovo = cubo(.07, .08, .07, new THREE.MeshLambertMaterial({ color: 0xFFF3C4, emissive: 0xFFD98A, emissiveIntensity: 0 }), 2.88, APP.y - .06, APP.z); bulboNuovo.visible = false;
const luceBagno = new THREE.PointLight(0xE8F0FF, 2.2, 4, 1.5); luceBagno.position.set(2.2, 2.9, -0.9); scena.add(luceBagno);
const luceApp = new THREE.PointLight(0xFFF0D0, 0, 3, 1.5); luceApp.position.set(2.7, APP.y - .1, APP.z); scena.add(luceApp);
cubo(.45, .14, .5, M.bianco, 2.75, .86, -0.25); cubo(.2, .7, .2, M.bianco, 2.8, .4, -0.25); cubo(.05, .16, .05, M.cromo, 2.92, 1.0, -0.25);
cubo(.4, .4, .55, M.bianco, 1.75, .2, -1.65); cubo(.45, .45, .18, M.bianco, 1.75, .6, -1.9); // wc
// doccia nell'angolo
const DOC = new THREE.Vector3(2.45, 0, -1.4);
cubo(1.0, .08, 1.0, M.bianco, DOC.x, .04, DOC.z); cubo(.02, 1.9, 1.0, lam(0xCFE6EE, { transparent: true, opacity: .25 }), 1.95, 1.0, DOC.z);
const MISC = new THREE.Vector3(2.96, 1.1, -1.4);
cubo(.06, .12, .18, M.cromo, MISC.x, MISC.y, MISC.z);
const tuboD = new THREE.InstancedMesh(new THREE.BoxGeometry(.04, .04, .04), M.cromo, 20); tuboD.frustumCulled = false; scena.add(tuboD);
const soff = new THREE.Group(); scena.add(soff); cubo(.14, .05, .14, M.cromo, 0, 0, 0, soff); cubo(.04, .16, .04, M.cromo, 0, -.09, 0, soff);
const giunto = cubo(.07, .07, .07, M.cromo, 0, 0, 0);
const nastroG = cubo(.1, .1, .1, lam(0x9A9A9A), 0, 0, 0); nastroG.visible = false;
const pozza = cubo(1, .012, 1, M.acqua, 1.8, .012, 0.3); pozza.castShadow = false;

/* ---------- condizionatore sopra il letto e cassettiera ---------- */
const AC = new THREE.Vector3(-1.8, 2.5, -1.82);
cubo(1.2, .38, .28, M.bianco, AC.x, AC.y, AC.z); cubo(1.1, .03, .05, lam(0xDDDDD5), AC.x, AC.y - .17, AC.z + .13);
const ledAC = cubo(.03, .03, .02, new THREE.MeshBasicMaterial({ color: 0x331111 }), AC.x + .48, AC.y - .08, AC.z + .15);
const CASS = new THREE.Vector3(-2.72, 0, 1.4);
cubo(.5, .95, 1.0, M.legno, CASS.x, .48, CASS.z);
const cassetti = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(CASS.x + .26, .22 + i * .29, CASS.z); scena.add(g); cubo(.04, .25, .92, M.legnoScuro, 0, 0, 0, g); cubo(.04, .04, .2, M.ottone, .04, 0, 0, g); return g; });
// oggetti che volano fuori dai cassetti
const roba = [
  [cubo(.06, .22, .06, M.cromo), cubo(.16, .03, .03, M.cromo)], // cavatappi
  [cubo(.05, .6, .05, lam(0x2A3450)), cubo(.3, .1, .3, lam(0x2A3450))], // ombrello
  [cubo(.16, .12, .12, lam(0xFFD24D)), cubo(.07, .07, .07, lam(0xF08A24))], // paperella
];
roba.forEach(r => r.forEach(m => { m.visible = false; }));

/* ---------- ingresso: porta e ospiti ---------- */
const porta = new THREE.Group(); porta.position.set(-1.1, 0, 3.97); scena.add(porta);
cubo(1.0, 2.2, .06, lam(0x8A5A34), .5, 1.1, 0, porta); cubo(.05, .05, .08, M.ottone, .88, 1.05, -.05, porta);
cubo(1.15, .08, .1, M.bianco, -0.6, 2.24, 3.98);
const ospiti = new THREE.Group(); ospiti.position.set(-0.6, 0, 4.7); scena.add(ospiti); ospiti.visible = false;
[[-.25, 0x3B6FB6, 1.8], [.3, 0xC9A97A, 1.65]].forEach(([ox, col, h]) => { cubo(.42, h * .45, .26, lam(0x2A2E30), ox, h * .22, 0, ospiti); cubo(.46, h * .32, .28, lam(col), ox, h * .6, 0, ospiti); cubo(.3, .3, .3, lam(0xE0AC80), ox, h * .9, 0, ospiti); });
cubo(.4, .55, .22, lam(C.rosso), .75, .3, .1, ospiti); cubo(.04, .3, .04, M.scuro, .75, .72, .1, ospiti); // valigia
const luceFuori = new THREE.PointLight(0xFFF0D8, 0, 4, 1.4); luceFuori.position.set(-0.6, 2.0, 4.6); scena.add(luceFuori);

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
  nastro: (() => { const g = new THREE.Group(); cubo(.16, .16, .06, lam(0x9A9A9A), 0, .04, 0, g); cubo(.07, .07, .065, lam(0xCFCFCF), 0, .04, 0, g); return g; })(),
  lampadina: (() => { const g = new THREE.Group(); cubo(.11, .13, .11, lam(0xFFF3C4, { emissive: 0x775F22 }), 0, .1, 0, g); cubo(.07, .05, .07, lam(0x999999), 0, .02, 0, g); return g; })(),
  vecchia: (() => { const g = new THREE.Group(); cubo(.11, .13, .11, lam(0x8A8676), 0, .1, 0, g); cubo(.07, .05, .07, lam(0x999999), 0, .02, 0, g); return g; })(),
  telecomando: (() => { const g = new THREE.Group(); cubo(.07, .03, .24, M.bianco, 0, .04, -.02, g); cubo(.05, .005, .05, lam(0x222222), 0, .057, -.09, g); cubo(.015, .006, .015, M.rosso, 0, .057, .05, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { acqua: pool(260, C.acqua, .045, .85), scintille: pool(60, 0xFFE27A, .04), vetro: pool(20, 0xFFF6DC, .03, .9) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 43.2, over: 43.4, menu: 45.9, fine: 50.6,
  zap: 18.0, cassetti: [25.9, 27.2, 28.5], scoppia: 37.8, campanello: 39.4, porta: 41.0, recensione: 41.9,
  cuori: [21.2, 31.0, 42.4], falliti: [20.6, 30.4],
};
// conto alla rovescia: 10 minuti all'arrivo degli ospiti, compressi nel gameplay
function minutiOspiti(t) { return Math.max(0, 600 * (1 - seg(t, T.pov, T.porta))); }
const POV = [
  [10.0, 0, 1.65, 2.6, 0, -0.05, 0],
  [11.0, 0, 1.65, 2.6, -0.7, 0, 0],
  [11.8, 0, 1.65, 2.6, 0.6, 0, 0],
  [12.4, 0, 1.65, 2.6, -0.35, 0, 0],
  [13.6, 1.0, 1.65, 0.45, -1.2, 0.05, 0],
  [14.8, 1.8, 1.65, -0.15, -1.5708, 0.2, 0],
  [18.0, 1.8, 1.65, -0.15, -1.5708, 0.2, 0],
  [18.5, 1.7, 1.6, 0.2, -1.45, 0.05, 0.08],
  [21.6, 1.7, 1.6, 0.2, -1.45, 0.05, 0.08],
  [22.4, 1.8, 1.65, 0.4, 0.9, 0.0, 0],
  [23.6, 0.6, 1.65, 0.8, 0.35, 0.35, 0],
  [24.4, 0.6, 1.65, 0.8, 0.35, 0.35, 0],
  [25.4, -1.7, 1.65, 1.4, 1.5708, -0.68, 0],
  [29.8, -1.7, 1.65, 1.4, 1.5708, -0.68, 0],
  [31.6, -1.7, 1.65, 1.4, 1.2, -0.1, 0],
  [33.0, 0.6, 1.65, 0.6, -0.9, -0.05, 0],
  [34.6, 2.15, 1.65, 0.1, -0.35, -0.2, 0],
  [37.8, 2.15, 1.65, 0.1, -0.35, -0.2, 0],
  [38.4, 2.05, 1.6, 0.45, -0.3, -0.1, 0.06],
  [39.8, 2.05, 1.6, 0.45, -0.3, -0.1, 0.06],
  [40.8, 1.6, 1.65, 0.9, 2.5, 0.0, 0],
  [43.5, 1.6, 1.65, 0.9, 2.5, 0.0, 0],
];
const CAMMINI = [[12.4, 14.8], [22.4, 25.4], [31.6, 34.6]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  const sc = impulso(t, T.zap, .8) * .6 + T.cassetti.reduce((m, c) => m + impulso(t, c, .3) * .2, 0) + impulso(t, T.scoppia, .8) * .6 + impulso(t, T.campanello, .6) * .3;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: svita la lampadina vecchia, avvita la nuova senza staccare la corrente
  if (fra(t, 15.2, 16.4)) { const k = liscia(seg(t, 15.2, 15.6)); dx = .11; dy = lerp(-.2, -.1, k); dz = lerp(-.45, -.56, k); rx = .4 * k; rz = Math.sin((t - 15.2) * 7) * .3 * k; if (t > 15.9) att = 'vecchia'; }
  if (fra(t, 16.6, T.zap)) { att = 'lampadina'; const k = liscia(seg(t, 16.6, 17.0)); dx = .11; dy = lerp(-.2, -.1, k); dz = lerp(-.45, -.56, k); rx = .4 * k; rz = Math.sin((t - 16.6) * 7) * .3 * k; }
  if (fra(t, T.zap, 21.6)) { dx = .1 + (t < T.zap + .8 ? Math.sin(t * 90) * .02 : 0); dy = -.2 - .2 * seg(t, T.zap + .8, T.zap + 1.1) * (1 - seg(t, 21.2, 21.6)); }
  // M2: telecomando che non va, poi i cassetti
  if (fra(t, 22.4, 24.6)) { att = 'telecomando'; const c = fra(t, 23.4, 24.4) ? Math.max(0, Math.sin((t - 23.4) * 14)) : 0; dx = .1; dy = -.15 - c * .015; dz = -.48; rx = .45; }
  T.cassetti.forEach(c0 => { if (fra(t, c0 - .5, c0 + .3)) { const k = Math.sin(seg(t, c0 - .5, c0 + .3) * Math.PI); dx = .1; dy = -.2 + k * .03; dz = -.48 - k * .12; rx = .2; } });
  // M3: nastro sul tubo della doccia
  if (fra(t, 35.2, 37.6)) { att = 'nastro'; const f = (t - 35.2) * 9; dx = .1 + Math.cos(f) * .03; dy = -.15 + Math.sin(f) * .03; dz = -.58; rx = .2; }
  if (fra(t, T.scoppia, T.nero)) { dx = .13 + Math.sin(t * 11) * .03; dy = -.18; }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
  const nero = new THREE.Color(0x1C1C1C), sporco = t >= T.zap + .2 ? .7 * (1 - seg(t, 23, 26)) : 0;
  matMano.color.setHex(0xE0AC80).lerp(nero, sporco);
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vS = new THREE.Vector3();
function sfarfallio(t) { const c = t % 2.9; return c < .4 ? (Math.sin(c * 60) * Math.sin(c * 17) > 0 ? 1 : .35) : 1; }
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  lampadario.intensity = (buioScelta ? 1.2 : 5.5) * sfarfallio(t); ambiente.intensity = buioScelta ? .18 : .35;

  /* M1 – applique del bagno */
  bulboVecchio.visible = t < 15.9;
  bulboNuovo.visible = fra(t, 17.4, T.zap + .35);
  bulboNuovo.material.emissiveIntensity = fra(t, T.zap, T.zap + .35) ? 3 : 0;
  luceApp.intensity = fra(t, T.zap, T.zap + .35) ? 6 : 0;

  /* M2 – condizionatore muto e cassetti */
  ledAC.material.color.setHex(fra(t, 23.4, 24.4) && Math.floor(t * 6) % 2 ? 0x552222 : 0x220808);
  cassetti.forEach((g, i) => { const c0 = T.cassetti[i]; const k = t >= c0 ? liscia(seg(t, c0, c0 + .25)) : 0; g.position.x = CASS.x + .26 + .45 * k; });
  roba.forEach((r, i) => { const c0 = T.cassetti[i], vis = fra(t, c0 + .1, c0 + 1.6); const k = seg(t, c0 + .1, c0 + 1.3);
    r.forEach((m, j) => { m.visible = vis; m.position.set(CASS.x + .5 + k * .9 + j * .08, .4 + i * .29 + Math.sin(k * Math.PI) * 1.0 - k * .3, CASS.z + (j - .5) * .1 + k * .2); m.rotation.set(k * 6, k * 4, k * 3); }); });

  /* M3 – doccia: il giunto perde, il nastro lo fa scoppiare */
  const fineTubo = vA.set(DOC.x + .1, 1.0, DOC.z + .25);
  let sp;
  if (t < T.scoppia) sp = vB.set(2.85, 1.95, -1.4);
  else { const e = Math.min(1, (t - T.scoppia) * 2); sp = vB.set(lerp(2.85, 2.3 + Math.sin(t * 6.3) * .5, e), lerp(1.95, 1.3 + Math.sin(t * 4.7) * .5, e), lerp(-1.4, -1.0 + Math.cos(t * 5.1) * .45, e)); }
  soff.position.copy(sp); soff.rotation.set(t >= T.scoppia ? Math.sin(t * 8) * 1.2 : .3, 0, t >= T.scoppia ? Math.cos(t * 7) : -.5);
  for (let i = 0; i < 20; i++) {
    const k = i / 19, a = MISC, c = vS.copy(a).lerp(sp, .5); c.y -= .5 + (t >= T.scoppia ? Math.sin(t * 9 + i * .5) * .15 : 0);
    dm.position.set((1 - k) ** 2 * a.x + 2 * (1 - k) * k * c.x + k * k * sp.x, (1 - k) ** 2 * a.y + 2 * (1 - k) * k * c.y + k * k * sp.y, (1 - k) ** 2 * a.z + 2 * (1 - k) * k * c.z + k * k * sp.z);
    dm.scale.setScalar(1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); tuboD.setMatrixAt(i, dm.matrix);
    if (i === 9) { giunto.position.copy(dm.position); nastroG.position.copy(dm.position); }
  }
  tuboD.instanceMatrix.needsUpdate = true;
  nastroG.visible = t >= 36.0 && t < T.scoppia; nastroG.scale.setScalar(1 + seg(t, 36, T.scoppia) * .6);
  const pz = t >= T.scoppia ? .3 + 2.4 * liscia(seg(t, T.scoppia + .3, 43)) : 0; pozza.scale.set(pz, 1, pz * 1.2); pozza.position.set(2.0 - pz * .3, .012, -0.6 + pz * .5); pozza.visible = t >= T.scoppia;

  /* ingresso: campanello, porta che si apre, ospiti */
  porta.rotation.y = -1.6 * liscia(seg(t, T.porta, T.porta + .8));
  ospiti.visible = t >= T.porta; luceFuori.intensity = t >= T.porta ? 4 : 0;

  /* particelle */
  const acqua = [], sc = [], vetro = [];
  if (fra(t, T.zap, T.zap + .9)) for (let i = 0; i < 60; i++) { const k = ((t - T.zap) * 2.4 + caso(i)) % 1, a = caso(i + 300) * 6.28, v = .3 + caso(i + 350) * .7; sc.push([APP.x - .1 - Math.abs(Math.cos(a)) * v * k, APP.y - .06 + Math.sin(a) * v * k - k * k * .3, APP.z + Math.sin(a * 1.3) * v * k, 1 - k]); }
  if (fra(t, T.zap + .3, T.zap + 1.5)) for (let i = 0; i < 20; i++) { const k = seg(t, T.zap + .3, T.zap + 1.5); vetro.push([APP.x - .1 - caso(i) * k * .6, Math.max(.02, APP.y - 4.9 * k * k * .8), APP.z + (caso(i + 9) - .5) * k * .6]); }
  // il giunto gocciola prima, poi spruzza ovunque
  const gx = giunto.position;
  if (t < 36.0) for (let i = 0; i < 6; i++) { const k = (t * 1.1 + i / 6) % 1; acqua.push([gx.x, gx.y - k * (gx.y - .05), gx.z, .8]); }
  if (fra(t, 36.0, T.scoppia)) for (let i = 0; i < 12; i++) { const k = (t * 2 + i / 12) % 1; acqua.push([gx.x + (caso(i) - .5) * .2 * k, gx.y - k * .5, gx.z + (caso(i + 3) - .5) * .2 * k, .7]); }
  if (fra(t, T.scoppia, 43.5)) for (let i = 0; i < 200; i++) {
    const vita = .45, nasc = T.scoppia + caso(i + 500) * vita; if (t < nasc) continue; const a = (t - nasc) % vita;
    const src = i % 2 ? gx : sp, d = vS.set(Math.sin(t * 6.3 + i) * .7 + (caso(i) - .5), Math.cos(t * 4.1 + i * .3) * .5, Math.cos(t * 5.1 + i) * .7 + .4).normalize();
    acqua.push([src.x + d.x * a * 3.5, Math.max(.03, src.y + d.y * a * 3.5 - a * a * 4.9), src.z + d.z * a * 3.5]);
  }
  metti(PT.acqua, acqua); metti(PT.scintille, sc); metti(PT.vetro, vetro);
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
  lampadina: { m: ['..YYYY..', '.YYYYYY.', '.YYWYYY.', '.YYYYYY.', '..YYYY..', '...GG...', '...GG...', '...GG...'], c: { Y: '#FFE27A', W: '#FFFFFF', G: '#999999' } },
  cannuccia: { m: ['...WW...', '...RR...', '...WW...', '...RR...', '...WW...', '...RR...', '...WW...', '...RR...'], c: { W: '#F2F2EE', R: '#C33222' } },
  telecomando: { m: ['..WWWW..', '..WRRW..', '..WWWW..', '..WKKW..', '..WKKW..', '..WWWW..', '..WKWW..', '..WWWW..'], c: { W: '#F4F4EE', R: '#C33222', K: '#333333' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'lampadina', 'telecomando', null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', lampadina: 'Lampadina', telecomando: 'Telecomando' };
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
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 340, 900, 680, 80); testo('MAPPA: CASA VACANZE', 32, W / 2, 955, '#ffffff', 'center');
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
    // conto alla rovescia: arrivo ospiti
    { const sec = Math.ceil(minutiOspiti(t)), mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(sec % 60).padStart(2, '0'), urg = sec < 120, lamp = urg && Math.floor(t * 4) % 2;
      x.fillStyle = 'rgba(20,20,20,.78)'; x.fillRect(W / 2 - 140, 136, 280, 84);
      testo('OSPITI', 18, W / 2, 162, '#D9BF87', 'center');
      testo(`${mm}:${ss}`, 40, W / 2, 210, lamp ? '#ffffff' : (urg ? '#FF5A45' : '#ffffff'), 'center'); }
    const sel = fra(t, 16.6, T.zap) ? 1 : fra(t, 22.4, 24.6) ? 2 : fra(t, 35.2, 37.6) ? 0 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Cambia la lampadina'], [T.m2, 'Accendi il clima'], [T.m3, 'Ripara la doccia']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    botto('ZAP!', T.zap, .5); botto('POP!', T.zap + .4, .6, '#ffffff');
    [23.45, 23.85, 24.25].forEach(c => botto('BIP', c, .35, '#BFE6FF'));
    T.cassetti.forEach(c => botto('SBAM!', c, .5, '#ffffff'));
    if (fra(t, 34.7, 35.4)) botto('PLIC', 34.7, .7, '#BFE6FF');
    botto('PSSSSH!', T.scoppia, .9, '#BFE6FF');
    botto('DIN DON!', T.campanello, 1.1, '#FFE27A');
    // la recensione degli ospiti: una stella su cinque
    if (fra(t, T.recensione, T.over)) {
      const k = liscia(seg(t, T.recensione, T.recensione + .35)), Y = lerp(1100, 760, k);
      x.fillStyle = 'rgba(250,250,246,.96)'; x.fillRect(W / 2 - 330, Y - 90, 660, 180); x.strokeStyle = '#2A3328'; x.lineWidth = 6; x.strokeRect(W / 2 - 330, Y - 90, 660, 180);
      const STELLA = ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', 'X.....X'];
      for (let i = 0; i < 5; i++) sprite(STELLA, W / 2 - 290 + i * 118, Y - 50, 14, i === 0 ? '#F4B400' : '#C8C8C0');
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(0.2, 1.2, -1.2); cam.fov = 72; cam.updateProjectionMatrix(); }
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
