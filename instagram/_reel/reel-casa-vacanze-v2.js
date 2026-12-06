// SEPROC – "La stanza dei guasti" · MAPPA: CASA AI TROPICI (boss level)
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 59, FILE = 'reel-casa-vacanze.mp4';
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7CC0EC };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(67); const CASO = Array.from({ length: 4096 }, () => R());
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
  pavimento: pix(16, 16, x => { rumore(x, 16, 16, [232, 222, 200], 10, 1); x.fillStyle = 'rgba(120,100,70,.35)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); }),
  muro: pix(16, 16, x => rumore(x, 16, 16, [246, 236, 214], 8, 2)),
  soffitto: pix(16, 4, x => { rumore(x, 16, 4, [196, 160, 110], 14, 4); x.fillStyle = 'rgba(80,50,20,.35)'; x.fillRect(0, 3, 16, 1); }, [6, 18]),
  piastrelle: pix(16, 16, x => { rumore(x, 16, 16, [120, 190, 196], 12, 3); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); }),
  tropici: pix(32, 20, x => {
    for (let j = 0; j < 20; j++) { x.fillStyle = `rgb(${120 + j * 4},${200 - j},${250 - j * 3})`; x.fillRect(0, j, 32, 1); }
    x.fillStyle = '#FFF4B0'; x.fillRect(24, 2, 4, 4); x.fillStyle = '#FFFFFF'; x.fillRect(25, 3, 2, 2);
    x.fillStyle = '#1FA2C8'; x.fillRect(0, 11, 32, 4); x.fillStyle = '#5CCBE0'; x.fillRect(0, 11, 32, 1);
    x.fillStyle = '#F3DFA2'; x.fillRect(0, 15, 32, 5);
    // palme
    [[5, 15], [13, 16], [27, 15]].forEach(([px, py]) => { x.fillStyle = '#8A5A2E'; x.fillRect(px, py - 9, 1, 9); x.fillStyle = '#2F8A3A'; x.fillRect(px - 3, py - 10, 7, 1); x.fillRect(px - 2, py - 11, 5, 1); x.fillRect(px - 4, py - 9, 2, 1); x.fillRect(px + 3, py - 9, 2, 1); });
  }),
  tappeto: pix(8, 8, x => { x.fillStyle = '#E8A040'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#2F8A3A'; x.fillRect(1, 1, 6, 6); x.fillStyle = '#E8A040'; x.fillRect(3, 0, 2, 8); x.fillRect(0, 3, 8, 2); x.fillStyle = '#C33222'; x.fillRect(3, 3, 2, 2); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci: giorno ai tropici ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0xFFE8C0, 0x6A4A2A, .7); scena.add(ambiente);
const sole = new THREE.SpotLight(0xFFD080, 55, 12, .6, .5, 1.2); sole.position.set(-0.2, 2.4, -3.4); sole.target.position.set(0.2, 0, 1.0); sole.castShadow = true; sole.shadow.mapSize.set(512, 512); scena.add(sole, sole.target);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), legno: lam(0xC9A06A), legnoScuro: lam(0x7A5634), rattan: lam(0xD8B070), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), ottone: lam(C.ottone), cromo: lam(0xC9CED2), foglia: lam(0x2F8A3A), foglia2: lam(0x4FAA4A), acqua: lam(C.acqua, { transparent: true, opacity: .8 }) };

