// SEPROC – "La stanza dei guasti" · MAPPA: LA CUCINA
// Schema fisso: titolo → scelta del Fai-da-te → 3 missioni in prima persona → game over → Chiama SEPROC.
// 1080×1920, 30 fps, 59 s. Tutto dipende dal tempo t: ogni fotogramma è riproducibile.
import * as THREE from 'three';

const W = 1080, H = 1920, LW = 360, LH = 640, FPS = 30, DURATA = 59, FILE = 'reel-cucina.mp4';
const C = { salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7CC0EC };
const CSS = { carta: '#EDF0EA', salvia: '#44513F', bosco: '#2A3328', ottone: '#A98545', rosso: '#C33222' };

/* ---------- utilità ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const liscia = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const fra = (t, a, b) => t >= a && t < b;
function rng(seme) { return () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const R = rng(23); const CASO = Array.from({ length: 4096 }, () => R());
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
  pavimento: pix(16, 16, x => { rumore(x, 16, 16, [178, 104, 70], 16, 1); x.fillStyle = 'rgba(70,35,20,.5)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(0, 8, 16, 1); x.fillRect(8, 0, 1, 16); }),
  rivestimento: pix(16, 8, x => { rumore(x, 16, 8, [236, 236, 228], 8, 5); x.fillStyle = 'rgba(90,90,80,.45)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 4, 16, 1); x.fillRect(0, 0, 1, 4); x.fillRect(8, 0, 1, 4); x.fillRect(4, 4, 1, 4); x.fillRect(12, 4, 1, 4); }),
  muro: pix(16, 16, x => rumore(x, 16, 16, [226, 214, 190], 10, 2)),
  soffitto: pix(16, 16, x => rumore(x, 16, 16, [226, 224, 216], 8, 4), [6, 6]),
  legno: pix(16, 4, x => { rumore(x, 16, 4, [196, 152, 98], 18, 6); x.fillStyle = 'rgba(80,50,20,.35)'; x.fillRect(0, 2, 16, 1); }),
  faccia: pix(8, 8, x => { x.fillStyle = '#E0AC80'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#C98F66'; x.fillRect(0, 7, 8, 1); x.fillStyle = '#fff'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#2A3328'; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = '#5A3418'; x.fillRect(2, 5, 4, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); x.fillRect(1, 2, 2, 1); x.fillRect(5, 2, 2, 1); }),
  fronteTuta: pix(8, 8, x => { x.fillStyle = '#C33222'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#44513F'; x.fillRect(1, 3, 6, 5); x.fillRect(1, 0, 1, 3); x.fillRect(6, 0, 1, 3); x.fillStyle = '#D9BF87'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#2E382B'; x.fillRect(3, 5, 2, 2); }),
};

/* ---------- renderer, scena, luci ---------- */
const gl = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scena = new THREE.Scene(); scena.background = new THREE.Color(0x07080A);
const cam = new THREE.PerspectiveCamera(66, LW / LH, .05, 60); cam.rotation.order = 'YXZ'; scena.add(cam);
const ambiente = new THREE.HemisphereLight(0xE8D2B0, 0x2E261E, .28); scena.add(ambiente);
const plafoniera = new THREE.PointLight(0xFFC98A, 6, 9, 1.35); plafoniera.position.set(-0.1, 2.45, 0.2); plafoniera.castShadow = true; plafoniera.shadow.mapSize.set(512, 512); scena.add(plafoniera);
const sottopensile = new THREE.PointLight(0xFFF3DC, 1.6, 3, 1.6); sottopensile.position.set(-0.6, 1.45, -1.45); scena.add(sottopensile);

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const cubo = (w, h, d, m, x = 0, y = 0, z = 0, padre = scena) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; padre.add(b); return b; };
const M = { bianco: lam(0xF4F4EE), acciaio: lam(0xBFC5C9), scuro: lam(C.bosco), rosso: lam(C.rosso), salvia: lam(C.salvia), salviaChiaro: lam(0x6E7D67), legno: lam(0xffffff, { map: TEX.legno }), ottone: lam(C.ottone), acqua: lam(C.acqua, { transparent: true, opacity: .8 }), sporca: lam(0x7C7458), interno: lam(0x2A2622) };

