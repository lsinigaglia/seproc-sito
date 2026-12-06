// SEPROC – stanza 3D dell'impianto, guidata dallo scorrimento.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = {
  carta: 0xEDF0EA, foglio: 0xF8F9F5, salvia: 0x44513F, bosco: 0x2A3328,
  ottone: 0xA98545, ottoneChiaro: 0xD9BF87, valvola: 0xC33222,
  freddo: 0x7FB8D6, caldo: 0xE8873A
};

const sezione = document.getElementById('tour');
const canvas = document.getElementById('tour3d');
const strato = document.getElementById('tour-hot');
const card = document.getElementById('tour-card');
const puntini = [...document.querySelectorAll('.tour-dots button')];
if (!sezione || !canvas) throw new Error('tour mancante');

const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const telefono = matchMedia('(max-width: 859px)').matches;

/* ---------- renderer, scena, luci ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, telefono ? 1.5 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !telefono;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scena = new THREE.Scene();
scena.background = new THREE.Color(0xE4E8E0);
scena.fog = new THREE.Fog(0xE4E8E0, 14, 26);

const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

scena.add(new THREE.HemisphereLight(0xffffff, 0xB9C2B4, 1.25));
const sole = new THREE.DirectionalLight(0xFFF4E2, 2.1);
sole.position.set(4, 9, 7);
sole.castShadow = true;
sole.shadow.mapSize.set(1024, 1024);
Object.assign(sole.shadow.camera, { left: -10, right: 10, top: 8, bottom: -3, near: 1, far: 30 });
sole.shadow.bias = -0.0005;
scena.add(sole);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
const M = {
  muro: mat(C.carta, { roughness: .95 }),
  muroVerde: mat(C.salvia, { roughness: .9 }),
  pavimento: mat(0xD8D2C2, { roughness: .85 }),
  bianco: mat(0xFAFAF7, { roughness: .35 }),
  ottone: mat(C.ottone, { metalness: .85, roughness: .32 }),
  ottoneChiaro: mat(C.ottoneChiaro, { metalness: .6, roughness: .35 }),
  rosso: mat(C.valvola, { roughness: .4 }),
  scuro: mat(C.bosco, { roughness: .6 }),
  vetro: mat(0x9FC2B8, { roughness: .1, metalness: .1, transparent: true, opacity: .55 }),
};
const ombre = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const box = (w, h, d, m, r = .06) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);

/* ---------- stanza ---------- */
const pav = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), M.pavimento);
pav.rotation.x = -Math.PI / 2; pav.receiveShadow = true; scena.add(pav);
const fondo = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), M.muro);
fondo.position.set(0, 6, -2); fondo.receiveShadow = true; scena.add(fondo);
// zoccolo verde come la fascia del sito
const zoccolo = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.1), M.muroVerde);
zoccolo.position.set(0, .55, -1.99); zoccolo.receiveShadow = true; scena.add(zoccolo);
const filetto = new THREE.Mesh(new THREE.BoxGeometry(40, .05, .04), M.ottone);
filetto.position.set(0, 1.12, -1.98); scena.add(filetto);

/* ---------- le cinque stazioni ---------- */
const X = [-8, -4, 0, 4, 8];
const anim = []; // funzioni chiamate a ogni fotogramma: (t, attivo 0..1 per stazione)

// 1. Climatizzazione: split a parete con alette e aria fredda
{
  const g = new THREE.Group(); g.position.set(X[0], 3.1, -1.75);
  const corpo = box(2.6, .8, .5, M.bianco, .14); g.add(corpo);
  const aletta = box(2.3, .06, .22, mat(0xE6E8E2), .02); aletta.position.set(0, -.34, .2); g.add(aletta);
  const led = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 12), new THREE.MeshBasicMaterial({ color: 0x5BD08B }));
  led.position.set(1.05, -.18, .26); g.add(led);
  // unità esterna appoggiata a terra
  const est = box(1.4, 1, .55, mat(0xDCDDD6), .05); est.position.set(1.2, -2.6, .25); g.add(est);
  const griglia = new THREE.Mesh(new THREE.TorusGeometry(.32, .03, 8, 32), M.scuro); griglia.position.set(1.0, -2.6, .53); g.add(griglia);
  const ventola = new THREE.Group(); ventola.position.set(1.0, -2.6, .5);
  for (let i = 0; i < 3; i++) { const p = box(.08, .5, .02, M.scuro, .02); p.rotation.z = i * 2.094; ventola.add(p); }
  g.add(ventola);
  ombre(g); scena.add(g);
  // particelle di aria fredda
  const n = 60, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seme = [];
  for (let i = 0; i < n; i++) seme.push(Math.random());
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const aria = new THREE.Points(geo, new THREE.PointsMaterial({ color: C.freddo, size: .07, transparent: true, opacity: 0, depthWrite: false }));
  aria.position.copy(g.position); scena.add(aria);
  anim.push((t, a) => {
    aletta.rotation.x = -a * .7;
    ventola.rotation.z += .02 + a * .25;
    aria.material.opacity = a * .85;
    for (let i = 0; i < n; i++) {
      const k = (seme[i] + t * .35) % 1;
      pos[i * 3] = (seme[(i + 7) % n] - .5) * 2.2;
      pos[i * 3 + 1] = -.4 - k * 1.6;
      pos[i * 3 + 2] = .3 + k * 1.8;
    }
    geo.attributes.position.needsUpdate = true;
  });
}