// stanza: x -3..3, z -2..4, soffitto di travi in legno; grande finestra sul mare
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.pavimento.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  for (let i = 0; i < 4; i++) cubo(.14, .14, 6, M.legnoScuro, -2.25 + i * 1.5, 3.1, 1);
  const parete = (w, x, z, ry) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), lam(0xffffff, { map: tm })); b.position.set(x, 1.6, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2); parete(6, 0, 4, Math.PI);
  // finestrone sul mare con le palme
  const f = new THREE.Group(); f.position.set(-0.4, 1.55, -1.97); scena.add(f);
  const vista = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshBasicMaterial({ map: TEX.tropici, toneMapped: false })); vista.position.z = .01; f.add(vista);
  [[2.4, .1, 0, .75], [2.4, .1, 0, -.75], [.1, 1.5, -1.15, 0], [.1, 1.5, 1.15, 0], [.06, 1.4, 0, 0]].forEach(([a, b, px, py]) => cubo(a, b, .1, M.legnoScuro, px, py, .04, f));
  [-1, 1].forEach(sx => cubo(.3, 1.9, .05, lam(0xF4F0E4), sx * 1.4, .05, .15, f)); // tende di lino
  const fascio = new THREE.Mesh(new THREE.BoxGeometry(2.0, .02, 2.6), new THREE.MeshBasicMaterial({ color: 0xFFC060, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  fascio.position.set(-0.3, .02, 0.2); scena.add(fascio);
  // letto con zanzariera a sinistra
  cubo(1.6, .35, 2.0, M.rattan, -1.95, .18, 0.8); cubo(1.5, .2, 1.9, M.bianco, -1.95, .45, 0.8); cubo(1.54, .06, 1.2, lam(0xF2C14E), -1.95, .57, 1.1);
  cubo(.6, .14, .32, M.bianco, -2.35, .62, 0.0); cubo(.6, .14, .32, M.bianco, -1.55, .62, 0.0);
  cubo(1.7, 2.0, 2.1, lam(0xFFFFFF, { transparent: true, opacity: .14 }), -1.95, 1.65, 0.8).castShadow = false; // zanzariera
  // poltrona di rattan, monstera, tappeto, tavola da surf
  cubo(.7, .3, .7, M.rattan, 1.2, .2, -1.0); cubo(.7, .6, .1, M.rattan, 1.2, .6, -1.35); cubo(.6, .1, .6, lam(0x2F8A3A), 1.2, .4, -0.95);
  [[2.5, -1.5], [-2.6, -1.5]].forEach(([px, pz], k) => { cubo(.4, .4, .4, lam(0xE8E0D0), px, .2, pz); for (let i = 0; i < 8; i++) cubo(.34, .06, .26, i % 2 ? M.foglia : M.foglia2, px + Math.cos(i * .8) * .25, .55 + (i % 4) * .22, pz + Math.sin(i * .8) * .25).rotation.set(Math.sin(i) * .6, i, Math.cos(i) * .5); });
  const tap = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), lam(0xffffff, { map: TEX.tappeto.clone() })); tap.material.map.wrapS = tap.material.map.wrapT = THREE.RepeatWrapping; tap.material.map.repeat.set(4, 3); tap.material.map.needsUpdate = true;
  tap.rotation.x = -Math.PI / 2; tap.position.set(0.3, .01, 1.3); tap.receiveShadow = true; scena.add(tap);
  cubo(.08, 1.9, .5, lam(0xF2A03A), -2.92, 1.0, 1.6).rotation.z = .08; cubo(.09, 1.6, .08, lam(0x1FA2C8), -2.91, 1.0, 1.6);
}

/* ---------- ventilatore a soffitto ---------- */
const ventS = new THREE.Group(); ventS.position.set(0.3, 2.85, 1.2); scena.add(ventS);
cubo(.04, .3, .04, M.legnoScuro, 0, .15, 0, ventS); cubo(.2, .1, .2, M.ottone, 0, 0, 0, ventS);
const pale = new THREE.Group(); ventS.add(pale); for (let i = 0; i < 4; i++) { const p = cubo(.7, .02, .16, M.rattan, 0, -.02, 0, pale); p.geometry.translate(.42, 0, 0); p.rotation.y = i * Math.PI / 2; }