// cucina chiusa: x -3..3, z -2..4, altezza 3.2
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.pavimento.clone() })); p.material.map.wrapS = p.material.map.wrapT = THREE.RepeatWrapping; p.material.map.repeat.set(6, 6); p.material.map.needsUpdate = true;
  p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1); p.receiveShadow = true; scena.add(p);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), lam(0xffffff, { map: TEX.soffitto })); s.rotation.x = Math.PI / 2; s.position.set(0, 3.2, 1); scena.add(s);
  const parete = (w, x, z, ry) => { const tm = TEX.muro.clone(); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; tm.repeat.set(w, 3); tm.needsUpdate = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), lam(0xffffff, { map: tm })); b.position.set(x, 1.6, z); b.rotation.y = ry; b.receiveShadow = true; scena.add(b); };
  parete(6, 0, -2, 0); parete(6, -3, 1, Math.PI / 2); parete(6, 3, 1, -Math.PI / 2); parete(6, 0, 4, Math.PI);
  const tr = TEX.rivestimento.clone(); tr.wrapS = tr.wrapT = THREE.RepeatWrapping; tr.repeat.set(9, 1.2); tr.needsUpdate = true;
  const riv = new THREE.Mesh(new THREE.PlaneGeometry(5.6, .7), lam(0xffffff, { map: tr })); riv.position.set(-0.4, 1.27, -1.99); riv.receiveShadow = true; scena.add(riv);
  // basi della cucina (con buchi per il mobile del lavello e la lavastoviglie)
  [[-2.35, .7], [-1.35, .5], [0.25, .4], [1.6, .5]].forEach(([cx, w]) => { cubo(w, .82, .6, M.salvia, cx, .45, -1.7); cubo(.03, .3, .03, M.ottone, cx + w / 2 - .08, .7, -1.39); });
  cubo(.12, .04, .6, M.scuro, -0.6, .04, -1.7); // zoccolo sotto il lavello
  // piano di lavoro
  cubo(4.4, .06, .64, M.legno, -0.6, .89, -1.68);
  // fornelli
  cubo(.6, .02, .5, M.scuro, -2.35, .93, -1.7); [[-2.5, -1.82], [-2.2, -1.82], [-2.5, -1.58], [-2.2, -1.58]].forEach(([a, b]) => cubo(.14, .02, .14, lam(0x111111), a, .95, b));
  cubo(.7, .35, .45, M.acciaio, -2.35, 2.25, -1.78); // cappa
  // pensili
  [[-1.55, .9], [-0.6, .9], [0.35, .9]].forEach(([cx, w]) => { cubo(w - .04, .6, .34, M.salviaChiaro, cx, 2.0, -1.83); cubo(.03, .14, .03, M.ottone, cx + w / 2 - .12, 1.82, -1.65); });
  // frigorifero
  cubo(.8, 2.0, .7, M.bianco, 2.5, 1.0, -1.6); cubo(.03, .5, .04, M.acciaio, 2.2, 1.3, -1.24); cubo(.78, .02, .02, lam(0xDDDDD5), 2.5, 1.45, -1.24);
  // tavolo con sedie e fruttiera, lampada a sospensione
  cubo(1.4, .06, .9, M.legno, 0.4, .76, 2.0); [[-.6, -.38], [.6, -.38], [-.6, .38], [.6, .38]].forEach(([a, b]) => cubo(.06, .74, .06, M.scuro, 0.4 + a, .37, 2.0 + b));
  [[-.25, 2.75], [1.05, 2.75]].forEach(([a, b]) => { cubo(.42, .05, .42, M.salvia, a, .46, b); cubo(.42, .5, .05, M.salvia, a, .72, b + .2); });
  cubo(.3, .08, .3, M.bianco, 0.4, .83, 2.0); for (let i = 0; i < 4; i++) cubo(.1, .1, .1, lam(0xF08A24), 0.33 + (i % 2) * .13, .91, 1.95 + Math.floor(i / 2) * .1);
  cubo(.02, .5, .02, M.scuro, 0.4, 2.95, 2.0); cubo(.4, .2, .4, M.salvia, 0.4, 2.6, 2.0);
  // oggetti sul piano: bollitore, piantina, taglieri
  cubo(.18, .2, .18, M.rosso, 1.45, 1.02, -1.7); cubo(.16, .16, .16, lam(0xB9683F), -1.55, 1.0, -1.75); for (let i = 0; i < 4; i++) cubo(.14, .14, .14, lam(0x5E8C4E), -1.55 + (caso(i) - .5) * .12, 1.15 + (i % 2) * .1, -1.75);
  cubo(.3, .4, .03, lam(0xC9A06A), -1.1, 1.12, -1.95);
  // secchio (che lui non userà)
  cubo(.32, .34, .32, lam(0x3E7FC1), -1.75, .17, -0.85); cubo(.34, .03, .34, lam(0x2E5F91), -1.75, .35, -0.85);
}

