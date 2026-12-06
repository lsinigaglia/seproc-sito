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
    nome: 'Il termosifone è freddo sopra', breve: 'Termosifone freddo', servizio: 'Caldaie e riscaldamento',
    vedi: 'Il termosifone è caldo sotto e freddo sopra. Oppure il contrario: caldo sopra e freddo sotto.',
    fai: [
      'Freddo sopra = aria. Spegni il riscaldamento e aspetta che il termosifone sia tiepido.',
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
  const piccolo = innerWidth < 860;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, piccolo ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !piccolo;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scena = new THREE.Scene();
  scena.background = new THREE.Color(0xDDE3D8);
  cam = new THREE.PerspectiveCamera(45, 1, .1, 60);

  scena.add(new THREE.HemisphereLight(0xffffff, 0xB9C2B4, 1.1));
  const sole = new THREE.DirectionalLight(0xFFF2DC, 1.9);
  sole.position.set(5, 9, 8); sole.castShadow = true; sole.shadow.mapSize.set(1024, 1024);
  Object.assign(sole.shadow.camera, { left: -9, right: 9, top: 9, bottom: -2, near: 1, far: 30 });
  sole.shadow.bias = -0.0005; scena.add(sole);

  const M = {
    muro: mat(C.carta, { roughness: .95 }), muro2: mat(0xE3E7DE, { roughness: .95 }),
    pav: mat(0xCFC6B2, { roughness: .8 }), bianco: mat(0xFAFAF7, { roughness: .35 }),
    ottone: mat(C.ottone, { metalness: .85, roughness: .3 }), scuro: mat(C.bosco), rosso: mat(C.rosso, { roughness: .4 }),
    acqua: mat(C.acqua, { roughness: .05, metalness: .1, transparent: true, opacity: .75 }), verde: mat(C.salvia, { roughness: .75 })
  };

  // stanza ad angolo
  const pav = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), M.pav); pav.rotation.x = -Math.PI / 2; pav.position.set(0, 0, 2); pav.receiveShadow = true; scena.add(pav);
  // piastrelle accennate
  const righe = new THREE.GridHelper(14, 14, 0xBFB49C, 0xBFB49C); righe.position.set(0, .002, 2); righe.material.opacity = .45; righe.material.transparent = true; scena.add(righe);
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), M.muro); fondo.position.set(0, 3.5, -2); fondo.receiveShadow = true; scena.add(fondo);
  const sx = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), M.muro2); sx.rotation.y = Math.PI / 2; sx.position.set(-6, 3.5, 2); sx.receiveShadow = true; scena.add(sx);
  const zoc1 = new THREE.Mesh(new THREE.PlaneGeometry(14, .9), M.verde); zoc1.position.set(0, .45, -1.99); scena.add(zoc1);
  const zoc2 = new THREE.Mesh(new THREE.PlaneGeometry(12, .9), M.verde); zoc2.rotation.y = Math.PI / 2; zoc2.position.set(-5.99, .45, 2); scena.add(zoc2);
  // finestra sul muro di fondo
  const fin = box(1.8, 1.5, .1, mat(0xBFD8E2, { emissive: 0xBFD8E2, emissiveIntensity: .35 }), .03); fin.position.set(.3, 3.6, -1.95); scena.add(fin);
  const tel = new THREE.Mesh(new THREE.BoxGeometry(1.9, .08, .14), M.bianco); tel.position.set(.3, 2.82, -1.9); scena.add(tel);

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
    const g = new THREE.Group(); g.position.set(2.6, 0, 1.2);
    const filo = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 2.4, 8), M.scuro); filo.position.y = 5.8; g.add(filo);
    const par = new THREE.Mesh(new THREE.ConeGeometry(.6, .55, 40, 1, true), mat(C.salvia, { side: THREE.DoubleSide })); par.position.y = 4.4; g.add(par);
    const bordo = new THREE.Mesh(new THREE.TorusGeometry(.6, .02, 8, 48), M.ottone); bordo.rotation.x = Math.PI / 2; bordo.position.y = 4.13; g.add(bordo);
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 24), new THREE.MeshStandardMaterial({ color: 0xFFF1CC, emissive: 0xFFD98A, emissiveIntensity: 0 })); bulbo.position.y = 4.12; g.add(bulbo);
    const luce = new THREE.PointLight(0xFFD98A, 0, 6, 1.6); luce.position.y = 3.9; g.add(luce);
    const tav = box(1.5, .1, .9, mat(0xC9B48A), .03); tav.position.y = 1.35; g.add(tav);
    [[-.65, -.35], [.65, -.35], [-.65, .35], [.65, .35]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.35, 10), M.scuro); l.position.set(x, .67, z); g.add(l); });
    ombre(g); bulbo.castShadow = false; scena.add(g);
    // interruttore a muro
    const pl = box(.32, .5, .05, M.bianco, .03); pl.position.set(4.2, 1.9, -1.95); scena.add(pl);
    anim.push(t => {
      // sfarfallio irregolare con lunghi buchi di buio
      const r = Math.sin(t * 37) * Math.sin(t * 13.3) * Math.sin(t * 3.1);
      const on = r > .25 ? 1 : 0;
      bulbo.material.emissiveIntensity = on * 2.6; luce.intensity = on * 7;
      g.rotation.z = Math.sin(t * .9) * .008;
    });
    PUNTI.push([[2.6, 4.7, 1.2], [3.6, 3.4, 6.2], [2.4, 3.4, 0.8]]);
  }

  /* 2 · salvavita che scatta (quadro sul muro sinistro) */
  {
    const g = new THREE.Group(); g.position.set(-5.92, 2.4, 1.6); g.rotation.y = Math.PI / 2;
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
    const sc = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFFC94D, size: .07, transparent: true, depthWrite: false }));
    scena.add(sc);
    anim.push(t => {
      const ciclo = t % 3.2, giu = ciclo > 1.6;
      leve[1].position.y = giu ? -.06 : .06;
      sc.material.opacity = ciclo > 1.55 && ciclo < 1.9 ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const k = ((ciclo - 1.55) * 3 + i / n) % 1, an = i * 2.4;
        pos[i * 3] = -5.75 + k * .5; pos[i * 3 + 1] = 2.45 + Math.sin(an) * k * .5 - k * k * .4; pos[i * 3 + 2] = 1.4 + Math.cos(an) * k * .5;
      }
      geo.attributes.position.needsUpdate = true;
    });
    PUNTI.push([[-5.8, 3.15, 1.6], [-2.6, 2.7, 2.6], [-5.9, 2.4, 1.6]]);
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
    const colori = []; const p = geo.attributes.position; const cc = new THREE.Color(), freddo = new THREE.Color(0x9DB7C9), caldo = new THREE.Color(0xE2563B);
    for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h; cc.copy(caldo).lerp(freddo, THREE.MathUtils.smoothstep(k, .35, .6)); colori.push(cc.r, cc.g, cc.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colori, 3));
    const mt = mat(0xffffff, { vertexColors: true, roughness: .45 });
    for (let i = 0; i < 10; i++) { const el = new THREE.Mesh(geo, mt); el.position.set(-.9 + i * .2, h / 2 + .05, 0); g.add(el); }
    const valv = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .14, 12), M.ottone); valv.rotation.z = Math.PI / 2; valv.position.set(1.05, h, 0); g.add(valv);
    ombre(g); scena.add(g);
    // onde di calore solo in basso
    const ondine = [];
    for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(.35, .012, 6, 40, Math.PI), new THREE.MeshBasicMaterial({ color: 0xE2563B, transparent: true })); o.position.set(-.5 + i * .5, .8, -1.5); scena.add(o); ondine.push(o); }
    // bollicina d'aria in alto
    const bolla = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 16), mat(0xffffff, { transparent: true, opacity: .8 })); scena.add(bolla);
    anim.push(t => {
      ondine.forEach((o, i) => { const k = (t * .5 + i / 3) % 1; o.position.y = .9 + k * .6; o.material.opacity = .7 * (1 - k); });
      bolla.position.set(-.5 + Math.sin(t * 1.3) * .8, 1.75, -1.62); bolla.scale.setScalar(.8 + Math.sin(t * 5) * .1);
    });
    PUNTI.push([[.3, 2.1, -1.5], [.6, 1.9, 2.4], [.3, 1.0, -1.6]]);
  }

  /* 5 · lavandino che non scarica (muro sinistro) */
  {
    const g = new THREE.Group(); g.position.set(-5.3, 0, 4.2); g.rotation.y = Math.PI / 2;
    const mob = box(2, 1.5, 1.1, M.verde, .04); mob.position.y = .75; g.add(mob);
    const piano = box(2.2, .12, 1.2, mat(0xEDE6D6), .04); piano.position.y = 1.56; g.add(piano);
    const vasca = new THREE.Mesh(new THREE.BoxGeometry(1, .3, .7), mat(0xC9CDC5, { side: THREE.BackSide })); vasca.position.set(0, 1.45, .05); g.add(vasca);
    const acqua = new THREE.Mesh(new THREE.PlaneGeometry(.96, .66), mat(0x8FA88E, { transparent: true, opacity: .85, roughness: .1 })); acqua.rotation.x = -Math.PI / 2; acqua.position.set(0, 1.55, .05); g.add(acqua);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .55, 20), M.ottone); col.position.set(0, 1.9, -.45); g.add(col);
    const bec = new THREE.Mesh(new THREE.TorusGeometry(.22, .045, 14, 28, Math.PI), M.ottone); bec.rotation.y = Math.PI / 2; bec.position.set(0, 2.17, -.23); g.add(bec);
    ombre(g); scena.add(g);
    const bolle = []; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 10), mat(0xffffff, { transparent: true, opacity: .7 })); g.add(b); bolle.push(b); }
    anim.push(t => {
      bolle.forEach((b, i) => { const k = (t * .6 + i / 5) % 1; b.position.set(Math.sin(i * 2.1) * .25, 1.56 + k * .05, .05 + Math.cos(i * 1.7) * .2); b.scale.setScalar(k < .9 ? 1 : 0); });
      acqua.position.y = 1.54 + Math.sin(t * 2) * .004;
    });
    PUNTI.push([[-5.2, 2.3, 4.2], [-2.2, 3.1, 5.4], [-5.2, 1.4, 4.2]]);
  }

  ui.punti = PUNTI;
  VISTA_TOT = innerWidth < 860
    ? [[0.2, 5.2, 13.5], [-0.6, 0.2, 0.5]]
    : [[3.2, 4.3, 12.2], [1.3, 2.3, 0.2]];
  camPos.set(...VISTA_TOT[0]); camLook.set(...VISTA_TOT[1]);

  // stelline (pulsanti HTML proiettati sulla scena)
  ui.stelle = PUNTI.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'segno';
    b.innerHTML = `<span class="segno-n">${i + 1}</span><span class="segno-t">${GUASTI[i].breve}</span>`;
    b.setAttribute('aria-label', `Problema ${i + 1}: ${GUASTI[i].nome}`);
    b.addEventListener('click', e => { e.stopPropagation(); vai(i); });
    ui.strato.appendChild(b);
    return { b, v: new THREE.Vector3(...p[0]) };
  });

  // trascina per guardarsi intorno
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, a: giraT, b: alzaT }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    giraT = THREE.MathUtils.clamp(drag.a - (e.clientX - drag.x) * .004, -.5, .5);
    alzaT = THREE.MathUtils.clamp(drag.b + (e.clientY - drag.y) * .003, -.25, .25);
  });
  canvas.addEventListener('pointerup', () => { drag = null; });
  addEventListener('resize', () => attiva && ridimensiona());
  pronta = true;
}

