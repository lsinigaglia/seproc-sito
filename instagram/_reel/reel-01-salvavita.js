// SEPROC – short 01/B "Il salvavita" (30 s): ricavato dal reel 01, solo il compito del salvavita (la caldaia qui è intatta). Musica ed effetti, niente voce.
// 1080×1920, 30 fps, 59 s. Tutto è calcolato dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 30;
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x6FB4E0 };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', ottoneChiaro: '#D9BF87', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(7); const CASO = Array.from({ length: 4096 }, () => R());
const caso = i => CASO[((i % 4096) + 4096) % 4096];
const impulso = (t, t0, durata) => t >= t0 && t < t0 + durata ? 1 - (t - t0) / durata : 0;

/* ---------- texture a pixel ---------- */
function pix(w, h, disegna, rip) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  if (rip) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rip); }
  return t;
}
function rumore(x, w, h, base, v, seme) { const r = rng(seme); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = (r() - .5) * v; x.fillStyle = `rgb(${base[0] + k},${base[1] + k},${base[2] + k})`; x.fillRect(i, j, 1, 1); } }
const TEX = {
  pavimento: pix(16, 16, x => { rumore(x, 16, 16, [150, 108, 72], 18, 1); x.fillStyle = 'rgba(60,35,18,.55)'; for (let j = 0; j < 16; j += 4) x.fillRect(0, j, 16, 1); x.fillRect(5, 0, 1, 4); x.fillRect(12, 4, 1, 4); x.fillRect(2, 8, 1, 4); x.fillRect(9, 12, 1, 4); }, [8, 7]),
  muro: pix(16, 16, x => rumore(x, 16, 16, [206, 208, 198], 12, 2)),
  soffitto: pix(16, 16, x => { rumore(x, 16, 16, [214, 214, 206], 8, 4); x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); }, [8, 7]),
  zoccolo: pix(16, 8, x => { rumore(x, 16, 8, [60, 72, 56], 14, 3); x.fillStyle = '#A98545'; x.fillRect(0, 0, 16, 1); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
  quadro: pix(12, 9, x => { x.fillStyle = '#F4EFE3'; x.fillRect(0, 0, 12, 9); x.fillStyle = '#44513F'; x.fillRect(1, 2, 4, 4); x.fillStyle = '#C33222'; x.fillRect(5, 4, 5, 3); x.fillStyle = '#D9BF87'; x.fillRect(7, 1, 3, 3); x.fillStyle = '#2A3328'; x.fillRect(1, 7, 10, 1); }),
  display: pix(8, 4, x => { x.fillStyle = '#1B120E'; x.fillRect(0, 0, 8, 4); x.fillStyle = '#FF5A45'; x.fillRect(1, 1, 1, 2); x.fillRect(3, 1, 1, 2); x.fillRect(4, 1, 1, 1); x.fillRect(4, 2, 1, 1); x.fillRect(6, 1, 1, 2); }),
};

/* ---------- renderer, scena, luci (stanza buia: solo la lampada) ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(62, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);

const ambiente = new THREE.HemisphereLight(0xC8D0E0, 0x3A2E22, .3); scena.add(ambiente);
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), ottone: lam(C.ottone), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), acqua: lam(C.acqua, { transparent: true, opacity: .8 }), legno: lam(0xA9804E) };

// stanza chiusa: x -4..4, z -2..5, altezza 4, con soffitto, senza finestre
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), lam(0xffffff, { map: TEX.pavimento })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1.5); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 4, 1.5); s.receiveShadow = true; scena.add(s);
  const parete = (w, x, z, ry) => {
    const t = TEX.muro.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w, 4); t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 4), lam(0xffffff, { map: t })); m.position.set(x, 2, z); m.rotation.y = ry; m.receiveShadow = true; scena.add(m);
    const tz = TEX.zoccolo.clone(); tz.wrapS = THREE.RepeatWrapping; tz.repeat.set(w, 1); tz.needsUpdate = true;
    const zc = new THREE.Mesh(new THREE.PlaneGeometry(w, .8), lam(0xffffff, { map: tz })); zc.position.set(x, .4, z); zc.rotation.y = ry; zc.translateZ(.01); scena.add(zc);
  };
  parete(8, 0, -2, 0); parete(7, -4, 1.5, Math.PI / 2); parete(7, 4, 1.5, -Math.PI / 2); parete(8, 0, 5, Math.PI);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .9), lam(0xffffff, { map: TEX.quadro })); q.position.set(0.8, 2.6, -1.97); scena.add(q); cubo(1.36, 1.06, .06, M.scuro, 0.8, 2.6, -1.99);
  for (let i = 0; i < 7; i++) cubo(.14, .8, .2, lam(0xA9D6EE), 0.3 + i * .17, .55, -1.86);
  cubo(1.6, .5, .35, M.bianco, 2.8, 3.35, -1.8);
  cubo(.5, .5, .5, lam(0xB9683F), 3.5, .25, 4.4);
  for (let i = 0; i < 9; i++) cubo(.32, .32, .32, lam(i % 2 ? 0x4E7A4A : 0x5E8C4E), 3.5 + (caso(i) - .5) * .5, .75 + (i % 3) * .3, 4.4 + (caso(i + 9) - .5) * .5);
  const sof = lam(0xC9A97A); cubo(.8, .45, 1.8, sof, -3.55, .3, 3.7); cubo(.25, .55, 1.8, sof, -3.85, .8, 3.7); cubo(.8, .3, .25, sof, -3.55, .65, 2.85); cubo(.8, .3, .25, sof, -3.55, .65, 4.55);
  cubo(.9, .95, 1.4, M.salvia, 3.5, .475, 2.8); cubo(1.0, .08, 1.5, lam(0xEDE6D6), 3.5, .99, 2.8); cubo(.08, .45, .08, M.ottone, 3.85, 1.25, 2.8);
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), lam(C.salvia)); tap.rotation.x = -Math.PI / 2; tap.position.set(0.4, .01, 2.6); tap.receiveShadow = true; scena.add(tap);
}

/* ---------- caldaia (fuma ed esplode) ---------- */
const CALD = new THREE.Vector3(-2.4, 2.45, -1.7);
const caldaia = new THREE.Group(); caldaia.position.copy(CALD); scena.add(caldaia);
const matCald = lam(0xF4F4EE);
cubo(1.1, 1.4, .4, matCald, 0, 0, -.05, caldaia);
const frontale = new THREE.Group(); caldaia.add(frontale);
cubo(1.1, 1.4, .1, matCald, 0, 0, .2, frontale);
const disp = new THREE.Mesh(new THREE.PlaneGeometry(.4, .2), new THREE.MeshBasicMaterial({ map: TEX.display })); disp.position.set(-.2, -.45, .26); frontale.add(disp);
cubo(.2, .2, .04, lam(0xffffff), .25, -.45, .26, frontale);
const ago = cubo(.03, .1, .02, M.rosso, .25, -.45, .29, frontale); ago.geometry.translate(0, .04, 0);
[-.36, -.12, .12, .36].forEach((dx, i) => { cubo(.07, .8, .07, M.ottone, dx, -1.1, 0, caldaia); cubo(.12, .07, .12, i === 2 ? M.rosso : M.scuro, dx, -1.0, .02, caldaia); });
const nastro = cubo(.13, .14, .13, lam(0x9A9A9A), .12, -1.25, 0, caldaia);
const bagliore = new THREE.PointLight(0xFF8A2A, 0, 6, 1.6); bagliore.position.set(CALD.x, CALD.y, CALD.z + .8); scena.add(bagliore);
const brace = new THREE.PointLight(0xFF6A1A, 0, 3, 1.8); brace.position.set(CALD.x, CALD.y, CALD.z + .5); scena.add(brace);
const annerito = new THREE.Mesh(new THREE.CircleGeometry(1.4, 16), new THREE.MeshBasicMaterial({ color: 0x0E0C0A, transparent: true, opacity: 0 })); annerito.position.set(CALD.x, CALD.y, -1.985); scena.add(annerito);

/* ---------- lampada ---------- */
const LAMP = new THREE.Vector3(0.8, 3.25, 1.6);
cubo(.04, .5, .04, M.scuro, LAMP.x, 3.75, LAMP.z);
[cubo(.7, .3, .7, M.salvia, LAMP.x, LAMP.y + .1, LAMP.z), cubo(.76, .06, .76, M.ottone, LAMP.x, LAMP.y - .05, LAMP.z)].forEach(m => { m.castShadow = false; });
const bulbo = cubo(.22, .22, .22, new THREE.MeshLambertMaterial({ color: 0xFFF3C4, emissive: 0xFFD98A, emissiveIntensity: 1 }), LAMP.x, LAMP.y - .15, LAMP.z); bulbo.castShadow = false;
const luce = new THREE.PointLight(0xFFD9A0, 7, 9, 1.4); luce.position.set(LAMP.x, LAMP.y - .4, LAMP.z); luce.castShadow = true; luce.shadow.mapSize.set(512, 512); scena.add(luce);

/* ---------- salvavita ---------- */
const QUADRO = new THREE.Vector3(-3.96, 2.05, 1.4);
cubo(.08, .55, .8, lam(0xF1F2EE), QUADRO.x, QUADRO.y, QUADRO.z);
for (let i = 0; i < 4; i++) cubo(.06, .22, .12, M.bianco, QUADRO.x + .06, QUADRO.y, QUADRO.z - .27 + i * .18);
const leva = cubo(.06, .1, .06, lam(0x3B6FB6), QUADRO.x + .1, QUADRO.y, QUADRO.z - .09);

/* ---------- il personaggio (solo per la scelta iniziale) ---------- */
const P = new THREE.Group(); scena.add(P);
const pelle = lam(0xE0AC80), maglia = lam(C.rosso), tuta = lam(C.salvia), scarpe = lam(0x2B2420);
const busto = new THREE.Mesh(new THREE.BoxGeometry(.5, .72, .28), [maglia, maglia, maglia, maglia, lam(0xffffff, { map: TEX.fronteTuta }), maglia]); busto.position.y = 1.11; busto.castShadow = true; P.add(busto);
function arto(x, y, m1, m2, l) { const piv = new THREE.Group(); piv.position.set(x, y, 0); P.add(piv); cubo(.2, l * .6, .2, m1, 0, -l * .3, 0, piv); cubo(.2, l * .4, .2, m2, 0, -l * .8, 0, piv); return piv; }
const gS = arto(-.13, .75, tuta, scarpe, .75), gD = arto(.13, .75, tuta, scarpe, .75), bS = arto(-.36, 1.44, maglia, pelle, .7), bD = arto(.36, 1.44, maglia, pelle, .7);
const testaP = new THREE.Group(); testaP.position.y = 1.47; P.add(testaP);
const testa = new THREE.Mesh(new THREE.BoxGeometry(.46, .46, .46), [pelle, pelle, pelle, pelle, lam(0xffffff, { map: TEX.faccia }), pelle]); testa.position.y = .25; testaP.add(testa);
cubo(.5, .14, .5, lam(C.bosco), 0, .52, 0, testaP); cubo(.5, .05, .26, lam(C.bosco), 0, .46, .34, testaP); cubo(.1, .1, .02, lam(C.ottoneChiaro), 0, .53, .26, testaP);
const nastroP = new THREE.Group(); cubo(.22, .22, .08, lam(0x9A9A9A), 0, 0, 0, nastroP); nastroP.position.set(0, -.72, .1); bD.add(nastroP);
const faro = new THREE.SpotLight(0xFFF2D0, 30, 10, .45, .5, 1.2); faro.position.set(0, 3.9, 3.2); faro.target.position.set(0, 0, 2.2); scena.add(faro, faro.target);
const pedana = cubo(1.2, .12, 1.2, lam(0x3A3A3A), 0, .06, 2.2);

/* ---------- vista in prima persona: braccio e attrezzi attaccati alla telecamera ---------- */
const vm = new THREE.Group(); cam.add(vm);
const braccio = new THREE.Group(); vm.add(braccio);
const matManica = lam(C.rosso), matMano = lam(0xE0AC80);
cubo(.085, .085, .4, matManica, 0, 0, .12, braccio);
cubo(.08, .08, .11, matMano, 0, 0, -.13, braccio);
const presa = new THREE.Group(); presa.position.set(0, .02, -.2); presa.scale.setScalar(.65); braccio.add(presa);
const ATT = {
  nastro: (() => { const g = new THREE.Group(); cubo(.16, .16, .06, lam(0x9A9A9A), 0, .04, 0, g); cubo(.07, .07, .065, lam(0xCFCFCF), 0, .04, 0, g); return g; })(),
  lampadina: (() => { const g = new THREE.Group(); cubo(.11, .13, .11, lam(0xFFF3C4, { emissive: 0x775F22 }), 0, .1, 0, g); cubo(.07, .05, .07, lam(0x999999), 0, .02, 0, g); return g; })(),
  chiave: (() => { const g = new THREE.Group(); cubo(.04, .32, .04, M.ottone, 0, .12, 0, g); cubo(.12, .05, .04, M.ottone, 0, .3, 0, g); cubo(.03, .06, .04, M.ottone, -.05, .34, 0, g); cubo(.03, .06, .04, M.ottone, .05, .34, 0, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });
const chiaveVolo = ATT.chiave.clone(); chiaveVolo.visible = false; scena.add(chiaveVolo);

/* ---------- particelle a cubetti ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { fumo: pool(160, 0x2E2E2E, .2, .88), fumoChiaro: pool(60, 0x8A8A8A, .16, .7), fuoco: pool(160, 0xFF8A2A, .1), fiamme: pool(60, 0xFFD24D, .08), detriti: pool(30, 0xDADAD2, .12), scintille: pool(80, 0xFFE27A, .045), vetro: pool(24, 0xEEF6FF, .04, .9), gocce: pool(12, C.acqua, .05, .9) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, boom: 999, m2: 24.5, scossa: 29.2, riprova: 33.4, m3: 35, rotta: 42.6, nero: 45.5, over: 46, menu: 48.5, fine: 53.2,
  cuori: [29.8, 29.8, 29.8], falliti: [],
};

// telecamera in prima persona: [t, x, y, z, yaw, pitch, roll]
const POV = [
  [10.0, 0, 1.65, 3.4, 0, -0.05, 0],
  [11.0, 0, 1.65, 3.4, 0.55, 0.05, 0],
  [11.8, 0, 1.65, 3.4, -0.5, 0.05, 0],
  [12.4, 0, 1.65, 3.4, 0.5, 0.12, 0],
  [15.0, -2.4, 1.65, 0.25, 0, 0.4, 0],
  [15.6, -2.4, 1.65, 0.25, 0, 0.42, 0],
  [16.1, -2.4, 1.65, 0.25, 0, -0.15, 0],
  [18.0, -2.4, 1.65, 0.25, 0, -0.15, 0],
  [18.6, -2.4, 1.65, 0.25, 0, 0.5, 0],
  [19.6, -2.4, 1.65, 0.25, 0, 0.5, 0],
  [20.45, -2.4, 1.65, 0.6, 0, 0.45, 0],
  [21.0, -2.35, 0.35, 1.9, 0.05, 1.2, 0.35],
  [23.0, -2.35, 0.35, 1.9, 0.12, 1.1, 0.3],
  [24.3, -2.4, 1.65, 1.9, 0.2, 0.1, 0],
  [25.0, -2.4, 1.65, 1.9, 1.2, 0.05, 0],
  [27.5, -2.0, 1.65, 1.4, 1.5708, 0.28, 0],
  [29.2, -2.0, 1.65, 1.4, 1.5708, 0.28, 0],
  [29.6, -1.6, 1.45, 1.4, 1.48, 0.1, -0.18],
  [32.6, -1.6, 1.45, 1.4, 1.48, 0.1, -0.18],
  [33.2, -2.0, 1.65, 1.4, 1.5708, 0.28, 0],
  [34.4, -2.0, 1.65, 1.4, 1.5708, 0.28, 0],
  [35.2, -2.0, 1.65, 1.4, 0.3, 0.3, 0],
  [38.0, 0.8, 1.65, 4.3, 0, 0.55, 0],
  [42.6, 0.8, 1.65, 4.3, 0, 0.55, 0],
  [43.4, 0.8, 1.45, 4.3, 0.05, 0.35, 0.12],
  [46.0, 0.8, 1.45, 4.3, 0.05, 0.3, 0.12],
];
const CAMMINI = [[12.4, 15.0], [25.0, 27.5], [35.2, 38.0]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  for (const [a0, a1] of [[39.2, 40.0], [40.4, 41.2]]) if (fra(t, a0, a1)) py += .6 * Math.sin(seg(t, a0, a1) * Math.PI);
  const sc = impulso(t, T.boom, .9) + impulso(t, T.scossa, 1.0) * .7 + impulso(t, T.rotta, .5) * .3 + impulso(t, 43.3, .5) * .5;
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .06 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0;
  const vis = t >= T.pov && t < T.nero;
  if (fra(t, 15.6, 19.6)) att = 'nastro';
  if (fra(t, 38.3, 41.3)) att = 'lampadina';
  if (fra(t, 41.3, 42.0)) att = 'chiave';
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  if (fra(t, 16.1, 18.0)) { const f = (t - 16.1) * 9; dx = .11 + Math.cos(f) * .03; dy = -.16 + Math.sin(f) * .03; dz = -.5; rx = -.2; }
  if (fra(t, T.boom, 24.0)) dy -= .5 * liscia(seg(t, T.boom, T.boom + .3)) * (1 - seg(t, 23.4, 24));
  for (const [a0, a1] of [[27.6, 29.2], [33.2, 34.4]]) if (fra(t, a0, a1)) { const k = liscia(seg(t, a0, a0 + .6)); dx = lerp(.13, .1, k); dy = lerp(-.2, -.12, k); dz = lerp(-.45, -.62, k); rx = .45 * k; }
  if (fra(t, T.scossa, T.scossa + 1.2)) { dx = .1 + Math.sin(t * 90) * .02; dy = -.12 + Math.cos(t * 70) * .02; dz = -.6; }
  if (fra(t, 38.6, 41.3)) { dy = -.17; dx = .12; rx = .45; }
  if (fra(t, 41.3, 42.1)) { const k = seg(t, 41.3, 42.1); dy = k < .6 ? lerp(-.2, -.02, k / .6) : lerp(-.02, -.3, (k - .6) / .4); dz = k < .6 ? lerp(-.45, -.25, k / .6) : lerp(-.25, -.65, (k - .6) / .4); rx = k < .6 ? -1.2 * k / .6 : lerp(-1.2, 1.0, (k - .6) / .4); }
  if (t >= 42.0) att = null;
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, 0);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = vis;
  const nero = new THREE.Color(0x1C1C1C), sporco = t >= T.scossa + .3 ? 1 - seg(t, 36, 42) : 0;
  matMano.color.setHex(0xE0AC80).lerp(nero, .8 * sporco); matManica.color.setHex(C.rosso).lerp(nero, .7 * sporco);
  const lampo = fra(t, T.scossa, T.scossa + .7) && Math.floor(t * 20) % 2 === 0;
  [matMano, matManica].forEach(m => m.emissive.setHex(lampo ? 0xffffff : 0));
}

const torcia = new THREE.SpotLight(0xFFF2D8, 0, 9, .42, .55, 1.1); torcia.position.set(.15, -.1, 0); torcia.target.position.set(0, 0, -1); cam.add(torcia, torcia.target);
/* ---------- mondo ---------- */
function mondo(t) {
  const corrente = t < 10.2 || fra(t, 28.5, 29.8) ? 1 : 0; // la corrente è saltata: torna solo quando alza la leva
  torcia.intensity = !corrente && t >= 10.2 ? 22 : 0; // al buio usa la torcia del telefono
  leva.position.y = QUADRO.y + (t < 10.2 || fra(t, 28.5, 29.8) ? .07 : -.07);
  let acc = corrente;
  if (corrente && t < T.boom) { const c = t % 3.1; if (c < .35) acc = Math.sin(c * 70) > 0 ? 1 : .35; }
  if (corrente && t >= T.riprova) acc = Math.sin(t * 19) * Math.sin(t * 7.3) > -.15 ? 1 : .2;
  if (fra(t, 28.5, T.scossa)) acc = 1.3;
  bulbo.visible = t < T.rotta; bulbo.material.emissiveIntensity = acc;
  luce.intensity = 7 * acc;
  let amb = corrente ? .3 : .13;
  if (t >= T.rotta) amb = lerp(.12, 0, seg(t, T.rotta + .8, T.nero));
  ambiente.intensity = amb;
  const scelta = t < T.pov;
  P.visible = pedana.visible = scelta && t >= T.scelta - .4; faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  if (scelta && t >= T.scelta - .4) { luce.intensity *= .25; ambiente.intensity = .18; }

  // caldaia: tremola, l'ago sale, fuma, poi esplode
  const prima = t < T.boom;
  const vib = 0;
  caldaia.position.set(CALD.x + Math.sin(t * 60) * .02 * vib, CALD.y + Math.cos(t * 47) * .015 * vib, CALD.z);
  ago.rotation.z = .9;
  disp.material.color.setHex(prima ? (vib > .2 && Math.floor(t * 6) % 2 ? 0x552222 : 0xffffff) : 0x111111);
  nastro.visible = false; nastro.scale.setScalar(Math.max(.001, liscia(seg(t, 17, 17.6)) * (1 + vib * .4 * Math.abs(Math.sin(t * 25)))));
  if (prima) { frontale.position.set(0, 0, 0); frontale.rotation.set(0, 0, 0); }
  else { const k = seg(t, T.boom, T.boom + 1.2); frontale.position.set(.5 * k, Math.sin(k * Math.PI) * .9 - k * 2.0, k * 2.2); frontale.rotation.set(k * 5, k * 2, k * 1.5); }
  matCald.color.setHex(prima ? 0xF4F4EE : 0x2A2622);
  annerito.material.opacity = prima ? 0 : .85 * seg(t, T.boom, T.boom + .4);
  bagliore.intensity = impulso(t, T.boom, 1.0) * 40;
  brace.intensity = prima ? 0 : (1.5 + Math.sin(t * 13) * .6 + Math.sin(t * 7) * .4) * (1 - seg(t, 40, 46));

  const fumo = [], fumoC = [], fuoco = [], fiamme = [], detr = [], sc = [], vetro = [], gocce = [];
  if (false) for (let i = 0; i < 60; i++) { const k = ((t - 18) * .6 + i / 60) % 1; if (caso(i + 40) > seg(t, 18, T.boom)) continue; fumoC.push([CALD.x + (caso(i) - .5) * .7 + k * .3, CALD.y + .7 + k * 1.0, CALD.z + .1 + k * .5, .6 + k]); }
  if (prima) for (let i = 0; i < 4; i++) { const k = (t * .7 + i / 4) % 1; gocce.push([CALD.x + .12, CALD.y - 1.5 - k * .95, CALD.z + .05]); }
  if (fra(t, T.boom, T.boom + 1.4)) for (let i = 0; i < 160; i++) {
    const k = seg(t, T.boom, T.boom + 1.4) * (.7 + caso(i) * .5), a = caso(i + 100) * 6.283, el = (caso(i + 200) - .3) * 1.6, v = 3 + caso(i + 300) * 4;
    const px = CALD.x + Math.cos(a) * Math.cos(el) * v * k, py = CALD.y + Math.sin(el) * v * k - 2.5 * k * k, pz = CALD.z + .2 + Math.abs(Math.sin(a)) * Math.cos(el) * v * k;
    (i % 3 ? fuoco : fiamme).push([clamp(px, -3.9, 3.9), clamp(py, .05, 3.95), Math.min(1.0, pz), 1.6 * (1 - k)]);
  }
  if (fra(t, T.boom, T.boom + 2.0)) for (let i = 0; i < 30; i++) { const k = seg(t, T.boom, T.boom + 2), a = caso(i + 500) * 6.283, v = 2 + caso(i + 600) * 3; detr.push([clamp(CALD.x + Math.cos(a) * v * k * .7, -3.9, 3.9), Math.max(.06, CALD.y + caso(i + 700) * 3 * k - 6 * k * k), Math.min(1.4, CALD.z + .3 + Math.abs(Math.sin(a)) * v * k)]); }
  if (t >= T.boom) for (let i = 0; i < 160; i++) {
    const nasc = T.boom + caso(i + 800) * .6; if (t < nasc) continue;
    const eta = t - nasc;
    if (eta < 2.5 && i < 90) { const k = eta / 2.5, a = caso(i) * 6.283; fumo.push([CALD.x + Math.cos(a) * k * 2.2, Math.min(3.9, CALD.y + caso(i + 9) * k * 1.6 + k * .4), Math.min(.9, CALD.z + .3 + Math.abs(Math.sin(a)) * k * 2.6), (1.2 + k * 2) * (1 - seg(eta, 1.8, 2.5))]); }
    else { const k = ((eta * .35) + i / 160) % 1; fumo.push([CALD.x + (caso(i) - .5) * .6 + k * .4, Math.min(3.95, CALD.y + .2 + k * 1.5), CALD.z + .2 + k * .3, (.7 + k) * (1 - seg(t, 42, 46))]); }
  }
  if (t >= T.boom + .8 && t < 44) for (let i = 0; i < 20; i++) { const k = (t * 1.4 + i / 20) % 1; fiamme.push([CALD.x + (caso(i) - .5) * .8, CALD.y - .4 + k * .5, CALD.z + .2, 1.2 * (1 - k)]); }
  if (fra(t, T.scossa, T.scossa + 1.0)) for (let i = 0; i < 80; i++) { const k = ((t - T.scossa) * 2.5 + caso(i)) % 1, a = caso(i + 900) * 6.283, v = .3 + caso(i + 950) * .8; sc.push([QUADRO.x + .1 + Math.abs(Math.cos(a)) * v * k * 1.4, QUADRO.y + Math.sin(a) * v * k, QUADRO.z + Math.sin(a * 1.7) * v * k, 1 - k]); }
  if (fra(t, T.rotta, T.rotta + 1.3)) for (let i = 0; i < 50; i++) { const k = seg(t, T.rotta, T.rotta + 1.3), a = caso(i + 1100) * 6.283, v = .6 + caso(i + 1200) * 1.2; sc.push([LAMP.x + Math.cos(a) * v * k, LAMP.y - .15 + caso(i + 1300) * v * k * .6 - 3 * k * k, LAMP.z + Math.sin(a) * v * k, 1 - k * .6]); }
  if (fra(t, T.rotta, T.rotta + 1.5)) for (let i = 0; i < 24; i++) { const k = seg(t, T.rotta, T.rotta + 1.5); vetro.push([LAMP.x + (caso(i + 1400) - .5) * .9 * k, Math.max(.03, LAMP.y - .15 - 4.9 * k * k * 1.5 * (.7 + caso(i) * .3)), LAMP.z + (caso(i + 1500) - .5) * .9 * k + k * .6]); }
  metti(PT.fumo, fumo); metti(PT.fumoChiaro, fumoC); metti(PT.fuoco, fuoco); metti(PT.fiamme, fiamme); metti(PT.detriti, detr); metti(PT.scintille, sc); metti(PT.vetro, vetro); metti(PT.gocce, gocce);

  chiaveVolo.visible = fra(t, 42.0, 43.4);
  if (chiaveVolo.visible) {
    const da = new THREE.Vector3(0.9, 1.75, 3.9), su = new THREE.Vector3(LAMP.x, LAMP.y - .1, LAMP.z), testaG = new THREE.Vector3(0.8, 1.8, 4.05);
    if (t < T.rotta) chiaveVolo.position.lerpVectors(da, su, seg(t, 42.0, T.rotta));
    else chiaveVolo.position.lerpVectors(su, testaG, seg(t, T.rotta, 43.4) ** 2);
    chiaveVolo.rotation.set(t * 11, 0, t * 7);
  }
}

/* ---------- scelta del personaggio (vista in terza persona) ---------- */
function sceltaPersonaggio(t) {
  P.position.set(0, .12, 2.2);
  P.rotation.y = Math.sin(t * .9) * .55;
  bD.rotation.x = fra(t, 6.2, 7.6) ? -2.6 + Math.sin(t * 12) * .35 : (fra(t, T.conferma, T.pov) ? -2.9 : 0);
  bS.rotation.x = 0; gD.rotation.x = gS.rotation.x = 0;
  testaP.rotation.x = Math.sin(t * 1.3) * .05;
  if (fra(t, T.conferma, T.conferma + .5)) P.position.y += Math.sin(seg(t, T.conferma, T.conferma + .5) * Math.PI) * .35;
  const k = seg(t, 9.0, T.pov), a = Math.sin(t * .25) * .25;
  const lontano = new THREE.Vector3(Math.sin(a) * 6.0, 1.3, 2.2 + Math.cos(a) * 6.0), occhi = new THREE.Vector3(0, 1.8, 2.35);
  cam.position.lerpVectors(lontano, occhi, liscia(k));
  cam.lookAt(0, 1.05 + .7 * k, 2.2 - 3 * k);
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
  lampadina: { m: ['..YYYY..', '.YYYYYY.', '.YYWYYY.', '.YYYYYY.', '..YYYY..', '...GG...', '...GG...', '...GG...'], c: { Y: '#FFE27A', W: '#FFFFFF', G: '#999999' } },
  chiave: { m: ['.O....O.', '.OO..OO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...', '...OO...'], c: { O: '#C9A15A' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', null, null, null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', lampadina: 'Lampadina', chiave: 'Chiave inglese' };
const FACCINA = ['..KKKK..', '.KKKKKK.', '.SSSSSS.', '.SWSSWS.', '.SSSSSS.', '.SMMMMS.', '..SSSS..'];

function hud(t) {
  if (t < T.scelta) {
    x.globalAlpha = 1 - seg(t, T.scelta - .5, T.scelta);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, W, H);
    testo('LA STANZA', 78, W / 2, 760, '#D9BF87', 'center'); testo('DEI GUASTI', 78, W / 2, 870, '#D9BF87', 'center');
    testo('un gioco SEPROC', 30, W / 2, 950, '#EDF0EA', 'center');
    if (Math.floor(t * 2) % 2 === 0 || t > 2.6) testo(t > 2.6 ? '> START <' : 'PREMI START', 36, W / 2, 1080, t > 2.6 ? '#FFE27A' : '#ffffff', 'center');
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
  if (t < T.nero) {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
    const perse = T.cuori.filter(c => t >= c).length;
    for (let i = 0; i < 3; i++) { const viva = i < 3 - perse, appena = fra(t, T.cuori[2 - i], T.cuori[2 - i] + .9); if (appena && Math.floor(t * 10) % 2) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, viva ? '#E8352A' : '#4a4a4a'); }
    x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
    const sel = fra(t, 15.6, 19.6) ? 0 : fra(t, 38.3, 41.3) ? 1 : fra(t, 41.3, 42.0) ? 2 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Ripara la caldaia'], [T.m2, 'Riaccendi la corrente'], [T.m3, 'Ripara la luce']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo('MISSIONE', 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    const botto = (str, t0, d = .9, col = '#FFE27A', px = 58) => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, px, 0, 0, col, 'center'); x.restore(); };
    botto('CLACK', 28.5, .5, '#ffffff');
    if (fra(t, T.scossa, T.scossa + 1.0)) { const s = 1.1 + .15 * Math.sin(t * 60); x.save(); x.translate(W / 2 + Math.sin(t * 90) * 10, 660); x.scale(s, s); testo('BZZZZZT!', 70, 0, 0, '#9FE0FF', 'center'); x.restore(); }
    if (fra(t, T.riprova + .4, T.m3)) testo('Riaccesa... più o meno', 28, W / 2, 620, '#ffffff', 'center');
    T.falliti.forEach(t0 => {
      if (!fra(t, t0, t0 + 2.2)) return;
      const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
      x.save(); x.globalAlpha = u; x.translate(W / 2, 880); x.rotate(-.06); x.scale(sc, sc);
      x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
      testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center'); x.restore(); x.globalAlpha = 1;
    });
  }
  T.cuori.forEach(c => { const d = impulso(t, c, 1.2); if (d > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${.55 * d})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } });
  const b = impulso(t, T.boom, 1.0); if (b > 0) { x.fillStyle = `rgba(255,${Math.round(200 - 80 * (1 - b))},${Math.round(120 * b)},${Math.min(1, b * 1.3)})`; x.fillRect(0, 0, W, H); }
  if (fra(t, T.boom, 26)) { const s = .6 * (1 - seg(t, 23.5, 26)); const g = x.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .65); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(15,10,5,${s})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  for (const [a0, a1] of [[21.0, 23.6], [43.4, 45.0]]) if (fra(t, a0, a1)) for (let i = 0; i < 5; i++) { const an = t * 3 + i * 1.256; sprite(['.Y.', 'YYY', '.Y.'], W / 2 + Math.cos(an) * 210 - 18, 700 + Math.sin(an) * 95, 12, '#FFE066'); }
  if (fra(t, T.scossa, T.scossa + 1.0)) {
    const on = Math.floor(t * 18) % 2 === 0;
    x.fillStyle = on ? 'rgba(255,255,255,.75)' : 'rgba(80,140,255,.35)'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#E8F4FF'; x.lineWidth = 10;
    for (let f = 0; f < 4; f++) { x.beginPath(); let X = caso(Math.floor(t * 18) * 7 + f) * W, Y = 0; x.moveTo(X, Y); while (Y < H) { X += (caso(Math.floor(Y) + f * 31 + Math.floor(t * 18)) - .5) * 220; Y += 140; x.lineTo(X, Y); } x.stroke(); }
  }
  if (t >= T.rotta) { x.fillStyle = `rgba(0,0,0,${seg(t, T.rotta + .6, T.nero)})`; x.fillRect(0, 0, W, H); }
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
function fotogrammaVecchio(t) {
  mondo(t);
  if (t < T.scelta) { vm.visible = false; P.visible = false; cam.position.set(0, 3.0, 4.6); cam.rotation.set(0, 0, 0); cam.lookAt(-.4, 1.6, -.5); cam.fov = 70; cam.updateProjectionMatrix(); }
  else if (t < T.pov) { sceltaPersonaggio(t); vm.visible = false; }
  else { const v = pov(t); cam.position.set(v.px, v.py, v.pz); cam.rotation.set(v.pitch, v.yaw, v.roll, 'YXZ'); cam.fov = 66; cam.updateProjectionMatrix(); vistaPrimaPersona(t); }
  renderer.render(scena, cam);
  x.imageSmoothingEnabled = false; x.drawImage(gl, 0, 0, W, H);
  const g = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  hud(t);
}

/* ---------- short da 30 s: tempo rimappato sul reel originale ---------- */
const TN = { over: 15.6, menu: 17.4, sposta: 18.6, premi: 19.3, bianco: 20.1, fine: 20.8 };
T.over = T.menu = 999; T.fine = TN.fine;
function vecchio(tn) {
  if (tn < 2.0) return 1.5 + tn;                       // titolo
  if (tn < 4.3) return 3.5 + (tn - 2.0);               // scelta del personaggio
  if (tn < 6.3) return 8.0 + (tn - 4.3);               // SELEZIONATO! e dissolvenza in nero
  if (tn < 10.2) return 24.4 + (tn - 6.3) * .795;      // va al quadro elettrico
  if (tn < 11.4) return 27.5;                          // lo guarda
  if (tn < 13.1) return 27.5 + (tn - 11.4);            // alza la leva
  if (tn < 15.1) return 29.2 + (tn - 13.1) * .5;       // la scossa, al rallentatore
  if (tn < 16.4) return 30.2 + (tn - 15.1);
  return 31.5 + (tn - 16.4) * .1;
}
export function fotogramma(tn) {
  fotogrammaVecchio(vecchio(tn));
  if (fra(tn, 6.3, 7.1)) { x.fillStyle = `rgba(0,0,0,${1 - seg(tn, 6.3, 7.1)})`; x.fillRect(0, 0, W, H); }
  if (tn >= TN.over && tn < TN.fine) {
    x.fillStyle = `rgba(0,0,0,${.6 * seg(tn, TN.over, TN.over + .4)})`; x.fillRect(0, 0, W, H);
    x.globalAlpha = liscia(seg(tn, TN.over, TN.over + .6)); testo('GAME OVER', 96, W / 2, 760, '#E8352A', 'center'); testo('Hai finito le vite.', 32, W / 2, 850, '#ffffff', 'center');
    for (let i = 0; i < 3; i++) sprite(CUORE, W / 2 - 150 + i * 100, 920, 12, '#4a4a4a');
    x.globalAlpha = 1;
    if (tn >= TN.menu) {
      const scelta = tn >= TN.sposta ? 1 : 0, premuto = fra(tn, TN.premi, TN.bianco);
      ['Riprova da solo', 'Chiama SEPROC'].forEach((v, i) => {
        const Y = 1120 + i * 150, on = i === scelta;
        x.fillStyle = on ? (premuto && Math.floor(tn * 8) % 2 ? '#5E8C4E' : '#44513F') : 'rgba(40,40,40,.9)'; x.fillRect(170, Y, W - 340, 116);
        x.strokeStyle = on ? '#FFE27A' : '#666'; x.lineWidth = 6; x.strokeRect(170, Y, W - 340, 116);
        testo(v, 38, W / 2, Y + 76, on ? '#ffffff' : '#999999', 'center'); if (on) testo('>', 44, 205, Y + 78, '#FFE27A');
      });
    }
  }
  if (tn >= TN.bianco) { const f = tn < TN.fine ? seg(tn, TN.bianco, TN.fine) : 1 - seg(tn, TN.fine, TN.fine + .5); if (tn >= TN.fine) finale(tn); x.fillStyle = `rgba(255,255,255,${f})`; x.fillRect(0, 0, W, H); }
}
window.__TN = TN;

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
  await fetch('/?nome=reel-01-salvavita-video.mp4', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: buf });
  stato.textContent = `Fatto: ${(buf.byteLength / 1e6).toFixed(1)} MB`;
  return buf.byteLength;
};
document.getElementById('esporta').onclick = () => window.__esporta();
mostra(0);
window.__pronto = true;
window.__audio = async () => { const { genera } = await import('./audio-01-salvavita.js?v=' + Date.now()); const wav = await genera(); await fetch('/?nome=reel-01-salvavita-audio.wav', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: wav }); return wav.byteLength; };