/* ---------- lampadina appesa ---------- */
cubo(.02, .6, .02, M.scuro, -0.1, 2.9, 0.2).castShadow = false;
cubo(.08, .08, .08, M.ottone, -0.1, 2.6, 0.2).castShadow = false;
const bulbo = cubo(.13, .16, .13, new THREE.MeshLambertMaterial({ color: 0xFFF3C4, emissive: 0xFFC060, emissiveIntensity: 1 }), -0.1, 2.48, 0.2); bulbo.castShadow = false;
function sfarfallio(t) {
  // quasi sempre accesa, ogni tanto trema e cala; più nervosa durante i guai
  const c = t % 2.7, nervosa = fra(t, 15.6, 21) || fra(t, 27, 31) || fra(t, 34, 44);
  let v = 1;
  if (c < .55) v = Math.sin(c * 63) * Math.sin(c * 21) > 0 ? 1 : .2;
  if (nervosa && Math.sin(t * 31) * Math.sin(t * 7.7) < -.55) v = .25;
  return v;
}

/* ---------- lavello ---------- */
const LAV = new THREE.Vector3(-0.6, .93, -1.62);
cubo(.7, .02, .46, M.acciaio, LAV.x, .925, LAV.z);
const acquaLav = cubo(.6, .02, .38, M.sporca, LAV.x, .935, LAV.z); acquaLav.castShadow = false;
const forchetta = cubo(.03, .01, .16, M.acciaio, LAV.x + .1, .95, LAV.z + .03);
cubo(.05, .32, .05, M.acciaio, LAV.x, 1.08, LAV.z - .2); cubo(.05, .05, .22, M.acciaio, LAV.x, 1.24, LAV.z - .1);
const macchiaSoffitto = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ color: 0x5A5238, transparent: true, opacity: 0 })); macchiaSoffitto.rotation.x = Math.PI / 2; macchiaSoffitto.position.set(LAV.x, 3.19, LAV.z + .3); scena.add(macchiaSoffitto);

/* ---------- mobile sotto il lavello con sifone ---------- */
cubo(.76, .78, .02, M.interno, -0.6, .47, -1.98); cubo(.76, .02, .58, M.interno, -0.6, .08, -1.7);
cubo(.02, .78, .58, M.interno, -0.98, .47, -1.7); cubo(.02, .78, .58, M.interno, -0.22, .47, -1.7);
const ante = [[-0.98, 1], [-0.22, -1]].map(([hx, s]) => { const g = new THREE.Group(); g.position.set(hx, .45, -1.4); scena.add(g); cubo(.38, .8, .03, M.salvia, s * .19, 0, 0, g); cubo(.03, .14, .03, M.ottone, s * .33, .2, .03, g); g.userData.s = s; return g; });
cubo(.07, .3, .07, lam(0xDADAD2), -0.6, .73, -1.65); // scarico del lavello
const sifone = new THREE.Group(); sifone.position.set(-0.6, .55, -1.65); scena.add(sifone);
cubo(.07, .2, .07, lam(0xDADAD2), 0, -.05, 0, sifone); cubo(.07, .07, .2, lam(0xDADAD2), 0, -.15, -.08, sifone); cubo(.07, .12, .07, lam(0xDADAD2), 0, -.08, -.17, sifone);
const ghiera = cubo(.11, .05, .11, lam(0xEFEFE8), -0.6, .58, -1.65);
cubo(.07, .07, .3, lam(0xDADAD2), -0.6, .47, -1.85);
const pozza = cubo(1, .015, 1, M.acqua, -0.6, .012, -1.0); pozza.castShadow = false;

