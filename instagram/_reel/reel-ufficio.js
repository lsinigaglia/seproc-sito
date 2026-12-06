// SEPROC – "La stanza dei guasti" · MAPPA: L'UFFICIO
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 59, FILE = 'reel-ufficio.mp4';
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
  moquette: pix(16, 16, x => { rumore(x, 16, 16, [78, 84, 96], 14, 1); x.fillStyle = 'rgba(20,24,32,.45)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 8, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(8, 0, 1, 16); }),
  muro: pix(16, 16, x => { rumore(x, 16, 16, [198, 196, 186], 9, 2); }),
  pannelli: pix(16, 16, x => { rumore(x, 16, 16, [214, 214, 208], 8, 4); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); }, [6, 6]),
  citta: pix(16, 16, x => { for (let j = 0; j < 16; j++) { x.fillStyle = `rgb(${14 + j * 2},${20 + j * 2},${44 + j * 3})`; x.fillRect(0, j, 16, 1); } x.fillStyle = '#EAF2FF'; [[2, 1], [9, 2], [14, 1]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
    [[0, 7, 4], [4, 10, 3], [7, 5, 4], [11, 9, 5]].forEach(([a, y, w], k) => { x.fillStyle = '#10141C'; x.fillRect(a, y, w, 16 - y); x.fillStyle = '#FFD86A'; for (let j = y + 1; j < 15; j += 2) for (let i = a + 1; i < a + w - 1; i += 2) if (caso(k * 50 + i * 7 + j) > .45) x.fillRect(i, j, 1, 1); }); }),
  desktop: pix(16, 10, x => { x.fillStyle = '#2D6FB0'; x.fillRect(0, 0, 16, 10); x.fillStyle = '#F4F4EE'; x.fillRect(4, 2, 9, 5); x.fillStyle = '#44513F'; x.fillRect(4, 2, 9, 1); x.fillStyle = '#9AA3A8'; x.fillRect(5, 4, 6, 1); x.fillRect(5, 5, 4, 1);
    x.fillStyle = '#FFD24D'; x.fillRect(1, 1, 2, 1); x.fillRect(1, 3, 2, 1); x.fillRect(1, 5, 2, 1); x.fillStyle = '#1A1A1A'; x.fillRect(0, 9, 16, 1); x.fillStyle = '#5BD08B'; x.fillRect(0, 9, 2, 1); }),
  lavagna: pix(16, 10, x => { x.fillStyle = '#F2F2EE'; x.fillRect(0, 0, 16, 10); x.fillStyle = '#3B6FB6'; x.fillRect(2, 2, 6, 1); x.fillRect(2, 4, 4, 1); x.fillStyle = '#C33222'; x.fillRect(10, 2, 1, 5); x.fillRect(12, 4, 1, 3); x.fillRect(14, 3, 1, 4); x.fillStyle = '#44513F'; x.fillRect(9, 7, 6, 1); x.fillRect(2, 6, 5, 1); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: ufficio di sera ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0x9FB0C8, 0x1A1C22, .16); scena.add(ambiente);
const luna = new THREE.PointLight(0x8FA6D0, .9, 4, 1.6); luna.position.set(-2.5, 1.8, 0.2); scena.add(luna);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), legno: lam(0xB89468), legnoScuro: lam(0x6E4E30), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), grigio: lam(0x8A8F92), nero: lam(0x1E1F22), plastica: lam(0xD8D8D2) };

