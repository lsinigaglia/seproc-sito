// SEPROC – "La stanza dei guasti": stanza 3D con sei problemi da esplorare.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ================= contenuti ================= */
export const GUASTI = [
  {
    nome: 'La caldaia perde acqua', breve: 'Caldaia che perde', servizio: 'Caldaie e riscaldamento',
    vedi: 'Una pozza o delle gocce sotto la caldaia, e la lancetta del manometro sotto 1 bar. A volte la caldaia va in blocco.',
    fai: [
      'Guarda il manometro: a impianto freddo deve stare tra 1 e 1,5 bar.',
      'Se è sotto 1 bar, apri piano il rubinetto di carico sotto la caldaia e richiudilo appena arrivi a 1,2–1,5 bar.',
      'Asciuga e metti un panno: così vedi subito se gocciola ancora e da dove.',
      'Se l’acqua esce dalla valvola di sicurezza, la pressione è troppo alta: non ricaricare.'
    ],
    attenzione: 'Se senti odore di gas: non accendere luci o fiamme, apri le finestre, chiudi il rubinetto del gas, esci di casa e chiama il pronto intervento gas.',
    chiama: 'Se la pressione riscende in pochi giorni o la perdita continua: di solito è il vaso d’espansione scarico, una guarnizione o un raccordo da sostituire.'
  },
  {
    nome: 'La luce non si accende o sfarfalla', breve: 'Luce che non funziona', servizio: 'Illuminazione',
    vedi: 'La lampada resta spenta, oppure si accende e sfarfalla. A volte non funziona tutta la stanza.',
    fai: [
      'Prova una lampadina nuova, adatta al portalampada.',
      'Se è spenta tutta la stanza, guarda il quadro elettrico: c’è un interruttore abbassato?',
      'Se sfarfalla anche con la lampadina nuova, il problema è nel portalampada, nell’interruttore o in un collegamento allentato.'
    ],
    attenzione: 'Prima di toccare portalampada o fili stacca l’interruttore generale. Mai lavorare con la corrente attaccata.',
    chiama: 'Se dopo la lampadina nuova non va ancora, se senti odore di bruciato o vedi annerimenti su prese e interruttori.'
  },
  {
    nome: 'Il salvavita scatta', breve: 'Salvavita che scatta', servizio: 'Illuminazione',
    vedi: 'L’interruttore differenziale (il salvavita) nel quadro scende da solo e salta la corrente, magari quando piove o accendi un elettrodomestico.',
    fai: [
      'Stacca tutte le spine dalle prese.',
      'Rialza il salvavita.',
      'Riattacca gli apparecchi uno alla volta: quello che lo fa scattare è guasto, lascialo staccato.'
    ],
    attenzione: 'Non bloccare mai il salvavita con nastro o altro: è quello che ti protegge dalla scossa.',
    chiama: 'Se scatta anche con tutto staccato, o non riesci a rialzarlo: c’è una dispersione nell’impianto. Si misura con lo strumento e si trova.'
  },
  {
    nome: 'Il condizionatore gocciola', breve: 'Condizionatore che gocciola', servizio: 'Climatizzazione',
    vedi: 'Gocce d’acqua dall’unità interna, a volte cattivo odore quando si accende, e aria meno fresca del solito.',
    fai: [
      'Spegni il condizionatore e stacca la corrente.',
      'Apri il frontale, sfila i filtri e lavali con acqua tiepida. Falli asciugare bene prima di rimontarli.',
      'Controlla che il tubo di scarico della condensa non sia schiacciato o pieno di sporco.'
    ],
    attenzione: '',
    chiama: 'Se gocciola ancora con i filtri puliti: lo scarico è intasato, l’unità è montata storta o manca gas. Facciamo pulizia e igienizzazione completa.'
  },
  {
    nome: 'Il termosifone resta freddo', breve: 'Termosifone freddo', servizio: 'Caldaie e riscaldamento',
    vedi: 'Con il riscaldamento acceso il termosifone resta freddo o tiepido, oppure scalda solo in parte: caldo sotto e freddo sopra, o il contrario.',
    fai: [
      'Controlla che la valvola del termosifone sia aperta e che la caldaia sia accesa e in pressione.',
      'Freddo sopra o tutto tiepido = di solito aria. Spegni il riscaldamento e aspetta che il termosifone si raffreddi.',
      'Con un panno sotto, apri piano la valvolina di sfiato in alto (con la chiavetta o un cacciavite): esce aria con un sibilo.',
      'Richiudi appena esce acqua.',
      'Ricontrolla la pressione della caldaia: dopo lo sfiato spesso va riportata a 1,2–1,5 bar.'
    ],
    attenzione: '',
    chiama: 'Se è freddo sotto: ci sono fanghi nell’impianto e serve un lavaggio. Chiamaci anche se lo sfiato non risolve.'
  },
  {
    nome: 'Il lavandino non scarica', breve: 'Lavandino otturato', servizio: 'Idraulica',
    vedi: 'L’acqua scende piano o resta nel lavandino, a volte con cattivo odore o gorgoglii.',
    fai: [
      'Versa acqua molto calda (non bollente se lo scarico è di plastica).',
      'Usa uno sturalavandini a ventosa, tappando il troppopieno con un panno.',
      'Metti un secchio sotto, svita il sifone a mano e puliscilo.'
    ],
    attenzione: 'Non mescolare prodotti disgorganti diversi: possono reagire e sviluppare gas pericolosi.',
    chiama: 'Se sono lenti più scarichi insieme, o il problema torna spesso: l’ostruzione è più avanti nella tubazione.'
  }
];