/* ---------- lavastoviglie ---------- */
const TEX_LS = {
  acciaio: pix(8, 16, x => { for (let i = 0; i < 8; i++) { const k = 190 + (caso(i * 7) - .5) * 18; x.fillStyle = `rgb(${k},${k + 5},${k + 8})`; x.fillRect(i, 0, 1, 16); } x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(1, 0, 1, 16); }),
  pannello: pix(32, 4, x => { x.fillStyle = '#23272A'; x.fillRect(0, 0, 32, 4); x.fillStyle = '#111416'; x.fillRect(2, 1, 9, 2); x.fillStyle = '#FF5A3A'; [[3, 1], [4, 1], [3, 2], [6, 1], [7, 1], [7, 2], [9, 1], [9, 2]].forEach(([a, b]) => x.fillRect(a, b, 1, 1)); x.fillStyle = '#9AA3A8'; [14, 18, 22, 26].forEach(a => x.fillRect(a, 1, 2, 2)); }),
};
const LS = new THREE.Vector3(0.9, 0, -1.7);
cubo(.6, .82, .58, M.interno, LS.x, .45, LS.z);
// interno: cestelli con piatti e bicchieri, vaschetta delle posate
const cesto = lam(0x9AA3A8), piatto = lam(0xF4F4EE), bicchiere = lam(0xBFE0EC, { transparent: true, opacity: .8 });
cubo(.5, .02, .5, cesto, LS.x, .26, LS.z); cubo(.5, .02, .5, cesto, LS.x, .58, LS.z);
for (let i = 0; i < 7; i++) cubo(.02, .2, .2, piatto, LS.x - .21 + i * .07, .37, LS.z + .05);
for (let i = 0; i < 4; i++) cubo(.08, .1, .08, bicchiere, LS.x - .16 + i * .11, .65, LS.z + .1);
cubo(.1, .12, .08, cesto, LS.x + .18, .34, LS.z + .18);
const lucina = new THREE.PointLight(0x9FD0FF, 0, 1.6, 1.5); lucina.position.set(LS.x, .55, LS.z + .2); scena.add(lucina);
// sportello: acciaio spazzolato, maniglia, pannello comandi con display, zoccolo
const sportello = new THREE.Group(); sportello.position.set(LS.x, .06, -1.39); scena.add(sportello);
cubo(.6, .74, .04, lam(0xffffff, { map: TEX_LS.acciaio }), 0, .37, 0, sportello);
cubo(.6, .1, .05, lam(0xffffff, { map: TEX_LS.pannello }), 0, .79, .005, sportello);
cubo(.44, .03, .03, M.acciaio, 0, .68, .05, sportello); cubo(.03, .03, .05, M.acciaio, -.2, .68, .03, sportello); cubo(.03, .03, .05, M.acciaio, .2, .68, .03, sportello);
cubo(.12, .03, .01, lam(0x2A3328), 0, .15, .025, sportello); // targhetta
cubo(.56, .02, .38, lam(0xD8DDE0), 0, .4, -.21, sportello); // lato interno dello sportello
cubo(.12, .02, .1, lam(0x6E7D67), 0, .41, -.2, sportello); // vaschetta detersivo
const led = cubo(.03, .03, .02, new THREE.MeshBasicMaterial({ color: 0x5BD08B }), .25, .79, .035, sportello);
cubo(.6, .06, .02, lam(0x1E2224), LS.x, .03, -1.4); // zoccolo
cubo(.005, .82, .6, lam(0x1A1A1A), LS.x - .305, .45, LS.z); cubo(.005, .82, .6, lam(0x1A1A1A), LS.x + .305, .45, LS.z); // fessure ai lati
const MANO_LS = new THREE.Vector3(LS.x, .8, -1.36);
const livelloSchiuma = cubo(6, 1, 6, lam(0xFAFAF8, { transparent: true, opacity: .96 }), 0, -1, 1); livelloSchiuma.castShadow = false;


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
  sturalavandino: (() => { const g = new THREE.Group(); cubo(.05, .5, .05, lam(0xC9A06A), 0, .05, 0, g); cubo(.2, .1, .2, M.rosso, 0, -.24, 0, g); return g; })(),
};
Object.values(ATT).forEach(o => { o.visible = false; presa.add(o); });
vm.traverse(m => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });

