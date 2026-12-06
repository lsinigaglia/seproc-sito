// SEPROC – "La stanza dei guasti" · MAPPA: LA CAMERA
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 59, FILE = 'reel-camera.mp4';
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7CC0EC };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(31); const CASO = Array.from({ length: 4096 }, () => R());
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
  parquet: pix(16, 16, x => { rumore(x, 16, 16, [168, 118, 74], 16, 1); x.fillStyle = 'rgba(70,40,20,.5)'; for (let j = 0; j < 16; j += 4) x.fillRect(0, j, 16, 1); x.fillRect(3, 0, 1, 4); x.fillRect(11, 4, 1, 4); x.fillRect(6, 8, 1, 4); x.fillRect(14, 12, 1, 4); }),
  muro: pix(16, 16, x => rumore(x, 16, 16, [236, 214, 186], 10, 2)),
  soffitto: pix(16, 16, x => rumore(x, 16, 16, [234, 228, 216], 8, 4), [6, 6]),
  coperta: pix(8, 8, x => { rumore(x, 8, 8, [68, 81, 63], 14, 7); x.fillStyle = 'rgba(217,191,135,.6)'; x.fillRect(0, 3, 8, 1); x.fillRect(3, 0, 1, 8); }),
  cielo: pix(16, 16, x => { for (let j = 0; j < 16; j++) { x.fillStyle = `rgb(${255},${200 + j * 3},${110 + j * 5})`; x.fillRect(0, j, 16, 1); } x.fillStyle = '#FFF6C8'; x.fillRect(9, 2, 5, 5); x.fillStyle = '#FFFFFF'; x.fillRect(10, 3, 3, 3); x.fillStyle = '#C99A5A'; x.fillRect(0, 12, 4, 4); x.fillRect(5, 10, 3, 6); x.fillRect(10, 13, 6, 3); x.fillStyle = '#A9784A'; x.fillRect(1, 13, 1, 1); x.fillRect(6, 11, 1, 1); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: giorno torrido ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0xFFE0B0, 0x4A3424, .45); scena.add(ambiente);
const sole = new THREE.SpotLight(0xFFC070, 45, 12, .55, .5, 1.2); sole.position.set(3.8, 2.6, 0.6); sole.target.position.set(0.6, 0, 0.9); sole.castShadow = true; sole.shadow.mapSize.set(512, 512); scena.add(sole, sole.target);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), legno: lam(0xA9804E), legnoScuro: lam(0x7A5634), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), cuscino: lam(0xEDE6D6), coperta: lam(0xffffff, { map: TEX.coperta }), grigio: lam(0x8A8F92) };

