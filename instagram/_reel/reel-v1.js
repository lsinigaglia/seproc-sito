// SEPROC – reel "Il Fai-da-te": gameplay a blocchi, 1080×1920, 30 fps, 64 s.
// Tutto è calcolato in funzione del tempo t, così ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 64;
const C = { carta: 0xEDF0EA, salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x6FB4E0 };
const CSS = { carta: '#EDF0EA', foglio: '#F8F9F5', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', ottoneChiaro: '#D9BF87', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));           // 0..1 dentro [a,b]
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(7); const CASO = Array.from({ length: 4096 }, () => R());
const caso = i => CASO[((i % 4096) + 4096) % 4096];

/* ---------- texture a pixel ---------- */
function pix(w, h, disegna, rip) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); disegna(x, w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  if (rip) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rip); }
  return t;
}
function rumore(x, w, h, base, var_, seme) {
  const r = rng(seme);
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = (r() - .5) * var_; x.fillStyle = `rgb(${base[0] + k},${base[1] + k},${base[2] + k})`; x.fillRect(i, j, 1, 1); }
}
const TEX = {
  pavimento: pix(16, 16, (x) => { rumore(x, 16, 16, [176, 128, 84], 18, 1); x.fillStyle = 'rgba(70,40,20,.55)'; for (let j = 0; j < 16; j += 4) x.fillRect(0, j, 16, 1); x.fillRect(5, 0, 1, 4); x.fillRect(12, 4, 1, 4); x.fillRect(2, 8, 1, 4); x.fillRect(9, 12, 1, 4); }, [8, 7]),
  muro: pix(16, 16, (x) => rumore(x, 16, 16, [228, 231, 222], 10, 2), [8, 4]),
  zoccolo: pix(16, 8, (x) => { rumore(x, 16, 8, [68, 81, 63], 14, 3); x.fillStyle = '#A98545'; x.fillRect(0, 0, 16, 1); }, [8, 1]),
  cielo: pix(16, 16, (x) => { for (let j = 0; j < 16; j++) { x.fillStyle = `rgb(${110 + j * 6},${175 + j * 4},${235 - j})`; x.fillRect(0, j, 16, 1); } x.fillStyle = '#fff'; x.fillRect(3, 4, 5, 2); x.fillRect(4, 3, 3, 1); x.fillRect(10, 8, 4, 2); x.fillStyle = '#7FB069'; x.fillRect(0, 13, 16, 3); x.fillStyle = '#FFF3A8'; x.fillRect(12, 2, 2, 2); }),
  faccia: pix(8, 8, (x) => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, (x) => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
  quadro: pix(12, 9, (x) => { x.fillStyle = '#F4EFE3'; x.fillRect(0, 0, 12, 9); x.fillStyle = '#44513F'; x.fillRect(1, 2, 4, 4); x.fillStyle = '#C33222'; x.fillRect(5, 4, 5, 3); x.fillStyle = '#D9BF87'; x.fillRect(7, 1, 3, 3); x.fillStyle = '#2A3328'; x.fillRect(1, 7, 10, 1); }),
  display: pix(8, 4, (x) => { x.fillStyle = '#1B120E'; x.fillRect(0, 0, 8, 4); x.fillStyle = '#FF5A45'; x.fillRect(1, 1, 1, 2); x.fillRect(3, 1, 1, 2); x.fillRect(4, 1, 1, 1); x.fillRect(4, 2, 1, 1); x.fillRect(6, 1, 1, 2); }),
};

/* ---------- renderer e scena ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;

const scena = new THREE.Scene();
scena.background = new THREE.Color(0x9FD0F0);
const cam = new THREE.PerspectiveCamera(60, LW / LH, .1, 60);

const emi = new THREE.HemisphereLight(0xffffff, 0xBBAA88, 1.0); scena.add(emi);
const sole = new THREE.DirectionalLight(0xFFF2D8, 1.5); sole.position.set(8, 9, 5); sole.castShadow = true;
sole.shadow.mapSize.set(1024, 1024); Object.assign(sole.shadow.camera, { left: -7, right: 7, top: 7, bottom: -4, near: 1, far: 30 }); scena.add(sole);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), ottone: lam(C.ottone), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), acqua: lam(C.acqua, { transparent: true, opacity: .8 }), legno: lam(0xC9A06A) };

// stanza: x -4..4, z -2..5, altezza 4 (tre pareti, lato davanti aperto)
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), lam(0xffffff, { map: TEX.pavimento })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1.5); p.receiveShadow = true; scena.add(p);
  const parete = (w, x, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 4), lam(0xffffff, { map: TEX.muro.clone() })); m.material.map.repeat.set(w, 4); m.material.map.needsUpdate = true;
    m.position.set(x, 2, z); m.rotation.y = ry; m.receiveShadow = true; scena.add(m);
    const zc = new THREE.Mesh(new THREE.PlaneGeometry(w, .8), lam(0xffffff, { map: TEX.zoccolo.clone() })); zc.material.map.repeat.set(w, 1); zc.material.map.needsUpdate = true;
    zc.position.set(x, .4, z); zc.rotation.y = ry; zc.translateZ(.01); scena.add(zc);
  };
  parete(8, 0, -2, 0); parete(7, -4, 1.5, Math.PI / 2); parete(7, 4, 1.5, -Math.PI / 2);
  // finestra sulla parete destra
  const f = new THREE.Group(); f.position.set(3.98, 2.3, 0.4); f.rotation.y = -Math.PI / 2; scena.add(f);
  const vetro = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ map: TEX.cielo })); vetro.position.z = .02; f.add(vetro);
  [[1.8, .14, 0, .77], [1.8, .14, 0, -.77], [.14, 1.6, -.87, 0], [.14, 1.6, .87, 0], [.1, 1.4, 0, 0], [1.6, .1, 0, 0]].forEach(([a, b, x, y]) => cubo(a, b, .14, M.bianco, x, y, .05, f));
  cubo(2.0, .1, .3, M.legno, 0, -.86, .12, f);
  // quadro sul fondo
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .9), new THREE.MeshBasicMaterial({ map: TEX.quadro })); q.position.set(0.6, 2.7, -1.97); scena.add(q);
  cubo(1.36, 1.06, .06, M.scuro, 0.6, 2.7, -1.99);
  // termosifone azzurrino
  for (let i = 0; i < 7; i++) cubo(.14, .8, .2, lam(0xA9D6EE), 0.1 + i * .17, .55, -1.86);
  // condizionatore con secchio
  cubo(1.6, .5, .35, M.bianco, 2.7, 3.35, -1.8); cubo(1.4, .06, .1, lam(0xDDDDD5), 2.7, 3.12, -1.62);
  cubo(.4, .35, .4, lam(0x4F8FC0), 3.2, .18, -1.5);
  // pianta in un angolo
  cubo(.5, .5, .5, lam(0xB9683F), 3.5, .25, 4.2);
  for (let i = 0; i < 9; i++) cubo(.32, .32, .32, lam(i % 2 ? 0x4E7A4A : 0x5E8C4E), 3.5 + (caso(i) - .5) * .5, .75 + (i % 3) * .3, 4.2 + (caso(i + 9) - .5) * .5);
  // divano a blocchi sulla parete sinistra
  const sof = lam(0xC9A97A); cubo(.8, .45, 1.8, sof, -3.55, .3, 3.6); cubo(.25, .55, 1.8, sof, -3.85, .8, 3.6); cubo(.8, .3, .25, sof, -3.55, .65, 2.75); cubo(.8, .3, .25, sof, -3.55, .65, 4.45); cubo(.2, .3, .35, M.salvia, -3.65, .7, 3.1);
  // tappeto
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), lam(C.salvia)); tap.rotation.x = -Math.PI / 2; tap.position.set(0.4, .01, 2.6); tap.receiveShadow = true; scena.add(tap);
}

/* ---------- oggetti dei guasti ---------- */
// caldaia
const CALDAIA = new THREE.Vector3(-2.4, 2.45, -1.7);
cubo(1.1, 1.4, .5, M.bianco, CALDAIA.x, CALDAIA.y, CALDAIA.z);
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(.4, .2), new THREE.MeshBasicMaterial({ map: TEX.display })); d.position.set(CALDAIA.x - .2, CALDAIA.y - .45, CALDAIA.z + .26); scena.add(d); }
cubo(.18, .18, .04, lam(0xffffff), CALDAIA.x + .25, CALDAIA.y - .45, CALDAIA.z + .26); cubo(.03, .09, .02, M.rosso, CALDAIA.x + .22, CALDAIA.y - .47, CALDAIA.z + .29);
[-.36, -.12, .12, .36].forEach((dx, i) => { cubo(.07, .8, .07, M.ottone, CALDAIA.x + dx, CALDAIA.y - 1.1, CALDAIA.z); cubo(.12, .07, .12, i === 2 ? M.rosso : M.scuro, CALDAIA.x + dx, CALDAIA.y - 1.0, CALDAIA.z + .02); });
const NASTRO = cubo(.12, .12, .12, lam(0x9A9A9A), CALDAIA.x + .12, CALDAIA.y - 1.25, CALDAIA.z);
const POZZA = cubo(1, .02, 1, M.acqua, CALDAIA.x, .015, CALDAIA.z + .5); POZZA.castShadow = false;