// 2. Idraulica: lavabo, rubinetto con leva rossa e gocce
{
  const g = new THREE.Group(); g.position.set(X[1], 0, -1.4);
  const mobile = box(2, 1.6, 1.1, mat(C.salvia, { roughness: .7 }), .05); mobile.position.y = .8; g.add(mobile);
  const piano = box(2.2, .14, 1.2, M.bianco, .05); piano.position.y = 1.67; g.add(piano);
  const vasca = new THREE.Mesh(new THREE.CylinderGeometry(.55, .45, .2, 40, 1, true), M.bianco); vasca.position.set(0, 1.66, .05); g.add(vasca);
  const fondoV = new THREE.Mesh(new THREE.CircleGeometry(.45, 40), mat(0xE5E7E1)); fondoV.rotation.x = -Math.PI / 2; fondoV.position.set(0, 1.57, .05); g.add(fondoV);
  const colonna = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .7, 24), M.ottone); colonna.position.set(0, 2.05, -.4); g.add(colonna);
  const becco = new THREE.Mesh(new THREE.TorusGeometry(.28, .055, 16, 32, Math.PI), M.ottone);
  becco.position.set(0, 2.4, -.12); becco.rotation.y = Math.PI / 2; g.add(becco);
  const leva = new THREE.Group(); leva.position.set(0, 2.42, -.4);
  const asta = box(.08, .08, .5, M.rosso, .03); asta.position.z = -.2; leva.add(asta); g.add(leva);
  ombre(g); scena.add(g);
  const gocce = [];
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 12), mat(C.freddo, { roughness: .1, transparent: true, opacity: .9 }));
    d.position.set(X[1], 2.3, -1.12); scena.add(d); gocce.push(d);
  }
  anim.push((t, a) => {
    leva.rotation.x = a * .6;
    gocce.forEach((d, i) => {
      const k = (t * 1.3 + i / gocce.length) % 1;
      d.visible = a > .05;
      d.position.y = 2.28 - k * .66;
      d.scale.setScalar(.6 + a * .6);
    });
  });
}