// ufficio: x -3..3, z -2..4, altezza 3.2
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.moquette.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.pannelli })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  const parete = (w, x, z, ry) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), lam(0xffffff, { map: tm })); b.position.set(x, 1.6, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2); parete(6, 0, 4, Math.PI);
  // finestra sulla città di sera (parete sinistra)
  const f = new THREE.Group(); f.position.set(-2.97, 1.7, 0.2); f.rotation.y = Math.PI / 2; scena.add(f);
  const vetro = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: TEX.citta })); vetro.position.z = .01; f.add(vetro);
  [[1.8, .1, 0, .65], [1.8, .1, 0, -.65], [.1, 1.4, -.85, 0], [.1, 1.4, .85, 0], [.06, 1.2, 0, 0]].forEach(([a, b, px, py]) => cubo(a, b, .1, M.grigio, px, py, .04, f));
  // scrivania con computer
  cubo(2.2, .05, .8, M.legno, -0.5, .74, -1.55); [-1.55, .55].forEach(lx => cubo(.05, .72, .75, M.grigio, lx, .36, -1.55));
  cubo(.45, .03, .15, M.nero, -0.8, .78, -1.28); cubo(.08, .03, .12, M.nero, -0.4, .78, -1.28);
  cubo(.06, .2, .06, M.nero, -0.8, .86, -1.72); cubo(.25, .02, .18, M.nero, -0.8, .77, -1.72);
  cubo(.74, .48, .04, M.nero, -0.8, 1.18, -1.72);
  // mobiletto con stampante, cassettiera, pianta, lavagna, sedia, boccione
  cubo(.6, .7, .6, M.grigio, 1.05, .35, -1.6); cubo(.5, .22, .4, M.plastica, 1.05, .81, -1.6); cubo(.3, .02, .2, M.bianco, 1.05, .93, -1.55);
  cubo(.6, 1.3, .6, M.grigio, 2.55, .65, -1.6); [.35, .75, 1.15].forEach(y => cubo(.3, .04, .02, M.plastica, 2.55, y, -1.29));
  cubo(.35, .35, .35, M.legnoScuro, 2.55, .18, 1.3); [[0, .55, 0, .5], [.12, .85, .08, .35], [-.1, 1.05, -.05, .28]].forEach(([a, y, b, w]) => cubo(w, .3, w, lam(0x2F6A3A), 2.55 + a, y, 1.3 + b));
  const lv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), lam(0xffffff, { map: TEX.lavagna })); lv.position.set(2.97, 1.55, 0.4); lv.rotation.y = -Math.PI / 2; scena.add(lv);
  cubo(.04, 1.08, 1.68, M.grigio, 2.99, 1.55, 0.4);
  cubo(.5, .08, .5, M.nero, 0.75, .48, -0.75); cubo(.5, .55, .06, M.nero, 0.75, .8, -0.98); cubo(.06, .44, .06, M.grigio, 0.75, .22, -0.75); cubo(.5, .04, .06, M.grigio, 0.75, .03, -0.75);
  cubo(.35, .9, .35, M.bianco, -2.5, .45, 2.8); cubo(.28, .4, .28, lam(0x7CB8E8, { transparent: true, opacity: .8 }), -2.5, 1.1, 2.8);
}

/* ---------- plafoniera al neon che sfarfalla ---------- */
const PLAF = new THREE.Vector3(0.6, 3.13, 0.8); // cardine (lato destro)
const plafPiv = new THREE.Group(); plafPiv.position.copy(PLAF); scena.add(plafPiv);
cubo(1.2, .06, .5, M.bianco, -0.6, 0, 0, plafPiv).castShadow = false;
const diffusore = cubo(1.1, .02, .42, new THREE.MeshBasicMaterial({ color: 0xF4FAFF }), -0.6, -.035, 0, plafPiv); diffusore.castShadow = false;
const plaf = new THREE.PointLight(0xE8F4FF, 6, 10, 1.3); plaf.position.set(-0.6, -.3, 0); plaf.castShadow = true; plaf.shadow.mapSize.set(512, 512); plafPiv.add(plaf);
const plafCapo = new THREE.Object3D(); plafCapo.position.set(-1.2, 0, 0); plafPiv.add(plafCapo);
const filo = cubo(.02, .6, .02, M.nero, 0, 0, 0); filo.visible = false; filo.castShadow = false;

/* ---------- monitor, macchinetta del caffè e presa a muro ---------- */
const schermo = new THREE.Mesh(new THREE.PlaneGeometry(.66, .4), new THREE.MeshBasicMaterial({ map: TEX.desktop })); schermo.position.set(-0.8, 1.18, -1.698); scena.add(schermo);
const monLuce = new THREE.PointLight(0x7FB0FF, 1.6, 3, 1.5); monLuce.position.set(-0.8, 1.15, -1.4); scena.add(monLuce);
cubo(.26, .36, .28, M.nero, 0.3, .94, -1.62); cubo(.2, .04, .12, M.grigio, 0.3, .79, -1.45); cubo(.07, .08, .07, M.bianco, 0.3, .85, -1.43);
const ledCaffe = cubo(.04, .04, .01, new THREE.MeshBasicMaterial({ color: 0x330000 }), 0.38, 1.06, -1.475);
const PRESA = new THREE.Vector3(-0.2, 1.0, -1.97);
cubo(.56, .17, .03, M.bianco, PRESA.x, PRESA.y, -1.985); [-.14, 0, .14].forEach(o => { cubo(.03, .07, .01, M.nero, PRESA.x + o - .025, PRESA.y, -1.968); cubo(.03, .07, .01, M.nero, PRESA.x + o + .025, PRESA.y, -1.968); });