// lampada
const LAMPADA = new THREE.Vector3(0.8, 3.15, 1.6);
cubo(.04, .8, .04, M.scuro, LAMPADA.x, 3.6, LAMPADA.z);
cubo(.7, .3, .7, M.salvia, LAMPADA.x, LAMPADA.y + .1, LAMPADA.z); cubo(.76, .06, .76, M.ottone, LAMPADA.x, LAMPADA.y - .05, LAMPADA.z);
const BULBO = cubo(.22, .22, .22, new THREE.MeshLambertMaterial({ color: 0xFFF3C4, emissive: 0xFFD98A, emissiveIntensity: 1 }), LAMPADA.x, LAMPADA.y - .15, LAMPADA.z); BULBO.castShadow = false;
const LUCE = new THREE.PointLight(0xFFD98A, 6, 7, 1.5); LUCE.position.set(LAMPADA.x, LAMPADA.y - .4, LAMPADA.z); scena.add(LUCE);

// salvavita (parete sinistra)
const QUADRO = new THREE.Vector3(-3.96, 2.05, 1.4);
cubo(.08, .55, .8, lam(0xF1F2EE), QUADRO.x, QUADRO.y, QUADRO.z);
for (let i = 0; i < 4; i++) cubo(.06, .22, .12, M.bianco, QUADRO.x + .06, QUADRO.y, QUADRO.z - .27 + i * .18);
const LEVA = cubo(.06, .1, .06, lam(0x3B6FB6), QUADRO.x + .1, QUADRO.y + .05, QUADRO.z - .09);

// lavandino (parete destra)
const LAVANDINO = new THREE.Vector3(3.5, 0, 2.8);
cubo(.9, .95, 1.4, M.salvia, LAVANDINO.x, .475, LAVANDINO.z); cubo(1.0, .08, 1.5, lam(0xEDE6D6), LAVANDINO.x, .99, LAVANDINO.z);
cubo(.6, .02, .9, lam(0x8FA88E), LAVANDINO.x - .05, 1.04, LAVANDINO.z);
cubo(.08, .45, .08, M.ottone, LAVANDINO.x + .35, 1.25, LAVANDINO.z); cubo(.3, .07, .07, M.ottone, LAVANDINO.x + .22, 1.45, LAVANDINO.z);