// 3. Caldaia murale con display e fiamma
{
  const g = new THREE.Group(); g.position.set(X[2], 2.9, -1.6);
  const corpo = box(1.5, 2.1, .7, M.bianco, .12); g.add(corpo);
  const fascia = box(1.5, .35, .72, mat(0xE9EBE5), .08); fascia.position.y = -.85; g.add(fascia);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(.55, .22), new THREE.MeshBasicMaterial({ color: 0x1B2A1F }));
  display.position.set(-.2, -.85, .37); g.add(display);
  const cifre = new THREE.Mesh(new THREE.PlaneGeometry(.4, .1), new THREE.MeshBasicMaterial({ color: 0x6BE39A, transparent: true }));
  cifre.position.set(-.2, -.85, .375); g.add(cifre);
  // piccolo manometro come quello della pagina
  const quad = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  quad.position.set(.4, -.85, .37); g.add(quad);
  const cer = new THREE.Mesh(new THREE.TorusGeometry(.12, .02, 8, 32), M.ottone); cer.position.copy(quad.position); g.add(cer);
  const ago = box(.012, .1, .01, M.rosso, .004); ago.geometry.translate(0, .045, 0); ago.position.set(.4, -.85, .38); g.add(ago);
  // finestrella fiamma
  const fin = new THREE.Mesh(new THREE.CircleGeometry(.16, 32), new THREE.MeshBasicMaterial({ color: 0x241A12 }));
  fin.position.set(0, .2, .36); g.add(fin);
  const fiamma = new THREE.Mesh(new THREE.ConeGeometry(.08, .22, 20), new THREE.MeshBasicMaterial({ color: C.caldo, transparent: true, opacity: 0 }));
  fiamma.position.set(0, .2, .37); g.add(fiamma);
  const luce = new THREE.PointLight(C.caldo, 0, 3); luce.position.set(0, .2, .8); g.add(luce);
  // tubi sotto la caldaia
  [-.45, -.15, .15, .45].forEach((x, i) => {
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.2, 16), M.ottone); tb.position.set(x, -1.65, 0); g.add(tb);
    const rub = box(.14, .08, .14, i === 1 ? M.rosso : M.scuro, .03); rub.position.set(x, -1.45, .05); g.add(rub);
  });
  ombre(g); scena.add(g);
  anim.push((t, a) => {
    fiamma.material.opacity = a;
    fiamma.scale.set(1, .8 + Math.sin(t * 22) * .12 + a * .3, 1);
    luce.intensity = a * 2.2;
    cifre.material.opacity = .4 + a * .6;
    ago.rotation.z = THREE.MathUtils.lerp(2.3, .9, a); // la lancetta sale a 1,3 bar
  });
}

// 4. Illuminazione: lampada a sospensione che si accende
{
  const g = new THREE.Group(); g.position.set(X[3], 0, -.6);
  const filo = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 3.4, 8), M.scuro); filo.position.y = 6.3; g.add(filo);
  const paralume = new THREE.Mesh(new THREE.ConeGeometry(.75, .7, 40, 1, true), mat(C.salvia, { side: THREE.DoubleSide, roughness: .5 }));
  paralume.position.y = 4.4; g.add(paralume);
  const bordo = new THREE.Mesh(new THREE.TorusGeometry(.75, .025, 8, 48), M.ottone); bordo.rotation.x = Math.PI / 2; bordo.position.y = 4.05; g.add(bordo);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 24), new THREE.MeshStandardMaterial({ color: 0xFFF1CC, emissive: 0xFFD98A, emissiveIntensity: 0 }));
  bulbo.position.y = 4.05; g.add(bulbo);
  const luce = new THREE.PointLight(0xFFD98A, 0, 7, 1.6); luce.position.y = 3.8; g.add(luce);
  // tavolino con interruttore
  const tav = box(1.6, .1, 1, mat(0xC9B48A, { roughness: .6 }), .03); tav.position.set(0, 1.4, 0); g.add(tav);
  [[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]].forEach(([x, z]) => { const gamba = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 12), M.scuro); gamba.position.set(x, .7, z); g.add(gamba); });
  const presa = box(.4, .6, .06, M.bianco, .04); presa.position.set(1.3, 1.6, -1.35); g.add(presa);
  const tasto = box(.22, .3, .05, mat(0xE6E8E2), .03); tasto.position.set(1.3, 1.6, -1.31); g.add(tasto);
  ombre(g); bulbo.castShadow = false; scena.add(g);
  anim.push((t, a) => {
    const f = a > .5 ? 1 : a * 2 * (.6 + .4 * Math.abs(Math.sin(t * 30))); // piccolo sfarfallio all'accensione
    bulbo.material.emissiveIntensity = f * 3;
    luce.intensity = f * 9;
    tasto.rotation.x = a > .5 ? -.25 : .25;
    g.rotation.z = Math.sin(t * .8) * .01;
  });
}