/* ---------- doccia aperta nell'angolo destro (missione 1) ---------- */
const pd = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), lam(0xffffff, { map: TEX.piastrelle.clone() })); pd.material.map.wrapS = pd.material.map.wrapT = THREE.RepeatWrapping; pd.material.map.repeat.set(1.5, 2); pd.material.map.needsUpdate = true;
pd.position.set(2.98, 1.0, 2.7); pd.rotation.y = -Math.PI / 2; scena.add(pd);
cubo(1.0, .06, 1.2, M.bianco, 2.45, .03, 2.7); cubo(.02, 1.9, .02, M.cromo, 1.95, 1.0, 2.1);
const MISC = new THREE.Vector3(2.95, 1.1, 2.7);
cubo(.06, .12, .2, M.cromo, MISC.x, MISC.y, MISC.z);
const GANCIO = new THREE.Vector3(2.86, 1.95, 2.7); cubo(.05, .05, .05, M.cromo, GANCIO.x + .05, GANCIO.y, GANCIO.z);
const tuboD = new THREE.InstancedMesh(new THREE.BoxGeometry(.04, .04, .04), M.cromo, 20); tuboD.frustumCulled = false; scena.add(tuboD);
const soff = new THREE.Group(); scena.add(soff); cubo(.14, .05, .14, M.cromo, 0, 0, 0, soff); cubo(.04, .16, .04, M.cromo, 0, -.09, 0, soff);
const giunto = cubo(.07, .07, .07, M.cromo, 0, 0, 0);
const nastroG = cubo(.1, .1, .1, lam(0x9A9A9A), 0, 0, 0); nastroG.visible = false;
const pozza = cubo(1, .012, 1, M.acqua, 2.3, .012, 2.4); pozza.castShadow = false;

/* ---------- quadro elettrico con salvavita (missione 2) ---------- */
const QE = new THREE.Vector3(-2.96, 1.7, 2.6);
cubo(.06, .75, .95, lam(0x8A8F92), QE.x - .01, QE.y, QE.z); cubo(.08, .6, .82, lam(0xE6E8E4), QE.x, QE.y, QE.z);
for (let i = 0; i < 5; i++) { cubo(.06, .26, .12, M.bianco, QE.x + .06, QE.y, QE.z - .3 + i * .15); if (i !== 1) cubo(.05, .08, .05, lam(0x222222), QE.x + .1, QE.y + .05, QE.z - .3 + i * .15); }
const levaQE = cubo(.06, .09, .06, lam(0x3B6FB6), QE.x + .1, QE.y, QE.z - .15);
const nastroQE = [cubo(.02, .03, .2, lam(0x9A9A9A)), cubo(.02, .03, .2, lam(0x9A9A9A))];
nastroQE.forEach((n, i) => { n.position.set(QE.x + .13, QE.y + .02, QE.z - .15); n.rotation.x = i ? .7 : -.7; n.visible = false; });
const bruciaQE = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshBasicMaterial({ color: 0x15110E, transparent: true, opacity: 0 })); bruciaQE.position.set(-2.98, QE.y + .15, QE.z); bruciaQE.rotation.y = Math.PI / 2; scena.add(bruciaQE);