/* ---------- il personaggio: il Fai-da-te ---------- */
const P = new THREE.Group(); scena.add(P);
const corpo = new THREE.Group(); P.add(corpo);
const pelle = lam(0xE0AC80), maglia = lam(C.rosso), tuta = lam(C.salvia), scarpe = lam(0x2B2420);
const matTuta = [maglia, maglia, maglia, maglia, lam(0xffffff, { map: TEX.fronteTuta }), maglia];
const busto = new THREE.Mesh(new THREE.BoxGeometry(.5, .72, .28), matTuta); busto.position.y = 1.11; busto.castShadow = true; corpo.add(busto);
function arto(x, y, mat1, mat2, lungh) {
  const piv = new THREE.Group(); piv.position.set(x, y, 0); corpo.add(piv);
  const a = cubo(.2, lungh * .6, .2, mat1, 0, -lungh * .3, 0, piv); const b = cubo(.2, lungh * .4, .2, mat2, 0, -lungh * .8, 0, piv);
  return piv;
}
const gambaS = arto(-.13, .75, tuta, scarpe, .75), gambaD = arto(.13, .75, tuta, scarpe, .75);
const braccioS = arto(-.36, 1.44, maglia, pelle, .7), braccioD = arto(.36, 1.44, maglia, pelle, .7);
const testaP = new THREE.Group(); testaP.position.y = 1.47; corpo.add(testaP);
const testa = new THREE.Mesh(new THREE.BoxGeometry(.46, .46, .46), [pelle, pelle, pelle, pelle, lam(0xffffff, { map: TEX.faccia }), pelle]); testa.position.y = .25; testa.castShadow = true; testaP.add(testa);
const cappello = new THREE.Group(); testaP.add(cappello);
cubo(.5, .14, .5, lam(C.bosco), 0, .52, 0, cappello); cubo(.5, .05, .26, lam(C.bosco), 0, .46, .34, cappello); cubo(.1, .1, .02, lam(C.ottoneChiaro), 0, .53, .26, cappello);
const ombraP = new THREE.Mesh(new THREE.PlaneGeometry(.7, .5), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25 })); ombraP.rotation.x = -Math.PI / 2; ombraP.position.y = .02; P.add(ombraP);
const sporchi = [busto, testa, ...[gambaS, gambaD, braccioS, braccioD].flatMap(g => g.children)];
const coloriBase = sporchi.map(m => (Array.isArray(m.material) ? m.material : [m.material]).map(x => x.color.clone()));

// oggetti in mano (attaccati al braccio destro)
const mano = new THREE.Group(); mano.position.set(0, -.7, .08); braccioD.add(mano);
const OGG = {
  nastro: (() => { const g = new THREE.Group(); cubo(.22, .22, .08, lam(0x9A9A9A), 0, 0, 0, g); cubo(.1, .1, .09, lam(0xC9C9C9), 0, 0, 0, g); return g; })(),
  lampadina: (() => { const g = new THREE.Group(); cubo(.16, .18, .16, lam(0xFFF3C4, { emissive: 0x776633 }), 0, .05, 0, g); cubo(.1, .08, .1, lam(0x999999), 0, -.08, 0, g); return g; })(),
  chiave: (() => { const g = new THREE.Group(); cubo(.06, .5, .06, M.ottone, 0, .15, 0, g); cubo(.18, .08, .06, M.ottone, 0, .42, 0, g); cubo(.05, .08, .06, M.ottone, -.07, .48, 0, g); cubo(.05, .08, .06, M.ottone, .07, .48, 0, g); return g; })(),
  sturalavandino: (() => { const g = new THREE.Group(); cubo(.06, .6, .06, M.legno, 0, -.05, .05, g); cubo(.26, .14, .26, M.rosso, 0, -.38, .05, g); return g; })(),
};
Object.values(OGG).forEach(o => { o.visible = false; mano.add(o); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); });
// chiave lanciata (copia indipendente)
const CHIAVE_VOLO = OGG.chiave.clone(); CHIAVE_VOLO.visible = false; scena.add(CHIAVE_VOLO);
const CAPPELLO_VOLO = cappello.clone(); CAPPELLO_VOLO.visible = false; scena.add(CAPPELLO_VOLO);