// 5. Manutenzione: cassetta attrezzi che si apre e chiave inglese
{
  const g = new THREE.Group(); g.position.set(X[4], 0, -.6);
  const cassa = box(1.6, .7, .8, M.rosso, .06); cassa.position.y = .35; g.add(cassa);
  const cop = new THREE.Group(); cop.position.set(0, .7, -.4);
  const coperchio = box(1.6, .18, .8, mat(0xA82819, { roughness: .4 }), .06); coperchio.position.set(0, .09, .4); cop.add(coperchio);
  const maniglia = new THREE.Mesh(new THREE.TorusGeometry(.25, .04, 10, 24, Math.PI), M.scuro); maniglia.position.set(0, .2, .4); cop.add(maniglia);
  g.add(cop);
  const chiave = new THREE.Group();
  const manico = box(.14, 1.1, .06, M.ottoneChiaro, .03); chiave.add(manico);
  const testa = new THREE.Mesh(new THREE.TorusGeometry(.17, .07, 12, 24, Math.PI * 1.5), M.ottoneChiaro); testa.position.y = .62; testa.rotation.z = Math.PI * .25; chiave.add(testa);
  chiave.position.set(0, 1.5, 0); g.add(chiave);
  const scala = new THREE.Group();
  [-.35, .35].forEach(x => { const m = box(.08, 3.2, .1, M.ottone, .02); m.position.set(x, 1.6, 0); scala.add(m); });
  for (let i = 0; i < 6; i++) { const p = box(.7, .06, .12, M.ottone, .02); p.position.set(0, .45 + i * .5, 0); scala.add(p); }
  scala.position.set(1.6, 0, -1.1); scala.rotation.x = -.12; g.add(scala);
  ombre(g); scena.add(g);
  anim.push((t, a) => {
    cop.rotation.x = -a * 1.2;
    chiave.position.y = .9 + a * .9 + Math.sin(t * 2) * .06 * a;
    chiave.rotation.y = t * (.4 + a);
    chiave.scale.setScalar(.4 + a * .6);
  });
}

/* ---------- tubi dell'impianto con acqua calda e fredda ---------- */
function tubo(punti, colore, r = .06) {
  const curva = new THREE.CatmullRomCurve3(punti.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .05);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 240, r, 12, false), M.ottone);
  m.castShadow = true; scena.add(m);
  const n = 34, sfere = [];
  const gm = new THREE.SphereGeometry(r * .75, 10, 10), mm = new THREE.MeshBasicMaterial({ color: colore });
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(gm, mm); scena.add(s); sfere.push(s); }
  return { curva, sfere };
}
const tubi = [
  tubo([[-10, 4.6, -1.85], [-8, 4.6, -1.85], [-4, 4.6, -1.85], [-1, 4.6, -1.85], [0, 4.1, -1.7], [0, 3.95, -1.6]], C.caldo),
  tubo([[0, 1.15, -1.6], [0, 1.3, -1.8], [-1, 1.3, -1.85], [-4, 1.3, -1.85], [-4, 2.2, -1.75]], C.freddo, .05),
  tubo([[0.45, 1.25, -1.6], [1, 1.3, -1.85], [6, 1.3, -1.85], [10, 1.3, -1.85]], C.caldo, .05),
];

/* ---------- telecamera per stazione ---------- */
const POSE = telefono
  ? [[X[0], 1.8, 8.6, X[0], 1.0, -1], [X[1], 2.0, 8.2, X[1], .5, -1], [X[2], 2.0, 8.6, X[2], 1.0, -1], [X[3], 2.4, 9.0, X[3], 1.6, -1], [X[4] + .6, 1.8, 8.4, X[4] + .6, .3, -1]]
  : [[X[0] - 1.9, 2.9, 6.6, X[0] - 1.9, 2.1, -1], [X[1] - 1.9, 2.8, 6.2, X[1] - 1.9, 1.7, -1], [X[2] - 1.9, 2.9, 6.4, X[2] - 1.9, 2.2, -1], [X[3] - 1.9, 3.0, 6.8, X[3] - 1.9, 2.6, -1], [X[4] - 1.9, 2.5, 6.4, X[4] - 1.9, 1.4, -1]];
// punti dove mettere le stelline
const STELLE = [[X[0], 3.6, -1.4], [X[1], 2.7, -1.3], [X[2], 4.1, -1.2], [X[3], 4.6, -.6], [X[4], 1.1, -.2]];

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), guarda = new THREE.Vector3();
const liscia = x => x * x * (3 - 2 * x);
function posa(s) {
  const i = Math.min(Math.floor(s), POSE.length - 2), f = s - i;
  // pausa su ogni stazione: si muove solo nella parte centrale del tratto
  const e = liscia(THREE.MathUtils.clamp((f - .2) / .6, 0, 1));
  const a = POSE[i], b = POSE[i + 1];
  v1.set(a[0], a[1], a[2]).lerp(v2.set(b[0], b[1], b[2]), e);
  guarda.set(a[3], a[4], a[5]).lerp(v2.set(b[3], b[4], b[5]), e);
  return e;
}