/* ---------- particelle ---------- */
function pool(n, colore, lato, op = 1) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(lato, lato, lato), new THREE.MeshBasicMaterial({ color: colore, transparent: op < 1, opacity: op }), n); im.frustumCulled = false; im.count = 0; scena.add(im); return im; }
const PT = { sporca: pool(260, 0x8C8160, .05, .9), acqua: pool(260, C.acqua, .045, .85), bolle: pool(40, 0xE8E4D0, .04, .9), schiuma: pool(320, 0xFFFFFF, .16, .95) };
const dm = new THREE.Object3D();
function metti(im, l) { im.count = Math.min(l.length, im.instanceMatrix.count); for (let i = 0; i < im.count; i++) { const [x, y, z, s = 1] = l[i]; dm.position.set(x, y, z); dm.scale.setScalar(Math.max(.001, s)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; }

/* ---------- la storia ---------- */
const T = {
  scelta: 3.5, conferma: 8.3, pov: 10, m1: 11.5, m2: 22.5, m3: 34, nero: 45.5, over: 46, menu: 48.5, fine: 53.2,
  splash: 18.6, sifone: 28.4, apre: 38.4,
  cuori: [21.2, 31.0, 43.6], falliti: [20.6, 30.4],
};
const POV = [
  [10.0, 0, 1.65, 2.6, 0, -0.05, 0],
  [11.0, 0, 1.65, 2.6, 0.6, 0, 0],
  [11.8, 0, 1.65, 2.6, -0.5, 0, 0],
  [12.4, 0, 1.65, 2.6, 0.18, -0.08, 0],
  [14.8, -0.6, 1.65, -0.2, 0, -0.5, 0],
  [18.6, -0.6, 1.65, -0.2, 0, -0.5, 0],
  [19.1, -0.6, 1.6, -0.3, 0, 0.95, 0.05],
  [20.4, -0.6, 1.6, -0.3, 0, 0.95, 0.05],
  [21.6, -0.6, 1.65, -0.2, 0, -0.1, 0],
  [22.8, -0.6, 1.65, -0.2, 0, -0.3, 0],
  [24.0, -0.6, 1.2, -0.5, 0, -0.25, 0],
  [24.6, -0.6, 0.78, -0.55, 0, -0.12, 0],
  [25.6, -0.6, 0.78, -0.55, 0, -0.12, 0],
  [26.1, -0.6, 0.78, -0.55, 1.05, -0.3, 0],
  [26.7, -0.6, 0.78, -0.55, 1.05, -0.3, 0],
  [27.1, -0.6, 0.78, -0.55, 0, -0.18, 0],
  [28.4, -0.6, 0.78, -0.55, 0, -0.18, 0],
  [28.9, -0.6, 0.55, -0.2, 0.1, -0.05, 0.12],
  [31.8, -0.6, 0.55, -0.2, 0.1, -0.05, 0.12],
  [33.0, -0.6, 1.65, -0.2, -0.3, -0.1, 0],
  [34.3, -0.6, 1.65, -0.2, -0.6, -0.2, 0],
  [36.6, 0.9, 1.65, -0.1, 0, -0.45, 0],
  [37.4, 0.9, 1.65, -0.1, 0, -0.55, 0],
  [38.4, 0.9, 1.65, -0.1, 0, -0.55, 0],
  [39.4, 0.9, 1.65, 0.5, 0.05, -0.25, 0],
  [43.0, 0.9, 1.55, 0.9, 0.05, -0.1, 0.05],
  [46.0, 0.9, 1.55, 0.9, 0.05, -0.1, 0.05],
];
const CAMMINI = [[12.4, 14.8], [34.3, 36.6]];
function pov(t) {
  let i = 0; while (i < POV.length - 2 && t >= POV[i + 1][0]) i++;
  const a = POV[i], b = POV[i + 1], k = liscia(seg(t, a[0], b[0]));
  let [, px, py, pz, yaw, pitch, roll] = a.map((v, j) => j ? lerp(v, b[j], k) : v);
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; py += Math.abs(Math.sin(f)) * .06; roll += Math.sin(f) * .015; }
  const sc = impulso(t, T.splash, .8) * .8 + impulso(t, T.sifone, .7) * .5 + impulso(t, T.apre, 1.0) * .7 + (fra(t, 34.3, T.apre) ? .05 : 0);
  px += Math.sin(t * 71) * .05 * sc; py += Math.cos(t * 53) * .05 * sc; roll += Math.sin(t * 37) * .05 * sc;
  return { px, py, pz, yaw, pitch, roll };
}

function vistaPrimaPersona(t) {
  let att = null, dx = .13, dy = -.2, dz = -.45, rx = 0, rz = 0;
  for (const [c0, c1] of CAMMINI) if (fra(t, c0, c1)) { const f = (t - c0) * 6.5; dx += Math.sin(f) * .02; dy += Math.abs(Math.cos(f)) * .02; }
  // M1: sturalavandino
  if (fra(t, 15.2, T.splash)) { att = 'sturalavandino'; const c = fra(t, 15.6, T.splash) ? Math.sin((t - 15.6) * Math.PI * 2 * 1.4) : 0; dx = .12; dy = -.17 + c * .05; dz = -.5; rx = .4; }
  if (fra(t, T.splash, 21.5)) dy -= .4 * liscia(seg(t, T.splash, T.splash + .3)) * (1 - seg(t, 21, 21.5));
  // M2: apre le ante, poi svita la ghiera del sifone
  if (fra(t, 24.7, 25.5)) { const k = liscia(seg(t, 24.7, 25.1)); dx = lerp(.13, .1, k); dy = lerp(-.2, -.14, k); dz = lerp(-.45, -.6, k); rz = .3 * Math.sin(seg(t, 24.7, 25.5) * Math.PI); }
  if (fra(t, 27.1, T.sifone)) { const k = liscia(seg(t, 27.1, 27.5)); dx = .1; dy = lerp(-.2, -.15, k); dz = lerp(-.45, -.6, k); rz = (Math.sin((t - 27.1) * 7) * .25 + .1) * k; }
  if (fra(t, T.sifone, 31.6)) dy -= .4 * liscia(seg(t, T.sifone, T.sifone + .3)) * (1 - seg(t, 31.1, 31.6));
  // M3: tira lo sportello della lavastoviglie
  if (fra(t, 37.4, T.apre + .3)) { const k = liscia(seg(t, 37.4, 37.9)); dx = .1; dy = lerp(-.2, -.15, k); dz = lerp(-.45, -.6, k); rx = -.2 * k; if (t > T.apre - .2) dz += .15 * seg(t, T.apre - .2, T.apre + .3); }
  if (fra(t, T.apre + .3, T.nero)) { dx = .13 + Math.sin(t * 11) * .04; dy = -.16 + Math.cos(t * 9) * .04; rx = .4; }
  braccio.position.set(dx, dy, dz); braccio.rotation.set(rx, 0, rz);
  Object.entries(ATT).forEach(([k, o]) => { o.visible = att === k; });
  vm.visible = t >= T.pov && t < T.nero;
}

/* ---------- mondo ---------- */
function mondo(t) {
  const scelta = t < T.pov;
  P.visible = pedana.visible = scelta && t >= T.scelta - .4;
  faro.intensity = scelta ? 30 * seg(t, T.scelta - .4, T.scelta + .3) : 0;
  const buioScelta = scelta && t >= T.scelta - .4;
  const fl = sfarfallio(t); plafoniera.intensity = (buioScelta ? 1.5 : 6) * fl; bulbo.material.emissiveIntensity = fl; sottopensile.intensity = buioScelta ? .3 : 1.1;
  ambiente.intensity = buioScelta ? .2 : .35;

  /* M1 – lavello */
  const sale = fra(t, 15.6, T.splash) ? seg(t, 15.6, T.splash) : 0;
  acquaLav.position.y = .935 + sale * .035 + (t < T.splash ? Math.sin(t * 9) * .003 : 0);
  forchetta.position.y = acquaLav.position.y + .015; forchetta.rotation.y = Math.sin(t * .8) * .4;
  macchiaSoffitto.material.opacity = t >= T.splash + .35 ? .7 : 0;
  macchiaSoffitto.scale.setScalar(t >= T.splash + .35 ? .4 + .6 * seg(t, T.splash + .35, T.splash + .8) : .01);

  /* M2 – ante e sifone */
  const ka = liscia(seg(t, 24.8, 25.4));
  ante.forEach(g => { g.rotation.y = -g.userData.s * 1.9 * ka; });
  ghiera.rotation.y = fra(t, 27.4, T.sifone) ? (t - 27.4) * 6 : 0;
  if (t < T.sifone) { sifone.position.set(-0.6, .55, -1.65); sifone.rotation.set(0, 0, 0); }
  else { const k = seg(t, T.sifone, T.sifone + .4); sifone.position.set(-0.6, .55 - .45 * k * k, -1.65 + .1 * k); sifone.rotation.set(.6 * k, 0, .3 * k); }
  ghiera.visible = t < T.sifone + .05;
  const pz = t >= T.sifone ? .2 + 1.4 * liscia(seg(t, T.sifone + .2, 31.5)) : 0; pozza.scale.set(pz * 1.1, 1, pz); pozza.position.z = -1.6 + pz * .5; pozza.visible = t >= T.sifone;

  /* M3 – lavastoviglie */
  const vib = fra(t, 34, T.apre) ? 1 : 0;
  sportello.position.x = LS.x + Math.sin(t * 50) * .006 * vib;
  sportello.rotation.x = t < T.apre - .2 ? 0 : 1.45 * liscia(seg(t, T.apre - .2, T.apre + .4));
  lucina.intensity = t >= T.apre ? 2.5 * seg(t, T.apre, T.apre + .3) : 0;
  led.material.color.setHex(t < T.apre ? (Math.floor(t * 3) % 2 ? 0x5BD08B : 0x2A6A40) : (Math.floor(t * 8) % 2 ? 0xFF4433 : 0x441111));
  const hs = t < T.apre + .3 ? 0 : 2.0 * liscia(seg(t, T.apre + .3, 43.6));
  livelloSchiuma.position.y = -0.5 + hs; livelloSchiuma.visible = hs > 0.01;

  /* particelle */
  const sporca = [], acqua = [], bolle = [], schiuma = [];
  if (t < T.splash && t >= 10) for (let i = 0; i < 12; i++) { const k = (t * .7 + i / 12) % 1; bolle.push([LAV.x + (caso(i) - .5) * .5, acquaLav.position.y + .01 + k * .05, LAV.z + (caso(i + 12) - .5) * .3, 1 - k]); }
  // getto d'acqua sporca fino al soffitto, poi gocce che ricadono
  if (fra(t, T.splash, T.splash + .9)) for (let i = 0; i < 160; i++) { const k = seg(t, T.splash, T.splash + .9), h = caso(i) * k; sporca.push([LAV.x + (caso(i + 3) - .5) * .25 * (1 + h * 3), Math.min(3.15, .97 + h * 2.4), LAV.z + .05 + (caso(i + 5) - .5) * .25 * (1 + h * 3), 1.2]); }
  if (fra(t, T.splash + .5, 21.8)) for (let i = 0; i < 70; i++) { const k = ((t - T.splash) * .8 + i / 70) % 1; sporca.push([LAV.x + (caso(i + 40) - .5) * 1.0, 3.15 - k * 2.2, LAV.z + .3 + (caso(i + 50) - .5) * 1.0]); }
  // dal tubo senza sifone: cascata nel mobile e fuori sul pavimento
  if (fra(t, T.sifone, 32.5)) for (let i = 0; i < 160; i++) {
    const vita = .5, nasc = T.sifone + (i / 160) * vita; if (t < nasc) continue; const a = (t - nasc) % vita;
    const esce = caso(i + 70) > .4;
    acqua.push([-0.6 + (caso(i) - .5) * .1 + (esce ? (caso(i + 2) - .5) * a * 1.2 : 0), Math.max(.02, .52 - a * a * 6), -1.65 + (esce ? a * 2.4 : a * .2), 1 - seg(t, 31.8, 32.5)]);
  }
  // schiuma della lavastoviglie: sbuffi prima, esplosione dopo
  if (fra(t, 34.5, T.apre)) for (let i = 0; i < 16; i++) { const k = ((t - 34.5) * .5 + i / 16) % 1; schiuma.push([LS.x + (caso(i) - .5) * .5, .86 + k * .25, -1.37 + k * .1, .4 * (1 - k)]); }
  if (t >= T.apre + .1) for (let i = 0; i < 320; i++) {
    const nasc = T.apre + .1 + caso(i + 200) * 1.2; if (t < nasc) continue;
    const e = Math.min(1, (t - nasc) / 2.5), a = caso(i) * 3.14, r = .3 + caso(i + 9) * 2.4;
    schiuma.push([LS.x + Math.cos(a) * r * e * .9, Math.min(2.9, .5 + caso(i + 18) * 2.2 * e + Math.sin(t * 3 + i) * .03), Math.min(t < 42.6 ? -0.6 : 1.2, -1.3 + Math.sin(a) * r * e * 1.3), .6 + e * .7]);
  }
  metti(PT.sporca, sporca); metti(PT.acqua, acqua); metti(PT.bolle, bolle); metti(PT.schiuma, schiuma);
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
  sturalavandino: { m: ['...LL...', '...LL...', '...LL...', '...LL...', '..RRRR..', '.RRRRRR.', 'RRRRRRRR', 'RRRRRRRR'], c: { L: '#C9A06A', R: '#C33222' } },
  telefono: { m: ['.SSSSSS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SWWWWS.', '.SSSSSS.', '.SSRRSS.', '.SSSSSS.'], c: { S: '#2A3328', W: '#9FD0F0', R: '#C33222' } },
};
const SLOT = ['nastro', 'sturalavandino', null, null, 'telefono'];
const NOMI = { nastro: 'Nastro adesivo', sturalavandino: 'Sturalavandino' };
const FACCINA = ['..KKKK..', '.KKKKKK.', '.SSSSSS.', '.SWSSWS.', '.SSSSSS.', '.SMMMMS.', '..SSSS..'];

function gocceSchermo(n, seme, alfa = 1, col = '150,205,240') {
  for (let i = 0; i < n; i++) {
    const X = caso(seme + i * 3) * W, Y = caso(seme + i * 3 + 1) * H, r = 18 + caso(seme + i * 3 + 2) * 50;
    x.fillStyle = `rgba(${col},${.38 * alfa})`; x.fillRect(X - r, Y - r, r * 2, r * 2);
    x.fillStyle = `rgba(255,255,255,${.5 * alfa})`; x.fillRect(X - r * .5, Y - r * .6, r * .4, r * .4);
  }
}

function hud(t) {
  if (t < T.scelta) {
    x.globalAlpha = 1 - seg(t, T.scelta - .5, T.scelta);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, W, H);
    testo('LA STANZA', 78, W / 2, 740, '#D9BF87', 'center'); testo('DEI GUASTI', 78, W / 2, 850, '#D9BF87', 'center');
    x.fillStyle = 'rgba(68,81,63,.9)'; x.fillRect(W / 2 - 300, 900, 600, 80); testo('MAPPA: LA CUCINA', 32, W / 2, 955, '#ffffff', 'center');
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
  // schizzi sullo schermo: acqua sporca, poi acqua del sifone, poi schiuma bianca
  if (fra(t, T.splash + .4, 22)) gocceSchermo(26, 40, 1 - seg(t, 21, 22), '125,112,80');
  if (fra(t, T.sifone + .2, 32)) { x.save(); x.beginPath(); x.rect(0, H * .55, W, H * .45); x.clip(); gocceSchermo(30, 500, 1 - seg(t, 31, 32)); x.restore(); }
  if (fra(t, 42.0, T.over)) { const k = seg(t, 42.0, 43.8); gocceSchermo(Math.floor(10 + 50 * k), 900, 1, '250,250,250'); x.fillStyle = `rgba(250,250,248,${.95 * seg(t, 42.8, 44.0)})`; x.fillRect(0, 0, W, H); }
  if (t < T.nero) {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 3, H / 2 - 22, 6, 44); x.fillRect(W / 2 - 22, H / 2 - 3, 44, 6);
    const perse = T.cuori.filter(c => t >= c).length;
    for (let i = 0; i < 3; i++) { const viva = i < 3 - perse, appena = fra(t, T.cuori[2 - i], T.cuori[2 - i] + .9); if (appena && Math.floor(t * 10) % 2) continue; sprite(CUORE, 66 + i * 96, 156, 12, '#111'); sprite(CUORE, 60 + i * 96, 150, 12, viva ? '#E8352A' : '#4a4a4a'); }
    x.fillStyle = 'rgba(42,51,40,.85)'; x.fillRect(W - 330, 140, 270, 70); testo('SEPROC', 30, W - 195, 190, '#EDF0EA', 'center');
    const sel = fra(t, 15.2, T.splash) ? 1 : -1;
    const n = SLOT.length, lato = 120, gap = 10, X0 = (W - n * lato - (n - 1) * gap) / 2, Y0 = 1480;
    SLOT.forEach((k, i) => { const X = X0 + i * (lato + gap); x.fillStyle = 'rgba(25,25,25,.75)'; x.fillRect(X, Y0, lato, lato); x.strokeStyle = i === sel ? '#ffffff' : '#6a6a6a'; x.lineWidth = i === sel ? 9 : 5; x.strokeRect(X, Y0, lato, lato); if (k) sprite(ICONE[k].m, X + 20, Y0 + 20, 10, ICONE[k].c); });
    if (sel >= 0) testo(NOMI[SLOT[sel]], 28, W / 2, Y0 - 34, '#ffffff', 'center');
    [[T.m1, 'Sblocca il lavello'], [T.m2, 'Ripara la perdita'], [T.m3, 'Sblocca la lavastoviglie']].forEach(([t0, nome], i) => {
      if (!fra(t, t0, t0 + 3.2)) return;
      const k = seg(t, t0, t0 + .35), u = 1 - seg(t, t0 + 2.8, t0 + 3.2), y = 300 - (1 - k) * 200;
      x.globalAlpha = u; x.fillStyle = 'rgba(15,18,14,.85)'; x.fillRect(90, y, W - 180, 170); x.fillStyle = '#A98545'; x.fillRect(90, y, W - 180, 8);
      testo(`MISSIONE ${i + 1}/3`, 28, W / 2, y + 70, '#D9BF87', 'center'); testo(nome, 36, W / 2, y + 135, '#ffffff', 'center'); x.globalAlpha = 1;
    });
    // avvisi e scritte a fumetto
    if (fra(t, 11.0, 14.6)) testo('GLU... GLU...', 32, W / 2, 640, '#D8CFA8', 'center');
    if (fra(t, 15.8, T.splash) && Math.floor(t * 3) % 2 === 0) testo('SPINGI! SPINGI!', 34, W / 2, 640, '#ffffff', 'center');
    if (fra(t, T.splash, T.splash + .9)) { const s = 1 + impulso(t, T.splash, .9); x.save(); x.translate(W / 2, 640); x.scale(s, s); testo('SPLASH!', 64, 0, 0, '#FFE27A', 'center'); x.restore(); }
    if (fra(t, 25.6, 26.9)) { testo('SUGGERIMENTO:', 26, W / 2, 600, '#FFE27A', 'center'); testo('METTI UN SECCHIO SOTTO', 28, W / 2, 650, '#ffffff', 'center'); }
    if (fra(t, 26.9, 27.8)) testo('(suggerimento ignorato)', 24, W / 2, 640, '#aaaaaa', 'center');
    if (fra(t, T.sifone, T.sifone + .9)) { const s = 1 + impulso(t, T.sifone, .9); x.save(); x.translate(W / 2, 640); x.scale(s, s); testo('SPLASH!', 64, 0, 0, '#FFE27A', 'center'); x.restore(); }
    if (fra(t, 34.6, 38.2)) testo('LAVAGGIO IN CORSO...', 30, W / 2, 640, '#BFE6FF', 'center');
    if (fra(t, T.apre + .3, 42.0) && Math.floor(t * 4) % 2 === 0) testo('! SCHIUMA !', 44, W / 2, 640, '#FF5A45', 'center');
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
  if (t < T.scelta) { vm.visible = false; cam.position.set(0, 2.4, 3.6); cam.rotation.set(0, 0, 0); cam.lookAt(-.3, 1.0, -1.4); cam.fov = 72; cam.updateProjectionMatrix(); }
  else if (t < T.pov) { sceltaPersonaggio(t); vm.visible = false; }
  else { const v = pov(t); cam.position.set(v.px, v.py, v.pz); cam.rotation.set(v.pitch, v.yaw, v.roll, 'YXZ'); cam.fov = 66; cam.updateProjectionMatrix(); vistaPrimaPersona(t); }
  cam.updateMatrixWorld(true);
  mondo(t);
  renderer.render(scena, cam);
  x.imageSmoothingEnabled = false; x.drawImage(gl, 0, 0, W, H);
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