/* ================= stato ================= */
let pronta = false, renderer, scena, cam, ui, raf = 0, attiva = false, scelto = -1;
const anim = [];
const FASCI = [];
const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = { carta: 0xEDF0EA, salvia: 0x44513F, bosco: 0x2A3328, ottone: 0xA98545, ottoneChiaro: 0xD9BF87, rosso: 0xC33222, acqua: 0x7FB8D6 };

export function apri(dom) {
  ui = ui ? Object.assign(ui, dom) : dom;
  if (!pronta) costruisci();
  attiva = true;
  ridimensiona();
  vai(-1, true);
  const ciclo = () => { if (!attiva) return; raf = requestAnimationFrame(ciclo); disegna(); };
  ciclo();
}
export function chiudi() { attiva = false; cancelAnimationFrame(raf); }
export function scegli(i) { vai(i); }

/* ================= costruzione ================= */
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o });
const box = (w, h, d, m, r = .05) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
const ombre = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

function costruisci() {
  const canvas = ui.canvas;
  const piccolo = false;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, piccolo ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !piccolo;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scena = new THREE.Scene();
  scena.background = new THREE.Color(0xEEF2EA);
  cam = new THREE.PerspectiveCamera(45, 1, .1, 60);

  scena.add(new THREE.HemisphereLight(0xffffff, 0xC9C2B0, 1.25));
  const sole = new THREE.DirectionalLight(0xFFF2DC, 1.9);
  sole.position.set(9, 8, 4); sole.castShadow = true; sole.shadow.mapSize.set(1024, 1024);
  Object.assign(sole.shadow.camera, { left: -9, right: 9, top: 9, bottom: -6, near: 1, far: 30 });
  sole.shadow.bias = -0.0005; scena.add(sole);

  const M = {
    muro: mat(C.carta, { roughness: .95 }), muro2: mat(0xE3E7DE, { roughness: .95 }),
    pav: mat(0xCFC6B2, { roughness: .8 }), bianco: mat(0xFAFAF7, { roughness: .35 }),
    ottone: mat(C.ottone, { metalness: .85, roughness: .3 }), scuro: mat(C.bosco), rosso: mat(C.rosso, { roughness: .4 }),
    acqua: mat(C.acqua, { roughness: .05, metalness: .1, transparent: true, opacity: .75 }), verde: mat(C.salvia, { roughness: .75 })
  };

  // stanza chiusa: x -6..6, z -2..8, altezza 5
  const H = 5;
  const pav = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), M.pav); pav.rotation.x = -Math.PI / 2; pav.position.set(0, 0, 3); pav.receiveShadow = true; scena.add(pav);
  const righe = new THREE.GridHelper(12, 12, 0xBFB49C, 0xBFB49C); righe.scale.z = 10 / 12; righe.position.set(0, .002, 3); righe.material.opacity = .4; righe.material.transparent = true; scena.add(righe);
  const soffitto = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), mat(0xF4F5F1, { roughness: 1 })); soffitto.rotation.x = Math.PI / 2; soffitto.position.set(0, H, 3); scena.add(soffitto);
  const parete = (w, x, z, ry, m) => {
    const pp = new THREE.Mesh(new THREE.PlaneGeometry(w, H), m); pp.position.set(x, H / 2, z); pp.rotation.y = ry; pp.receiveShadow = true; scena.add(pp);
    const zz = new THREE.Mesh(new THREE.PlaneGeometry(w, .9), M.verde); zz.position.set(x, .45, z); zz.rotation.y = ry; zz.translateZ(.01); scena.add(zz);
    const ff = new THREE.Mesh(new THREE.BoxGeometry(w, .05, .04), M.ottone); ff.position.set(x, .92, z); ff.rotation.y = ry; ff.translateZ(.02); scena.add(ff);
  };
  parete(12, 0, -2, 0, M.muro);              // fondo
  parete(10, -6, 3, Math.PI / 2, M.muro2);   // sinistra
  parete(10, 6, 3, -Math.PI / 2, M.muro2);   // destra

  // finestra: telaio, vetri, davanzale, tende, cielo
  function finestra(x, y, z, ry, w = 1.8, h = 1.6) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const cielo = new THREE.Mesh(new THREE.PlaneGeometry(w + .2, h + .2), new THREE.MeshBasicMaterial({ map: texCielo(), toneMapped: false })); cielo.position.z = -.015; g.add(cielo);
    const tel = mat(0xFAFAF7, { roughness: .4 });
    [[w + .16, .1, 0, h / 2 + .03], [w + .16, .1, 0, -h / 2 - .03], [.1, h, -w / 2 - .03, 0], [.1, h, w / 2 + .03, 0], [.06, h, 0, 0], [w, .06, 0, 0]].forEach(([a, b, px, py]) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(a, b, .12), tel); t.position.set(px, py, 0); g.add(t);
    });
    const vetro = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0xDDEFF5, { transparent: true, opacity: .08, roughness: .05 })); vetro.position.z = .01; g.add(vetro);
    const dav = box(w + .5, .08, .3, mat(0xEDE6D6), .02); dav.position.set(0, -h / 2 - .1, .12); g.add(dav);
    const bast = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, w + 1.1, 10), M.ottone); bast.rotation.z = Math.PI / 2; bast.position.set(0, h / 2 + .3, .18); g.add(bast);
    [-1, 1].forEach(sx => {
      const tenda = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, h + .9, 16, 1, true, 0, Math.PI), mat(0xD9BF87, { side: THREE.DoubleSide, roughness: .9 }));
      tenda.position.set(sx * (w / 2 + .35), -.15, .2); tenda.rotation.y = Math.PI; g.add(tenda);
    });
    ombre(g); cielo.castShadow = false; vetro.castShadow = false; scena.add(g);
    // fascio di luce che entra e chiazza luminosa sul pavimento
    const D1 = y - h / 2 + .4, D2 = y + h / 2 + 1.6, fy = -y + .012, k = 1.08;
    const P = [[-w / 2, h / 2, .07], [w / 2, h / 2, .07], [w / 2, -h / 2, .07], [-w / 2, -h / 2, .07],
               [-w / 2 * k, fy, D2], [w / 2 * k, fy, D2], [w / 2 * k, fy, D1], [-w / 2 * k, fy, D1]];
    const facce = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const pos = [], col = [];
    facce.forEach(f => [0, 1, 2, 0, 2, 3].forEach(n => { const v = P[f[n]]; pos.push(...v); const c = f[n] < 4 ? .022 : 0; col.push(c, c * .96, c * .85); }));
    const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gf.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const fascio = new THREE.Mesh(gf, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    g.add(fascio); FASCI.push(fascio);
    const chiazza = new THREE.Mesh(new THREE.PlaneGeometry(w * k, D2 - D1), new THREE.MeshBasicMaterial({ map: texChiazza(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    chiazza.rotation.x = -Math.PI / 2; chiazza.position.set(0, fy + .002, (D1 + D2) / 2); g.add(chiazza);
    // luce vera che entra dalla finestra
    const sl = new THREE.SpotLight(0xFFF1D6, 7, 14, .7, .8, 1.4); sl.position.set(0, h / 2 + 1, -1.2); sl.target.position.set(0, fy, (D1 + D2) / 2); g.add(sl, sl.target);
    return g;
  }
  function texCielo() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5DA9E0'); gr.addColorStop(.6, '#A9D6F2'); gr.addColorStop(1, '#E3F3FB');
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const so = x.createRadialGradient(190, 60, 4, 190, 60, 60); so.addColorStop(0, 'rgba(255,250,220,1)'); so.addColorStop(.25, 'rgba(255,244,200,.9)'); so.addColorStop(1, 'rgba(255,244,200,0)');
    x.fillStyle = so; x.fillRect(0, 0, 256, 256);
    x.fillStyle = 'rgba(255,255,255,.92)';
    [[60, 70, 1], [110, 58, .8], [40, 120, .7], [150, 130, .9]].forEach(([a, b, r]) => { [[0, 0, 22], [20, -8, 18], [38, 2, 16], [-16, 4, 14]].forEach(([dx, dy, rr]) => { x.beginPath(); x.arc(a + dx * r, b + dy * r, rr * r, 0, 7); x.fill(); }); });
    x.fillStyle = '#8FBF84'; x.beginPath(); x.moveTo(0, 256); x.quadraticCurveTo(70, 190, 150, 222); x.quadraticCurveTo(210, 200, 256, 214); x.lineTo(256, 256); x.fill();
    x.fillStyle = '#6FA36A'; x.beginPath(); x.moveTo(0, 256); x.quadraticCurveTo(110, 214, 256, 240); x.lineTo(256, 256); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function texChiazza() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
    x.filter = 'blur(7px)'; x.fillStyle = 'rgba(255,236,200,.18)';
    [[12, 12], [68, 12], [12, 68], [68, 68]].forEach(([a, b]) => x.fillRect(a, b, 48, 48));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  finestra(5.97, 2.9, 2.8, -Math.PI / 2, 2.2, 1.8); // parete destra

  // quadro sulla parete davanti: astratto con i colori SEPROC
  {
    const g = new THREE.Group(); g.position.set(5.96, 3.1, 5.8); g.rotation.y = -Math.PI / 2;
    g.add(box(2, 1.4, .07, M.ottone, .02));
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ color: 0xF4EFE3 })); tela.position.z = .04; g.add(tela);
    const forme = [[.5, .45, -.35, .1, C.salvia, 'c'], [.9, .4, .3, -.25, C.rosso, 'r'], [.6, .6, .45, .25, C.ottoneChiaro, 'c'], [1.3, .08, -.1, -.45, C.bosco, 'r']];
    forme.forEach(([a, b, x, y, col, t]) => {
      const gg = t === 'c' ? new THREE.CircleGeometry(a / 2, 32) : new THREE.PlaneGeometry(a, b);
      const m = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, y, .045); g.add(m);
    });
    ombre(g); scena.add(g);
  }
  // secondo quadro piccolo sulla parete sinistra, sopra il quadro elettrico
  {
    const g = new THREE.Group(); g.position.set(-5.96, 3.8, 3.2); g.rotation.y = Math.PI / 2;
    g.add(box(.9, 1.1, .05, M.scuro, .02));
    const t = new THREE.Mesh(new THREE.PlaneGeometry(.75, .95), new THREE.MeshBasicMaterial({ color: 0xE7EEF0 })); t.position.z = .03; g.add(t);
    const m = new THREE.Mesh(new THREE.CircleGeometry(.22, 32), new THREE.MeshBasicMaterial({ color: C.rosso })); m.position.set(0, .12, .035); g.add(m);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(.75, .3), new THREE.MeshBasicMaterial({ color: C.salvia })); o.position.set(0, -.32, .035); g.add(o);
    scena.add(g);
  }
  // piante
  function pianta(x, z, s = 1, foglie = 0x4E7A4A) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const vaso = new THREE.Mesh(new THREE.CylinderGeometry(.32, .24, .6, 24), mat(0xB9683F, { roughness: .8 })); vaso.position.y = .3; g.add(vaso);
    const terra = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), mat(0x4A3424)); terra.rotation.x = -Math.PI / 2; terra.position.y = .58; g.add(terra);
    const fm = mat(foglie, { roughness: .7, side: THREE.DoubleSide });
    for (let i = 0; i < 11; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), fm);
      f.scale.set(.45, 1.5, .12);
      const a = i * 2.39, alt = .9 + (i % 4) * .28;
      f.position.set(Math.cos(a) * .22, alt, Math.sin(a) * .22);
      f.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5);
      g.add(f);
    }
    ombre(g); scena.add(g); return g;
  }
  pianta(-5.3, 6.6, 1.4);
  pianta(5.35, 7.75, 1.1, 0x5E8C4E);
  pianta(5.35, .9, .9, 0x3F6B44);
  // tappeto
  const tap = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), mat(C.salvia, { roughness: 1 })); tap.rotation.x = -Math.PI / 2; tap.position.set(3.4, .006, 2.8); tap.receiveShadow = true; scena.add(tap);
  const tapB = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.08, 64), mat(C.ottoneChiaro, { roughness: 1 })); tapB.rotation.x = -Math.PI / 2; tapB.position.set(3.4, .008, 2.8); scena.add(tapB);
  // divanetto sotto il quadro elettrico (parete sinistra)
  {
    const g = new THREE.Group(); g.position.set(-5.35, 0, 1.6); g.rotation.y = Math.PI / 2; g.scale.setScalar(1.35);
    const tess = mat(0xC9A97A, { roughness: .9 }), tess2 = mat(0xD8BC8E, { roughness: .9 });
    const base = box(1.8, .42, .85, tess, .1); base.position.y = .4; g.add(base);
    const sch = box(1.8, .62, .22, tess, .1); sch.position.set(0, .86, -.34); g.add(sch);
    [-.82, .82].forEach(x => { const br = box(.2, .55, .85, tess, .08); br.position.set(x, .55, 0); g.add(br); });
    [-.36, .36].forEach(x => { const c = box(.7, .18, .62, tess2, .08); c.position.set(x, .7, .07); g.add(c); });
    const cus = box(.42, .38, .12, mat(C.salvia, { roughness: .9 }), .06); cus.position.set(-.45, .92, -.16); cus.rotation.z = .15; g.add(cus);
    [[-.78, -.32], [.78, -.32], [-.78, .32], [.78, .32]].forEach(([a, b]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .02, .2, 8), M.ottone); p.position.set(a, .1, b); g.add(p); });
    ombre(g); scena.add(g);
  }
  // divano contro la parete destra
  {
    const g = new THREE.Group(); g.position.set(5.3, 0, 5.8); g.rotation.y = -Math.PI / 2;
    const base = box(3, .5, 1.1, mat(0x8C9A86), .12); base.position.y = .45; g.add(base);
    const sch = box(3, .9, .3, mat(0x8C9A86), .12); sch.position.set(0, .95, -.45); g.add(sch);
    [-1.35, 1.35].forEach(x => { const br = box(.3, .7, 1.1, mat(0x7E8C78), .1); br.position.set(x, .6, 0); g.add(br); });
    [-.7, .7].forEach(x => { const c = box(1.3, .25, .8, mat(0xA3B09D), .1); c.position.set(x, .82, .1); g.add(c); });
    ombre(g); scena.add(g);
  }

  const PUNTI = []; // [punto stellina, telecamera, guarda]

  /* 0 · caldaia che perde */
  {
    const g = new THREE.Group(); g.position.set(-3.2, 2.9, -1.6);
    g.add(box(1.4, 1.9, .65, M.bianco, .1));
    const fascia = box(1.4, .3, .67, mat(0xE6E8E2), .06); fascia.position.y = -.8; g.add(fascia);
    const quad = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), new THREE.MeshBasicMaterial({ color: 0xffffff })); quad.position.set(.35, -.8, .345); g.add(quad);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(.12, .02, 8, 32), M.ottone); anello.position.copy(quad.position); g.add(anello);
    const ago = box(.012, .1, .01, M.rosso, .004); ago.geometry.translate(0, .045, 0); ago.position.set(.35, -.8, .355); ago.rotation.z = 2.1; g.add(ago);
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(.45, .16), new THREE.MeshBasicMaterial({ color: 0x2A1A14 })); disp.position.set(-.2, -.8, .345); g.add(disp);
    const err = new THREE.Mesh(new THREE.PlaneGeometry(.3, .08), new THREE.MeshBasicMaterial({ color: 0xFF5A45, transparent: true })); err.position.set(-.2, -.8, .35); g.add(err);
    [-.4, -.13, .13, .4].forEach((x, i) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.3, 14), M.ottone); t.position.set(x, -1.6, 0); g.add(t);
      const r = box(.13, .07, .13, i === 2 ? M.rosso : M.scuro, .03); r.position.set(x, -1.4, .05); g.add(r);
    });
    ombre(g); scena.add(g);
    // pozza che si allarga e gocce
    const pozza = new THREE.Mesh(new THREE.CircleGeometry(1, 40), M.acqua); pozza.rotation.x = -Math.PI / 2; pozza.position.set(-3.07, .01, -1.3); scena.add(pozza);
    const gocce = []; for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 12), M.acqua); scena.add(d); gocce.push(d); }
    anim.push((t, a) => {
      gocce.forEach((d, i) => { const k = (t * .9 + i / 4) % 1; d.position.set(-3.07, 1.0 - k * 1.0, -1.55 + k * .25); d.scale.setScalar(1 - k * .3); });
      const s = .35 + .08 * Math.sin(t * .7) + a * .15; pozza.scale.set(s * 1.3, s, 1);
      err.material.opacity = (Math.sin(t * 6) > 0) ? 1 : .25;
    });
    PUNTI.push([[-3.2, 3.9, -1.2], [-1.7, 2.4, 2.6], [-3.1, 1.7, -1.4]]);
  }

  /* 1 · luce che sfarfalla */
  {
    const g = new THREE.Group(); g.position.set(-2.4, 0, 3.0);
    const filo = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .4, 8), M.scuro); filo.position.y = 4.85; g.add(filo);
    const rosone = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .05, 20), M.bianco); rosone.position.y = 4.98; g.add(rosone);
    const par = new THREE.Mesh(new THREE.ConeGeometry(.6, .55, 40, 1, true), mat(C.salvia, { side: THREE.DoubleSide })); par.position.y = 4.4; g.add(par);
    const bordo = new THREE.Mesh(new THREE.TorusGeometry(.6, .02, 8, 48), M.ottone); bordo.rotation.x = Math.PI / 2; bordo.position.y = 4.13; g.add(bordo);
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 24), new THREE.MeshStandardMaterial({ color: 0xFFF1CC, emissive: 0xFFD98A, emissiveIntensity: 0 })); bulbo.position.y = 4.12; g.add(bulbo);
    const luce = new THREE.PointLight(0xFFD98A, 0, 6, 1.6); luce.position.y = 3.9; g.add(luce);
    // tavolo con sedie: vicino alla finestra sulla parete destra (la lampada resta qui)
    const tg = new THREE.Group(); tg.position.set(3.7, 0, 2.8); tg.rotation.y = Math.PI / 2;
    const tav = box(2, .1, 1.1, mat(0xC9B48A), .03); tav.position.y = 1.35; tg.add(tav);
    [[-.85, -.45], [.85, -.45], [-.85, .45], [.85, .45]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, 1.35, 10), M.scuro); l.position.set(x, .67, z); tg.add(l); });
    // sedie
    [[-.5, .95, 0], [.5, .95, 0], [-.5, -.95, Math.PI], [.5, -.95, Math.PI]].forEach(([x, z, r]) => {
      const sd = new THREE.Group(); sd.position.set(x, 0, z); sd.rotation.y = r;
      const sed = box(.55, .07, .55, mat(C.salvia), .03); sed.position.y = .85; sd.add(sed);
      const sc = box(.55, .6, .06, mat(C.salvia), .03); sc.position.set(0, 1.18, .25); sd.add(sc);
      [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]].forEach(([a2, b2]) => { const gb = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .85, 8), M.scuro); gb.position.set(a2, .42, b2); sd.add(gb); });
      tg.add(sd);
    });
    // vasetto con piantina sul tavolo
    const vas = new THREE.Mesh(new THREE.CylinderGeometry(.1, .08, .18, 16), M.bianco); vas.position.set(.45, 1.49, .1); tg.add(vas);
    for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat(0x5E8C4E)); f.scale.set(.5, 1.4, .2); f.position.set(.45 + Math.cos(k) * .05, 1.66, .1 + Math.sin(k) * .05); f.rotation.set(Math.sin(k) * .6, k, Math.cos(k) * .6); tg.add(f); }
    ombre(g); bulbo.castShadow = false; [filo, rosone, par, bordo].forEach(m => { m.castShadow = false; }); scena.add(g);
    ombre(tg); scena.add(tg);
    // interruttore a muro
    const pl = box(.32, .5, .05, M.bianco, .03); pl.position.set(4.2, 1.9, -1.95); scena.add(pl);
    anim.push(t => {
      // sfarfallio irregolare con lunghi buchi di buio
      // quasi sempre accesa: ogni 4 secondi un breve tremolio, senza spegnersi del tutto
      const c = t % 3.2;
      const trema = c < .75 ? (Math.sin(c * 55) * Math.sin(c * 17) > .05 ? 1 : .22) : 1;
      bulbo.material.emissiveIntensity = 2.4 * trema; luce.intensity = 6.5 * trema;
      g.rotation.z = Math.sin(t * .9) * .008;
    });
    PUNTI.push([[-2.4, 4.7, 3.0], [-1.2, 3.4, 7.4], [-2.6, 3.4, 2.6]]);
  }

  /* 2 · salvavita che scatta (quadro sul muro sinistro) */
  {
    const g = new THREE.Group(); g.position.set(-5.95, 2.6, 1.6); g.rotation.y = Math.PI / 2; g.scale.setScalar(.6);
    g.add(box(1.3, 1, .14, mat(0xF1F2EE), .05));
    const sportello = box(1.18, .88, .03, mat(0x9FB3A8, { transparent: true, opacity: .35 }), .03); sportello.position.z = .09; g.add(sportello);
    const leve = [];
    for (let i = 0; i < 5; i++) {
      const mod = box(.17, .4, .1, M.bianco, .02); mod.position.set(-.4 + i * .2, 0, .09); g.add(mod);
      const lv = box(.07, .14, .06, i === 1 ? mat(0x3B6FB6) : M.scuro, .02); lv.position.set(-.4 + i * .2, .06, .15); g.add(lv); leve.push(lv);
    }
    ombre(g); scena.add(g);
    // scintille
    const n = 24, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sc = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFFC94D, size: .05, transparent: true, depthWrite: false }));
    scena.add(sc);
    anim.push(t => {
      const ciclo = t % 3.2, giu = ciclo > 1.6;
      leve[1].position.y = giu ? -.06 : .06;
      sc.material.opacity = ciclo > 1.55 && ciclo < 1.9 ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const k = ((ciclo - 1.55) * 3 + i / n) % 1, an = i * 2.4;
        pos[i * 3] = -5.82 + k * .32; pos[i * 3 + 1] = 2.63 + Math.sin(an) * k * .3 - k * k * .25; pos[i * 3 + 2] = 1.48 + Math.cos(an) * k * .3;
      }
      geo.attributes.position.needsUpdate = true;
    });
    PUNTI.push([[-5.85, 3.05, 1.6], [-3.3, 2.75, 2.5], [-5.9, 2.45, 1.6]]);
  }

  /* 3 · condizionatore che gocciola */
  {
    const g = new THREE.Group(); g.position.set(3.1, 4.5, -1.7);
    g.add(box(2.2, .7, .45, M.bianco, .12));
    const al = box(1.9, .05, .2, mat(0xE5E7E1), .02); al.position.set(0, -.3, .18); al.rotation.x = -.5; g.add(al);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 10), new THREE.MeshBasicMaterial({ color: 0xFF8A3D })); led.position.set(.9, -.16, .23); g.add(led);
    ombre(g); scena.add(g);
    const sec = new THREE.Mesh(new THREE.CylinderGeometry(.28, .22, .35, 28, 1, true), mat(0x6A93B8, { side: THREE.DoubleSide })); sec.position.set(3.7, .18, -1.3); ombre(sec); scena.add(sec);
    const pelo = new THREE.Mesh(new THREE.CircleGeometry(.25, 28), M.acqua); pelo.rotation.x = -Math.PI / 2; pelo.position.set(3.7, .22, -1.3); scena.add(pelo);
    const gocce = []; for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 10), M.acqua); scena.add(d); gocce.push(d); }
    anim.push(t => {
      gocce.forEach((d, i) => { const k = (t * .55 + i / 5) % 1; d.position.set(3.7, 4.15 - k * 3.9, -1.3); });
      led.material.color.setHex(Math.sin(t * 4) > 0 ? 0xFF8A3D : 0x553322);
      pelo.position.y = .1 + ((t * .02) % .14);
    });
    PUNTI.push([[3.1, 5.05, -1.4], [2.2, 3.7, 3.4], [3.3, 3.0, -1.4]]);
  }

  /* 4 · termosifone caldo sotto, freddo sopra */
  {
    const g = new THREE.Group(); g.position.set(.3, .25, -1.8);
    const h = 1.6, geo = new THREE.BoxGeometry(.16, h, .22, 1, 12, 1);
    const colori = []; const p = geo.attributes.position; const cc = new THREE.Color(), freddo = new THREE.Color(0xA8D8F0), caldo = new THREE.Color(0x8EC6E6);
    for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h; cc.copy(caldo).lerp(freddo, k); colori.push(cc.r, cc.g, cc.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colori, 3));
    const mt = mat(0xffffff, { vertexColors: true, roughness: .35, metalness: .05 });
    for (let i = 0; i < 10; i++) { const el = new THREE.Mesh(geo, mt); el.position.set(-.9 + i * .2, h / 2 + .05, 0); g.add(el); }
    const valv = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .14, 12), M.ottone); valv.rotation.z = Math.PI / 2; valv.position.set(1.05, h, 0); g.add(valv);
    ombre(g); scena.add(g);
    // onde di calore solo in basso
    const ondine = [];
    for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(.35, .012, 6, 40, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7FC4EA, transparent: true })); o.position.set(-.5 + i * .5, .8, -1.5); scena.add(o); ondine.push(o); }
    // bollicina d'aria in alto
    anim.push(t => {
      ondine.forEach((o, i) => { const k = (t * .35 + i / 3) % 1; o.position.y = 2.0 - k * .9; o.rotation.x = Math.PI; o.material.opacity = .55 * Math.sin(k * Math.PI); });
    });
    PUNTI.push([[.3, 2.1, -1.5], [.6, 1.9, 2.4], [.3, 1.0, -1.6]]);
  }

  /* 5 · lavandino che non scarica (muro sinistro) */
  {
    const g = new THREE.Group(); g.position.set(-5.3, 0, 4.2); g.rotation.y = Math.PI / 2;
    const mob = box(2, 1.5, 1.1, M.verde, .04); mob.position.y = .75; g.add(mob);
    const piano = box(2.2, .12, 1.2, mat(0xEDE6D6), .04); piano.position.y = 1.56; g.add(piano);
    const vasca = new THREE.Mesh(new THREE.BoxGeometry(1, .3, .7), mat(0xC9CDC5, { side: THREE.BackSide })); vasca.position.set(0, 1.45, .05); g.add(vasca);
    const acqua = new THREE.Mesh(new THREE.PlaneGeometry(.96, .66), mat(0x8FA88E, { transparent: true, opacity: .85, roughness: .1 })); acqua.rotation.x = -Math.PI / 2; acqua.position.set(0, 1.632, .05); g.add(acqua);
    const bordoV = new THREE.Mesh(new THREE.PlaneGeometry(1.06, .76), mat(0xC9CDC5)); bordoV.rotation.x = -Math.PI / 2; bordoV.position.set(0, 1.627, .05); g.add(bordoV);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .55, 20), M.ottone); col.position.set(0, 1.9, -.45); g.add(col);
    const bec = new THREE.Mesh(new THREE.TorusGeometry(.22, .045, 14, 28, Math.PI), M.ottone); bec.rotation.y = Math.PI / 2; bec.position.set(0, 2.17, -.23); g.add(bec);
    ombre(g); scena.add(g);
    const bolle = []; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 10), mat(0xffffff, { transparent: true, opacity: .7 })); g.add(b); bolle.push(b); }
    anim.push(t => {
      bolle.forEach((b, i) => { const k = (t * .6 + i / 5) % 1; b.position.set(Math.sin(i * 2.1) * .25, 1.64 + k * .04, .05 + Math.cos(i * 1.7) * .2); b.scale.setScalar(k < .9 ? 1 : 0); });
      acqua.position.y = 1.632 + Math.sin(t * 2) * .002;
    });
    PUNTI.push([[-5.2, 2.3, 4.2], [-2.2, 3.1, 5.4], [-5.2, 1.4, 4.2]]);
  }

  ui.punti = PUNTI;
  camPos.copy(CENTRO); camLook.copy(dirLook(0, -.08));

  // segni (pulsanti HTML proiettati sulla scena)
  ui.stelle = PUNTI.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'segno';
    b.innerHTML = `<span class="segno-n">${i + 1}</span><span class="segno-t">${GUASTI[i].breve}</span>`;
    b.setAttribute('aria-label', `Problema ${i + 1}: ${GUASTI[i].nome}`);
    b.addEventListener('click', e => { e.stopPropagation(); vai(i); });
    ui.strato.appendChild(b);
    return { b, v: new THREE.Vector3(...p[0]) };
  });

  // trascina per girarti (nella stanza) o per girare attorno al guasto (da vicino)
  let drag = null, mosso = false;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, a: yaw, b: pitch, c: giraT, d: alzaT }; mosso = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4 && !mosso) { mosso = true; ui.onGira && ui.onGira(); }
    if (scelto < 0) {
      yaw = THREE.MathUtils.clamp(drag.a + dx * .0038, -YAW_MAX, YAW_MAX);
      pitch = THREE.MathUtils.clamp(drag.b + dy * .004, -.55, .45);
    } else {
      giraT = THREE.MathUtils.clamp(drag.c - dx * .004, -.7, .7);
      alzaT = THREE.MathUtils.clamp(drag.d + dy * .003, -.25, .3);
    }
  });
  canvas.addEventListener('pointerup', () => { drag = null; });
  // rotellina: avvicina/allontana un po'
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoomT = THREE.MathUtils.clamp(zoomT + e.deltaY * .0012, -.35, .35); }, { passive: false });
  // frecce della tastiera
  addEventListener('keydown', e => {
    if (!attiva || scelto >= 0) return;
    const k = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[e.key];
    if (!k) return;
    e.preventDefault(); yaw = THREE.MathUtils.clamp(yaw + k[0], -YAW_MAX, YAW_MAX); pitch = THREE.MathUtils.clamp(pitch + k[1], -.55, .45); ui.onGira && ui.onGira();
  });
  addEventListener('resize', () => attiva && ridimensiona());
  pronta = true;
}