/* ---------- trascinare per guardarsi intorno ---------- */
let yaw = 0, pitch = 0, yawT = 0, pitchT = 0, trascina = null;
canvas.addEventListener('pointerdown', e => { trascina = { x: e.clientX, y: e.clientY, yaw: yawT, pitch: pitchT }; canvas.classList.add('presa'); });
addEventListener('pointerup', () => { trascina = null; canvas.classList.remove('presa'); });
addEventListener('pointermove', e => {
  if (trascina) {
    yawT = THREE.MathUtils.clamp(trascina.yaw - (e.clientX - trascina.x) * .003, -.6, .6);
    pitchT = THREE.MathUtils.clamp(trascina.pitch - (e.clientY - trascina.y) * .002, -.25, .25);
  } else if (!telefono && e.pointerType === 'mouse') {
    // leggera parallasse con il mouse
    yawT = (e.clientX / innerWidth - .5) * -.12; pitchT = (e.clientY / innerHeight - .5) * -.06;
  }
});

/* ---------- stelline e scheda ---------- */
const stelle = STELLE.map((p, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'stella'; b.setAttribute('aria-label', 'Vai a ' + puntini[i].getAttribute('aria-label'));
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"/></svg>';
  b.addEventListener('click', () => vaiA(i));
  strato.appendChild(b);
  return { b, v: new THREE.Vector3(...p) };
});
puntini.forEach((d, i) => d.addEventListener('click', () => vaiA(i)));
function vaiA(i) {
  const r = sezione.getBoundingClientRect(), tot = sezione.offsetHeight - innerHeight;
  const y = scrollY + r.top + tot * (i / (POSE.length - 1)) + 2;
  if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: fermo ? 'auto' : 'smooth' });
}
let corrente = -1;
function mostraScheda(i) {
  if (i === corrente) return; corrente = i;
  puntini.forEach((d, j) => d.setAttribute('aria-current', j === i ? 'step' : 'false'));
  [...card.querySelectorAll('[data-i]')].forEach(el => { el.hidden = +el.dataset.i !== i; });
  card.classList.remove('entra'); void card.offsetWidth; card.classList.add('entra');
}

/* ---------- ciclo ---------- */
function dimensioni() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h;
  cam.fov = w / h < .8 ? 58 : 42; cam.updateProjectionMatrix();
}
addEventListener('resize', dimensioni); dimensioni();

let visibile = true;
new IntersectionObserver(es => { visibile = es[0].isIntersecting; }, { rootMargin: '200px' }).observe(sezione);

const orologio = new THREE.Clock();
const attivi = new Array(5).fill(0);
function giro() {
  requestAnimationFrame(giro);
  if (!visibile) return;
  const t = fermo ? 0 : orologio.getElapsedTime();
  const r = sezione.getBoundingClientRect(), tot = sezione.offsetHeight - innerHeight;
  const p = THREE.MathUtils.clamp(-r.top / tot, 0, 1);
  const s = p * (POSE.length - 1);
  posa(s);
  yaw += (yawT - yaw) * .08; pitch += (pitchT - pitch) * .08;
  if (!trascina) { yawT *= .985; pitchT *= .985; }
  cam.position.copy(v1);
  guarda.x += yaw * 4; guarda.y += pitch * 4;
  cam.lookAt(guarda);
  const vicino = Math.round(s);
  mostraScheda(vicino);
  for (let i = 0; i < 5; i++) {
    const obiettivo = Math.max(0, 1 - Math.abs(s - i) * 1.6);
    attivi[i] += (obiettivo - attivi[i]) * (fermo ? 1 : .08);
    anim[i](t, attivi[i]);
  }
  tubi.forEach(({ curva, sfere }, k) => sfere.forEach((sf, i) => {
    sf.position.copy(curva.getPointAt(((i / sfere.length) + t * (k ? .05 : .04)) % 1));
  }));
  // stelline sullo schermo
  const w = canvas.clientWidth, h = canvas.clientHeight;
  stelle.forEach(({ b, v }, i) => {
    v2.copy(v).project(cam);
    const fuori = v2.z > 1 || Math.abs(v2.x) > 1.1 || Math.abs(v2.y) > 1.1;
    b.style.transform = `translate(${(v2.x * .5 + .5) * w}px, ${(-v2.y * .5 + .5) * h}px)`;
    b.classList.toggle('nascosta', fuori);
    b.classList.toggle('attiva', i === vicino);
  });
  renderer.render(scena, cam);
}
giro();
sezione.classList.add('pronto');
window.dispatchEvent(new Event('tour3d-pronto'));