/* ---------- il boss: condizionatore (missione 3) ---------- */
const AC = new THREE.Vector3(1.7, 2.45, -1.8);
const condiz = new THREE.Group(); condiz.position.copy(AC); scena.add(condiz);
cubo(1.3, .44, .3, lam(0xF4F4EE, { emissive: 0x3A3632 }), 0, 0, 0, condiz); cubo(1.2, .02, .02, lam(0xDDDDD5), 0, .06, .16, condiz);
const aletta = new THREE.Group(); aletta.position.set(0, -.19, .14); condiz.add(aletta); cubo(1.15, .04, .14, lam(0xE6E6DE), 0, 0, .05, aletta);
const occhi = [-.28, .28].map(dx => cubo(.12, .06, .02, new THREE.MeshBasicMaterial({ color: 0x220808 }), dx, .02, .16, condiz));
const nastroAC = cubo(.3, .1, .03, lam(0x9A9A9A), .1, -.19, .2, condiz); nastroAC.visible = false;
const luceBoss = new THREE.PointLight(0xFF3A1A, 0, 4, 1.4); luceBoss.position.set(AC.x, AC.y - .3, AC.z + .6); scena.add(luceBoss);
const teleVolo = cubo(.07, .03, .24, M.bianco); teleVolo.visible = false;
const nastroVolo = cubo(.16, .16, .06, lam(0x9A9A9A)); nastroVolo.visible = false;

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
const PT = { acqua: pool(240, C.acqua, .045, .85), caldo: pool(260, 0xFF6A3A, .07, .7), fumo: pool(300, 0x4A4846, .16, .85), scintille: pool(80, 0xFFE27A, .04) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 45.5, over: 46, menu: 48.5, fine: 53.2,
  scoppia: 18.0, leve: [25.6, 26.6, 27.6], bzzt: 29.4,
  boss: 34.0, bip: [35.6, 36.0, 36.4], soffio1: 36.8, lancio: 37.6, bonk: 38.2, ritorno: 38.6, lancioNastro: 39.6, attacca: 40.3, crac: 40.8,
  cuori: [21.2, 31.0, 45.0], falliti: [20.6, 30.4],
};
function temperatura(t) { return 35 + 2 * seg(t, T.bzzt, 31) + 2 * seg(t, T.soffio1, T.soffio1 + .6) + 2 * seg(t, T.ritorno, T.ritorno + .6) + 5 * seg(t, T.crac, 44.5); }
function vitaBoss(t) { if (t < T.boss) return 0; if (t < T.boss + 1.2) return seg(t, T.boss + .2, T.boss + 1.2); let v = 1; if (t >= T.bonk) v = .88; if (t >= T.attacca) v = .8; if (t >= T.crac) v = lerp(.8, 1, seg(t, T.crac, T.crac + .8)); return v; }
const POV = [
  [10.0, 0, 1.65, 1.4, 0, -0.02, 0],
  [11.0, 0, 1.65, 1.4, 0.5, 0.05, 0],
  [11.8, 0, 1.65, 1.4, -1.2, 0.05, 0],
  [12.4, 0, 1.65, 1.4, -2.0, 0, 0],
  [14.8, 1.8, 1.65, 2.7, -1.5708, -0.1, 0],
  [18.0, 1.8, 1.65, 2.7, -1.5708, -0.1, 0],
  [18.5, 1.5, 1.6, 2.5, -1.45, 0.05, 0.08],
  [21.6, 1.5, 1.6, 2.5, -1.45, 0.05, 0.08],
  [22.4, 1.4, 1.65, 2.4, 1.2, 0, 0],
  [25.2, -1.85, 1.65, 2.6, 1.5708, 0.0, 0],
  [29.4, -1.85, 1.65, 2.6, 1.5708, 0.0, 0],
  [29.8, -1.7, 1.6, 2.6, 1.5, 0, -0.1],
  [31.6, -1.7, 1.6, 2.6, 1.5, 0, -0.1],
  [32.4, -1.6, 1.65, 2.4, 0.3, 0.1, 0],
  [34.6, 0.7, 1.65, 0.9, -0.35, 0.27, 0],
  [35.4, 0.75, 1.65, 0.6, -0.35, 0.28, 0],
  [38.6, 0.75, 1.65, 0.6, -0.35, 0.28, 0],
  [39.0, 0.75, 1.6, 0.85, -0.3, 0.2, 0.08],
  [39.5, 0.75, 1.65, 0.6, -0.35, 0.28, 0],
  [41.0, 0.75, 1.65, 0.6, -0.35, 0.28, 0],
  [42.5, 0.6, 1.55, 1.3, -0.3, 0.2, 0.05],
  [46.0, 0.6, 1.55, 1.3, -0.3, 0.2, 0.05],
];
const CAMMINI = [[12.4, 14.8], [22.4, 25.2], [32.4, 34.6]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  const sc = impulso(t, T.scoppia, .8) * .6 + impulso(t, T.bzzt, .9) * .6 + impulso(t, T.boss, 1.0) * .5 + impulso(t, T.soffio1, .8) * .5 + impulso(t, T.ritorno + .3, .5) * .6 + (fra(t, T.crac, 45.5) ? .25 : 0);
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: nastro sul giunto della doccia
  if (fra(t, 15.6, 17.6)) { att = 'nastro'; const f = (t - 15.6) * 9; dx = .1 + Math.cos(f) * .03; dy = -.16 + Math.sin(f) * .03; dz = -.58; rx = .1; }
  if (fra(t, T.scoppia, 21.6)) dy -= .35 * seg(t, T.scoppia, T.scoppia + .3) * (1 - seg(t, 21.2, 21.6));
  // M2: rialza la levetta tre volte, poi la blocca col nastro
  T.leve.forEach(c0 => { if (fra(t, c0 - .35, c0 + .15)) { const k = Math.sin(seg(t, c0 - .35, c0 + .15) * Math.PI); dx = .1; dy = -.15 + k * .03; dz = -.5 - k * .12; } });
  if (fra(t, 28.0, 29.2)) { att = 'nastro'; const f = (t - 28) * 9; dx = .1 + Math.cos(f) * .03; dy = -.14 + Math.sin(f) * .03; dz = -.58; }
  if (fra(t, T.bzzt, T.bzzt + .9)) { dx = .1 + Math.sin(t * 90) * .02; dy = -.15 + Math.cos(t * 70) * .02; dz = -.55; }
  // M3 BOSS: telecomando, lancio del telecomando, lancio del nastro
  if (fra(t, 35.2, T.lancio + .2)) { att = 'telecomando'; const c = T.bip.some(b => fra(t, b, b + .2)) ? 1 : 0; dx = .1; dy = -.14 - c * .015; dz = -.48; rx = .45; }
  if (fra(t, T.lancio, T.lancio + .6)) { const k = seg(t, T.lancio, T.lancio + .6); dy = k < .5 ? lerp(-.2, -.04, k * 2) : lerp(-.04, -.3, (k - .5) * 2); dz = k < .5 ? lerp(-.45, -.3, k * 2) : lerp(-.3, -.65, (k - .5) * 2); rx = k < .5 ? -1.1 * k * 2 : lerp(-1.1, .9, (k - .5) * 2); if (k > .55) att = null; }
  if (fra(t, 39.2, T.lancioNastro + .5)) { if (t < T.lancioNastro + .2) att = 'nastro'; const k = seg(t, T.lancioNastro, T.lancioNastro + .5); dy = k < .5 ? lerp(-.2, -.04, k * 2) : lerp(-.04, -.3, (k - .5) * 2); dz = k < .5 ? lerp(-.45, -.3, k * 2) : lerp(-.3, -.65, (k - .5) * 2); rx = k < .5 ? -1.1 * k * 2 : lerp(-1.1, .9, (k - .5) * 2); }
  if (fra(t, T.crac, T.nero)) { dx = .08 + Math.sin(t * 5) * .06; dy = -.14 + Math.abs(Math.sin(t * 5)) * .03; rx = .3; }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
  const nero = new THREE.Color(0x1C1C1C), sporco = t >= T.bzzt + .2 ? .7 * (1 - seg(t, 33, 36)) : 0;
  matMano.color.setHex(0xE0AC80).lerp(nero, sporco); matManica.color.setHex(C.rosso).lerp(nero, sporco * .6);
}