// camera da letto: x -3..3, z -2..4, altezza 3.2; finestra sulla parete destra
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.parquet.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  const parete = (w, x, z, ry) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), lam(0xffffff, { map: tm })); b.position.set(x, 1.6, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2); parete(6, 0, 4, Math.PI);
  // finestra con il sole a picco
  const f = new THREE.Group(); f.position.set(2.97, 1.65, 0.6); f.rotation.y = -Math.PI / 2; scena.add(f);
  const vetro = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.3), new THREE.MeshBasicMaterial({ map: TEX.cielo, toneMapped: false })); vetro.position.z = .01; f.add(vetro);
  [[1.6, .12, 0, .71], [1.6, .12, 0, -.71], [.12, 1.4, -.76, 0], [.12, 1.4, .76, 0], [.08, 1.3, 0, 0]].forEach(([a, b, px, py]) => cubo(a, b, .12, M.bianco, px, py, .04, f));
  cubo(1.8, .08, .26, M.bianco, 0, -.78, .12, f);
  [-1, 1].forEach(sx => cubo(.35, 1.9, .06, lam(0xD9BF87), sx * 1.0, .05, .2, f)); // tende aperte
  // fascio di sole (additivo)
  const fascio = new THREE.Mesh(new THREE.BoxGeometry(1.3, .02, 2.6), new THREE.MeshBasicMaterial({ color: 0xFFB060, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  fascio.position.set(1.65, .02, 0.6); scena.add(fascio);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(.3, 2.4), new THREE.MeshBasicMaterial({ color: 0xFFC070, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); r.position.set(2.2, 1.0, .15 + i * .45); r.rotation.set(0, Math.PI / 2, .7); scena.add(r); }
  // letto
  cubo(1.7, .35, 2.1, M.legno, 0, .18, -0.95); cubo(1.7, .9, .1, M.legnoScuro, 0, .6, -1.97);
  cubo(1.6, .18, 2.0, M.bianco, 0, .44, -0.95); cubo(1.64, .06, 1.4, M.coperta, 0, .55, -0.6);
  cubo(.6, .14, .35, M.cuscino, -.4, .6, -1.7); cubo(.6, .14, .35, M.cuscino, .4, .6, -1.7);
  // comodini
  [-1.2, 1.2].forEach(cx => { cubo(.5, .5, .42, M.legno, cx, .25, -1.75); cubo(.04, .04, .04, M.ottone, cx, .36, -1.53); });
  // armadio a sinistra
  cubo(.6, 2.2, 1.6, M.legno, -2.68, 1.1, 1.4); cubo(.02, 2.0, .02, M.legnoScuro, -2.37, 1.1, 1.4); cubo(.03, .2, .03, M.ottone, -2.36, 1.1, 1.25); cubo(.03, .2, .03, M.ottone, -2.36, 1.1, 1.55);
  // tappeto, quadro, ventilatore da terra
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), lam(C.salvia)); tap.rotation.x = -Math.PI / 2; tap.position.set(0, .01, 0.9); tap.receiveShadow = true; scena.add(tap);
  cubo(.9, .65, .04, M.scuro, -1.9, 1.9, -1.98); cubo(.78, .53, .02, lam(0xE7B66A), -1.9, 1.9, -1.955); cubo(.3, .3, .03, lam(0xC33222), -2.0, 1.95, -1.94);
}

/* ---------- abat-jour (si spegne e cade) ---------- */
const abat = new THREE.Group(); abat.position.set(-1.2, .5, -1.75); scena.add(abat);
cubo(.16, .04, .16, M.ottone, 0, .02, 0, abat); cubo(.03, .26, .03, M.ottone, 0, .17, 0, abat);
cubo(.3, .22, .3, lam(0xEDE0C8), 0, .4, 0, abat);
const lampadinaA = cubo(.07, .08, .07, new THREE.MeshLambertMaterial({ color: 0xBBB49A, emissive: 0x000000 }), 0, .32, 0, abat);
const interruttore = cubo(.04, .02, .06, M.bianco, .1, .05, .08, abat);

/* ---------- presa che penzola ---------- */
const PRESA = new THREE.Vector3(1.65, .3, -1.97);
cubo(.16, .16, .02, lam(0x2A2622), PRESA.x, PRESA.y + .06, PRESA.z); // buco nel muro
const presaCorpo = new THREE.Group(); scena.add(presaCorpo);
cubo(.14, .14, .04, M.bianco, 0, 0, 0, presaCorpo); cubo(.02, .03, .01, lam(0x333333), -.03, 0, .025, presaCorpo); cubo(.02, .03, .01, lam(0x333333), .03, 0, .025, presaCorpo);
const fili = [0xC33222, 0x3B6FB6, 0xD9BF87].map((c, i) => cubo(.012, .12, .012, lam(c), 0, 0, 0));
const nastroX = [cubo(.22, .035, .01, lam(0x9A9A9A)), cubo(.22, .035, .01, lam(0x9A9A9A))];
const bruciatura = new THREE.Mesh(new THREE.CircleGeometry(.25, 10), new THREE.MeshBasicMaterial({ color: 0x15110E, transparent: true, opacity: 0 })); bruciatura.position.set(PRESA.x, PRESA.y + .05, PRESA.z + .015); scena.add(bruciatura);
// ventilatore da terra collegato alla presa
const vent = new THREE.Group(); vent.position.set(2.15, 0, -1.0); vent.rotation.y = -.9; scena.add(vent);
cubo(.3, .04, .3, M.grigio, 0, .02, 0, vent); cubo(.04, .5, .04, M.grigio, 0, .27, 0, vent);
const griglia = new THREE.Group(); griglia.position.set(0, .58, .05); vent.add(griglia);
cubo(.4, .4, .04, lam(0xC9CED2, { transparent: true, opacity: .55 }), 0, 0, .04, griglia);
const pale = new THREE.Group(); griglia.add(pale); for (let i = 0; i < 3; i++) { const p = cubo(.07, .3, .02, lam(0x5FA0C8), 0, 0, 0, pale); p.geometry.translate(0, .14, 0); p.rotation.z = i * 2.094; }
const spina = cubo(.05, .05, .07, M.bianco, 1.9, .05, -1.5);