/* ---------- particelle a cubetti (calcolate dal tempo) ---------- */
function pool(n, colore, lato, op = 1) {
  const g = new THREE.BoxGeometry(lato, lato, lato), m = new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op });
  const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; scena.add(im); im.count = 0; return im;
}
const PT = { acqua: pool(220, C.acqua, .07, .9), scintille: pool(80, 0xFFD24D, .06), fumo: pool(40, 0x555555, .16, .7), stelle: pool(8, 0xFFE066, .09), vetro: pool(24, 0xEEF6FF, .05, .9), poof: pool(40, 0xffffff, .14, .9), bolle: pool(20, 0xffffff, .06, .8) };
const dm = new THREE.Object3D();
function metti(im, lista) { im.count = lista.length; lista.forEach(([x, y, z, s = 1], i) => { dm.position.set(x, y, z); dm.scale.setScalar(s); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }); im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
export const TEMPI = {
  m1: 6, m2: 19.5, m3: 31, m4: 40, over: 50.5, menu: 53.5, fine: 58.3,
  falliti: [15.6, 28.2, 36.5, 48.0], cuori: [16.0, 28.6, 37.0, 48.4],
};
// percorsi: [t0, t1, x0, z0, x1, z1]
const CAMMINI = [[6.0, 9.0, 0, 2.6, -2.4, -0.95], [19.5, 22.0, -2.4, -0.7, 0.8, 2.0], [31.0, 34.0, 0.8, 2.0, -3.25, 1.4], [40.0, 43.0, -3.25, 1.4, 2.75, 2.8]];
const SGUARDI = [[0, 0], [9.0, Math.PI], [22.0, Math.PI], [34.0, -Math.PI / 2], [43.0, Math.PI / 2], [50.5, 0.6]];

function personaggio(t) {
  const s = { x: 0, z: 2.6, ry: 0, passo: 0, cammina: 0, bD: 0, bS: 0, bDz: 0, gD: 0, gS: 0, testaX: 0, testaZ: 0, caduta: 0, salto: 0, siede: 0, oggetto: null, visibile: t >= 4.3, scala: 1, sporco: 0, bagnato: 0, cappello: true, tremola: 0 };
  // posizione lungo i percorsi
  let ultimo = [0, 2.6];
  for (const [a, b, x0, z0, x1, z1] of CAMMINI) {
    if (t >= b) ultimo = [x1, z1];
    else if (t >= a) { const k = (t - a) / (b - a); s.x = lerp(x0, x1, k); s.z = lerp(z0, z1, k); s.cammina = 1; s.passo = (t - a) * 7; s.ry = Math.atan2(x1 - x0, z1 - z0); break; }
  }
  if (!s.cammina) {
    [s.x, s.z] = ultimo;
    let ry = 0; for (const [tt, r] of SGUARDI) if (t >= tt) ry = r;
    s.ry = ry;
    // gira gradualmente dopo un percorso
    for (const [a, b, x0, z0, x1, z1] of CAMMINI) if (t >= b && t < b + .5) { const da = Math.atan2(x1 - x0, z1 - z0); let d = ry - da; d = Math.atan2(Math.sin(d), Math.cos(d)); s.ry = da + d * liscia(seg(t, b, b + .5)); }
  }
  // comparsa
  if (t < 5.2) s.scala = liscia(seg(t, 4.3, 4.8)) * (1 + .15 * Math.sin(seg(t, 4.3, 5.2) * Math.PI));
  if (fra(t, 5.0, 6.0)) s.bD = -2.6 + Math.sin(t * 12) * .35; // saluta

  /* missione 1: caldaia */
  if (fra(t, 9.0, 10.5)) s.testaX = -.45 * liscia(seg(t, 9, 9.5));
  if (t >= 10 && t < 17.5) s.oggetto = 'nastro';
  if (fra(t, 10.5, 13.0)) { s.testaX = -.45; s.bD = -2.7 + Math.sin(t * 14) * .25; s.bS = -1.2; }
  if (fra(t, 13.0, 14.5)) { const k = seg(t, 13, 14.5); s.z += .4 * liscia(k); s.bD = -2.2 + Math.sin(t * 20) * .9; s.bS = -2.2 + Math.cos(t * 20) * .9; s.testaX = -.2; }
  if (fra(t, 14.5, 18.5) || fra(t, 13, 14.5)) s.bagnato = Math.max(s.bagnato, seg(t, 13, 14));
  if (t >= 14.5 && t < 18.5) {
    s.z += .4;
    const giu = liscia(seg(t, 14.5, 15.2)), su = liscia(seg(t, 17.5, 18.5));
    s.caduta = -Math.PI / 2 * giu * (1 - su); s.gD = s.gS = 1.2 * giu * (1 - su); s.bD = s.bS = -2.8 * giu * (1 - su);
  }
  if (fra(t, 18.5, 19.5)) { s.z += .4 * (1 - seg(t, 18.5, 19.5)); s.tremola = Math.sin(t * 50) * .08 * (1 - seg(t, 18.5, 19.5)); }
  if (t >= 13 && t < 31) s.bagnato = Math.max(s.bagnato, 1 - seg(t, 19.5, 26));

  /* missione 2: lampada */
  if (fra(t, 22.0, 23.0)) s.testaX = -.6 * liscia(seg(t, 22, 22.4));
  if (t >= 23 && t < 25.6) s.oggetto = 'lampadina';
  if (t >= 25.6 && t < 26.5) s.oggetto = 'chiave';
  for (const [a, b] of [[23.4, 24.2], [24.6, 25.4]]) if (fra(t, a, b)) { const k = seg(t, a, b); s.salto = .75 * Math.sin(k * Math.PI); s.bD = -2.9; s.gD = s.gS = .3 * Math.sin(k * Math.PI); }
  if (fra(t, 23, 25.6)) s.testaX = -.6;
  if (fra(t, 25.6, 26.5)) { const k = seg(t, 25.6, 26.5); s.bD = k < .6 ? lerp(0, 1.4, k / .6) : lerp(1.4, -3.0, (k - .6) / .4); s.testaX = -.6; }
  if (fra(t, 26.5, 27.6)) { s.bD = -3.0; s.testaX = -.6; }
  if (fra(t, 27.6, 30.5)) { const k = seg(t, 27.6, 30.5); s.tremola = Math.sin(t * 6) * .12 * (1 - k); s.testaZ = Math.sin(t * 6) * .25 * (1 - k); s.scala = 1 - .12 * Math.max(0, 1 - (t - 27.6) * 4); }

  /* missione 3: salvavita */
  if (fra(t, 34.3, 35.6)) { s.bD = -2.0 * liscia(seg(t, 34.3, 34.9)); s.testaX = -.15; }
  if (fra(t, 35.6, 36.4)) { s.bD = -2.0; s.tremola = Math.sin(t * 90) * .1; s.bS = -.6 + Math.sin(t * 70) * .6; }
  if (t >= 35.9) s.sporco = t < 40 ? 1 : 1 - seg(t, 40, 47);
  if (t >= 35.9 && t < 50.5) s.cappello = false;
  if (fra(t, 36.4, 39.5)) { s.testaX = .15 * Math.sin((t - 36.4) * 9) * (1 - seg(t, 36.4, 39.5)); }

  /* missione 4: lavandino */
  if (t >= 43 && t < 46.8) s.oggetto = 'sturalavandino';
  if (fra(t, 43.5, 46.5)) { const c = Math.sin((t - 43.5) * Math.PI * 2 * 1.2); s.bD = -1.1 + c * .35; s.salto = Math.max(0, c) * .05; s.testaX = .25; }
  if (t >= 46.6 && t < 50.5) { const k = liscia(seg(t, 46.6, 47.4)); s.x -= .7 * k; s.siede = k; s.bD = s.bS = -.4 * k; s.bagnato = 1; }

  /* game over: seduto e triste */
  if (t >= 50.5) { s.x = 2.75 - .7; s.z = 2.8; s.ry = .6; s.siede = 1; s.testaX = .45 * liscia(seg(t, 50.5, 51.5)); s.bD = s.bS = -.3; s.bagnato = Math.max(.4, 1 - seg(t, 50.5, 56)); }

  if (s.cammina) { s.gD = Math.sin(s.passo) * .6; s.gS = -s.gD; s.bD = s.oggetto ? -.5 : -s.gD * .8; s.bS = s.gD * .8; }
  return s;
}

function applica(t) {
  const s = personaggio(t);
  P.visible = s.visibile; P.position.set(s.x + s.tremola, 0, s.z); P.rotation.y = s.ry; P.scale.setScalar(s.scala);
  corpo.rotation.x = s.caduta; corpo.position.y = s.salto + (s.cammina ? Math.abs(Math.sin(s.passo)) * .05 : 0) - s.siede * .5;
  gambaD.rotation.x = s.gD - s.siede * 1.4; gambaS.rotation.x = s.gS - s.siede * 1.4;
  braccioD.rotation.x = s.bD; braccioS.rotation.x = s.bS; braccioD.rotation.z = 0; braccioS.rotation.z = 0;
  testaP.rotation.x = s.testaX; testaP.rotation.z = s.testaZ;
  cappello.visible = s.cappello;
  Object.entries(OGG).forEach(([k, o]) => { o.visible = s.oggetto === k; });
  ombraP.material.opacity = .25 * (1 - s.salto * .6);
  // sporco di fuliggine e bagnato
  const nero = new THREE.Color(0x1A1A1A), blu = new THREE.Color(0x3E6FA0);
  sporchi.forEach((m, i) => (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt, j) => {
    mt.color.copy(coloriBase[i][j]).lerp(nero, s.sporco * .75).lerp(blu, s.bagnato * .18);
  }));
  // lampo bianco della scossa
  const scossa = fra(t, 35.6, 36.3) && Math.floor(t * 20) % 2 === 0;
  sporchi.forEach(m => (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { mt.emissive?.setHex(scossa ? 0xffffff : 0x000000); }));
  return s;
}