/* ---------- mondo ---------- */
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vS = new THREE.Vector3(), vC = new THREE.Vector3();
function mondo(t) {
  const scelta = t < T.pov, buioScelta = scelta && t >= T.scelta - .4;
  P.visible = pedana.visible = buioScelta;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  sole.intensity = buioScelta ? 8 : 55; ambiente.intensity = buioScelta ? .2 : .7;

  // ventilatore a soffitto: gira finché non salta la corrente
  const vel = t < T.bzzt ? 6 : 6 * (1 - seg(t, T.bzzt, T.bzzt + 1.6));
  pale.rotation.y = t < T.bzzt ? t * 6 : T.bzzt * 6 + (t - T.bzzt) * vel * .5;

  /* M1 – doccia: il giunto gocciola, il nastro lo fa scoppiare */
  let sp;
  if (t < T.scoppia) sp = vB.set(GANCIO.x - .06, GANCIO.y, GANCIO.z);
  else { const e = Math.min(1, (t - T.scoppia) * 2); sp = vB.set(lerp(GANCIO.x - .06, 2.4 + Math.sin(t * 6.3) * .4, e), lerp(GANCIO.y, 1.3 + Math.sin(t * 4.7) * .5, e), lerp(GANCIO.z, 2.6 + Math.cos(t * 5.1) * .45, e)); }
  soff.position.copy(sp); soff.rotation.set(t >= T.scoppia ? Math.sin(t * 8) * 1.2 : .3, 0, t >= T.scoppia ? Math.cos(t * 7) : -.5);
  for (let i = 0; i < 20; i++) {
    const k = i / 19, a = MISC, c = vS.copy(a).lerp(sp, .5); c.x -= .25; c.y -= .35 + (t >= T.scoppia ? Math.sin(t * 9 + i * .5) * .15 : 0);
    dm.position.set((1 - k) ** 2 * a.x + 2 * (1 - k) * k * c.x + k * k * sp.x, (1 - k) ** 2 * a.y + 2 * (1 - k) * k * c.y + k * k * sp.y, (1 - k) ** 2 * a.z + 2 * (1 - k) * k * c.z + k * k * sp.z);
    dm.scale.setScalar(1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); tuboD.setMatrixAt(i, dm.matrix);
    if (i === 9) { giunto.position.copy(dm.position); nastroG.position.copy(dm.position); }
  }
  tuboD.instanceMatrix.needsUpdate = true;
  nastroG.visible = t >= 16.0 && t < T.scoppia; nastroG.scale.setScalar(1 + seg(t, 16, T.scoppia) * .6);
  const pz = t >= T.scoppia ? .3 + 1.4 * liscia(seg(t, T.scoppia + .3, 22)) : .15; pozza.scale.set(pz, 1, pz); pozza.visible = true;

  /* M2 – salvavita: su, giù, su, giù… poi nastro e BZZZT */
  let su = false;
  T.leve.forEach(c0 => { if (fra(t, c0, c0 + .4)) su = true; });
  if (t >= 28.6) su = t < T.bzzt + .3;
  levaQE.position.y = QE.y + (su ? .07 : -.07);
  nastroQE.forEach((n, i) => { n.visible = t >= 28.4 + i * .4; });
  bruciaQE.material.opacity = t >= T.bzzt + .2 ? .8 : 0;

  /* M3 – BOSS */
  const bossOn = t >= T.boss, rabbia = t >= T.crac;
  const pulsa = .5 + .5 * Math.sin(t * (rabbia ? 18 : 5));
  occhi.forEach(o => o.material.color.setRGB(bossOn ? .6 + .4 * pulsa : .13, bossOn ? .08 * pulsa : .03, bossOn ? .03 : .03));
  luceBoss.intensity = bossOn ? (rabbia ? 4 + 3 * pulsa : 1.5 + pulsa) : 0;
  const colpito = impulso(t, T.bonk, .6) + impulso(t, T.attacca, .5);
  condiz.position.set(AC.x + Math.sin(t * 60) * (.02 * colpito + (rabbia ? .015 : 0)), AC.y + (t >= T.boss && t < T.boss + 1 ? Math.sin(t * 30) * .01 : 0), AC.z);
  aletta.rotation.x = bossOn ? -.4 - .3 * (impulso(t, T.soffio1, 1.0) + impulso(t, T.ritorno, .8) + (rabbia ? .6 + .3 * Math.sin(t * 20) : 0)) : 0;
  nastroAC.visible = t >= T.attacca;
  // telecomando lanciato e rispedito indietro, nastro lanciato
  const mano = vA.set(.1, -.15, -.5); cam.localToWorld(mano);
  const bocca = vC.set(AC.x, AC.y - .2, AC.z + .2);
  teleVolo.visible = fra(t, T.lancio + .3, T.bonk) || fra(t, T.ritorno, T.ritorno + .35);
  if (fra(t, T.lancio + .3, T.bonk)) teleVolo.position.lerpVectors(mano, bocca, seg(t, T.lancio + .3, T.bonk));
  if (fra(t, T.ritorno, T.ritorno + .35)) { teleVolo.position.lerpVectors(bocca, vS.set(.1, 0, -.3).applyMatrix4(cam.matrixWorld), seg(t, T.ritorno, T.ritorno + .35)); }
  teleVolo.rotation.set(t * 12, t * 7, 0);
  nastroVolo.visible = fra(t, T.lancioNastro + .25, T.attacca);
  if (nastroVolo.visible) { nastroVolo.position.lerpVectors(mano, bocca, seg(t, T.lancioNastro + .25, T.attacca)); nastroVolo.rotation.set(t * 10, t * 6, 0); }

  /* particelle */
  const acqua = [], caldo = [], fumo = [], sc = [];
  const gx = giunto.position;
  if (t < 16.0) for (let i = 0; i < 6; i++) { const k = (t * 1.1 + i / 6) % 1; acqua.push([gx.x, gx.y - k * (gx.y - .05), gx.z, .8]); }
  if (fra(t, 16.0, T.scoppia)) for (let i = 0; i < 12; i++) { const k = (t * 2 + i / 12) % 1; acqua.push([gx.x + (caso(i) - .5) * .2 * k, gx.y - k * .5, gx.z + (caso(i + 3) - .5) * .2 * k, .7]); }
  if (fra(t, T.scoppia, 22.0)) for (let i = 0; i < 200; i++) {
    const vita = .45, nasc = T.scoppia + caso(i + 500) * vita; if (t < nasc) continue; const a = (t - nasc) % vita, f = 1 - seg(t, 21.3, 22);
    const src = i % 2 ? gx : sp, d = vS.set(-.8 + (caso(i) - .5), Math.cos(t * 4.1 + i * .3) * .5, Math.sin(t * 5.1 + i) * .7).normalize();
    acqua.push([src.x + d.x * a * 3.5, Math.max(.03, src.y + d.y * a * 3.5 - a * a * 4.9), src.z + d.z * a * 3.5, f]);
  }
  if (fra(t, T.bzzt, T.bzzt + 1.0)) for (let i = 0; i < 70; i++) { const k = ((t - T.bzzt) * 2.4 + caso(i)) % 1, a = caso(i + 300) * 6.28, v = .3 + caso(i + 350) * .7; sc.push([QE.x + .1 + Math.abs(Math.cos(a)) * v * k, QE.y + Math.sin(a) * v * k, QE.z + Math.sin(a * 1.3) * v * k, 1 - k]); }
  if (fra(t, T.bzzt + .2, 33)) for (let i = 0; i < 30; i++) { const k = ((t - T.bzzt) * .45 + i / 30) % 1; fumo.push([QE.x + .2 + k * .3, QE.y + .2 + k * 1.2, QE.z + (caso(i) - .5) * .3, (.4 + k) * (1 - seg(t, 32, 33))]); }
  // soffi di aria bollente del boss verso il giocatore
  const occhio = cam.position;
  for (const [s0, d] of [[T.soffio1, 1.0], [T.ritorno, .8]]) if (fra(t, s0, s0 + d)) for (let i = 0; i < 120; i++) { const k = ((t - s0) * 1.6 + i / 120) % 1; vS.copy(bocca).lerp(occhio, k); caldo.push([vS.x + (caso(i) - .5) * 1.2 * k, vS.y - .1 + (caso(i + 4) - .5) * .8 * k, vS.z, .8 + k * 1.2]); }
  if (t >= T.boss && t < T.crac) for (let i = 0; i < 30; i++) { const k = ((t - T.boss) * .6 + i / 30) % 1; caldo.push([AC.x + (caso(i) - .5) * 1.1, AC.y - .3 - k * 1.0, AC.z + .3 + k * .8, .7]); }
  // rabbia del boss: tempesta di aria calda e fumo che copre la vista
  if (t >= T.crac) {
    for (let i = 0; i < 140; i++) { const k = ((t - T.crac) * 1.2 + i / 140) % 1; vS.copy(bocca).lerp(occhio, k); caldo.push([vS.x + (caso(i) - .5) * 2 * k, vS.y + (caso(i + 4) - .5) * 1.4 * k, vS.z, .8 + k * 1.5]); }
    for (let i = 0; i < 260; i++) { const nasc = T.crac + caso(i + 800) * 4.5; if (t < nasc) continue; const e = Math.min(1, (t - nasc) / 3.0), a = caso(i) * 6.28; fumo.push([AC.x + Math.cos(a) * e * 1.8, Math.max(.2, AC.y - .1 - e * caso(i + 3) * 1.6), AC.z + .3 + e * (1.5 + caso(i + 6) * 1.6), .8 + e * 1.6]); }
  }
  metti(PT.acqua, acqua); metti(PT.caldo, caldo); metti(PT.fumo, fumo); metti(PT.scintille, sc);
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
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 370, 900, 740, 80); testo('MAPPA: CASA AI TROPICI', 32, W / 2, 955, '#ffffff', 'center');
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
  if (t >= T.crac + 1.5) { x.fillStyle = `rgba(70,68,64,${.75 * seg(t, T.crac + 1.5, 44.6)})`; x.fillRect(0, 0, W, H); }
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
    const sel = fra(t, 15.6, 17.6) || fra(t, 28.0, 29.2) || fra(t, 39.2, T.lancioNastro + .2) ? 0 : fra(t, 35.2, T.lancio + .3) ? 1 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Ripara la doccia'], [T.m2, 'Riattacca la corrente'], [T.m3, 'BOSS: il condizionatore']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    const botto = (str, t0, d = .9, col = '#FFE27A') => { if (!fra(t, t0, t0 + d)) return; const s = 1 + impulso(t, t0, d) * .8; x.save(); x.translate(W / 2, 660); x.scale(s, s); testo(str, 58, 0, 0, col, 'center'); x.restore(); };
    if (fra(t, 14.9, 15.6)) botto('PLIC', 14.9, .7, '#BFE6FF');
    botto('PSSSSH!', T.scoppia, .9, '#BFE6FF');
    T.leve.forEach(c => { botto('CLICK', c - .05, .3, '#ffffff'); botto('CLACK!', c + .4, .4, '#FFE27A'); });
    botto('BZZZT!', T.bzzt, 1.0);
    T.bip.forEach(c => botto('BIP', c, .35, '#BFE6FF'));
    botto('FUUUH!', T.soffio1, .9, '#FF8A4A');
    botto('BONK!', T.bonk, .6); botto('BONK!', T.ritorno + .3, .6, '#ffffff');
    botto('SPLAT!', T.attacca, .5, '#cccccc');
    botto('FUUUUUUH!', T.crac + .1, 1.2, '#FF5A45');
    // barra della vita del boss
    if (t >= T.boss) {
      const v = vitaBoss(t), rabbia = t >= T.crac && Math.floor(t * 8) % 2, Y = 1340;
      x.fillStyle = 'rgba(15,10,10,.85)'; x.fillRect(110, Y, W - 220, 74);
      testo('BOSS', 26, 135, Y + 50, '#FF5A45');
      x.fillStyle = '#3A1010'; x.fillRect(270, Y + 18, W - 410, 38);
      x.fillStyle = rabbia ? '#FFE27A' : '#E8352A'; x.fillRect(270, Y + 18, (W - 410) * v, 38);
      x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.strokeRect(270, Y + 18, W - 410, 38);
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(0.3, 1.4, -1.6); cam.fov = 72; cam.updateProjectionMatrix(); }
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