/* ================= telecamera ================= */
const CENTRO = new THREE.Vector3(0, 2.4, 5.9);
const YAW_MAX = 1.0;
let yaw = 0, pitch = -.08, giraT = 0, alzaT = 0, gira = 0, alza = 0, zoomT = 0, zoom = 0;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), metaPos = new THREE.Vector3(), metaLook = new THREE.Vector3(), tmp = new THREE.Vector3(), off = new THREE.Vector3();
const orologio = new THREE.Clock();
function dirLook(y, p) { return new THREE.Vector3(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)).multiplyScalar(4).add(CENTRO); }

function vai(i, subito) {
  const prima = scelto;
  scelto = i;
  const piccolo = false;
  if (i < 0) {
    // torna al centro guardando verso il guasto appena visto
    if (prima >= 0) {
      const v = ui.punti[prima][2];
      yaw = THREE.MathUtils.clamp(Math.atan2(-(v[0] - CENTRO.x), -(v[2] - CENTRO.z)), -YAW_MAX, YAW_MAX); pitch = -.08;
    }
  } else {
    const p = ui.punti[i];
    metaPos.set(...p[1]); metaLook.set(...p[2]);
    // card: oggetto al centro
  }
  if (i >= 0) { metaPos.x = THREE.MathUtils.clamp(metaPos.x, -5.5, 5.5); metaPos.z = THREE.MathUtils.clamp(metaPos.z, -1.5, 7.5); metaPos.y = THREE.MathUtils.clamp(metaPos.y, .6, 4.6); }
  giraT = 0; alzaT = 0;
  if (subito || fermo) { if (i < 0) { camPos.copy(CENTRO); camLook.copy(dirLook(yaw, pitch)); } else { camPos.copy(metaPos); camLook.copy(metaLook); } }
  ui.onScelta && ui.onScelta(i);
}