/* ---------- mondo: guasti, luci, particelle ---------- */
function mondo(t, s) {
  // nastro sul tubo
  NASTRO.visible = t >= 12 && t < 50; NASTRO.scale.setScalar(t < 12.6 ? liscia(seg(t, 12, 12.6)) : 1);
  // pozza
  const pz = .35 + .9 * liscia(seg(t, 13, 17)) + .05 * Math.sin(t * .8); POZZA.scale.set(pz, 1, pz * .8);
  // lampada: sfarfalla finché non si rompe a 27 s
  let acc = 1;
  if (t < 27) { const c = t % 2.6; if (c < .5) acc = Math.sin(c * 60) > 0 ? 1 : .3; if (fra(t, 22, 27)) acc = Math.sin(t * 23) * Math.sin(t * 7) > -.2 ? 1 : .25; }
  else acc = 0;
  BULBO.visible = t < 27; BULBO.material.emissiveIntensity = acc;
  LUCE.intensity = 6 * acc;
  // salvavita: su a 35, giù a 36
  LEVA.position.y = QUADRO.y + (fra(t, 35.0, 36.0) ? .12 : -.02);
  // luce generale
  let amb = 1.0;
  if (t >= 27) amb = .82;
  if (fra(t, 35.0, 35.6)) amb = 1.5;
  if (fra(t, 35.6, 36.2)) amb = Math.floor(t * 16) % 2 ? 1.7 : .5;
  if (t >= 50.5) amb = lerp(.82, .55, seg(t, 50.5, 52));
  emi.intensity = amb; sole.intensity = 1.5 * amb;

  // chiave lanciata (25.6–28.2): sale, colpisce la lampadina, ricade sulla testa e poi a terra
  CHIAVE_VOLO.visible = fra(t, 26.5, 28.4);
  if (CHIAVE_VOLO.visible) {
    const sx = 0.8, sz = 2.0, testaY = 1.95;
    let p;
    if (t < 27) { const k = seg(t, 26.5, 27); p = [lerp(sx, LAMPADA.x, k), lerp(1.9, LAMPADA.y - .1, k) + Math.sin(k * Math.PI) * .2, lerp(sz, LAMPADA.z, k)]; }
    else if (t < 27.6) { const k = seg(t, 27, 27.6); p = [lerp(LAMPADA.x, sx, k), lerp(LAMPADA.y - .1, testaY, k * k), lerp(LAMPADA.z, sz, k)]; }
    else { const k = seg(t, 27.6, 28.4); p = [sx + .6 * k, testaY + Math.sin(k * Math.PI) * .5 - k * 1.85, sz + .3 * k]; }
    CHIAVE_VOLO.position.set(...p); CHIAVE_VOLO.rotation.set(t * 9, 0, t * 6);
  }
  // cappello che vola via con la scossa e resta a terra
  CAPPELLO_VOLO.visible = t >= 35.9 && t < 50.5;
  if (CAPPELLO_VOLO.visible) {
    const k = seg(t, 35.9, 37.0), bx = -3.25, bz = 1.4;
    CAPPELLO_VOLO.position.set(bx + .9 * k, 1.97 + Math.sin(k * Math.PI) * 1.3 - k * 1.45, bz + .5 * k);
    CAPPELLO_VOLO.rotation.set(k * 6, k * 3, 0);
  }

  // particelle
  const acqua = [], sc = [], fumo = [], stelle = [], vetro = [], poof = [], bolle = [];
  // comparsa
  if (fra(t, 4.2, 5.4)) for (let i = 0; i < 40; i++) { const k = seg(t, 4.2, 5.4), a = caso(i) * 6.28, r = .3 + k * 1.2 * (.6 + caso(i + 50) * .6); poof.push([Math.cos(a) * r, .2 + caso(i + 99) * 1.6 + k * .4, 2.6 + Math.sin(a) * r, 1 - k]); }
  // gocciolio caldaia (sempre) e getto (13–17.5)
  for (let i = 0; i < 6; i++) { const k = (t * .7 + i / 6) % 1; acqua.push([CALDAIA.x + .12, CALDAIA.y - 1.5 - k * .95, CALDAIA.z + .05, .8]); }
  if (fra(t, 13, 17.6)) for (let i = 0; i < 120; i++) {
    const vita = .7, nasc = 13 + i * (4.6 / 120); if (t < nasc) continue; const a = ((t - nasc) % vita);
    acqua.push([CALDAIA.x + .12 + (caso(i) - .5) * .15 + a * .2, CALDAIA.y - 1.25 + a * 2.2 - a * a * 4.9, CALDAIA.z + .1 + a * 3.0, 1]);
  }
  // gocce dal personaggio bagnato
  if (s.bagnato > .3 && s.visibile) for (let i = 0; i < 6; i++) { const k = (t * 1.1 + i / 6) % 1; acqua.push([s.x + (caso(i) - .5) * .5, 1.4 - k * 1.4 - s.siede * .5, s.z + (caso(i + 6) - .5) * .3, .7]); }
  // lampadina rotta (27): scintille e vetri
  if (fra(t, 27, 28.2)) for (let i = 0; i < 40; i++) { const k = seg(t, 27, 28.2), a = caso(i + 200) * 6.28, v = .8 + caso(i + 300) * 1.4; sc.push([LAMPADA.x + Math.cos(a) * v * k, LAMPADA.y - .15 + caso(i + 400) * v * k - 4.9 * k * k * .6, LAMPADA.z + Math.sin(a) * v * k, 1 - k * .7]); }
  if (fra(t, 27, 28.6)) for (let i = 0; i < 24; i++) { const k = seg(t, 27, 28.6); vetro.push([LAMPADA.x + (caso(i + 500) - .5) * .8 * k, Math.max(.03, LAMPADA.y - .15 - 4.9 * k * k * 1.9 * (.7 + caso(i) * .3)), LAMPADA.z + (caso(i + 600) - .5) * .8 * k]); }
  // stelline della botta in testa
  if (fra(t, 27.6, 30.5) && s.visibile) for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.256; stelle.push([s.x + Math.cos(a) * .4, 2.25 + Math.sin(t * 3 + i) * .05, s.z + Math.sin(a) * .4]); }
  // scossa del salvavita
  if (fra(t, 35.6, 36.6)) for (let i = 0; i < 80; i++) { const k = ((t - 35.6) * 2 + caso(i)) % 1, a = caso(i + 700) * 6.28, v = .4 + caso(i + 800) * .9; sc.push([QUADRO.x + .1 + Math.abs(Math.cos(a)) * v * k * 1.5, QUADRO.y + Math.sin(a) * v * k, QUADRO.z + Math.sin(a * 1.7) * v * k, 1 - k]); }
  if (fra(t, 36.0, 40.0) && s.visibile) for (let i = 0; i < 40; i++) { const k = ((t - 36) * .5 + i / 40) % 1; fumo.push([s.x + (caso(i) - .5) * .4 + k * .2, 2.0 + k * 1.6, s.z + (caso(i + 40) - .5) * .4, (.5 + k) * (1 - seg(t, 39, 40))]); }
  // lavandino: bolle mentre stura, poi geyser (46.5–49.5)
  if (fra(t, 43.5, 46.6)) for (let i = 0; i < 20; i++) { const k = (t * .8 + i / 20) % 1; bolle.push([LAVANDINO.x - .05 + (caso(i) - .5) * .5, 1.05 + k * .25, LAVANDINO.z + (caso(i + 20) - .5) * .7, 1 - k]); }
  if (fra(t, 46.5, 49.8)) for (let i = 0; i < 200; i++) {
    const vita = 1.1, nasc = 46.5 + caso(i + 900) * vita; if (t < nasc) continue; const a = (t - nasc) % vita;
    const v = 6 + caso(i) * 1.5, ang = (caso(i + 77) - .5) * .6;
    const y = Math.min(3.95, 1.05 + v * a - 4.9 * a * a * 1.4);
    acqua.push([LAVANDINO.x - .05 + Math.sin(ang) * a * 1.6 - a * .8, Math.max(.03, y), LAVANDINO.z + Math.cos(ang * 3) * a * .4 * (caso(i + 3) - .5) * 2, 1]);
  }
  metti(PT.acqua, acqua.slice(0, 220)); metti(PT.scintille, sc.slice(0, 80)); metti(PT.fumo, fumo); metti(PT.stelle, stelle); metti(PT.vetro, vetro); metti(PT.poof, poof); metti(PT.bolle, bolle);
}