/* ---------- termosifone che perde, sotto la finestra ---------- */
for (let i = 0; i < 9; i++) cubo(.18, .75, .12, lam(0xE6E6E0), -2.88, .52, -0.36 + i * .14);
const GIUNTO = new THREE.Vector3(-2.8, .2, 0.9);
cubo(.06, .06, .3, M.grigio, -2.86, .2, 0.8); cubo(.06, .22, .06, M.grigio, -2.8, .1, 0.9);
cubo(.1, .1, .1, M.ottone, GIUNTO.x, GIUNTO.y, GIUNTO.z);
const nastroT = cubo(.14, .14, .14, lam(0xA8A8A8), GIUNTO.x, GIUNTO.y, GIUNTO.z); nastroT.castShadow = false;
const pozza = cubo(1, .015, 1, lam(C.acqua, { transparent: true, opacity: .8 }), -2.45, .012, 0.9); pozza.castShadow = false;

/* ---------- condizionatore sopra la scrivania ---------- */
const AC = new THREE.Vector3(-0.6, 2.55, -1.83);
cubo(1.0, .32, .24, M.bianco, AC.x, AC.y, AC.z);
cubo(.9, .24, .02, lam(0x2A2C30), AC.x, AC.y, AC.z + .121).castShadow = false;
const filtro = cubo(.8, .18, .015, lam(0x9A9284), AC.x, AC.y + .01, AC.z + .13); filtro.castShadow = false;
const aletta = cubo(.9, .04, .06, M.plastica, AC.x, AC.y - .18, AC.z + .06);
const pannPiv = new THREE.Group(); scena.add(pannPiv);
cubo(1.0, .3, .03, lam(0xF7F7F2), 0, .15, 0, pannPiv);
cubo(.12, .04, .01, new THREE.MeshBasicMaterial({ color: 0x55E08A }), .36, .25, .016, pannPiv);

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
  scopa: (() => { const g = new THREE.Group(); cubo(.035, .035, 2.6, lam(0x8A5A2E), 0, 0, -1.1, g); cubo(.36, .07, .12, M.rosso, 0, 0, -2.42, g); cubo(.34, .12, .1, lam(0xE0B84A), 0, -.09, -2.42, g); return g; })(),
  chiave: (() => { const g = new THREE.Group(); cubo(.04, .32, .04, M.ottone, 0, .12, 0, g); cubo(.12, .05, .04, M.ottone, 0, .3, 0, g); cubo(.03, .06, .04, M.ottone, -.05, .34, 0, g); cubo(.03, .06, .04, M.ottone, .05, .34, 0, g); return g; })(),
  nastro: (() => { const g = new THREE.Group(); cubo(.16, .16, .06, lam(0xA8A8A8), 0, .06, 0, g); cubo(.07, .07, .07, lam(0x4A3A2A), 0, .06, 0, g); return g; })(),
  spina: (() => { const g = new THREE.Group(); cubo(.08, .08, .11, M.bianco, 0, .04, -.02, g); cubo(.012, .012, .06, M.grigio, -.02, .04, -.1, g); cubo(.012, .012, .06, M.grigio, .02, .04, -.1, g); cubo(.02, .02, .2, lam(0x222222), 0, .04, .12, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { acqua: pool(240, C.acqua, .045, .85), vapore: pool(60, 0xE8EEF2, .08, .5), caldo: pool(90, 0xCFEAFF, .1, .4), polvere: pool(220, 0xB0A898, .13, .6), scintille: pool(90, 0xFFE27A, .04), fumo: pool(40, 0x3A3A3A, .12, .8) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 44.6, over: 45.1, menu: 47.6, fine: 52.3,
  toc: [16.2, 16.9], crac: 17.6,
  plic: [23.4, 24.3, 25.2], nastro: [25.8, 26.6], gonfia: 27.8, splash: 29.4,
  soffio: 35.4, chiave: 37.0, tira: 38.0, cric: [38.6, 39.5], cade: 40.2, sbam: 40.8, etciu: 42.0, bzzt2: 43.2, buio: 44.0,
  cuori: [21.2, 31.0, 44.0], falliti: [20.6, 30.4],
};
const POV = [
  [10.0, 0, 1.65, 3.0, 0, -0.05, 0],
  [11.0, 0, 1.65, 3.0, 0.6, 0.0, 0],
  [11.8, 0, 1.65, 3.0, -0.8, 0.05, 0],
  [12.4, 0, 1.65, 3.0, 0.0, 0.1, 0],
  [14.4, 0.05, 1.65, 2.25, 0.0, 0.78, 0],
  [17.6, 0.05, 1.65, 2.25, 0.0, 0.78, 0],
  [18.2, 0.1, 1.6, 2.4, 0.05, 0.6, 0.06],
  [21.8, 0.1, 1.6, 2.4, 0.05, 0.6, 0.06],
  [22.8, 0.0, 1.65, 2.2, 0.3, 0.0, 0],
  [25.2, -1.65, 1.65, 0.75, 1.68, -0.86, 0],
  [29.4, -1.65, 1.65, 0.75, 1.68, -0.86, 0],
  [29.9, -1.45, 1.6, 0.8, 1.62, -0.45, 0.08],
  [31.8, -1.45, 1.6, 0.8, 1.62, -0.45, 0.08],
  [32.6, -0.8, 1.65, 0.2, 0.5, 0.1, 0],
  [34.6, -0.55, 1.65, 0.0, 0.0, 0.42, 0],
  [36.4, -0.55, 1.65, -0.25, 0.0, 0.48, 0],
  [40.2, -0.55, 1.65, -0.25, 0.0, 0.48, 0],
  [41.0, -0.55, 1.6, 0.05, 0.0, -0.3, 0],
  [42.6, -0.55, 1.6, 0.1, 0.0, -0.25, 0.04],
  [43.2, -0.55, 1.6, 0.1, 0.0, 0.38, 0.04],
  [50.0, -0.55, 1.6, 0.1, 0.0, 0.38, 0.04],
];
const CAMMINI = [[12.4, 14.4], [22.8, 25.2], [32.6, 34.6]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  const sc = impulso(t, T.crac, .8) * .5 + impulso(t, T.splash, .9) * .7 + impulso(t, T.sbam, .6) * .6 + impulso(t, T.etciu, .5) * .7 + impulso(t, T.bzzt2, .9) * .5 + T.toc.reduce((m, c) => m + impulso(t, c, .25) * .2, 0);
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  if (fra(t, T.etciu - .6, T.etciu + .8)) py += Math.abs(Math.sin((t - T.etciu) * 14)) * .02 * (1 - seg(t, T.etciu + .4, T.etciu + .8)); // tosse
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, ry = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: colpetti alla plafoniera con la scopa
  if (fra(t, 15.0, T.crac + .3)) {
    att = 'scopa'; const k = liscia(seg(t, 15.0, 15.5)); dx = .15; dy = lerp(-.4, -.24, k); dz = -.4; rx = .16 * k; ry = .1;
    [...T.toc, T.crac].forEach((c, i) => { if (fra(t, c - .3, c + .15)) dz -= Math.sin(seg(t, c - .3, c + .15) * Math.PI) * (i === 2 ? .3 : .16); });
  }
  if (fra(t, T.crac + .3, 21.6)) dy -= .35 * seg(t, T.crac + .3, T.crac + .6) * (1 - seg(t, 21.2, 21.6));
  // M2: fascia il raccordo del termosifone con il nastro
  if (fra(t, T.nastro[0] - .4, T.nastro[1] + .8)) { att = 'nastro'; const k = liscia(seg(t, T.nastro[0] - .4, T.nastro[0])), w = (t - T.nastro[0]) * 7; dx = .1 + Math.sin(w) * .05 * k; dy = -.24 + Math.cos(w) * .04 * k; dz = lerp(-.45, -.62, k); rz = Math.sin(w) * .3 * k; }
  if (fra(t, T.splash, 31.6)) { dx = .09; dy = lerp(-.2, -.13, seg(t, T.splash, T.splash + .3)) * (1 - seg(t, 31.2, 31.6)) - .2 * seg(t, 31.2, 31.6); dz = -.4; } // si ripara la faccia
  // M3: fa leva sul pannello del condizionatore con la chiave
  if (fra(t, T.chiave, T.cade)) { att = 'chiave'; const k = liscia(seg(t, T.chiave, T.chiave + .6)); dx = .08; dy = lerp(-.2, -.1, k); dz = lerp(-.45, -.62, k); rx = .5 * k; rz = fra(t, T.tira, T.cade) ? Math.sin((t - T.tira) * 6) * .25 : 0; }
  if (fra(t, T.etciu - .4, T.etciu + .8)) { const k = Math.sin(seg(t, T.etciu - .4, T.etciu + .8) * Math.PI); dx = lerp(.13, .02, k); dy = lerp(-.2, -.1, k); dz = lerp(-.45, -.3, k); } // la mano davanti alla bocca
  if (fra(t, T.bzzt2, T.bzzt2 + .5)) { dx = .1 + Math.sin(t * 90) * .02; dy = -.18 + Math.cos(t * 70) * .02; }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, ry, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
  const nero = new THREE.Color(0x1C1C1C), sporco = 0;
  matMano.color.setHex(0xE0AC80).lerp(nero, sporco); matManica.color.setHex(C.rosso).lerp(nero, sporco * .7);
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3();
function sfarfallio(t) { const c = t % 2.7; return c < .5 ? (Math.sin(c * 60) * Math.sin(c * 17) > 0 ? 1 : .25) : 1; }
function sfarfallioForte(t) { const c = t % 1.3; return c < .65 ? (Math.sin(c * 70) * Math.sin(c * 23) > 0 ? 1 : .12) : 1; }
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  const corrente = t < T.buio;
  const fl = t < T.crac ? sfarfallio(t) : sfarfallioForte(t);
  plaf.intensity = buioScelta ? 1.2 : (corrente ? 6 * fl : 0);
  diffusore.material.color.setHex(corrente && (buioScelta || fl > .6) ? 0xF4FAFF : 0x4A4F56);
  ambiente.intensity = buioScelta ? .22 : (corrente ? .16 : .03);
  luna.intensity = .9;

  /* M1 – la plafoniera si stacca da un lato e penzola */
  const dt = t - T.crac;
  plafPiv.rotation.z = t < T.crac ? T.toc.reduce((m, c) => m + impulso(t, c + .05, .3) * .04, 0) : 1.15 * liscia(seg(t, T.crac, T.crac + .25)) + (dt > .25 ? Math.sin(dt * 5) * .2 * Math.exp(-dt * .5) + Math.sin(t * 2.1) * .03 : 0);
  plafCapo.getWorldPosition(vA); filo.visible = t >= T.crac; filo.position.set(vA.x, (vA.y + 3.2) / 2, vA.z); filo.scale.y = Math.max(.05, (3.2 - vA.y) / .6);

  /* M2 – il termosifone gocciola, il nastro si gonfia e scoppia */
  const pcOn = corrente;
  schermo.material.color.setHex(pcOn ? 0xffffff : 0x050608); monLuce.intensity = pcOn ? 1.6 : 0;
  const nt = t >= T.nastro[0] && t < T.splash; nastroT.visible = nt;
  const gf = 1 + 1.4 * liscia(seg(t, T.gonfia, T.splash)) + (fra(t, T.gonfia + .6, T.splash) ? Math.sin(t * 30) * .08 : 0);
  nastroT.scale.set(nt && t >= T.nastro[1] ? 1.15 * gf : 1, nt && t >= T.nastro[1] ? 1.15 * gf : 1, nt && t >= T.nastro[1] ? 1.15 * gf : 1);
  const pz = .35 + .3 * seg(t, T.m2, T.nastro[0]) + 1.2 * liscia(seg(t, T.splash, 32)); pozza.scale.set(pz, 1, pz * 1.2); pozza.visible = t >= T.pov;

  /* M3 – condizionatore: soffia aria gelata invece di scaldare, il pannello viene giù, polvere, BZZZT, salvavita */
  aletta.rotation.x = t >= T.pov && t < T.buio ? -.5 - .3 * impulso(t, T.soffio, 1.2) : 0;
  const tira = .55 * liscia(seg(t, T.tira, T.cade)) + (fra(t, T.tira, T.cade) ? Math.sin((t - T.tira) * 6) * .05 : 0);
  if (t < T.cade) { pannPiv.position.set(AC.x, AC.y - .16, AC.z + .135 + tira * .05); pannPiv.rotation.set(tira, 0, 0); }
  else { const k = seg(t, T.cade, T.sbam), r = impulso(t, T.sbam, .25); pannPiv.position.set(AC.x + .05 * k, lerp(AC.y - .16, .8, k * k) + r * .04, lerp(AC.z + .16, -1.5, k)); pannPiv.rotation.set(lerp(tira, Math.PI / 2, k), 0, .08 * k); }

  /* particelle */
  const acqua = [], vapore = [], caldo = [], polvere = [], sc = [], fumo = [];
  // aria bollente dal condizionatore verso il giocatore
  if (fra(t, T.m3, T.cade)) { const forte = 1 + impulso(t, T.soffio, 1.2) * 1.5; for (let i = 0; i < 60 * Math.min(1, forte); i++) { const k = ((t * .9) + i / 60) % 1; caldo.push([AC.x + (caso(i) - .5) * .9, AC.y - .2 - k * .9, AC.z + .2 + k * 1.3 * forte, (.4 + k * 1.2) * (1 - k)]); } }
  // la plafoniera che si stacca: scintille dal capo libero
  if (fra(t, T.crac, T.crac + .9)) { plafCapo.getWorldPosition(vA); for (let i = 0; i < 40; i++) { const k = ((t - T.crac) * 2.2 + caso(i)) % 1, a = caso(i + 300) * 6.28, v = .3 + caso(i + 350) * .5; sc.push([vA.x + Math.cos(a) * v * k, vA.y + .1 - k * k * 1.2, vA.z + Math.sin(a) * v * k, 1 - k]); } }
  // gocce dal raccordo del termosifone, poi lo scoppio verso il giocatore
  if (t >= T.pov && t < T.nastro[0]) for (let i = 0; i < 3; i++) { const k = ((t * 1.1) + i / 3) % 1; acqua.push([GIUNTO.x + .03, GIUNTO.y - .05 - k * k * .2, GIUNTO.z, 1]); }
  if (fra(t, T.splash, 32.2)) for (let i = 0; i < 200; i++) {
    const vita = .7, nasc = T.splash + (i / 200) * vita; if (t < nasc) continue; const a = (t - nasc) % vita, f = 1 - seg(t, 31.4, 32.2);
    acqua.push([GIUNTO.x + a * 2.1 * (.7 + caso(i) * .5), Math.max(.02, GIUNTO.y + a * 3.6 * (.7 + caso(i + 3) * .5) - a * a * 4.9), GIUNTO.z + (caso(i + 6) - .5) * a * 1.4, f]);
    if (i % 4 === 0) vapore.push([GIUNTO.x + a * 1.2, GIUNTO.y + a * 1.6, GIUNTO.z + (caso(i + 8) - .5) * a, (.6 + a * 2) * f]);
  }
  // nuvola di polvere: dal pannello caduto e dal condizionatore aperto
  if (t >= T.sbam - .1 && t < T.nero) for (let i = 0; i < 200; i++) {
    const vita = 1.8, nasc = T.sbam + .15 + (i / 200) * 2.2; if (t < nasc) continue; const a = (t - nasc) % vita / vita, alto = i % 3 === 0;
    const ox = alto ? AC.x : -0.55, oy = alto ? AC.y - .1 : .85, oz = alto ? AC.z + .2 : -1.35;
    polvere.push([ox + (caso(i) - .5) * (.4 + a * 1.6), oy + (alto ? -a * .5 : a * .9) + (caso(i + 7) - .5) * a * .6, oz + a * (.6 + caso(i + 9) * 1.0), (.6 + a * 2.2) * (1 - a * .6)]);
  }
  // dentro il condizionatore: BZZZT
  if (fra(t, T.bzzt2, T.buio + .2)) for (let i = 0; i < 70; i++) { const k = ((t - T.bzzt2) * 2.6 + caso(i)) % 1, a = caso(i + 600) * 6.28, v = .3 + caso(i + 650) * .6; sc.push([AC.x + Math.cos(a) * v * k, AC.y + Math.sin(a) * v * k * .6 - k * k * .5, AC.z + .15 + caso(i + 700) * v * k, 1 - k]); }
  metti(PT.acqua, acqua); metti(PT.vapore, vapore); metti(PT.caldo, caldo); metti(PT.polvere, polvere); metti(PT.scintille, sc); metti(PT.fumo, fumo);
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
  scopa: { m: ['.......B', '......B.', '.....B..', '....B...', '..RRR...', '.YYYY...', 'YYYY....', 'YYY.....'], c: { B: '#8A5A2E', R: '#C33222', Y: '#E0B84A' } },
  chiave: { m: ['.O....O.', '.OO..OO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...', '...OO...'], c: { O: '#C9A15A' } },
  spina: { m: ['..G..G..', '..G..G..', '.WWWWWW.', '.WWWWWW.', '.WWWWWW.', '..WWWW..', '...KK...', '...KK...'], c: { G: '#9AA3A8', W: '#F4F4EE', K: '#222222' } },
  telecomando: { m: ['..WWWW..', '..WRRW..', '..WWWW..', '..WKKW..', '..WKKW..', '..WWWW..', '..WKWW..', '..WWWW..'], c: { W: '#F4F4EE', R: '#C33222', K: '#333333' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'scopa', 'chiave', null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', scopa: 'Scopa', chiave: 'Chiave inglese', spina: 'Spina' };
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
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 300, 900, 600, 80); testo("MAPPA: L'UFFICIO", 32, W / 2, 955, '#ffffff', 'center');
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
  if (fra(t, T.splash + .15, 32.6)) gocceSchermo(28, 900, 1 - seg(t, 31.6, 32.6)); // schizzi sullo schermo
  // polvere sullo schermo dopo che cade il pannello
  if (fra(t, T.sbam, T.nero)) { const p = .4 * seg(t, T.sbam + .3, T.sbam + 1.0) * (1 - .45 * seg(t, T.etciu + .4, T.bzzt2 + .4)); x.fillStyle = `rgba(150,140,124,${p})`; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const X = caso(i * 5 + 1) * W, Y = (caso(i * 5 + 2) * H + (t - T.sbam) * 40 * (1 + caso(i))) % H, q = 12 + Math.round(caso(i * 5 + 3) * 3) * 6; x.fillStyle = `rgba(190,180,160,${p})`; x.fillRect(Math.round(X / 6) * 6, Math.round(Y / 6) * 6, q, q); } }
  if (t < T.nero) {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
    const perse = T.cuori.filter(c => t >= c).length;
    for (let i = 0; i < 3; i++) { const viva = i < 3 - perse, appena = fra(t, T.cuori[2 - i], T.cuori[2 - i] + .9); if (appena && Math.floor(t * 10) % 2) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, viva ? '#E8352A' : '#4a4a4a'); }
    x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
    const sel = fra(t, 15.0, T.crac + .3) ? 1 : fra(t, T.nastro[0] - .4, T.nastro[1] + .8) ? 0 : fra(t, T.chiave, T.cade) ? 2 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Sistema la plafoniera'], [T.m2, 'Ripara il termosifone'], [T.m3, 'Riscalda l\'ufficio']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    T.toc.forEach(c => botto('TOC', c, .5, '#ffffff'));
    botto('CRAC!', T.crac, 1.0);
    T.plic.forEach(c => botto('PLIC', c, .5, '#9FD0F0'));
    T.nastro.forEach(c => botto('SCRITCH', c, .6, '#ffffff'));
    botto('SPLASH!', T.splash, 1.0, '#9FD0F0');
    botto('FIUUUU', T.soffio, 1.2, '#BFE6FF');
    T.cric.forEach(c => botto('CRIC', c, .6, '#ffffff'));
    botto('SBAM!', T.sbam, .9);
    botto("ETCIU'!", T.etciu, .9, '#ffffff');
    botto('BZZZT!', T.bzzt2, .5);
    T.falliti.forEach(t0 => {
      if (!fra(t, t0, t0 + 2.2)) return;
      const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
      x.save(); x.globalAlpha = u; x.translate(W / 2, 880); x.rotate(-.06); x.scale(sc, sc);
      x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
      testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center'); x.restore(); x.globalAlpha = 1;
    });
  }
  T.cuori.forEach(c => { const d = impulso(t, c, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  if (fra(t, T.buio, T.nero)) { const k = 1 + impulso(t, T.buio, .3) * .6; x.save(); x.translate(W / 2, 660); x.scale(k, k); testo('CLACK!', 58, 0, 0, '#FFE27A', 'center'); x.restore(); }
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(-0.4, 1.5, -1.5); cam.fov = 72; cam.updateProjectionMatrix(); }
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