function ridimensiona() {
  const w = ui.canvas.clientWidth, h = ui.canvas.clientHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
}

function disegna() {
  const t = fermo ? 1.7 : orologio.getElapsedTime();
  const k = fermo ? 1 : .07;
  if (scelto < 0) { metaPos.copy(CENTRO); metaLook.copy(dirLook(yaw, pitch)); }
  camPos.lerp(metaPos, k); camLook.lerp(metaLook, scelto < 0 ? .18 : k);
  gira += (giraT - gira) * .1; alza += (alzaT - alza) * .1; zoom += (zoomT - zoom) * .12;
  tmp.copy(camPos).sub(camLook);
  tmp.applyAxisAngle(THREE.Object3D.DEFAULT_UP, gira);
  tmp.y += alza * tmp.length();
  cam.position.copy(camLook).add(tmp);
  cam.lookAt(camLook);
  // campo visivo: largo nella stanza, più stretto da vicino; la rotellina regola
  const ritratto = cam.aspect < .8;
  const fovMeta = (scelto < 0 ? (ritratto ? 78 : 66) : (ritratto ? 60 : 45)) * (1 + zoom);
  cam.fov += (fovMeta - cam.fov) * .1; cam.updateProjectionMatrix();
  anim.forEach((f, i) => f(t, i === scelto ? 1 : 0));
  FASCI.forEach(f => { f.visible = scelto < 0; });
  const w = ui.canvas.clientWidth, h = ui.canvas.clientHeight;
  ui.stelle.forEach(({ b, v }, i) => {
    tmp.copy(v).project(cam);
    const fuori = tmp.z > 1 || Math.abs(tmp.x) > 1.05 || Math.abs(tmp.y) > 1.05;
    b.style.transform = `translate(${(tmp.x * .5 + .5) * w}px, ${(-tmp.y * .5 + .5) * h}px)`;
    b.classList.toggle('via', fuori || (scelto >= 0 && i !== scelto));
    b.classList.toggle('attivo', i === scelto);
  });
  renderer.render(scena, cam);
}

// solo per le card
export function vista(y, p, z) { yaw = y; pitch = p; zoomT = z; zoom = z; }
export function rendi() { disegna(); }
export function inquadra(p, l) { metaPos.set(...p); metaLook.set(...l); }