/* ---------- telecamera ---------- */
const KCAM = [
  [0, [0, 3.9, 11.0], [0, 1.8, 0]],
  [4, [0, 3.2, 8.6], [0, 1.6, 1.2]],
  [6, [0, 3.2, 8.6], [0, 1.6, 1.2]],
  [9, [0.8, 3.3, 4.8], [-2.2, 1.5, -1.0]],
  [14.2, [0.8, 3.3, 4.8], [-2.2, 1.5, -1.0]],
  [15.2, [0.9, 3.4, 5.6], [-2.1, 1.1, -0.3]],
  [19.5, [0.9, 3.4, 5.6], [-2.1, 1.1, -0.3]],
  [22, [3.0, 2.8, 7.6], [0.6, 2.1, 1.6]],
  [31, [3.0, 2.8, 7.6], [0.6, 2.1, 1.6]],
  [34, [-1.0, 2.4, 3.6], [-3.7, 1.8, 1.2]],
  [40, [-1.0, 2.4, 3.6], [-3.7, 1.8, 1.2]],
  [43, [0.4, 2.7, 6.8], [2.8, 1.9, 2.6]],
  [50.5, [0.4, 2.7, 6.8], [2.8, 1.9, 2.6]],
  [53, [0.2, 2.2, 6.6], [2.1, 1.0, 2.7]],
  [64, [0.2, 2.2, 6.6], [2.1, 1.0, 2.7]],
];
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), vD = new THREE.Vector3();
function telecamera(t) {
  let i = 0; while (i < KCAM.length - 2 && t >= KCAM[i + 1][0]) i++;
  const [ta, pa, la] = KCAM[i], [tb, pb, lb] = KCAM[i + 1];
  const k = liscia(seg(t, ta, tb));
  vA.set(...pa).lerp(vB.set(...pb), k); vC.set(...la).lerp(vD.set(...lb), k);
  // piccole scosse sugli impatti
  const scossa = [[15.2, .35], [27.0, .25], [27.6, .2], [35.6, .5], [46.6, .45]].reduce((m, [tt, f]) => m + (t >= tt && t < tt + .4 ? f * (1 - (t - tt) / .4) : 0), 0);
  vA.x += Math.sin(t * 61) * .06 * scossa; vA.y += Math.cos(t * 47) * .06 * scossa;
  cam.position.copy(vA); cam.lookAt(vC);
  cam.fov = t < 4 ? lerp(66, 60, seg(t, 0, 4)) : 60; cam.updateProjectionMatrix();
}