/* ---------- condizionatore sopra il letto ---------- */
const AC = new THREE.Vector3(0, 2.55, -1.8);
const condiz = new THREE.Group(); condiz.position.copy(AC); scena.add(condiz);
cubo(1.4, .42, .3, lam(0xF4F4EE, { emissive: 0x4A4642 }), 0, 0, 0, condiz); cubo(1.3, .02, .02, lam(0xDDDDD5), 0, .05, .16, condiz);
const ledAC = cubo(.03, .03, .02, new THREE.MeshBasicMaterial({ color: 0x5BD08B }), .55, -.08, .16, condiz);
const aletta = new THREE.Group(); aletta.position.set(0, -.18, .14); condiz.add(aletta); cubo(1.2, .04, .14, lam(0xE6E6DE), 0, 0, .05, aletta);
const alettaVolo = new THREE.Group(); scena.add(alettaVolo); cubo(1.2, .04, .14, lam(0xE6E6DE), 0, 0, 0, alettaVolo); alettaVolo.visible = false;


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
  telecomando: (() => { const g = new THREE.Group(); cubo(.07, .03, .24, M.bianco, 0, .04, -.02, g); cubo(.05, .005, .05, lam(0x222222), 0, .057, -.09, g); cubo(.015, .006, .015, M.rosso, 0, .057, .05, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { caldo: pool(200, 0xFF6A3A, .06, .7), fumo: pool(80, 0x3A3A3A, .14, .8), scintille: pool(80, 0xFFE27A, .04), vetro: pool(24, 0xFFF6DC, .035, .9), polvere: pool(60, 0xBFB6A6, .1, .7), pulviscolo: pool(40, 0xFFE2A0, .02, .8) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 45.5, over: 46, menu: 48.5, fine: 53.2,
  cade: 18.4, bzzt: 28.4, crac: 40.5, crollo: 41.2,
  cuori: [21.2, 31.0, 43.6], falliti: [20.6, 30.4],
};
// temperatura nella stanza (per il termometro e l'effetto caldo)
function temperatura(t) {
  let g = 34 + 1.5 * seg(t, 20.6, 21.6) + 1.5 * seg(t, 30.4, 31.4);
  g += 3 * seg(t, 35.8, 38.2) + 5 * seg(t, T.crac, 44.5);
  return g;
}
const POV = [
  [10.0, 0, 1.65, 3.0, 0, -0.05, 0],
  [11.0, 0, 1.65, 3.0, 0.55, 0.05, 0],
  [11.8, 0, 1.65, 3.0, -0.75, 0.05, 0],
  [12.4, 0, 1.65, 3.0, 0.24, -0.08, 0],
  [14.8, -1.45, 1.65, -0.2, -0.2, -0.52, 0],
  [17.2, -1.45, 1.65, -0.2, -0.2, -0.52, 0],
  [18.4, -1.45, 1.65, -0.2, -0.2, -0.62, 0],
  [19.2, -1.45, 1.65, -0.2, 0.05, -0.85, 0],
  [21.8, -1.45, 1.65, -0.2, 0.05, -0.85, 0],
  [22.8, -1.45, 1.65, 0.1, -1.2, -0.1, 0],
  [23.6, -1.4, 1.65, 0.6, -1.57, 0, 0],
  [24.6, 1.5, 1.65, 0.6, -1.57, 0, 0],
  [25.3, 1.55, 0.85, -0.95, 0, -0.55, 0],
  [28.4, 1.55, 0.85, -0.95, 0, -0.55, 0],
  [28.9, 1.55, 0.6, -0.55, -0.15, -0.3, 0.12],
  [31.6, 1.55, 0.6, -0.55, -0.15, -0.3, 0.12],
  [32.6, 1.55, 1.65, -0.3, 0.5, 0, 0],
  [34.3, 1.4, 1.65, 0.6, 1.2, 0.1, 0],
  [36.0, 0, 1.65, 0.7, 0, 0.36, 0],
  [38.2, 0, 1.65, 0.7, 0, 0.36, 0],
  [39.2, 0, 2.2, -0.2, 0, 0.18, 0],
  [40.5, 0, 2.2, -0.2, 0, 0.18, 0],
  [41.0, 0, 2.15, -0.1, 0, 0.08, 0.05],
  [41.8, 0, 1.0, 0.2, 0.1, 0.95, 0.25],
  [46.0, 0, 1.0, 0.2, 0.1, 0.9, 0.25],
];
const CAMMINI = [[12.4, 14.8], [22.8, 24.6], [32.6, 36.0]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  if (fra(t, 38.2, 39.2)) py += Math.sin(seg(t, 38.2, 39.2) * Math.PI) * .25; // sale sul letto
  if (fra(t, 39.2, 40.5)) py += Math.abs(Math.sin((t - 39.2) * 9)) * .03; // materasso che molleggia
  const sc = impulso(t, T.cade, .6) * .4 + impulso(t, T.bzzt, .9) * .6 + impulso(t, T.crac, .5) * .4 + impulso(t, T.crollo, 1.0) * .9;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: preme l'interruttore tre volte, poi scuote la lampada
  if (fra(t, 15.0, 17.2)) { const c = Math.max(0, Math.sin((t - 15) * Math.PI * 1.4)); dx = .11; dy = -.18 - c * .03; dz = -.6; rx = -.3; }
  if (fra(t, 17.2, T.cade)) { dx = .1 + Math.sin(t * 30) * .03; dy = -.15; dz = -.58; }
  // M2: nastro sulla presa, poi la spina
  if (fra(t, 25.6, 27.2)) { att = 'nastro'; const f = (t - 25.6) * 9; dx = .1 + Math.cos(f) * .03; dy = -.14 + Math.sin(f) * .03; dz = -.58; rx = .2; }
  if (fra(t, 27.4, T.bzzt)) { const k = liscia(seg(t, 27.4, 28.1)); dx = lerp(.13, .1, k); dy = lerp(-.2, -.15, k); dz = lerp(-.45, -.6, k); }
  if (fra(t, T.bzzt, T.bzzt + 1.0)) { dx = .1 + Math.sin(t * 90) * .02; dy = -.15 + Math.cos(t * 70) * .02; dz = -.55; }
  if (fra(t, T.bzzt + 1.0, 31.8)) dy -= .35 * seg(t, T.bzzt + 1, T.bzzt + 1.3) * (1 - seg(t, 31.3, 31.8));
  // M3: telecomando puntato, poi tira l'aletta
  if (fra(t, 34.3, 38.6)) { att = 'telecomando'; const c = fra(t, 35.6, 38.2) ? Math.max(0, Math.sin((t - 35.6) * Math.PI * 2.2)) : 0; dx = .1; dy = -.15 - c * .015; dz = -.48; rx = .45; }
  if (fra(t, 39.4, T.crac)) { const k = liscia(seg(t, 39.4, 39.9)); dx = lerp(.13, .06, k); dy = lerp(-.2, -.02, k); dz = lerp(-.45, -.6, k); rx = .8 * k; if (t > 40.1) dz += .12 * seg(t, 40.1, T.crac); }
  if (fra(t, T.crac, T.nero)) dy -= .4 * seg(t, T.crac, T.crac + .4);
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
  const nero = new THREE.Color(0x1C1C1C), sporco = t >= T.bzzt + .3 ? 1 - seg(t, 33, 38) : 0;
  matMano.color.setHex(0xE0AC80).lerp(nero, .8 * sporco); matManica.color.setHex(C.rosso).lerp(nero, .6 * sporco);
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3();
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  sole.intensity = buioScelta ? 8 : 60; ambiente.intensity = buioScelta ? .2 : .7 + .15 * seg(t, T.crac, 44);
  if (t >= 44.0) { const k = seg(t, 44.0, T.nero); sole.intensity *= 1 - k; ambiente.intensity *= 1 - k; }

  /* M1 – abat-jour: click a vuoto, scossone, cade */
  interruttore.position.y = .05 - ([15.3, 15.95, 16.6].some(c => fra(t, c, c + .2)) ? .01 : 0);
  const scossa = fra(t, 17.2, T.cade) ? Math.sin(t * 28) * .12 : 0;
  if (t < T.cade) { abat.position.set(-1.2, .5, -1.75); abat.rotation.set(scossa, 0, scossa * .6); }
  else { const k = seg(t, T.cade, T.cade + .5); abat.position.set(-1.2 + .15 * k, .5 - .5 * k * k, -1.75 + .35 * k); abat.rotation.set(1.4 * k, .3 * k, .4 * k); }
  lampadinaA.material.emissive.setHex(fra(t, T.cade + .3, T.cade + .45) ? 0xFFFFFF : 0x000000);
  lampadinaA.visible = t < T.cade + .45;

  /* M2 – presa: penzola, nastro, spina, scintille */
  const fissata = t >= 26.8, oscilla = fissata ? 0 : Math.sin(t * 2.2) * .12;
  const pp = fissata ? vA.set(PRESA.x, PRESA.y + .06, PRESA.z + .03) : vA.set(PRESA.x + Math.sin(oscilla) * .05, PRESA.y - .12, PRESA.z + .06);
  presaCorpo.position.copy(pp); presaCorpo.rotation.set(fissata ? 0 : .5, 0, oscilla);
  fili.forEach((f, i) => { f.position.set(PRESA.x - .03 + i * .03, (PRESA.y + .06 + pp.y) / 2, PRESA.z + .03); f.scale.y = fissata ? .2 : 1.5; });
  nastroX.forEach((n, i) => { n.visible = t >= 26.2 + i * .5; n.position.set(PRESA.x, PRESA.y + .06, PRESA.z + .055); n.rotation.z = i ? -.7 : .7; });
  spina.position.set(t >= 28.0 ? PRESA.x : 1.9, t >= 28.0 ? PRESA.y + .06 : .05, t >= 28.0 ? PRESA.z + .08 : -1.5);
  bruciatura.material.opacity = t >= T.bzzt + .2 ? .85 : 0;
  const giraVent = fra(t, T.bzzt, T.bzzt + .7) ? 1 - seg(t, T.bzzt, T.bzzt + .7) : 0;
  pale.rotation.z = t * 20 * giraVent;

  /* M3 – condizionatore: aria calda, aletta strappata, crollo */
  aletta.rotation.x = fra(t, 35.8, T.crac) ? -.6 * seg(t, 35.8, 36.3) + Math.sin(t * 25) * .05 * seg(t, 37, 38) : 0;
  aletta.visible = t < T.crac;
  ledAC.material.color.setHex(t < 35.8 ? 0x2A6A40 : t < T.crac ? (Math.floor(t * 4) % 2 ? 0xFF9933 : 0x553311) : (Math.floor(t * 9) % 2 ? 0xFF3322 : 0x220000));
  alettaVolo.visible = fra(t, T.crac, 44.5);
  if (alettaVolo.visible) { const k = seg(t, T.crac, T.crac + .8); alettaVolo.position.set(.2 * k, AC.y - .18 + Math.sin(k * Math.PI) * .2 - 1.9 * k * k, AC.z + .3 + 1.1 * k); alettaVolo.rotation.set(k * 4, k, k * 2); }
  if (t < T.crollo) { condiz.position.set(AC.x + (fra(t, T.crac, T.crollo) ? Math.sin(t * 60) * .02 : 0), AC.y, AC.z); condiz.rotation.set(0, 0, 0); }
  else { const k = seg(t, T.crollo, T.crollo + .55); condiz.position.set(AC.x, AC.y - (AC.y - .75) * k * k, AC.z + .9 * k); condiz.rotation.set(.9 * k, 0, .15 * k); }

  /* particelle */
  const caldo = [], fumo = [], sc = [], vetro = [], polvere = [], pulv = [];
  // pulviscolo nel fascio di sole
  for (let i = 0; i < 40; i++) pulv.push([1.2 + caso(i) * 1.7, .3 + ((caso(i + 40) + t * .03 * (1 + caso(i + 80))) % 1) * 2.2, .1 + caso(i + 120) * 1.2, .8]);
  // vetri della lampadina dell'abat-jour
  if (fra(t, T.cade + .4, T.cade + 1.6)) for (let i = 0; i < 24; i++) { const k = seg(t, T.cade + .4, T.cade + 1.6), a = caso(i + 300) * 6.28; vetro.push([-1.05 + Math.cos(a) * k * .6, Math.max(.02, .25 + Math.sin(k * Math.PI) * .3 * caso(i) - k * .2), -1.4 + Math.abs(Math.sin(a)) * k * .5]); }
  // scintille e fumo della presa
  if (fra(t, T.bzzt, T.bzzt + 1.0)) for (let i = 0; i < 70; i++) { const k = ((t - T.bzzt) * 2.4 + caso(i)) % 1, a = caso(i + 400) * 6.28, v = .3 + caso(i + 450) * .7; sc.push([PRESA.x + Math.cos(a) * v * k, PRESA.y + .06 + Math.abs(Math.sin(a)) * v * k - k * k * .4, PRESA.z + .05 + Math.abs(Math.cos(a * 1.3)) * v * k, 1 - k]); }
  if (fra(t, T.bzzt + .2, 33)) for (let i = 0; i < 30; i++) { const k = ((t - T.bzzt) * .45 + i / 30) % 1; fumo.push([PRESA.x + (caso(i) - .5) * .2 + k * .2, PRESA.y + .1 + k * 1.2, PRESA.z + .1 + k * .3, (.4 + k) * (1 - seg(t, 32, 33))]); }
  // aria calda dal condizionatore (rossa), poi fumo e polvere al crollo
  if (fra(t, 35.8, T.crollo)) for (let i = 0; i < 160; i++) { const k = ((t - 35.8) * .9 + i / 160) % 1; caldo.push([AC.x + (caso(i) - .5) * 1.2 + Math.sin(t * 3 + i) * .05, AC.y - .25 - k * 1.3, AC.z + .3 + k * 1.6, .8 + k]); }
  if (fra(t, T.crac, 44.5)) for (let i = 0; i < 50; i++) { const k = ((t - T.crac) * .6 + i / 50) % 1; const base = t < T.crollo ? AC : condiz.position; fumo.push([base.x + (caso(i) - .5) * .8, base.y + .2 + k * 1.0, base.z + (caso(i + 9) - .5) * .4, .6 + k]); }
  if (fra(t, T.crac, T.crac + .8)) for (let i = 0; i < 40; i++) { const k = seg(t, T.crac, T.crac + .8), a = caso(i + 600) * 6.28; sc.push([AC.x + Math.cos(a) * k * .8, AC.y - .1 + Math.sin(a) * k * .5, AC.z + .3 + k * .4, 1 - k]); }
  if (fra(t, T.crollo + .5, T.crollo + 2.2)) for (let i = 0; i < 60; i++) { const k = seg(t, T.crollo + .5, T.crollo + 2.2), a = caso(i + 700) * 6.28; polvere.push([Math.cos(a) * k * 1.4, .8 + caso(i) * k * .9, -.9 + Math.abs(Math.sin(a)) * k * 1.4, 1.5 * (1 - k)]); }
  metti(PT.caldo, caldo); metti(PT.fumo, fumo); metti(PT.scintille, sc); metti(PT.vetro, vetro); metti(PT.polvere, polvere); metti(PT.pulviscolo, pulv);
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
  telecomando: { m: ['..WWWW..', '..WRRW..', '..WWWW..', '..WKKW..', '..WKKW..', '..WWWW..', '..WKWW..', '..WWWW..'], c: { W: '#F4F4EE', R: '#C33222', K: '#333333' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'telecomando', null, null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', telecomando: 'Telecomando' };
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
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 300, 900, 600, 80); testo('MAPPA: LA CAMERA', 32, W / 2, 955, '#ffffff', 'center');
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
  // caldo: velo arancione che cresce con la temperatura, alla fine tutto bianco-arancio
  { const c = seg(temperatura(t), 35, 46); if (t >= T.pov) { x.fillStyle = `rgba(255,140,40,${.03 + .18 * c})`; x.fillRect(0, 0, W, H); } }
  if (fra(t, T.crollo + .6, T.over)) { x.fillStyle = `rgba(255,236,200,${.9 * seg(t, 42.2, 44.0)})`; x.fillRect(0, 0, W, H); }
  if (t < T.nero) {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
    const perse = T.cuori.filter(c => t >= c).length;
    for (let i = 0; i < 3; i++) { const viva = i < 3 - perse, appena = fra(t, T.cuori[2 - i], T.cuori[2 - i] + .9); if (appena && Math.floor(t * 10) % 2) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, viva ? '#E8352A' : '#4a4a4a'); }
    x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
    // termometro
    { const g = temperatura(t), c = seg(g, 34, 45), col = `rgb(255,${Math.round(210 - 160 * c)},${Math.round(90 - 70 * c)})`, lamp = g > 40 && Math.floor(t * 4) % 2;
      x.fillStyle = 'rgba(20,20,20,.75)'; x.fillRect(W / 2 - 135, 136, 270, 80);
      sprite(['.WW.', 'W..W', 'W..W', 'W.RW', 'WRRW', 'WRRW', 'RRRR', 'RRRR'], W / 2 - 115, 140, 9, { W: '#ffffff', R: col });
      const s = String(Math.round(g)); testo(s, 42, W / 2 - 45, 198, lamp ? '#ffffff' : col); x.fillStyle = lamp ? '#ffffff' : col; x.fillRect(W / 2 - 45 + s.length * 42 + 4, 158, 11, 11); testo('C', 42, W / 2 - 45 + s.length * 42 + 20, 198, lamp ? '#ffffff' : col); }
    const sel = fra(t, 25.6, 27.2) ? 0 : fra(t, 34.3, 38.6) ? 1 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Accendi la lampada'], [T.m2, 'Ripara la presa'], [T.m3, 'Rinfresca la stanza']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    if (fra(t, 10.8, 14.2)) testo('CHE CALDO...', 32, W / 2, 660, '#FFD9A0', 'center');
    [15.3, 15.95, 16.6].forEach(c => botto('CLICK', c, .5, '#ffffff'));
    if (fra(t, 17.2, T.cade)) testo('E DAI!', 36, W / 2, 660, '#ffffff', 'center');
    botto('CRASH!', T.cade + .3);
    if (fra(t, 25.4, 26.0)) testo('PENZOLA...', 30, W / 2, 660, '#ffffff', 'center');
    botto('BZZZT!', T.bzzt, 1.0);
    for (let c = 35.6; c < 38.2; c += .45) botto('BIP! 16', c, .4, '#BFE6FF');
    if (fra(t, 37.2, 38.2)) testo('...ARIA CALDA?!', 34, W / 2, 760, '#FF8A4A', 'center');
    if (fra(t, 38.3, 39.3)) testo('SALGO SUL LETTO', 30, W / 2, 660, '#ffffff', 'center');
    botto('CRAC!', T.crac, .7);
    if (fra(t, T.crollo, 43.4) && Math.floor(t * 4) % 2 === 0) testo('! SURRISCALDAMENTO !', 32, W / 2, 660, '#FF5A45', 'center');
    T.falliti.forEach(t0 => {
      if (!fra(t, t0, t0 + 2.2)) return;
      const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
      x.save(); x.globalAlpha = u; x.translate(W / 2, 880); x.rotate(-.06); x.scale(sc, sc);
      x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
      testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center'); x.restore(); x.globalAlpha = 1;
    });
  }
  T.cuori.forEach(c => { const d = impulso(t, c, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  if (t >= 44.0) { x.fillStyle = `rgba(0,0,0,${seg(t, 44.0, T.nero)})`; x.fillRect(0, 0, W, H); }
  if (t >= T.over && t < T.fine) {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    x.globalAlpha = liscia(seg(t, T.over, T.over + .8)); testo('GAME OVER', 96, W / 2, 760, '#E8352A', 'center'); testo('Hai finito le vite.', 32, W / 2, 850, '#ffffff', 'center');
    for (let i = 0; i < 3; i++) sprite(CUORE, W / 2 - 150 + i * 100, 920, 12, '#4a4a4a');
    x.globalAlpha = 1;
    if (t >= T.menu) {
      const scelta = t >= 50.2 ? 1 : 0, premuto = fra(t, 51.4, 52.4);
      ['Riprova da solo', 'Chiama SEPROC'].forEach((v, i) => {
        const Y = 1120 + i * 150, on = i === scelta;
        x.fillStyle = on ? (premuto && Math.floor(t * 8) % 2 ? '#5E8C4E' : '#44513F') : 'rgba(40,40,40,.9)'; x.fillRect(170, Y, W - 340, 116);
        x.strokeStyle = on ? '#FFE27A' : '#666'; x.lineWidth = 6; x.strokeRect(170, Y, W - 340, 116);
        testo(v, 38, W / 2, Y + 76, on ? '#ffffff' : '#999999', 'center'); if (on) testo('>', 44, 205, Y + 78, '#FFE27A');
      });
    }
  }
  if (t >= 52.4) { const f = t < T.fine ? seg(t, 52.4, T.fine) : 1 - seg(t, T.fine, T.fine + .5); if (t >= T.fine) finale(t); x.fillStyle = `rgba(255,255,255,${f})`; x.fillRect(0, 0, W, H); }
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(1.3, 1.1, -0.6); cam.fov = 72; cam.updateProjectionMatrix(); }
  else if (t < T.pov) { sceltaPersonaggio(t); vm.visible = false; }
  else { const v = pov(t); cam.position.set(v.px, v.py, v.pz); cam.rotation.set(v.pitch, v.yaw, v.roll, 'YXZ'); cam.fov = 66; cam.updateProjectionMatrix(); vistaPrimaPersona(t); }
  cam.updateMatrixWorld(true);
  mondo(t);
  renderer.render(scena, cam);
  x.imageSmoothingEnabled = false;
  // effetto caldo: l'immagine ondeggia a strisce, sempre di più col caldo
  const amp = t < T.pov ? 0 : 2 + 22 * seg(temperatura(t), 35, 46);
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