/* ================= telecamera ================= */
let VISTA_TOT, giraT = 0, alzaT = 0, gira = 0, alza = 0;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), metaPos = new THREE.Vector3(), metaLook = new THREE.Vector3(), tmp = new THREE.Vector3(), off = new THREE.Vector3();
const orologio = new THREE.Clock();

function vai(i, subito) {
  scelto = i;
  const piccolo = innerWidth < 860;
  if (i < 0) { metaPos.set(...VISTA_TOT[0]); metaLook.set(...VISTA_TOT[1]); }
  else {
    const p = ui.punti[i];
    metaPos.set(...p[1]); metaLook.set(...p[2]);
    // su telefono il pannello copre la metà bassa: alza lo sguardo e allontana un po'
    if (piccolo) { tmp.copy(metaPos).sub(metaLook).multiplyScalar(1.35); metaPos.copy(metaLook).add(tmp); metaLook.y -= .7; }
    else { // su computer il pannello è a destra: sposta l'oggetto verso sinistra
      off.copy(metaLook).sub(metaPos).cross(THREE.Object3D.DEFAULT_UP).normalize().multiplyScalar(.9);
      metaLook.add(off); metaPos.add(off);
    }
  }
  giraT = 0; alzaT = 0;
  if (subito || fermo) { camPos.copy(metaPos); camLook.copy(metaLook); }
  ui.onScelta && ui.onScelta(i);
}

function ridimensiona() {
  const w = ui.canvas.clientWidth, h = ui.canvas.clientHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .8 ? 60 : 45; cam.updateProjectionMatrix();
}

function disegna() {
  const t = fermo ? 1.7 : orologio.getElapsedTime();
  const k = fermo ? 1 : .06;
  camPos.lerp(metaPos, k); camLook.lerp(metaLook, k);
  gira += (giraT - gira) * .1; alza += (alzaT - alza) * .1;
  // ruota la posizione attorno al punto guardato
  tmp.copy(camPos).sub(camLook);
  tmp.applyAxisAngle(THREE.Object3D.DEFAULT_UP, gira);
  tmp.y += alza * tmp.length();
  cam.position.copy(camLook).add(tmp);
  cam.lookAt(camLook);
  anim.forEach((f, i) => f(t, i === scelto ? 1 : 0));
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