/* ---------- interfaccia da videogioco (disegnata a piena risoluzione) ---------- */
const out = document.getElementById('out'), x = out.getContext('2d');
const PF = '"Press Start 2P"';
function testo(str, px, X, Y, col, allin = 'left', ombra = true) {
  x.font = `${px}px ${PF}`; x.textAlign = allin; x.textBaseline = 'alphabetic';
  if (ombra) { x.fillStyle = 'rgba(0,0,0,.65)'; x.fillText(str, X + px / 8, Y + px / 8); }
  x.fillStyle = col; x.fillText(str, X, Y);
}
const CUORE = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
function sprite(mappa, X, Y, s, col, bordo) {
  mappa.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { x.fillStyle = typeof col === 'object' ? col[c] : col; x.fillRect(X + i * s, Y + j * s, s, s); } }));
}
const ICONE = {
  nastro: { m: ['..GGGG..', '.GGGGGG.', 'GGG..GGG', 'GG....GG', 'GG....GG', 'GGG..GGG', '.GGGGGG.', '..GGGG..'], c: { G: '#9A9A9A' } },
  lampadina: { m: ['..YYYY..', '.YYYYYY.', '.YYWYYY.', '.YYYYYY.', '..YYYY..', '...GG...', '...GG...', '...GG...'], c: { Y: '#FFE27A', W: '#FFFFFF', G: '#999999' } },
  chiave: { m: ['.O....O.', '.OO..OO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...', '...OO...'], c: { O: '#C9A15A' } },
  sturalavandino: { m: ['...LL...', '...LL...', '...LL...', '...LL...', '..RRRR..', '.RRRRRR.', 'RRRRRRRR', 'RRRRRRRR'], c: { L: '#C9A06A', R: '#C33222' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'lampadina', 'chiave', 'sturalavandino', null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', lampadina: 'Lampadina', chiave: 'Chiave inglese', sturalavandino: 'Sturalavandino' };

function hud(t, s) {
  // cuori in alto a sinistra
  const persi = TEMPI.cuori.filter(c => t >= c).length;
  for (let i = 0; i < 4; i++) {
    const vivo = i < 4 - persi, appena = TEMPI.cuori[3 - i] !== undefined && fra(t, TEMPI.cuori[3 - i], TEMPI.cuori[3 - i] + .8);
    if (appena && Math.floor(t * 10) % 2) continue;
    sprite(CUORE, 60 + i * 92, 150, 11, '#1a1a1a'); sprite(CUORE, 54 + i * 92, 144, 11, vivo ? '#E8352A' : '#5a5a5a');
  }
  // marchio in alto a destra
  x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 136, 270, 70); testo('SEPROC', 30, W - 195, 186, '#EDF0EA', 'center');
  // titolo iniziale
  if (t < 4.2) {
    const a = 1 - seg(t, 3.6, 4.2);
    x.globalAlpha = a; x.fillStyle = 'rgba(20,24,19,.55)'; x.fillRect(0, 520, W, 520);
    testo('LA STANZA', 76, W / 2, 680, '#D9BF87', 'center'); testo('DEI GUASTI', 76, W / 2, 790, '#D9BF87', 'center');
    testo('un gioco SEPROC', 30, W / 2, 870, '#EDF0EA', 'center');
    if (Math.floor(t * 2) % 2 === 0 || t > 3.3) testo(t > 3.3 ? '> START <' : 'PREMI START', 36, W / 2, 990, t > 3.3 ? '#FFE27A' : '#ffffff', 'center');
    x.globalAlpha = 1;
  }
  // giocatore entra
  if (fra(t, 4.6, 6.6)) { x.globalAlpha = 1 - seg(t, 6.1, 6.6); testo('GIOCATORE 1: IL FAI-DA-TE', 30, W / 2, 1230, '#FFE27A', 'center'); x.globalAlpha = 1; }
  // banner missione
  const MISS = [[TEMPI.m1, 'Ripara la caldaia'], [TEMPI.m2, 'Ripara la luce'], [TEMPI.m3, 'Riaccendi la corrente'], [TEMPI.m4, 'Sblocca il lavandino']];
  MISS.forEach(([t0, nome], i) => {
    if (!fra(t, t0, t0 + 3.4)) return;
    const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 3, t0 + 3.4), y = 300 - (1 - k) * 200;
    x.globalAlpha = u; x.fillStyle = 'rgba(20,24,19,.82)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
    testo(`MISSIONE ${i + 1}/4`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 38, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
  });
  // missione fallita
  TEMPI.falliti.forEach(t0 => {
    if (!fra(t, t0, t0 + 2.2)) return;
    const k = seg(t, t0, t0 + .25), u = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = lerp(1.8, 1, liscia(k));
    x.save(); x.globalAlpha = u; x.translate(W / 2, 860); x.rotate(-.06); x.scale(sc, sc);
    x.fillStyle = 'rgba(195,50,34,.92)'; x.fillRect(-420, -95, 840, 170); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-420, -95, 840, 170);
    testo('MISSIONE', 50, 0, -15, '#ffffff', 'center'); testo('FALLITA', 50, 0, 55, '#ffffff', 'center');
    x.restore(); x.globalAlpha = 1;
  });
  // barra degli oggetti
  if (t < TEMPI.over + 2) {
    const sel = s.oggetto ? SLOT.indexOf(s.oggetto) : -1, n = SLOT.length, lato = 116, gap = 8, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1470;
    x.globalAlpha = t >= TEMPI.over ? 1 - seg(t, TEMPI.over, TEMPI.over + 1.5) : 1;
    SLOT.forEach((k, i) => {
      const X = X0 + i * (lato + gap);
      x.fillStyle = 'rgba(30,30,30,.72)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#7a7a7a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato);
      if (k) sprite(ICONE[k].m, X + 18, Y0 + 18, 10, ICONE[k].c);
    });
    if (s.oggetto && NOMI[s.oggetto]) testo(NOMI[s.oggetto], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    x.globalAlpha = 1;
  }
  // nuvoletta "?" e "!"
  const bolla = (str, t0, t1, wx, wy, wz) => { if (!fra(t, t0, t1)) return; const v = new THREE.Vector3(wx, wy, wz).project(cam); const bx = (v.x * .5 + .5) * W, by = (-v.y * .5 + .5) * H; x.fillStyle = '#fff'; x.fillRect(bx - 45, by - 110, 90, 90); x.fillStyle = '#2A3328'; x.fillRect(bx - 12, by - 22, 24, 24); testo(str, 54, bx, by - 38, '#2A3328', 'center', false); };
  bolla('?', 9.3, 10.4, s.x, 2.5, s.z); bolla('!', 13.0, 13.9, s.x, 2.5, s.z); bolla('?', 22.3, 23.2, s.x, 2.5, s.z); bolla('!', 26.95, 27.6, s.x, 2.5, s.z); bolla('?', 34.0, 34.4, s.x, 2.5, s.z); bolla('!', 46.5, 47.2, s.x, 2.1, s.z);
  // game over
  if (t >= TEMPI.over) {
    const k = seg(t, TEMPI.over, TEMPI.over + 1.5); x.fillStyle = `rgba(90,0,0,${.55 * k})`; x.fillRect(0, 0, W, H);
    if (t >= 52) { const d = liscia(seg(t, 52, 52.6)); testo('GAME OVER', 92, W / 2, lerp(300, 720, d), '#E8352A', 'center'); testo('Hai finito i cuori.', 32, W / 2, lerp(380, 810, d), '#ffffff', 'center'); }
    if (t >= TEMPI.menu) {
      const scelta = t >= 55.3 ? 1 : 0, premuto = fra(t, 56.5, 57.5);
      ['Riprova da solo', 'Chiama SEPROC'].forEach((v, i) => {
        const Y = 1020 + i * 150, on = i === scelta;
        x.fillStyle = on ? (premuto && Math.floor(t * 8) % 2 ? '#5E8C4E' : '#44513F') : 'rgba(40,40,40,.85)'; x.fillRect(170, Y, W - 340, 116);
        x.strokeStyle = on ? '#FFE27A' : '#888'; x.lineWidth = 6; x.strokeRect(170, Y, W - 340, 116);
        testo(v, 38, W / 2, Y + 76, on ? '#ffffff' : '#bbbbbb', 'center');
        if (on) testo('>', 44, 205, Y + 78, '#FFE27A', 'left');
      });
    }
  }
  // lampo e cartolina finale
  if (t >= 57.4) {
    const f = t < TEMPI.fine ? seg(t, 57.4, TEMPI.fine) : 1 - seg(t, TEMPI.fine, TEMPI.fine + .5);
    if (t >= TEMPI.fine) finale(t);
    x.fillStyle = `rgba(255,255,255,${f})`; x.fillRect(0, 0, W, H);
  }
}
function finale(t) {
  x.fillStyle = CSS.carta; x.fillRect(0, 0, W, H);
  const k = liscia(seg(t, TEMPI.fine + .2, TEMPI.fine + 1));
  x.globalAlpha = k;
  x.fillStyle = CSS.salvia; x.font = '800 120px Archivo'; try { x.fontStretch = 'expanded'; } catch (e) {} x.textAlign = 'center'; x.fillText('SEPROC', W / 2, 600);
  x.font = '700 30px Lato'; try { x.fontStretch = 'normal'; } catch (e) {} x.fillText('IMPIANTI E MANUTENZIONI · ROMA', W / 2, 660);
  x.fillStyle = CSS.ottone; x.fillRect(W / 2 - 220, 715, 440, 6);
  x.fillStyle = CSS.bosco; x.font = '800 74px Archivo'; try { x.fontStretch = 'expanded'; } catch (e) {} x.fillText('Il fai-da-te', W / 2, 880); x.fillText('ha perso.', W / 2, 965);
  x.fillStyle = CSS.rosso; x.fillText('Chiama chi vince.', W / 2, 1070);
  const p = 1 + .04 * Math.sin(t * 5);
  x.save(); x.translate(W / 2, 1240); x.scale(p, p); x.fillStyle = CSS.rosso; x.beginPath(); x.roundRect(-330, -70, 660, 140, 70); x.fill();
  x.fillStyle = '#fff'; x.font = '800 66px Archivo'; try { x.fontStretch = 'expanded'; } catch (e) {} x.fillText('333 759 9212', 0, 24); x.restore();
  x.fillStyle = CSS.bosco; x.font = '700 40px Archivo'; try { x.fontStretch = 'expanded'; } catch (e) {} x.fillText('seproctermica.it', W / 2, 1400);
  // piccolo personaggio a pixel che saluta
  const fm = ['..KKKK..', '.KKKKKK.', '..SSSS..', '..S.S...', '..SSSS..', '.RRGGRR.', 'S.RGGR.S', '..GGGG..', '..G..G..', '..D..D..'];
  sprite(fm.map((r, j) => j === 6 && Math.floor(t * 3) % 2 ? 'S.RGGR..' : r), W / 2 - 48, 1490, 12, { K: CSS.bosco, S: '#E0AC80', R: CSS.rosso, G: CSS.salvia, D: '#2B2420' });
  x.globalAlpha = 1; x.textAlign = 'left';
}

/* ---------- un fotogramma ---------- */
export function fotogramma(t) {
  const s = applica(t); mondo(t, s); telecamera(t);
  renderer.render(scena, cam);
  x.imageSmoothingEnabled = false; x.drawImage(gl, 0, 0, W, H);
  // leggera vignettatura da gioco
  const g = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  hud(t, s);
}

/* ---------- comandi: anteprima, scorrimento, esportazione ---------- */
await document.fonts.load(`30px ${PF}`); await document.fonts.load('800 60px Archivo'); await document.fonts.load('700 30px Lato');
const cursore = document.getElementById('tempo'), lt = document.getElementById('t'), stato = document.getElementById('stato');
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
  await fetch('/?nome=reel-seproc-fai-da-te.mp4', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: buf });
  stato.textContent = `Fatto: ${(buf.byteLength / 1e6).toFixed(1)} MB`;
  return buf.byteLength;
};
document.getElementById('esporta').onclick = () => window.__esporta();
mostra(0);
window.__pronto = true;
