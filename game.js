/* صائد الهياكل - أكشن ثلاثي الأبعاد بكاميرا من فوق | المطور: أحمد الشعراوي */
(function () {
'use strict';
const T = THREE;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const PI = Math.PI;
function showErr(m) { const e = $('err'); e.style.display = 'block'; e.textContent += m + '\n'; }
window.addEventListener('error', ev => showErr('ERR ' + ev.message + ' @' + String(ev.filename || '').split('/').pop() + ':' + ev.lineno));
window.addEventListener('unhandledrejection', ev => showErr('PROMISE ' + ((ev.reason && ev.reason.message) || ev.reason)));

/* ------------------------------------------------------------------ البيانات */
const WEAPONS = [
  { k: 'a', name: 'المسدس',        price: 0,    dmg: 12, rate: 0.30, spd: 24, pel: 1, spr: 0,    pier: 0, col: 0x66ddff, sz: 0.22, len: 1.0, life: 0.55 },
  { k: 'd', name: 'الرشاش',        price: 180,  dmg: 8,  rate: 0.12, spd: 26, pel: 1, spr: 0.07, pier: 0, col: 0xffe14d, sz: 0.18, len: 1.1, life: 0.5 },
  { k: 'h', name: 'الشوتجن',       price: 450,  dmg: 9,  rate: 0.65, spd: 22, pel: 5, spr: 0.26, pier: 0, col: 0xff9a3d, sz: 0.2,  len: 1.0, life: 0.34 },
  { k: 'e', name: 'القناص',        price: 800,  dmg: 70, rate: 0.95, spd: 46, pel: 1, spr: 0,    pier: 3, col: 0xb6ff5c, sz: 0.26, len: 1.6, life: 0.5 },
  { k: 'l', name: 'الليزر الثنائي', price: 1400, dmg: 24, rate: 0.20, spd: 32, pel: 2, spr: 0.07, pier: 1, col: 0xff4d6d, sz: 0.2,  len: 1.0, life: 0.5 },
  { k: 'n', name: 'مدفع البلازما',  price: 2200, dmg: 55, rate: 0.42, spd: 28, pel: 1, spr: 0,    pier: 4, col: 0xc66bff, sz: 0.45, len: 1.1, life: 0.55 },
  { k: 'r', name: 'المدمّر',        price: 4000, dmg: 32, rate: 0.10, spd: 32, pel: 2, spr: 0.09, pier: 2, col: 0x4dffb0, sz: 0.26, len: 1.2, life: 0.5 },
  { k: 'b', name: 'مسدس الشرارة',    price: 320,   dmg: 14,  rate: 0.26, spd: 25, pel: 1, spr: 0.05, pier: 0, col: 0x66ffcc, sz: 0.2,  len: 1.0, life: 0.55, lz: '08' },
  { k: 'c', name: 'الكاربين',          price: 650,   dmg: 10,  rate: 0.16, spd: 27, pel: 1, spr: 0.06, pier: 0, col: 0xffd966, sz: 0.19, len: 1.1, life: 0.55, lz: '16' },
  { k: 'f', name: 'القاذفة الثقيلة',   price: 1100,  dmg: 22,  rate: 0.5,  spd: 24, pel: 3, spr: 0.18, pier: 0, col: 0xff8a4d, sz: 0.3,  len: 1.2, life: 0.45, lz: '21' },
  { k: 'g', name: 'بندقية الصيد',      price: 1800,  dmg: 120, rate: 1.3,  spd: 50, pel: 1, spr: 0,    pier: 5, col: 0x9cff7a, sz: 0.28, len: 1.7, life: 0.55, lz: '15' },
  { k: 'i', name: 'مدفع الصدمة',       price: 2900,  dmg: 30,  rate: 0.35, spd: 28, pel: 2, spr: 0.12, pier: 2, col: 0x7aa8ff, sz: 0.3,  len: 1.2, life: 0.5,  lz: '12' },
  { k: 'j', name: 'رشاش الجحيم',       price: 5200,  dmg: 14,  rate: 0.07, spd: 33, pel: 1, spr: 0.1,  pier: 1, col: 0xff5a3d, sz: 0.22, len: 1.3, life: 0.5,  lz: '24' },
  { k: 'k', name: 'السلاح الكهربائي',  price: 7500,  dmg: 45,  rate: 0.25, spd: 36, pel: 3, spr: 0.14, pier: 3, col: 0x66ccff, sz: 0.3,  len: 1.2, life: 0.5,  lz: '26' },
  { k: 'm', name: 'سلاح النهاية',      price: 12000, dmg: 90,  rate: 0.2,  spd: 34, pel: 4, spr: 0.2,  pier: 4, col: 0xff66ff, sz: 0.4,  len: 1.3, life: 0.55, lz: '60' },
];
const EL = { h: 'fire', e: 'poison', l: 'shock', n: 'ice', r: 'poison', b: 'shock', f: 'fire', g: 'poison', i: 'ice', j: 'fire', k: 'shock', m: 'ice' }, ELI = { fire: ' 🔥', ice: ' ❄', poison: ' ☠', shock: ' ⚡' };
for (const w of WEAPONS) { w.el = EL[w.k] || ''; if (w.el) w.name += ELI[w.el]; }
const UPS = [
  { k: 'hp',   name: 'الصحة',            desc: '+25 صحة لكل مستوى',          max: 8,  base: 100, mul: 1.55 },
  { k: 'dmg',  name: 'قوة الضرر',        desc: '+12% ضرر لكل مستوى',          max: 10, base: 120, mul: 1.5 },
  { k: 'spd',  name: 'سرعة الجري',       desc: '+5% سرعة لكل مستوى',          max: 6,  base: 150, mul: 1.5 },
  { k: 'rate', name: 'سرعة الإطلاق',     desc: '+8% أسرع لكل مستوى',          max: 8,  base: 160, mul: 1.5 },
  { k: 'mag',  name: 'مغناطيس الفلوس',   desc: 'يسحب الفلوس من مسافة أبعد',   max: 5,  base: 120, mul: 1.6 },
  { k: 'nova', name: 'قوة الانفجار',     desc: '+25% ضرر ومدى للانفجار',      max: 6,  base: 200, mul: 1.5 },
];
const SKINS = [
  { k: 'human-masculine', name: 'البطل (قديم)' }, { k: 'human-feminine', name: 'البطلة (قديم)' },
  { k: 'zombie-masculine', name: 'الزومبي (قديم)' }, { k: 'shadow-creature', name: 'كائن الظل (قديم)' },
  { k: 'm0', name: 'الجندي الأزرق', ual: true, c: 0x4aa3ff }, { k: 'm1', name: 'الجندي الأحمر', ual: true, c: 0xff6a6a },
  { k: 'm2', name: 'الجندي الأخضر', ual: true, c: 0x7dffb0 }, { k: 'm3', name: 'الجندي البنفسجي', ual: true, c: 0xb07cff },
  { k: 'm4', name: 'الجندي الذهبي', ual: true, c: 0xffd24d }, { k: 'm5', name: 'جندي الظل', ual: true, c: 0x4a4a5a },
];
const ARMORS = [
  { name: 'بدون درع',     price: 0,    red: 0,    hp: 0,   tint: 0xffffff, desc: 'لا حماية' },
  { name: 'درع الجلد',    price: 250,  red: 0.12, hp: 0,   tint: 0xd9b48a, desc: 'يقلل الضرر 12%' },
  { name: 'درع الحديد',   price: 700,  red: 0.22, hp: 25,  tint: 0xaebdd4, desc: 'يقلل الضرر 22% و +25 صحة' },
  { name: 'الدرع الذهبي', price: 1600, red: 0.32, hp: 50,  tint: 0xffd24d, desc: 'يقلل الضرر 32% و +50 صحة' },
  { name: 'درع البلازما', price: 3500, red: 0.45, hp: 100, tint: 0xb07cff, desc: 'يقلل الضرر 45% و +100 صحة' },
];
const HELMS = [
  { name: 'بدون خوذة',   price: 0,    red: 0,    hp: 0,  tint: 0xffffff, desc: 'لا حماية' },
  { name: 'خوذة جلد',    price: 120,  red: 0.04, hp: 0,  tint: 0xb98a5a, desc: 'ضرر أقل 4%' },
  { name: 'خوذة حديد',   price: 380,  red: 0.07, hp: 10, tint: 0xaebdd4, desc: 'ضرر أقل 7% و +10 صحة' },
  { name: 'خوذة ذهبية',  price: 900,  red: 0.10, hp: 25, tint: 0xffd24d, desc: 'ضرر أقل 10% و +25 صحة' },
  { name: 'خوذة البلازما', price: 2000, red: 0.14, hp: 45, tint: 0xb07cff, desc: 'ضرر أقل 14% و +45 صحة' },
];
const BOOTS = [
  { name: 'بدون حذاء',   price: 0,    red: 0,    spd: 0,    tint: 0xffffff, desc: 'عادي' },
  { name: 'حذاء خفيف',   price: 100,  red: 0.01, spd: 0.04, tint: 0xd9b48a, desc: 'سرعة +4%' },
  { name: 'حذاء حديد',   price: 320,  red: 0.03, spd: 0.07, tint: 0xaebdd4, desc: 'سرعة +7% وضرر أقل 3%' },
  { name: 'حذاء ذهبي',   price: 800,  red: 0.04, spd: 0.11, tint: 0xffd24d, desc: 'سرعة +11% وضرر أقل 4%' },
  { name: 'حذاء البرق',  price: 1800, red: 0.06, spd: 0.16, tint: 0x66e0ff, desc: 'سرعة +16% وضرر أقل 6%' },
];
const wlv = i => (save.wlv && save.wlv[i]) || 0;
const armRed = () => Math.min(0.7, ARMORS[save.armEq].red + HELMS[save.helmEq].red + BOOTS[save.bootEq].red);
const PERKS = [
  { k: 'dmg',    name: 'ضرر أقوى',        desc: '+20% ضرر',                 max: 8 },
  { k: 'rate',   name: 'ضرب أسرع',        desc: '+15% سرعة إطلاق',          max: 8 },
  { k: 'spd',    name: 'جري أسرع',        desc: '+10% سرعة',                max: 5 },
  { k: 'hp',     name: 'صحة إضافية',      desc: '+30 صحة قصوى مع علاج',     max: 8 },
  { k: 'multi',  name: 'طلقة إضافية',     desc: '+1 طلقة مع كل ضربة',       max: 3 },
  { k: 'pierce', name: 'اختراق',          desc: 'الطلقة تخترق +1 وحش',      max: 4 },
  { k: 'vamp',   name: 'مص الدم',         desc: '+2 صحة مع كل قتل',         max: 5 },
  { k: 'crit',   name: 'ضربة حرجة',       desc: '+10% فرصة ضرر مضاعف',      max: 6 },
  { k: 'nova',   name: 'انفجار أسرع',     desc: '-20% وقت تبريد الانفجار',  max: 4 },
  { k: 'dash',   name: 'اندفاع أسرع',     desc: '-25% وقت تبريد الاندفاع',  max: 3 },
  { k: 'mag',    name: 'مغناطيس',         desc: 'يسحب الفلوس من أبعد',      max: 4 },
];
const ETYPES = {
  minion:  { model: 'Minion',  hp: 30, spd: 2.6, dmg: 10, coin: 4,  pts: 10, r: 0.5,  sc: 0.95, move: 'Walking_A' },
  rogue:   { model: 'Rogue',   hp: 22, spd: 4.9, dmg: 12, coin: 6,  pts: 15, r: 0.5,  sc: 0.95, move: 'Running_A' },
  warrior: { model: 'Warrior', hp: 95, spd: 2.5, dmg: 20, coin: 12, pts: 30, r: 0.7,  sc: 1.15, move: 'Walking_B' },
  bomber:  { model: 'Minion',  hp: 20, spd: 4.3, dmg: 30, coin: 8,  pts: 20, r: 0.5,  sc: 0.95, move: 'Running_A', bomber: true, tint: 0xff6a3d },
  zombie:  { ual: true, hp: 70, spd: 2.3, dmg: 16, coin: 8, pts: 20, r: 0.55, sc: 1.05, move: 'Walking_A', tint: 0x86b872 },
  horror:  { fbx: 'horror', hp: 150, spd: 3.1, dmg: 26, coin: 18, pts: 45, r: 0.75, sc: 1.0, move: null },
  spider:  { spider: true, hp: 55, spd: 4.2, dmg: 14, coin: 9, pts: 22, r: 0.7, sc: 2.0, move: 'Walking_A', tint: 0 },
  webspider: { spider: true, ranged: true, web: true, hp: 45, spd: 3.0, dmg: 10, coin: 12, pts: 28, r: 0.7, sc: 1.9, move: 'Walking_A' },
  mage:    { model: 'Mage',    hp: 30, spd: 2.0, dmg: 14, coin: 10, pts: 25, r: 0.5,  sc: 0.95, move: 'Walking_C', ranged: true },
};
const THEMES = [
  { name: 'الغابة', bg: 0x9fd8ff, fog: 0xbfe4ff, top: 0x62b84a, block: 'block-grass-large', trees: ['tree', 'tree-pine'] },
  { name: 'الثلج',  bg: 0xcfe0f2, fog: 0xdce9f7, top: 0xe8f1fb, block: 'block-snow-large',  trees: ['tree-pine-snow'] },
  { name: 'الغروب', bg: 0x7a4470, fog: 0x7a4470, top: 0x46823a, block: 'block-grass-large', trees: ['tree-pine', 'tree'] },
];
const BASE_RUN = 6.6, PR = 0.45;

/* ------------------------------------------------------------------ الحفظ */
const SAVE_KEY = 'skeleton_hunter_ahmed_v2';
const DEF_SAVE = () => ({ coins: 0, best: 0, unlocked: 1, owned: [0], eq: 0, up: {}, skin: 4, mute: false, sk2: 1, aa: false, af: false, arm: [0], armEq: 0, eq2: -1, loot: {}, wlv: {}, helm: [0], helmEq: 0, boot: [0], bootEq: 0, tree: {}, bsk: 0, bskOwn: [0], st: {}, mis: null, ach: {}, endBest: 0 });
let save = DEF_SAVE();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) save = Object.assign(save, s); } catch (e) {}
if (!save.up) save.up = {}; if (!save.st) save.st = {}; if (!save.tree) save.tree = {}; if (!save.bskOwn) save.bskOwn = [0]; if (!save.bsk) save.bsk = 0; if (!save.ach) save.ach = {}; if (save.endBest === undefined) save.endBest = 0; if (save.eq2 === undefined) save.eq2 = -1; if (!save.sk2) { save.sk2 = 1; save.skin = 4; } if (!save.loot) save.loot = {}; if (!save.wlv) save.wlv = {}; if (!save.helm) save.helm = [0]; if (!save.helmEq) save.helmEq = 0; if (!save.boot) save.boot = [0]; if (!save.bootEq) save.bootEq = 0; if (!save.arm || !save.arm.length) save.arm = [0]; if (!save.armEq) save.armEq = 0; if (!save.owned || !save.owned.length) save.owned = [0];
function doSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
const upLv = k => save.up[k] || 0;

/* ------------------------------------------------------------------ الصوت */
let AC = null; const SB = {}, SMAP = { buy: ['purchase_05', 0.7], win: ['levelup_01', 0.7], coin: ['coin_01', 0.45, 1], click: ['click_01', 0.6], equip: ['equip_03', 0.7], boss: ['alert_01', 0.5, 1], kill: ['pop_08', 0.35, 1], open: ['open_08', 0.5], deny: ['deny_07', 0.6] };
function loadSnd() {
  if (!window.SFXS || loadSnd.done || !AC) return; loadSnd.done = true;
  for (const k in window.SFXS) { try { const b = atob(window.SFXS[k].split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const p = AC.decodeAudioData(u.buffer, d => { SB[k] = d; }, () => {}); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
}
function sfx(t) {
  if (save.mute) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    loadSnd();
    const sm = SMAP[t];
    if (sm && SB[sm[0]]) { const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = SB[sm[0]]; src.playbackRate.value = 0.94 + Math.random() * 0.14; g.gain.value = sm[1]; src.connect(g); g.connect(AC.destination); src.start(); if (!sm[2]) return; }
    const P = { shoot: [620, 200, .08, 'square', .03], coin: [900, 1500, .1, 'sine', .05], hurt: [220, 60, .25, 'sawtooth', .1], kill: [320, 70, .22, 'triangle', .08], dash: [300, 700, .15, 'sine', .06], boss: [100, 45, .6, 'sawtooth', .12], win: [500, 1100, .6, 'triangle', .1], buy: [700, 1500, .2, 'sine', .09], hit: [260, 140, .05, 'square', .025], nova: [160, 40, .5, 'sawtooth', .12] }[t];
    if (!P) return;
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
    o.type = P[3]; o.frequency.setValueAtTime(P[0], n); o.frequency.exponentialRampToValueAtTime(P[1], n + P[2]);
    g.gain.setValueAtTime(P[4], n); g.gain.exponentialRampToValueAtTime(0.0005, n + P[2]);
    o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + P[2] + 0.02);
  } catch (e) {}
}

let musicT = null, mStep = 0;
function tone(f, d, type, v, n) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0005, n + d); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + d + 0.02); }
function startMusic() {
  if (musicT) return;
  musicT = setInterval(() => {
    try {
      if (save.mute || !AC || AC.state !== 'running' || (state !== 'play' && state !== 'menu')) return;
      const n = AC.currentTime, sc = [0, 3, 5, 7, 10, 12, 15, 12, 10, 7, 5, 3], root = [110, 98, 87, 98][Math.floor(mStep / 12) % 4];
      tone(root * Math.pow(2, sc[mStep % 12] / 12) * 2, 0.2, 'triangle', 0.018, n); if (mStep % 4 === 0) tone(root / 2, 0.45, 'sine', 0.045, n); mStep++;
    } catch (e) {}
  }, 230);
}
/* ------------------------------------------------------------------ مولد المراحل */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genLevel(n) {
  const R = rng(n * 7919 + 13);
  const boss = n % 3 === 0;
  const half = 24 + Math.min(10, n);
  const total = Math.min(320, 40 + 14 * n), aliveCap = Math.min(40, 10 + 2 * n);
  const types = ['minion']; if (n >= 2) types.push('rogue', 'mage'); if (n >= 3) types.push('warrior', 'bomber'); if (n >= 5) types.push('warrior', 'rogue', 'mage'); if (n >= 2) types.push('zombie'); if (n >= 4) types.push('zombie'); if (n >= 8) types.push('zombie'); if (n >= 3) types.push('spider'); if (n >= 6) types.push('spider'); if (n >= 5) types.push('webspider'); if (n >= 9) types.push('webspider'); 
  const obst = [], cnt = Math.min(34, 14 + n * 2);
  for (let i = 0, tries = 0; i < cnt && tries < 400; tries++) {
    const x = (R() * 2 - 1) * (half - 3), z = (R() * 2 - 1) * (half - 3), rock = R() < 0.3, r = rock ? 0.75 : 0.9;
    if (Math.hypot(x, z) < 7) continue;
    if (obst.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r + 2.2)) continue;
    obst.push({ x, z, r, rock, s: rock ? 1.7 : 2.0 + R() * 1.2, k: R() }); i++;
  }
  const decor = []; for (let i = 0; i < 40; i++) decor.push({ x: (R() * 2 - 1) * (half - 1), z: (R() * 2 - 1) * (half - 1), k: R() });
  return { n, boss, half, total, aliveCap, types, obst, decor };
}

/* ------------------------------------------------------------------ الرسم والموديلات */
const M = {}, CL = {};
const ASSETS = window.ASSETS || {};
function b64buf(s) { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u.buffer; }
function parseGLB(key) { return new Promise((res, rej) => { new T.GLTFLoader().parse(b64buf(ASSETS[key]), '', res, rej); }); }
function pickClip(gl) { const a = gl.animations || []; return a.find(x => !/target|pose/i.test(x.name)) || a[a.length - 1]; }

const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = save.fx !== false; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(40, 16 / 9, 0.1, 300);
const hemi = new T.HemisphereLight(0xffffff, 0x8899aa, 0.9); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 1.0); sun.position.set(-8, 16, 6); scene.add(sun); scene.add(sun.target);
sun.castShadow = save.fx !== false; sun.shadow.mapSize.set(2048, 2048); { const sc = sun.shadow.camera; sc.left = -17; sc.right = 17; sc.top = 17; sc.bottom = -17; sc.near = 2; sc.far = 60; } sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
const rim = new T.DirectionalLight(0x9fc4ff, 0.5); rim.position.set(9, 9, -9); scene.add(rim);
const pGlow = new T.PointLight(0xfff0d0, 0.5, 7, 2); scene.add(pGlow);
const DL = [new T.PointLight(0xffffff, 0, 16, 2), new T.PointLight(0xffffff, 0, 16, 2), new T.PointLight(0xffffff, 0, 16, 2)]; for (const l of DL) { scene.add(l); l.userData = { t: 0, d: 0.1, i: 0 }; }
function flashLight(x, y, z, col, int, dur) { let l = DL.find(o => o.userData.t <= 0) || DL[0]; l.color.setHex(col); l.position.set(x, y, z); l.userData.i = int; l.userData.d = dur; l.userData.t = dur; l.intensity = int; }
function updLights(dt) { for (const l of DL) { const u = l.userData; if (u.t > 0) { u.t -= dt; l.intensity = Math.max(0, u.t / u.d) * u.i; } else l.intensity = 0; } pGlow.position.set(P.x, 2.4, P.z); }
const THEME_LIGHT = [
  { hemi: [0xe6f4ff, 0x5f7f48, 0.8], sun: [0xfff0cf, 1.2], exp: 1.12, rim: [0x9fc4ff, 0.5], glow: [0xfff0d0, 0.5], vig: '0,10,0' },
  { hemi: [0xeaf3ff, 0x7f93b4, 0.65], sun: [0xdbe6ff, 0.95], exp: 0.98, rim: [0xb8d8ff, 0.7], glow: [0xcfe6ff, 0.6], vig: '0,10,40' },
  { hemi: [0xffc49a, 0x4a2a5a, 0.7], sun: [0xff9a55, 1.35], exp: 1.15, rim: [0xff6fa8, 0.7], glow: [0xffb070, 0.8], vig: '40,0,30' },
];
function applyLights(i) { const t = THEME_LIGHT[i]; hemi.color.setHex(t.hemi[0]); hemi.groundColor.setHex(t.hemi[1]); hemi.intensity = t.hemi[2]; sun.color.setHex(t.sun[0]); sun.intensity = t.sun[1]; renderer.toneMappingExposure = t.exp; rim.color.setHex(t.rim[0]); rim.intensity = t.rim[1]; pGlow.color.setHex(t.glow[0]); pGlow.intensity = t.glow[1]; const v = document.getElementById('vig'); if (v) v.style.setProperty('--vc', t.vig); }
function setFx(v) { save.fx = v; doSave(); renderer.shadowMap.enabled = v; sun.castShadow = v; scene.traverse(o => { if (o.userData && o.userData.blob) o.visible = !v; if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) m.needsUpdate = true; } }); const b = document.getElementById('pFx'); if (b) b.textContent = 'الظلال والجودة العالية: ' + (v ? 'شغال' : 'مقفول'); }
const castAll = o => { o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; };
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const matCache = {};
const glowCache = {}; const glowMat = c => glowCache[c] || (glowCache[c] = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.22, depthWrite: false }));
const basicMat = c => matCache[c] || (matCache[c] = new T.MeshBasicMaterial({ color: c }));
const sphereGeo = new T.SphereGeometry(0.5, 10, 8), boxGeo = new T.BoxGeometry(1, 1, 1), planeGeo = new T.PlaneGeometry(1, 1);
const ringGeo = new T.RingGeometry(0.92, 1, 48); ringGeo.rotateX(-PI / 2);
const shadowGeo = new T.CircleGeometry(0.6, 20); shadowGeo.rotateX(-PI / 2);
const shadowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
function mkShadow(r) { const m = new T.Mesh(shadowGeo, shadowMat); m.scale.setScalar(r); m.position.y = 0.04; m.userData.blob = true; m.visible = save.fx === false; return m; }
const aimGeo = new T.PlaneGeometry(0.12, 1); aimGeo.rotateX(-PI / 2); aimGeo.translate(0, 0, 0.5);
let aimLine = null, weather = null;
function prop(key, s) {
  const m = M[key], g = new T.Group();
  if (m) { const c = m.scene.clone(true); c.scale.setScalar(s || 1); g.add(c); }
  else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0xcc9944 })); b.scale.setScalar(0.6 * (s || 1)); b.position.y = 0.3 * (s || 1); g.add(b); }
  return g;
}
function firstMesh(obj) { let r = null; if (obj && obj.traverse) obj.traverse(o => { if (o.isMesh && !r) r = o; }); return r; }
function mkRing(col, op) { const m = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.position.y = 0.06; return m; }

/* ------------------------------------------------------------------ الحالة */
let state = 'load', shopFrom = 'menu', LV = null, lvGroup = null, curLevelNum = Math.min(save.unlocked, 999);
const P = { x: 0, z: 0, vx: 0, vz: 0, kx: 0, kz: 0, fx: 0, fz: 1, hp: 100, maxhp: 100, inv: 0, dead: false, fireCd: 0, fireCd2: 0, dashT: 0, dashCd: 0, novaCd: 0, combo: 0, comboT: 0, shootT: 0, dvx: 0, dvz: 0, pk: {}, bRage: 0, bShield: 0, bDmg: 0, ax: 0, az: 1 };
const run = { coins: 0, score: 0, kills: 0, t: 0, spawned: 0, xp: 0, lvl: 1, pend: 0 };
let enemies = [], boss = null, bullets = [], ebullets = [], pickups = [], rings = [], target = null, spawnT = 0;
let shake = 0, camX = 0, camZ = 0, flash = 0, tAll = 0;
const inp = { mx: 0, mz: 0, fire: false, kx: 0, kz: 0, ax: 0, az: 0, aim: false };
const pkv = k => P.pk[k] || 0;

const TREE = [
  { k: 'hp', name: 'قلب قوي', desc: '+6% صحة', max: 10 }, { k: 'dmg', name: 'قبضة حديد', desc: '+4% ضرر', max: 10 },
  { k: 'crit', name: 'عين الصقر', desc: '+1.5% فرصة ضربة حرجة', max: 10 }, { k: 'coin', name: 'جامع الفلوس', desc: '+6% فلوس', max: 10 }, { k: 'xp', name: 'سريع التعلم', desc: '+5% خبرة', max: 10 },
];
const BSKINS = [{ n: 'الأصلي', c: 0, p: 0 }, { n: 'ناري', c: 0xff6a5a, p: 2 }, { n: 'سام', c: 0x7dff6a, p: 2 }, { n: 'ذهبي', c: 0xffd24d, p: 4 }, { n: 'ملكي', c: 0xc686ff, p: 4 }, { n: 'وردي', c: 0xff8ad8, p: 6 }];
const tr = k => (save.tree && save.tree[k]) || 0;
const maxHpNow = () => Math.round((100 + 25 * upLv('hp') + ARMORS[save.armEq].hp + HELMS[save.helmEq].hp + 30 * pkv('hp')) * (1 + 0.06 * tr('hp')));
const pl = { root: null, model: null, mixer: null, acts: {}, cur: '', gun: null, muzzle: 1, hand: null };
const SKIN_TEX = {}; let SPIDER = null;
const UP_RE = /^(spine_0|clavicle|upperarm|lowerarm|hand_|index_|middle_|pinky_|ring_|thumb_|neck|Head)/;
function setLayer(slot, name, ts) {
  if (pl[slot] === name) return; const prev = pl[slot] && pl.ua[pl[slot]], next = name && pl.ua[name]; if (prev) prev.fadeOut(0.12);
  if (next) { next.reset(); next.enabled = true; next.fadeIn(0.1).play(); } pl[slot] = next ? name : null;
}
function ualAnim(moving) {
  let F = null; if (P.dead) F = 'F_death'; else if (P.dashT > 0 && pl.ua.F_roll) F = 'F_roll'; else if (P.wakeT > 0 && pl.ua.F_lay) F = 'F_lay';
  setLayer('curF', F);
  if (F) { setLayer('curL', null); setLayer('curU', null); return; }
  setLayer('curL', moving ? 'L_run' : 'L_idle');
  if (moving && pl.ua.L_run) { const sp = Math.hypot(P.vx, P.vz) || 1, dot = (P.vx * P.fx + P.vz * P.fz) / sp; pl.ua.L_run.timeScale = (dot < -0.25 ? -1 : 1) * Math.min(1.5, sp / 5.2 + 0.25); }
  if (P.shootT > pl.prevShoot + 0.01) pl.curU = null; pl.prevShoot = P.shootT;
  let U = 'U_idle'; if (P.hurtT > 0 && pl.ua.U_hit) U = 'U_hit'; else if (P.shootT > 0) U = 'U_shoot'; else if (P.shootT > -0.45) U = 'U_aim';
  setLayer('curU', U);
}
let ringP = null, ringT = null;

function playAnim(o, name, once) {
  if (!o.acts[name]) return; if (o.cur === name && !once) return;
  const a = o.acts[name], prev = o.acts[o.cur];
  a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!once; a.enabled = true; a.fadeIn(0.12).play();
  if (prev && prev !== a) prev.fadeOut(0.12); o.cur = name;
}

/* ------------------------------------------------------------------ اللاعب */
function buildPlayer() {
  if (pl.root) { scene.remove(pl.root); for (const G of pl.guns || []) scene.remove(G); if (pl.helm) scene.remove(pl.helm); }
  pl.hbs = [null, null]; pl.hhead = null; pl.root = new T.Group(); pl.acts = {}; pl.cur = ''; pl.mixer = null; pl.hand = null;
  pl.ual = false; pl.ua = null; pl.curL = pl.curU = pl.curF = null; pl.prevShoot = 0;
  const base = M.char, useUal = SKINS[save.skin] && SKINS[save.skin].ual && M.ual1 && CL.Jog_Fwd_Loop && CL.Idle_Loop && CL.Pistol_Aim_Neutral && CL.Pistol_Shoot && CL.Death01;
  if (useUal) {
    const model = T.SkeletonUtils.clone(M.ual1.scene); model.scale.setScalar(1.3); const col = new T.Color(SKINS[save.skin].c).multiply(new T.Color(ARMORS[save.armEq].tint)).multiplyScalar(0.8);
    pl.mats = []; const shirt = new T.Color(SKINS[save.skin].c).multiply(new T.Color(ARMORS[save.armEq].tint)), cSkin = new T.Color(0xe3a77f), cPants = new T.Color(0x2c3a5c), cShoe = new T.Color(0x1d1d22), cHair = new T.Color(0x2b1a10);
    model.traverse(o => { if (o.isMesh) {
      o.frustumCulled = false; o.castShadow = true; o.material = o.material.clone(); o.material.map = null; o.material.color.setRGB(1, 1, 1); o.material.vertexColors = true; o.material.roughness = 0.6; o.material.emissive = new T.Color(0x000000); o.material.userData.emi = o.material.emissive.clone();
      const g = o.geometry, ps = g.attributes.position, ca = new Float32Array(ps.count * 3), tc = new T.Color();
      for (let i = 0; i < ps.count; i++) {
        const x = Math.abs(ps.getX(i)), y = ps.getY(i);
        if (x > 0.22 && y > 1.2) tc.copy(x > 0.8 ? cSkin : shirt); else if (y < 0.1) tc.copy(cShoe); else if (y < 0.95) tc.copy(cPants); else if (y < 1.5) tc.copy(shirt); else if (y > 1.74) tc.copy(cHair); else tc.copy(cSkin);
        ca[i * 3] = tc.r * 0.5; ca[i * 3 + 1] = tc.g * 0.5; ca[i * 3 + 2] = tc.b * 0.5;
      }
      g.setAttribute('color', new T.BufferAttribute(ca, 3)); o.material.needsUpdate = true; pl.mats.push(o.material);
    } });
    pl.model = new T.Group(); pl.model.rotation.order = 'YXZ'; pl.model.add(model); pl.root.add(pl.model); pl.mixer = new T.AnimationMixer(model);
    const sp = (c, up) => new T.AnimationClip(c.name + (up ? '_U' : '_L'), c.duration, c.tracks.filter(t => UP_RE.test(t.name) === up));
    const A = (clip, once, ts) => { if (!clip) return null; const a = pl.mixer.clipAction(clip); if (once) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } if (ts) a.timeScale = ts; return a; };
    pl.ua = { L_idle: A(sp(CL.Idle_Loop, false)), L_run: A(sp(CL.Jog_Fwd_Loop, false)), U_idle: A(sp(CL.Pistol_Idle_Loop || CL.Idle_Loop, true)), U_aim: A(sp(CL.Pistol_Aim_Neutral, true)), U_shoot: A(sp(CL.Pistol_Shoot, true), true, 2.2), U_hit: CL.Hit_Chest ? A(sp(CL.Hit_Chest, true), true, 1.4) : null, F_roll: A(CL.Roll, true, 3.2), F_death: A(CL.Death01, true, 1.1), F_lay: A(CL.LayToIdle, true, 1.6) };
    pl.ual = true;
  } else if (base) {
    const model = T.SkeletonUtils.clone(base.scene); model.scale.setScalar(0.58);
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.material = o.material.clone(); if (SKIN_TEX[save.skin]) o.material.map = SKIN_TEX[save.skin]; if (o.material.color) o.material.color.setHex(ARMORS[save.armEq].tint); o.material.needsUpdate = true; } });
    castAll(model); pl.mats = []; model.traverse(o => { if (o.isMesh) pl.mats.push(o.material); }); pl.model = new T.Group(); pl.model.rotation.order = 'YXZ'; pl.model.add(model); pl.root.add(pl.model);
    pl.mixer = new T.AnimationMixer(model);
    for (const k of ['idle', 'run', 'shoot', 'death']) { const gl = M['a_' + k]; if (gl) { const c = pickClip(gl); if (c) pl.acts[k] = pl.mixer.clipAction(c); } }
  } else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x3d7bff })); b.scale.set(0.7, 1.7, 0.5); b.position.y = 0.85; pl.model = new T.Group(); pl.model.add(b); pl.root.add(pl.model); }
  pl.root.add(mkShadow(1.0));
  pl.helm = new T.Group(); scene.add(pl.helm); { const h = save.helmEq; if (h > 0) { const c = HELMS[h].tint, dome = new T.Mesh(new T.SphereGeometry(0.34, 14, 10, 0, PI * 2, 0, PI * 0.62), new T.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.6 })), crest = new T.Mesh(new T.BoxGeometry(0.06, 0.16, 0.36), new T.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.5 })); crest.position.set(0, 0.32, 0); dome.castShadow = true; pl.helm.add(dome); pl.helm.add(crest); } }
  pl.guns = [new T.Group(), new T.Group()]; pl.gun = pl.guns[0]; pl.mz = [1, 1]; scene.add(pl.guns[0]); scene.add(pl.guns[1]); scene.add(pl.root);
  if (!ringP) { ringP = mkRing(0x55ddff, 0.9); ringP.scale.setScalar(0.75); ringT = mkRing(0xff3355, 0.9); ringT.scale.setScalar(0.9); scene.add(ringP); scene.add(ringT); }
  if (!aimLine) { aimLine = new T.Mesh(aimGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false })); aimLine.position.y = 0.07; scene.add(aimLine); }
  playAnim(pl, 'idle');
}
function equipGun() {
  if (!pl.guns) return;
  [save.eq, save.eq2].forEach((wi, s) => {
    const G = pl.guns[s]; while (G.children.length) G.remove(G.children[0]);
    if (wi === undefined || wi < 0 || !WEAPONS[wi]) { G.userData.off = true; return; }
    G.userData.off = false; const w = WEAPONS[wi], m = M['bl_' + w.k]; let g;
    if (m) {
      g = m.scene.clone(true); const bb = new T.Box3().setFromObject(g), sz = bb.getSize(new T.Vector3());
      const sc = w.len * 1.15 / (sz.z > 0.01 ? sz.z : 1); g.scale.setScalar(sc);
      const cen = bb.getCenter(new T.Vector3()); g.position.set(-cen.x * sc, -cen.y * sc, -cen.z * sc);
    } else { g = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x333333 })); g.scale.set(0.15, 0.2, w.len); }
    const wrap = new T.Group(); wrap.add(g); G.add(wrap); pl.mz[s] = w.len * 0.6 + 0.35;
  });
  pl.muzzle = pl.mz[0]; buildWeaponBar();
}

/* ------------------------------------------------------------------ بناء المرحلة */
function clearLevel() {
  if (lvGroup) scene.remove(lvGroup);
  for (const e of enemies) { scene.remove(e.g); scene.remove(e.bar); }
  if (boss) { scene.remove(boss.g); if (boss.ring) scene.remove(boss.ring); }
  for (const b of bullets.concat(ebullets)) scene.remove(b.m);
  for (const p of pickups) scene.remove(p.m); for (const r of rings) scene.remove(r.m);
  enemies = []; boss = null; bullets = []; ebullets = []; pickups = []; rings = []; target = null; try { vfxClear(); } catch (e) {}
  if (weather) { scene.remove(weather); weather = null; }
}
function buildLevel(n) {
  clearLevel(); LV = genLevel(n); const th = THEMES[(n - 1) % 3]; LV.th = th;
  scene.background = new T.Color(th.bg); scene.fog = new T.Fog(th.fog, 38, 95); applyLights((n - 1) % 3); setWeather((n - 1) % 3);
  lvGroup = new T.Group(); scene.add(lvGroup);
  const half = LV.half, ext = half + 6;
  const ground = new T.Mesh(planeGeo, new T.MeshLambertMaterial({ color: th.top })); ground.receiveShadow = true; ground.rotation.x = -PI / 2; ground.scale.set(400, 400, 1); ground.position.y = -0.06; lvGroup.add(ground);
  const bm = firstMesh(M['p_' + th.block] && M['p_' + th.block].scene);
  if (bm) {
    const nx = Math.ceil(ext / 1.92), cnt = (nx * 2) * (nx * 2); const im = new T.InstancedMesh(bm.geometry, bm.material, cnt);
    const mat = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(0.96, 0.96, 0.96), pos = new T.Vector3(), col = new T.Color();
    let i = 0;
    for (let a = -nx; a < nx; a++) for (let b = -nx; b < nx; b++) { pos.set(a * 1.92 + 0.96, -0.96, b * 1.92 + 0.96); mat.compose(pos, q, sc); im.setMatrixAt(i, mat); if (im.setColorAt) { const v = ((a + b) & 1) ? 1.0 : 0.9; col.setRGB(v, v, v); im.setColorAt(i, col); } i++; }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.receiveShadow = true; lvGroup.add(im);
  }
  const R = rng(n * 31 + 5);
  for (const o of LV.obst) { const dc = new T.Mesh(shadowGeo, shadowMat); dc.scale.setScalar(o.r * 2.6); dc.position.set(o.x, 0.03, o.z); lvGroup.add(dc); }
  for (const o of LV.obst) { const key = o.rock ? 'rocks' : th.trees[Math.floor(o.k * 10) % th.trees.length]; const m = castAll(prop('p_' + key, o.rock ? 2.4 : o.s * 0.85)); m.position.set(o.x, 0, o.z); m.rotation.y = o.k * 6.28; lvGroup.add(m); }
  for (const d of LV.decor) { if (LV.obst.some(o => Math.hypot(o.x - d.x, o.z - d.z) < 2)) continue; const m = prop('p_flowers', 1.8); m.position.set(d.x, 0, d.z); m.rotation.y = d.k * 6; lvGroup.add(m); }
  for (let a = -half - 1.5; a <= half + 1.5; a += 3) for (const [x, z] of [[a, -half - 1.8], [a, half + 1.8], [-half - 1.8, a], [half + 1.8, a]]) { const m = prop('p_' + th.trees[Math.floor(R() * 10) % th.trees.length], 2.3 + R() * 0.6); m.position.set(x + (R() - 0.5), 0, z + (R() - 0.5)); m.rotation.y = R() * 6; lvGroup.add(m); }
  P.x = 0; P.z = 0; P.vx = P.vz = P.kx = P.kz = 0; P.fx = 0; P.fz = 1; P.dead = false; P.inv = 0; P.combo = 0; P.dashT = 0; P.dashCd = 0; P.novaCd = 0; skillCd = 0; P.slowT = 0; P.fireCd = 0; P.fireCd2 = 0; P.wakeT = 1.0; P.hurtT = 0; P.wokeFx = false; P.pk = {}; P.bRage = P.bShield = P.bDmg = 0; inp.aim = false;
  P.maxhp = maxHpNow(); P.hp = P.maxhp;
  run.coins = 0; run.score = 0; run.kills = 0; run.t = 0; run.spawned = 0; spawnT = 0.5; run.xp = 0; run.lvl = 1; run.pend = 0;
  camX = 0; camZ = 0;
  buildPlayer(); equipGun(); buildWeather();
  $('bossbar').classList.add('hidden'); updateHUD(true);
  if (state === 'menu') for (let i = 0; i < 5; i++) spawnEnemy(true);
}
function buildWeather() {
  const kind = (LV.n - 1) % 3; if (kind === 0) return;
  const N = 140, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 44; pos[i * 3 + 1] = Math.random() * 16; pos[i * 3 + 2] = (Math.random() - 0.5) * 34; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  weather = new T.Points(geo, new T.PointsMaterial({ color: kind === 1 ? 0xffffff : 0xffb066, size: kind === 1 ? 0.24 : 0.18, transparent: true, opacity: 0.85, fog: false }));
  weather.frustumCulled = false; weather.userData = { pos, kind, geo }; scene.add(weather);
}
function applyLook() { if (P.dead || !LV) return; buildPlayer(); equipGun(); P.maxhp = maxHpNow(); P.hp = Math.min(P.hp, P.maxhp); }
const ENEMY_ANIMS = ['Idle_A', 'Idle_B', 'Walking_A', 'Walking_B', 'Walking_C', 'Running_A', 'Death_A', 'Death_B', 'Throw', 'Hit_A', 'Hit_B', 'Spawn_Ground'];
function makeBar() { const g = new T.Group(); const bg = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ color: 0x151520, depthTest: false, transparent: true })); bg.scale.set(1.3, 0.16, 1); const f = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ color: 0xff4455, depthTest: false, transparent: true })); f.scale.set(1.24, 0.1, 1); f.position.z = 0.01; bg.renderOrder = 20; f.renderOrder = 21; g.add(bg); g.add(f); g.fill = f; g.visible = false; return g; }
function spawnEnemy(menuMode, force) {
  const n = LV.n, half = LV.half; let x, z, tries = 0;
  do { const a = Math.random() * PI * 2, d = menuMode ? 5 + Math.random() * 8 : 15 + Math.random() * 9; x = clamp(P.x + Math.cos(a) * d, -half + 1.5, half - 1.5); z = clamp(P.z + Math.sin(a) * d, -half + 1.5, half - 1.5); tries++; } while (tries < 20 && (Math.hypot(x - P.x, z - P.z) < (menuMode ? 4 : 12) || LV.obst.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 1)));
  let type = force || LV.types[Math.floor(Math.random() * LV.types.length)]; if (ETYPES[type].spider && !FBXM.spider) type = 'rogue';  if (ETYPES[type].fbx && (ETYPES[type].fbx === 'horror' ? !HLIST.length : !FBXM[ETYPES[type].fbx])) type = 'warrior'; const def = ETYPES[type], elite = !def.bomber && n >= 3 && Math.random() < Math.min(0.22, 0.06 + 0.02 * n), eK = elite ? 1.3 : 1;
  const tier = Math.floor((n - 1) / 10), hpf = (1 + 0.2 * (n - 1)) * (1 + 0.25 * tier), spf = Math.min(1.55, 1 + 0.04 * (n - 1)), dmf = 1 + 0.12 * (n - 1);
  const e = { armor: armorOf(n) + (elite ? 0.1 : 0), type, def, elite, sc: def.sc * eK, fuse: 0, flash: -1, mats: [], x, z, vx: 0, vz: 0, kx: 0, kz: 0, r: def.r * eK, hp: Math.round(def.hp * hpf * (elite ? 2.5 : 1)), maxhp: Math.round(def.hp * hpf * (elite ? 2.5 : 1)), spd: def.spd * spf * (0.9 + Math.random() * 0.2), dmg: Math.round(def.dmg * dmf * (elite ? 1.3 : 1)), fx: 0, fz: 1, dead: false, deadT: 0, hitT: 0, atkCd: 0, shootCd: 1 + Math.random() * 2, acts: {}, cur: '', lockT: 0, rise: menuMode ? 0 : 0.9, g: new T.Group(), bar: makeBar(), mixer: null, strafe: Math.random() < 0.5 ? 1 : -1 };
  const hk = def.fbx === 'horror' ? HLIST[Math.floor(Math.random() * HLIST.length)] : null; e.fbxKey = hk;
  const base = M['sk_' + def.model], fb = def.fbx && FBXM[hk || def.fbx];
  if (def.ual && M.ual) {
    const model = T.SkeletonUtils.clone(M.ual.scene); model.scale.setScalar(def.sc * eK);
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.material = o.material.clone(); o.material.color.setHex(elite ? 0xffd24d : def.tint); o.material.map = null; e.mats.push(o.material); } });
    e.model = new T.Group(); e.model.rotation.order = 'YXZ'; e.model.add(model); e.g.add(e.model); e.mixer = new T.AnimationMixer(model);
    const act = n => CL[n] ? e.mixer.clipAction(CL[n]) : null, walk = act('Zombie_Walk_Fwd_Loop'), idle = act('Zombie_Idle_Loop'), scr = act('Zombie_Scratch'), hit = act('Hit_Knockback');
    if (walk) walk.timeScale = clamp(e.spd / 2.2, 0.8, 2.2); if (scr) scr.timeScale = 2.2; if (hit) hit.timeScale = 1.8;
    Object.assign(e.acts, { Walking_A: walk, Walking_B: walk, Walking_C: walk, Running_A: walk, Idle_A: idle, Idle_B: idle, Throw: scr, Hit: hit, Spawn_Ground: act('LayToIdle') });
    for (const k of Object.keys(e.acts)) if (!e.acts[k]) delete e.acts[k];
    e.mixer.update(Math.random() * 2);
  } else if (def.spider && FBXM.spider) {
    const model = T.SkeletonUtils.clone(FBXM.spider); model.scale.setScalar(def.sc * eK); model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.material = o.material.clone(); if (elite) o.material.color.setHex(0xffd24d); e.mats.push(o.material); } });
    e.model = new T.Group(); e.model.rotation.order = 'YXZ'; e.model.add(model); e.g.add(e.model); e.mixer = new T.AnimationMixer(model);
    const wk = SPCL.Walking && e.mixer.clipAction(SPCL.Walking), id = SPCL.Idle && e.mixer.clipAction(SPCL.Idle), at = SPCL.Attack && e.mixer.clipAction(SPCL.Attack);
    if (wk) wk.timeScale = 1.5; if (at) at.timeScale = 1.6;
    Object.assign(e.acts, { Walking_A: wk, Idle_A: id, Throw: at }); for (const k of Object.keys(e.acts)) if (!e.acts[k]) delete e.acts[k];
    e.mixer.update(Math.random() * 2);
  } else if (fb) {
    const model = T.SkeletonUtils.clone(fb); model.scale.setScalar(def.sc * eK); model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); for (const m of (Array.isArray(o.material) ? o.material : [o.material])) e.mats.push(m); } });
    e.model = new T.Group(); e.model.rotation.order = 'YXZ'; e.model.add(model); e.g.add(e.model); e.limbs = []; model.traverse(o => { if (o.name && o.name.indexOf('limb_') === 0) { const p = o.name.split('_'); e.limbs.push({ o, kind: p[1], side: +p[2] }); } });
  } else if (base) {
    const model = T.SkeletonUtils.clone(base.scene); model.scale.setScalar(1.0 * def.sc * eK); model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.material = o.material.clone(); if (def.tint && o.material.color) o.material.color.setHex(def.tint); if (elite && o.material.color) o.material.color.setHex(0xffd24d); e.mats.push(o.material); } });
    e.model = new T.Group(); e.model.rotation.order = 'YXZ'; e.model.add(model); e.g.add(e.model); e.mixer = new T.AnimationMixer(model);
    for (const k of ENEMY_ANIMS) if (CL[k]) e.acts[k] = e.mixer.clipAction(CL[k]);
    e.mixer.update(Math.random() * 2);
  } else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0xdddddd })); b.scale.set(0.7, 1.7, 0.5); b.position.y = 0.85; e.model = new T.Group(); e.model.add(b); e.g.add(e.model); }
  e.g.add(mkShadow(e.r * 2.0)); e.g.position.set(x, 0, z); scene.add(e.g); scene.add(e.bar); if (!menuMode && e.acts.Spawn_Ground) { const a = e.acts.Spawn_Ground; a.timeScale = Math.max(0.5, a.getClip().duration / 0.9); playAnim(e, 'Spawn_Ground', true); e.spawnAnim = true; } else playAnim(e, 'Walking_A');
  enemies.push(e); if (!menuMode) { run.spawned++; addRing(x, z, 0.4, 1.9, 0.6, 0xb59a7a); sparkZ(x, z, 0.3, 0xb59a7a, 14, 6); }
}
function spawnBoss() {
  const b = Math.round(LV.n / 3), n = LV.n, maxhp = Math.round(600 * (1 + 0.4 * (b - 1)) * (1 + 0.1 * (n - 3)));
  boss = { x: 0, z: -LV.half + 6, vx: 0, vz: 0, kx: 0, kz: 0, r: 1.7, hp: maxhp, maxhp, dmg: Math.round(24 * (1 + 0.12 * (n - 1))), fx: 0, fz: 1, dead: false, deadT: 0, hitT: 0, atkCd: 0, slamCd: 4, shootCd: 2.5, slam: 0, slamX: 0, slamZ: 0, g: new T.Group(), ring: null };
  { const ord = ['slime', 'spider', 'dragon', 'garg'], want = ord[(b - 1) % 4]; boss.kind = (want === 'garg' && !FBXM.garg) ? 'spider' : ((want === 'slime' && !M.mon_slime) || (want === 'dragon' && !M.mon_dragon) ? 'spider' : want); }
  if (boss.kind === 'slime' || boss.kind === 'dragon') {
    const key = boss.kind === 'slime' ? 'mon_slime' : 'mon_dragon', s = T.SkeletonUtils.clone(M[key].scene); s.scale.setScalar(boss.kind === 'slime' ? 3.4 : 2.2); castAll(s); s.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    boss.model = new T.Group(); boss.model.add(s); boss.mixer = new T.AnimationMixer(s); boss.acts = {}; for (const a of M[key].animations) boss.acts[a.name] = boss.mixer.clipAction(a);
    boss.walkKey = boss.kind === 'slime' ? 'Move_Hop' : 'Hover_Idle'; boss.atkKey = boss.kind === 'slime' ? 'Attack' : 'Fire_Attack'; boss.deathKey = 'Death'; boss.lockT = 0; boss.r = boss.kind === 'slime' ? 1.9 : 2.2; playAnim(boss, boss.walkKey);
    boss.g.add(boss.model); boss.g.position.set(boss.x, 0, boss.z); scene.add(boss.g);
    $('bossbar').classList.remove('hidden'); { const nm = boss.kind === 'slime' ? 'ملك الهلام الأخضر!' : 'التنين القرمزي!'; $('bossbar').firstElementChild.textContent = nm; banner(nm, 2400); } sfx('boss'); shake = 0.5; return;
  }
  if (boss.kind === 'garg') { const s = T.SkeletonUtils.clone(FBXM.garg); castAll(s); s.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); }); boss.model = new T.Group(); boss.model.rotation.order = 'YXZ'; boss.model.add(s); boss.r = 1.9; }
  else if (FBXM.spider) { const s = T.SkeletonUtils.clone(FBXM.spider); s.scale.setScalar(6.2); castAll(s); s.traverse(o => { if (o.isMesh) o.material = o.material.clone(); }); boss.model = new T.Group(); boss.model.add(s); boss.mixer = new T.AnimationMixer(s); boss.acts = {}; for (const k of ['Walking', 'Idle', 'Attack']) if (SPCL[k]) boss.acts[k] = boss.mixer.clipAction(SPCL[k]); if (boss.acts.Walking) boss.acts.Walking.timeScale = 1.3; boss.lockT = 0; playAnim(boss, 'Walking'); boss.r = 2.0; }
  else if (SPIDER) { const s = SPIDER.clone(true); castAll(s); s.scale.setScalar(3.8); boss.model = new T.Group(); boss.model.add(s); }
  else { const bx = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x552266 })); bx.scale.set(3, 1.4, 3.4); bx.position.y = 0.7; boss.model = new T.Group(); boss.model.add(bx); }
  boss.g.add(boss.model); boss.g.position.set(boss.x, 0, boss.z); scene.add(boss.g);
  $('bossbar').classList.remove('hidden'); { const nm = boss.kind === 'garg' ? 'الغرغول الحجري!' : 'العنكبوت العملاق!'; $('bossbar').firstElementChild.textContent = nm; banner(nm, 2400); } sfx('boss'); shake = 0.5;
}

/* ------------------------------------------------------------------ مؤثرات */
const parts = [];
for (let i = 0; i < 80; i++) { const m = new T.Mesh(boxGeo, new T.MeshBasicMaterial({ color: 0xffffff })); m.scale.setScalar(0.15); m.visible = false; scene.add(m); parts.push({ m, life: 0, vx: 0, vy: 0, vz: 0 }); }
let pIdx = 0;
function sparkZ(x, z, y, col, n, sp) {
  for (let i = 0; i < n; i++) { const p = parts[pIdx++ % parts.length]; p.life = 0.35 + Math.random() * 0.3; p.vx = (Math.random() - 0.5) * sp; p.vy = Math.random() * sp * 0.8; p.vz = (Math.random() - 0.5) * sp; p.m.material.color.setHex(col); p.m.position.set(x, y, z); p.m.visible = true; }
}
const ftexts = [], tv = new T.Vector3();
function ftext(x, y, z, str, col, crit) {
  if (ftexts.length > 22) { const o = ftexts.shift(); o.el.remove(); }
  const el = document.createElement('div'); el.className = 'ft' + (crit ? ' crit' : ''); el.textContent = str; el.style.color = col || '#fff'; $('fx').appendChild(el); ftexts.push({ el, x, y, z, t: 0 });
}
let toastT = 0, bannerT = 0;
function toast(s, ms) { const t = $('toast'); t.textContent = s; t.style.opacity = 1; toastT = (ms || 1800) / 1000; }
function banner(s, ms) { const t = $('banner'); t.textContent = s; t.style.opacity = 1; bannerT = (ms || 2200) / 1000; }

/* ---- VFX sprites (sheets) ---- */
const VFXF = {}, VFXP = []; let VFXR = false;
(function () {
  if (!window.VFXS) return; let left = Object.keys(window.VFXS).length;
  for (const k in window.VFXS) { const im = new Image(); im.onload = () => { const fr = []; for (let i = 0; i < 8; i++) { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, i * 256, 0, 256, 256, 0, 0, 256, 256); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; fr.push(t); } VFXF[k] = fr; if (--left === 0) VFXR = true; }; im.src = window.VFXS[k]; }
})();
function vfx(k, x, y, z, size, col, fps) {
  if (!VFXR || !VFXF[k]) return;
  let s = VFXP.find(o => !o.on);
  if (!s) { if (VFXP.length >= 28) return; const m = new T.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }); const sp = new T.Sprite(m); sp.visible = false; scene.add(sp); s = { sp, m, on: false }; VFXP.push(s); }
  s.on = true; s.k = k; s.t = 0; s.fps = fps || 16; s.size = size; s.m.color.setHex(col === undefined ? 0xffffff : col); s.m.blending = k === 'ice' ? T.NormalBlending : T.AdditiveBlending; s.m.map = VFXF[k][0]; s.m.opacity = 1; s.m.needsUpdate = true;
  s.sp.position.set(x, y, z); s.sp.scale.set(size, size, 1); s.sp.visible = true;
  if (size >= 4 && (k === 'fire' || k === 'bolt' || k === 'ice' || k === 'heal')) flashLight(x, 3, z, k === 'fire' ? 0xff8a3d : (k === 'bolt' ? 0xaee0ff : (k === 'ice' ? 0x9fd8ff : 0x9fffb0)), Math.min(7, size * 0.7), 0.35);
}
function updVfx(dt) {
  for (const s of VFXP) { if (!s.on) continue; s.t += dt; const f = Math.floor(s.t * s.fps); if (f >= 8) { s.on = false; s.sp.visible = false; continue; } s.m.map = VFXF[s.k][f]; s.m.opacity = f >= 6 ? 0.55 : 1; }
}
function vfxClear() { for (const s of VFXP) { s.on = false; s.sp.visible = false; } }
function addRing(x, z, r0, r1, dur, col) { const m = mkRing(col, 0.8); m.position.set(x, 0.08, z); m.scale.setScalar(r0); scene.add(m); rings.push({ m, r0, r1, dur, t: 0 }); }

/* ------------------------------------------------------------------ القتال */
const LZ_TEX = {}, LZ_MAT = {}, LZ_GEO = new T.PlaneGeometry(1, 1);
const LZ_OF = { a: '01', d: '18', h: '19', e: '11', l: '14', n: '56', r: '62' };
function lzMat(id, tint) { if (tint) { const k = id + '_' + tint; return LZ_MAT[k] || (LZ_TEX[id] ? (LZ_MAT[k] = new T.MeshBasicMaterial({ map: LZ_TEX[id].t, transparent: true, depthWrite: false, toneMapped: false, color: tint })) : null); } return LZ_MAT[id] || (LZ_TEX[id] ? (LZ_MAT[id] = new T.MeshBasicMaterial({ map: LZ_TEX[id].t, transparent: true, depthWrite: false, toneMapped: false })) : null); }
function addBullet(list, o) {
  const id = o.lz || (o.friendly ? '01' : '02'), mat = lzMat(id, o.friendly && !o.crit ? o.tint : 0); let m;
  if (mat) {
    m = new T.Group(); const L = o.friendly ? (0.9 + o.sz * 4) * (o.crit ? 1.3 : 1) : 1.1 + o.sz * 1.5, p = new T.Mesh(LZ_GEO, mat);
    p.rotation.x = -Math.PI / 2; p.scale.set(L, L / LZ_TEX[id].a, 1); p.renderOrder = 5; m.add(p); m.rotation.y = Math.atan2(-o.vz, o.vx);
  } else { m = new T.Mesh(sphereGeo, basicMat(o.col)); m.rotation.y = Math.atan2(o.vx, o.vz); m.scale.set(o.sz, o.sz, o.sz * (o.friendly ? 2.6 : 1.2)); const gl = new T.Mesh(sphereGeo, glowMat(o.col)); gl.scale.setScalar(2.2); m.add(gl); }
  m.position.set(o.x, o.y || 1.1, o.z); scene.add(m);
  o.m = m; o.hit = []; list.push(o);
}
function curStats(wi) { const w = WEAPONS[wi === undefined ? save.eq : wi]; return { w, dmg: w.dmg * (1 + 0.15 * wlv(wi === undefined ? save.eq : wi)) * (1 + 0.12 * upLv('dmg')) * (1 + 0.04 * tr('dmg')) * (1 + 0.2 * pkv('dmg')) * (P.bDmg > 0 ? 2 : 1), rate: w.rate / (1 + 0.03 * wlv(wi === undefined ? save.eq : wi)) / (1 + 0.08 * upLv('rate')) / (1 + 0.15 * pkv('rate')) / (P.bRage > 0 ? 2 : 1), spd: BASE_RUN * (1 + BOOTS[save.bootEq].spd) * (1 + 0.05 * upLv('spd')) * (1 + 0.1 * pkv('spd')) }; }
function fire(dx, dz, slot) {
  const wi = slot ? save.eq2 : save.eq; if (wi === undefined || wi < 0) return;
  const s = curStats(wi), w = s.w; if (slot) P.fireCd2 = s.rate; else P.fireCd = s.rate; P.shootT = 0.25;
  const G = pl.guns[slot || 0], near = Math.hypot(G.position.x - P.x, G.position.z - P.z) < 3, gx = near ? G.position.x : P.x, gz = near ? G.position.z : P.z;
  const base = Math.atan2(dx, dz), mx = gx + dx * pl.mz[slot || 0] * 0.55, mz = gz + dz * pl.mz[slot || 0] * 0.55;
  const n = w.pel + pkv('multi'), spread = w.pel > 1 ? w.spr : 0.13, crit = 0.06 + 0.1 * pkv('crit') + 0.015 * tr('crit');
  for (let i = 0; i < n; i++) {
    const off = n > 1 ? (i - (n - 1) / 2) * spread : (Math.random() - 0.5) * w.spr, a = base + off, isC = Math.random() < crit;
    addBullet(bullets, { x: mx, z: mz, y: 1.1, vx: Math.sin(a) * w.spd, vz: Math.cos(a) * w.spd, dmg: s.dmg * (isC ? 2 : 1), crit: isC, pier: w.pier + pkv('pierce'), life: w.life, col: isC ? 0xffe14d : w.col, sz: w.sz, friendly: true, el: w.el, tint: BSKINS[save.bsk || 0].c, lz: isC ? '18' : (w.lz || LZ_OF[w.k]) });
  }
  sparkZ(mx, mz, 1.1, w.col, 3, 4); flashLight(mx, 1.6, mz, w.col, 2.2, 0.07); sfx('shoot');
}
function hurtPlayer(d, sx, sz) {
  if (P.inv > 0 || P.dead || state !== 'play' || P.bShield > 0) return;
  d = Math.max(1, Math.round(d * (1 - armRed())));
  P.hp -= d; P.hurtT = 0.3; P.inv = 0.9; shake = 0.35; flash = 1; sfx('hurt');
  const dx = P.x - sx, dz = P.z - sz, l = Math.hypot(dx, dz) || 1; P.kx = dx / l * 7; P.kz = dz / l * 7;
  ftext(P.x, 2.2, P.z, '-' + d, '#ff5470'); sparkZ(P.x, P.z, 1, 0xff3355, 8, 7); vfx('hit', P.x, 1.2, P.z, 2.0, 0xff4466, 22);
  if (P.hp <= 0) { P.hp = 0; die(); }
}

/* ---------------- المهام + الإنجازات + الصناديق + وضع البقاء ---------------- */
let endless = false, endBase = 4, endWave = 0, endAcc = 0;
const MPOOL = [
  { k: 'kills', t: 'اقتل {n} وحش', n: 80 }, { k: 'spider', t: 'اقتل {n} عنكبوت', n: 15 }, { k: 'boss', t: 'اهزم {n} زعيم', n: 1 },
  { k: 'win', t: 'اكسب {n} مراحل', n: 2 }, { k: 'coins', t: 'اجمع {n} فلوس', n: 400 }, { k: 'crit', t: 'وجّه {n} ضربة حرجة', n: 40 }, { k: 'endT', t: 'اصمد {n} ثانية في وضع البقاء', n: 120 },
];
const MREW = [['crystal', 3], ['coins', 300], ['key', 1], ['crystal', 2]];
const ACHS = [
  { id: 'k1', k: 'kills', n: 100, t: 'قاتل مبتدئ: اقتل 100 وحش', r: ['coins', 300] }, { id: 'k2', k: 'kills', n: 500, t: 'صائد محترف: اقتل 500 وحش', r: ['crystal', 6] },
  { id: 'k3', k: 'kills', n: 2000, t: 'أسطورة: اقتل 2000 وحش', r: ['key', 3] }, { id: 's1', k: 'spider', n: 50, t: 'عدو العناكب: اقتل 50 عنكبوت', r: ['crystal', 4] },
  { id: 'b1', k: 'boss', n: 1, t: 'قاتل الزعماء: اهزم زعيم', r: ['key', 1] }, { id: 'b2', k: 'boss', n: 5, t: 'اهزم 5 زعماء', r: ['crystal', 8] }, { id: 'b3', k: 'boss', n: 20, t: 'اهزم 20 زعيم', r: ['key', 5] },
  { id: 'w1', k: 'win', n: 5, t: 'اكسب 5 مراحل', r: ['coins', 500] }, { id: 'w2', k: 'win', n: 20, t: 'اكسب 20 مرحلة', r: ['crystal', 10] },
  { id: 'e1', k: 'endBest', n: 120, t: 'ابقَ حي دقيقتين في وضع البقاء', r: ['crystal', 5] }, { id: 'e2', k: 'endBest', n: 300, t: 'ابقَ حي 5 دقايق في وضع البقاء', r: ['key', 3] },
  { id: 'c1', k: 'chests', n: 5, t: 'افتح 5 صناديق', r: ['coins', 800] },
];
function today() { try { return new Date().toLocaleDateString('en-CA'); } catch (e) { return String(Math.floor(Date.now() / 864e5)); } }
function ensureMis() {
  const d = today(); if (save.mis && save.mis.d === d) return;
  let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; const R = rng(h), pool = MPOOL.slice(), l = [];
  while (l.length < 3) { const m = pool.splice(Math.floor(R() * pool.length), 1)[0], r = MREW[Math.floor(R() * MREW.length)]; l.push({ k: m.k, t: m.t, need: m.n, p: 0, r, c: false }); }
  save.mis = { d, l }; doSave();
}
function giveR(r) { if (r[0] === 'coins') save.coins += r[1]; else save.loot[r[0]] = (save.loot[r[0]] || 0) + r[1]; doSave(); }
const rTxt = r => (r[0] === 'coins' ? r[1] + ' فلوس' : r[1] + ' ' + LOOT[r[0]].name);
function track(k, n) {
  save.st[k] = (save.st[k] || 0) + n; ensureMis();
  for (const m of save.mis.l) if (m.k === k && !m.c && m.p < m.need) { m.p = Math.min(m.need, m.p + n); if (m.p >= m.need) { toast('أنجزت مهمة! خدها من المهام', 2200); sfx('win'); } }
}
function openChest() {
  if ((save.loot.key || 0) < 1) { sfx('deny'); toast('مفيش مفاتيح', 1200); return; }
  save.loot.key--; save.st.chests = (save.st.chests || 0) + 1; const r = Math.random(); let txt;
  if (r < 0.42) { const c = 400 + Math.floor(Math.random() * 900); save.coins += c; txt = c + ' فلوس'; }
  else if (r < 0.72) { const c = 3 + Math.floor(Math.random() * 4); save.loot.crystal = (save.loot.crystal || 0) + c; txt = c + ' كريستال'; }
  else if (r < 0.88) { const c = 1 + Math.floor(Math.random() * 2); save.loot.gem = (save.loot.gem || 0) + c; txt = c + ' جوهرة'; }
  else {
    const opts = []; HELMS.forEach((h, i) => { if (h.price > 0 && save.helm.indexOf(i) < 0) opts.push(['helm', i, h.name]); }); BOOTS.forEach((h, i) => { if (h.price > 0 && save.boot.indexOf(i) < 0) opts.push(['boot', i, h.name]); });
    if (opts.length) { const o = opts[Math.floor(Math.random() * opts.length)]; save[o[0]].push(o[1]); txt = 'قطعة نادرة: ' + o[2] + '!'; } else { save.coins += 1500; txt = '1500 فلوس'; }
  }
  doSave(); sfx('win'); renderQuest('طلع من الصندوق: ' + txt);
}
let qMsg = '';
function renderQuest(msg) {
  if (msg !== undefined) qMsg = msg; ensureMis(); const L = $('qList'); L.innerHTML = '';
  const row = (title, sub, btn, cls, fn, bar) => { const c = document.createElement('div'); c.style.cssText = 'background:rgba(255,255,255,.07);border-radius:14px;padding:10px 12px;margin:7px 0;text-align:right'; c.innerHTML = '<div style="font-weight:800;font-size:16px">' + title + '</div><div style="font-size:13px;opacity:.8;margin:3px 0">' + sub + '</div>' + (bar !== undefined ? '<div style="height:8px;background:rgba(255,255,255,.15);border-radius:6px;overflow:hidden;margin:5px 0"><div style="height:100%;width:' + Math.round(bar * 100) + '%;background:#7dffb0"></div></div>' : ''); if (btn) { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = btn; b.style.cssText = 'margin:6px 0 0;padding:9px;font-size:16px'; b.addEventListener('click', fn); c.appendChild(b); } L.appendChild(c); };
  const h = t => { const d = document.createElement('h3'); d.textContent = t; d.style.cssText = 'margin:12px 0 2px;color:#ffd24d'; L.appendChild(d); };
  if (qMsg) { const d = document.createElement('div'); d.textContent = qMsg; d.style.cssText = 'background:#1f9a4c;border-radius:12px;padding:10px;font-weight:800;margin:6px 0'; L.appendChild(d); }
  h('صندوق الكنز'); row('مفاتيحك: ' + (save.loot.key || 0), 'المفاتيح بتيجي من الزعماء والمهام والإنجازات. جوه الصندوق فلوس أو كريستال أو جواهر أو قطعة نادرة', 'افتح صندوق', 'o', openChest);
  h('الورشة الدائمة (بالجواهر)'); const gems = save.loot.gem || 0;
  row('جواهرك: ' + gems, 'الجواهر بتيجي من الزعماء والنخبة والصناديق', null, 'd', null);
  for (const t of TREE) { const lv = tr(t.k), cost = lv + 1; row(t.name + '  (' + lv + '/' + t.max + ')', t.desc + ' لكل مستوى', lv >= t.max ? 'أقصى مستوى' : 'ترقية بـ ' + cost + ' جوهرة', lv >= t.max || gems < cost ? 'd' : 'g', () => { if (lv >= t.max) return; if ((save.loot.gem || 0) < cost) { sfx('deny'); toast('جواهر مش كفاية', 1200); return; } save.loot.gem -= cost; save.tree[t.k] = lv + 1; doSave(); sfx('buy'); renderQuest('اترقّى: ' + t.name); }, lv / t.max); }
  h('ألوان الطلقات (بالجواهر)');
  BSKINS.forEach((b, i) => { const own = save.bskOwn.indexOf(i) >= 0; row(b.n + (save.bsk === i ? '  (مستخدم)' : ''), own ? 'مملوك' : 'السعر: ' + b.p + ' جوهرة', save.bsk === i ? null : (own ? 'استخدم' : 'اشتري واستخدم'), own ? 'g' : 'o', () => { if (!own) { if ((save.loot.gem || 0) < b.p) { sfx('deny'); toast('جواهر مش كفاية', 1200); return; } save.loot.gem -= b.p; save.bskOwn.push(i); } save.bsk = i; doSave(); sfx('equip'); renderQuest('اتفعّل لون: ' + b.n); }); });
  h('مهام اليوم (بتتجدد كل يوم)');
  for (const m of save.mis.l) { const done = m.p >= m.need; row(m.t.replace('{n}', m.need), 'التقدم ' + m.p + ' / ' + m.need + '  |  المكافأة: ' + rTxt(m.r), m.c ? 'اتاخدت' : (done ? 'خد المكافأة' : null), m.c ? 'd' : 'g', () => { if (m.c) return; m.c = true; giveR(m.r); sfx('buy'); renderQuest('خدت: ' + rTxt(m.r)); }, m.p / m.need); }
  h('الإنجازات');
  for (const a of ACHS) { const v = save.st[a.k] || 0, done = v >= a.n, got = save.ach[a.id]; row(a.t, 'التقدم ' + Math.min(v, a.n) + ' / ' + a.n + '  |  المكافأة: ' + rTxt(a.r), got ? 'اتاخدت' : (done ? 'خد المكافأة' : null), got ? 'd' : 'g', () => { if (save.ach[a.id]) return; save.ach[a.id] = 1; giveR(a.r); sfx('buy'); renderQuest('خدت: ' + rTxt(a.r)); }, Math.min(1, v / a.n)); }
}
function openQuest() { show('quest'); qMsg = ''; renderQuest(); }
function startEndless() {
  endless = true; endBase = Math.max(4, Math.min(save.unlocked, 12)); curLevelNum = endBase; startPlay();
}
function endlessTick(dt) {
  endAcc += dt; if (endAcc >= 1) { endAcc -= 1; track('endT', 1); save.st.endBest = Math.max(save.st.endBest || 0, Math.floor(run.t)); }
  const w = Math.floor(run.t / 40);
  if (w !== endWave) {
    endWave = w; LV.n = endBase + w; LV.types = genLevel(LV.n).types; LV.aliveCap = Math.min(46, 12 + w * 3);
    banner('الموجة ' + (w + 1), 1600);
    if (w > 0 && w % 3 === 0) { if (boss && boss.gone) boss = null; if (!boss) { spawnBoss(); } }
  }
}
function die() {
  P.dead = true; if (!pl.ual) playAnim(pl, 'death', true); sfx('hurt'); slowT = 1.2; slowK = 0.3; vfx('bolt', P.x, 3.0, P.z, 8, 0xffffff, 12); vfx('fire', P.x, 1.6, P.z, 5.5, 0xff5470, 10); vfx('hit', P.x, 1.2, P.z, 3.5, 0xffffff, 14); shake = 0.6;
  setTimeout(() => { if (state === 'play' && P.dead) { state = 'dead'; endRunSave(); $('overTxt').textContent = (endless ? 'صمدت ' + Math.floor(run.t) + ' ثانية (أفضل: ' + (save.st.endBest || 0) + ')  |  ' : '') + 'النقاط: ' + Math.floor(run.score) + '  |  فلوس المرحلة: ' + run.coins + '  |  قتلى: ' + run.kills; show('over'); hideHud(); } }, 1500);
}
function hideHud() { for (const i of ['hud', 'touch', 'wbar', 'bossbar', 'mini', 'xpbar']) $(i).classList.add('hidden'); }
function endRunSave() { if (run.score > save.best) save.best = Math.floor(run.score); doSave(); }
function dropCoins(x, z, n, value) {
  for (let i = 0; i < n; i++) { const m = prop('p_coin-gold', 2.0); m.position.set(x, 0.5, z); scene.add(m); const a = Math.random() * 6.28, sp = 2 + Math.random() * 3; pickups.push({ kind: 'coin', x, z, y: 0.6, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 5 + Math.random() * 3, m, v: value, t: 0 }); }
}
function addScore(p) { const mult = 1 + Math.min(3, Math.floor(P.combo / 3) * 0.5); run.score += Math.round(p * mult * (1 + 0.1 * (LV.n - 1))); }
function armorOf(n) { return Math.min(0.65, 0.015 * (n - 1) + 0.05 * Math.floor((n - 1) / 10)); }
function hitEnemy(e, dmg, dx, dz, crit) {
  if (e.dead) return; dmg *= 1 - (e.armor || 0);
  e.hp -= dmg; e.hitT = 0.12; { const hk = e.acts.Hit ? 'Hit' : (e.acts.Hit_A ? (Math.random() < 0.5 ? 'Hit_A' : 'Hit_B') : null); if (hk && e.acts[hk] && !e.dead && e.lockT <= 0 && e.hp > 0 && (crit || Math.random() < 0.18)) { playAnim(e, hk, true); e.lockT = 0.4; } } const l = Math.hypot(dx, dz) || 1; e.kx += dx / l * 3; e.kz += dz / l * 3;
  ftext(e.x, 2.3, e.z, String(Math.round(dmg)), crit ? '#ffe14d' : '#fff', crit); sparkZ(e.x, e.z, 1.1, crit ? 0xffe14d : 0xffffff, crit ? 8 : 4, 5); if (crit) { vfx('hit', e.x, 1.3, e.z, 1.5, 0xffe14d, 24); track('crit', 1); } sfx('hit');
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; e.deadT = 0; track('kills', 1); if (e.type === 'spider' || e.type === 'webspider') track('spider', 1); vfx('hit', e.x, 1.0, e.z, e.elite ? 3.6 : 2.4, e.elite ? 0xffd24d : 0xffffff); if (e.elite || e.type === 'horror') vfx('bolt', e.x, 1.8, e.z, 3.2, 0x9fd0ff, 20); sparkZ(e.x, e.z, 1.0, e.elite ? 0xffd24d : 0xdfe6ff, 16, 8); addRing(e.x, e.z, 0.4, 2.2, 0.4, 0xffffff); P.combo++; P.comboT = 3; run.kills++; addScore(e.def.pts);
  const c = (e.def.coin + Math.floor(LV.n / 2)) * (e.elite ? 3 : 1), nc = Math.min(6, Math.ceil(c / 3)); dropCoins(e.x, e.z, nc, Math.max(1, Math.round(c / nc)));
  gainXp(e.def.pts * (e.elite ? 3 : 1)); if (pkv('vamp')) P.hp = Math.min(P.maxhp, P.hp + 2 * pkv('vamp'));
  if (Math.random() < (e.elite ? 0.55 : 0.045)) dropPowerup(e.x, e.z);
  { const r = Math.random(); if (e.elite) { gainLoot('crystal', 2, e.x, e.z); if (Math.random() < 0.4) gainLoot('gem', 1, e.x, e.z + 0.8); } else if (LV.n >= 2 && r < 0.11) gainLoot('crystal', 1, e.x, e.z); else if (e.type === 'horror' && r < 0.3) gainLoot('crystal', 1, e.x, e.z); else if (e.type === 'horror' && r < 0.4) gainLoot('gem', 1, e.x, e.z); else if (r < 0.07) gainLoot('bone', 1, e.x, e.z); }
  if (Math.random() < 0.07) { const m = prop('p_heart', 2.6); m.position.set(e.x, 0.5, e.z); scene.add(m); pickups.push({ kind: 'heart', x: e.x, z: e.z, y: 0.5, vx: 0, vz: 0, vy: 4, m, v: 0, t: 0 }); }
  if (P.combo >= 10 && P.combo % 10 === 0) { banner('كومبو ' + P.combo + '!', 900); shake = Math.max(shake, 0.2); }
  if (P.combo >= 3 && P.combo % 3 === 0) ftext(P.x, 2.9, P.z, 'كومبو x' + (1 + Math.min(3, Math.floor(P.combo / 3) * 0.5)), '#7dffb0');
  playAnim(e, e.acts.Death_B && Math.random() < 0.5 ? 'Death_B' : 'Death_A', true); sfx('kill'); sparkZ(e.x, e.z, 1, 0xe8e8e8, 10, 7);
}
function hitBoss(dmg, crit) {
  if (!boss || boss.dead) return; dmg *= 1 - armorOf(LV.n) * 0.7;
  boss.hp -= dmg; boss.hitT = 0.1; ftext(boss.x, 3.2, boss.z, String(Math.round(dmg)), crit ? '#ffe14d' : '#fff', crit); sparkZ(boss.x, boss.z, 1.2, 0xb06bff, 4, 5); if (Math.random() < 0.5) vfx('hit', boss.x + (Math.random() - 0.5) * 2, 1.6, boss.z + (Math.random() - 0.5) * 2, 2.2, 0xcfa0ff, 24); sfx('hit');
  if (boss.hp <= 0) {
    boss.dead = true; boss.deadT = 0; if (boss.acts && boss.acts[boss.deathKey]) playAnim(boss, boss.deathKey, true); run.kills++; addScore(500); gainXp(200); dropCoins(boss.x, boss.z, 14, 12 + LV.n * 3); gainLoot('crystal', 6, boss.x - 1, boss.z); gainLoot('gem', 2, boss.x, boss.z); gainLoot('trophy', 1, boss.x + 1, boss.z);
    banner('هزمت الزعيم!', 2600); track('boss', 1); slowT = 1.0; slowK = 0.25; gainLoot('key', 1, boss.x, boss.z + 1.5); sfx('boss'); vfx('fire', boss.x, 2.2, boss.z, 11, 0xffffff, 8); vfx('bolt', boss.x, 4, boss.z, 12, 0xb06bff, 10); vfx('hit', boss.x + 1.5, 1.6, boss.z, 5, 0xffd24d, 12); vfx('fire', boss.x - 2, 1.6, boss.z + 1, 6, 0xb06bff, 9); sparkZ(boss.x, boss.z, 1, 0xb06bff, 30, 12); shake = 0.6; $('bossbar').classList.add('hidden');
    if (boss.ring) { scene.remove(boss.ring); boss.ring = null; }
  }
}
function useNova() {
  if (P.novaCd > 0 || P.dead) return;
  const lv = upLv('nova'), r = 5.5 * (1 + 0.25 * lv), dmg = (70 + curStats().dmg * 4) * (1 + 0.25 * lv);
  P.novaCd = 8 * Math.pow(0.8, pkv('nova')); sfx('nova'); shake = 0.45; addRing(P.x, P.z, 0.5, r, 0.45, 0xc66bff); vfx('fire', P.x, r * 0.35, P.z, r * 2.2, 0xc66bff, 14); vfx('ice', P.x, 1.0, P.z, r * 1.3, 0x9fd8ff, 12);
  for (const e of enemies) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < r + e.r) hitEnemy(e, dmg, e.x - P.x, e.z - P.z);
  if (boss && !boss.dead && Math.hypot(boss.x - P.x, boss.z - P.z) < r + boss.r) hitBoss(dmg * 0.6);
  for (const b of ebullets) { if (Math.hypot(b.x - P.x, b.z - P.z) < r) b.life = 0; }
  sparkZ(P.x, P.z, 1, 0xc66bff, 24, 12);
}
function useDash() {
  if (P.dashCd > 0 || P.dead) return;
  let dx = inp.mx + inp.kx, dz = inp.mz + inp.kz; const l = Math.hypot(dx, dz); if (l < 0.1) { dx = P.fx; dz = P.fz; } else { dx /= l; dz /= l; }
  P.dashT = 0.2; P.dvx = dx * 17; P.dvz = dz * 17; P.dashCd = 1.6 * Math.pow(0.75, pkv('dash')); P.inv = Math.max(P.inv, 0.35); sfx('dash'); vfx('slash', P.x, 1.0, P.z, 3.2, 0x88ddff, 22); sparkZ(P.x, P.z, 0.5, 0x88ddff, 10, 6);
}

/* ------------------------------------------------------------------ تحديث */
const xpNeed = () => Math.round(70 * Math.pow(1.3, run.lvl - 1));
function gainXp(v) { v *= 0.4 * (1 + 0.05 * tr('xp'));
  run.xp += v;
  while (run.xp >= xpNeed()) { run.xp -= xpNeed(); run.lvl++; run.pend++; sfx('win'); vfx('heal', P.x, 1.7, P.z, 5, 0xffffff, 12); addRing(P.x, P.z, 0.5, 4, 0.5, 0x7dffb0); ftext(P.x, 3.1, P.z, 'ترقية!', '#7dffb0'); }
}
const LOOT = { bone: { name: 'عظمة', price: 6, css: '#e8e8e8' }, crystal: { name: 'كريستال', price: 45, css: '#7dd3ff' }, gem: { name: 'جوهرة', price: 160, css: '#ff7bd5' }, trophy: { name: 'غنيمة زعيم', price: 450, css: '#ffd24d' }, key: { name: 'مفتاح صندوق', price: 250, css: '#ffcf5a' } };
function gainLoot(k, n, x, z) { save.loot[k] = (save.loot[k] || 0) + n; ftext(x, 2.4, z, '+' + n + ' ' + LOOT[k].name, LOOT[k].css); doSave(); }
const PU = { rage: { name: 'ضرب سريع', col: 0xff9a3d, t: 8 }, shield: { name: 'درع الحماية', col: 0x55ddff, t: 6 }, dmg: { name: 'ضرر مضاعف', col: 0xff4d6d, t: 8 } };
function dropPowerup(x, z) {
  const ks = Object.keys(PU), k = ks[Math.floor(Math.random() * ks.length)], m = new T.Mesh(sphereGeo, basicMat(PU[k].col)); m.scale.setScalar(0.8); const gl = new T.Mesh(sphereGeo, glowMat(PU[k].col)); gl.scale.setScalar(2.2); m.add(gl); m.position.set(x, 0.8, z); scene.add(m);
  pickups.push({ kind: 'pu', sub: k, x, z, y: 0.8, vx: 0, vz: 0, vy: 4, m, v: 0, t: 0 });
}
function openPerk() {
  const avail = PERKS.filter(p => pkv(p.k) < p.max);
  if (!avail.length) { run.pend = 0; save.coins += 50; return; }
  run.pend--; state = 'perk'; inp.aim = false; inp.fire = false; inp.mx = inp.mz = 0;
  const pick = []; while (pick.length < 3 && avail.length) pick.push(avail.splice(Math.floor(Math.random() * avail.length), 1)[0]);
  $('perkLv').textContent = run.lvl; const L = $('perkList'); L.innerHTML = '';
  pick.forEach(p => {
    const c = document.createElement('div'); c.className = 'card'; c.innerHTML = '<div class="t"><b>' + p.name + ' (' + pkv(p.k) + '/' + p.max + ')</b><div>' + p.desc + '</div></div>';
    const b = document.createElement('button'); b.className = 'btn g'; b.textContent = 'اختار'; b.addEventListener('click', () => {
      P.pk[p.k] = pkv(p.k) + 1; if (p.k === 'hp') { P.maxhp = maxHpNow(); P.hp = Math.min(P.maxhp, P.hp + 30); }
      sfx('buy'); state = 'play'; hideAll();
    }); c.appendChild(b); L.appendChild(c);
  });
  show('perk');
}
function pushObst(x, z, r) {
  for (const ob of LV.obst) { const dx = x - ob.x, dz = z - ob.z, d = Math.hypot(dx, dz), m = ob.r + r; if (d < m && d > 0.0001) { x = ob.x + dx / d * m; z = ob.z + dz / d * m; } }
  return [x, z];
}
function applyEl(e, el, dmg) {
  if (el === 'fire') { e.burn = 3; e.burnD = Math.max(e.burnD || 0, dmg * 0.3); }
  else if (el === 'ice') { if (!(e.slowT > 0)) vfx('ice', e.x, 0.6, e.z, 1.8, 0x9fd8ff, 20); e.slowT = 2; }
  else if (el === 'poison') { e.pois = Math.min(5, (e.pois || 0) + 1); e.poisT = 4; e.poisD = dmg * 0.12; }
  else if (el === 'shock') { let n = 0; for (const o of enemies) { if (o === e || o.dead || n >= 2) continue; if (Math.hypot(o.x - e.x, o.z - e.z) < 5) { n++; vfx('bolt', o.x, 1.6, o.z, 2.6, 0xaee0ff, 22); hitEnemy(o, dmg * 0.5, o.x - e.x, o.z - e.z, false); } } }
}
function dotHit(e, d, col) { if (e.dead) return; e.hp -= d; ftext(e.x, 2.0, e.z, String(Math.max(1, Math.round(d))), col); if (e.hp <= 0) killEnemy(e); }
function tickStatus(e, dt) {
  if (e.slowT > 0) e.slowT -= dt; else e.frz = false;
  e.tk = (e.tk || 0) + dt; if (e.tk < 0.5) return; e.tk = 0;
  if (e.burn > 0) { e.burn -= 0.5; dotHit(e, e.burnD * 0.5 * 2, '#ff8a3d'); if (!e.dead && Math.random() < 0.5) vfx('fire', e.x, 0.9, e.z, 1.3, 0xffffff, 18); }
  if (e.poisT > 0 && !e.dead) { e.poisT -= 0.5; dotHit(e, e.poisD * e.pois * 0.5 * 2, '#7dff5c'); if (e.poisT <= 0) e.pois = 0; }
}
let skillCd = 0;
function useSkill() {
  if (skillCd > 0 || P.dead || state !== 'play') return;
  const w1 = WEAPONS[save.eq], w2 = save.eq2 >= 0 ? WEAPONS[save.eq2] : null, el = (w1 && w1.el) || (w2 && w2.el) || 'shock', dm = curStats().dmg * 5;
  skillCd = 9; sfx('nova'); shake = Math.max(shake, 0.3);
  if (el === 'fire') { vfx('fire', P.x, 1.5, P.z, 11, 0xffffff, 14); addRing(P.x, P.z, 0.5, 6.5, 0.4, 0xff7a2a); for (const e of enemies) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 6.5) { hitEnemy(e, dm, e.x - P.x, e.z - P.z, false); if (!e.dead) { e.burn = 4; e.burnD = dm * 0.25; } } }
  else if (el === 'ice') { vfx('ice', P.x, 1.5, P.z, 11, 0xbfe6ff, 12); addRing(P.x, P.z, 0.5, 8, 0.4, 0x9fd8ff); for (const e of enemies) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 8) { hitEnemy(e, dm * 0.5, 0, 0, false); if (!e.dead) { e.slowT = 3.5; e.frz = true; } } }
  else if (el === 'poison') { vfx('heal', P.x, 1.5, P.z, 10, 0x66ff66, 10); addRing(P.x, P.z, 0.5, 6.5, 0.5, 0x66ff66); for (const e of enemies) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 6.5) { e.pois = 5; e.poisT = 6; e.poisD = dm * 0.12; hitEnemy(e, dm * 0.3, 0, 0, false); } }
  else { const t = enemies.filter(e => !e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 15).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 7); for (const e of t) { vfx('bolt', e.x, 2.0, e.z, 4.2, 0xaee0ff, 16); hitEnemy(e, dm * 1.2, e.x - P.x, e.z - P.z, false); } if (boss && !boss.dead && Math.hypot(boss.x - P.x, boss.z - P.z) < 15) { vfx('bolt', boss.x, 3, boss.z, 6, 0xaee0ff, 16); hitBoss(dm * 1.2); } }
}
function updatePlayer(dt) {
  const s = curStats();
  if (P.dead) return;
  P.bRage -= dt; P.bShield -= dt; P.bDmg -= dt; skillCd -= dt; P.slowT = (P.slowT || 0) - dt;
  P.inv = Math.max(0, P.inv - dt); P.fireCd -= dt; P.fireCd2 -= dt; P.wakeT -= dt; P.hurtT -= dt; if (P.wakeT > 0) P.inv = Math.max(P.inv, 0.2); P.comboT -= dt; if (P.comboT <= 0) P.combo = 0; P.dashCd -= dt; P.novaCd -= dt; P.shootT -= dt;
  let mx = inp.mx + inp.kx, mz = inp.mz + inp.kz; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const spf = P.slowT > 0 ? 0.5 : 1; let vx = mx * s.spd * spf, vz = mz * s.spd * spf;
  if (P.dashT > 0) { P.dashT -= dt; vx = P.dvx; vz = P.dvz; }
  P.kx *= Math.max(0, 1 - dt * 8); P.kz *= Math.max(0, 1 - dt * 8);
  P.vx = vx; P.vz = vz;
  let nx = P.x + (vx + P.kx) * dt, nz = P.z + (vz + P.kz) * dt;
  [nx, nz] = pushObst(nx, nz, PR); P.x = clamp(nx, -LV.half + 0.6, LV.half - 0.6); P.z = clamp(nz, -LV.half + 0.6, LV.half - 0.6);
  let best = null, bd = 1e9; const w = s.w, range = w.spd * w.life + 1.5;
  for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - P.x, e.z - P.z) - e.r; if (d < bd) { bd = d; best = e; } }
  if (boss && !boss.dead) { const d = Math.hypot(boss.x - P.x, boss.z - P.z) - boss.r; if (d < bd) { bd = d; best = boss; } }
  target = best && bd < range ? best : null;
  const sl = Math.hypot(inp.ax, inp.az);
  if (save.aa && target) { const dx = target.x - P.x, dz = target.z - P.z, l = Math.hypot(dx, dz) || 1; P.fx = dx / l; P.fz = dz / l; }
  else if (inp.aim && sl > 0.15) { P.fx = inp.ax / sl; P.fz = inp.az / sl; }
  else if (ml > 0.15 && !inp.aim && !inp.fire) { P.fx = mx / ml; P.fz = mz / ml; }
  if (inp.aim || inp.fire || (save.af && target)) { if (P.fireCd <= 0) fire(P.fx, P.fz, 0); if (save.eq2 >= 0 && P.fireCd2 <= 0) fire(P.fx, P.fz, 1); }
  const mag = upLv('mag') + pkv('mag'), pr = 2.6 + 1.4 * mag;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.t += dt;
    if (p.y > 0.5 || p.vy > 0) { p.vy -= 18 * dt; p.y += p.vy * dt; if (p.y < 0.5) { p.y = 0.5; p.vy = 0; p.vx *= 0.3; p.vz *= 0.3; } }
    p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 2; p.vz *= 1 - dt * 2;
    const dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz);
    if (p.t > 0.5 && d < pr && d > 0.3) { p.x += dx / d * 12 * dt; p.z += dz / d * 12 * dt; }
    p.m.position.set(p.x, p.y + Math.sin(tAll * 4 + i) * 0.05, p.z); p.m.rotation.y = tAll * 3;
    if (p.t > 0.35 && d < 0.9) {
      if (p.kind === 'coin') { p.v = Math.round(p.v * (1 + 0.06 * tr('coin'))); save.coins += p.v; run.coins += p.v; track('coins', p.v); run.score += 2; sfx('coin'); ftext(P.x, 2.4, P.z, '+' + p.v, '#ffd24d'); }
      else if (p.kind === 'pu') { const u = PU[p.sub]; if (p.sub === 'rage') P.bRage = u.t; if (p.sub === 'shield') P.bShield = u.t; if (p.sub === 'dmg') P.bDmg = u.t; ftext(P.x, 2.8, P.z, u.name, '#fff'); sfx('buy'); vfx('heal', P.x, 1.5, P.z, 3.6, 0xffe08a, 14); }
      else { const add = Math.round(P.maxhp * 0.25); P.hp = Math.min(P.maxhp, P.hp + add); ftext(P.x, 2.4, P.z, '+' + add + ' صحة', '#7dffb0'); sfx('buy'); vfx('heal', P.x, 1.5, P.z, 4, 0xffffff, 14); }
      scene.remove(p.m); pickups.splice(i, 1);
    }
  }
}
function updateEnemy(e, dt) {
  if (e.dead) { e.deadT += dt; if (e.deadT > 1.6) { scene.remove(e.g); scene.remove(e.bar); e.gone = true; } return; }
  if (e.rise > 0) { e.rise -= dt; return; }
  e.hitT = Math.max(0, e.hitT - dt); e.atkCd -= dt; e.shootCd -= dt; e.lockT -= dt;
  const dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz) || 0.001, ux = dx / dist, uz = dz / dist;
  let mx = 0, mz = 0;
  if (!P.dead) {
    if (e.def.ranged) {
      if (dist < 6) { mx = -ux; mz = -uz; } else if (dist > 9.5) { mx = ux; mz = uz; } else { mx = -uz * e.strafe * 0.5; mz = ux * e.strafe * 0.5; }
      if (e.shootCd <= 0 && dist < 15) { e.shootCd = Math.max(1.4, 2.6 - LV.n * 0.1); playAnim(e, 'Throw', true); e.lockT = 0.6; addBullet(ebullets, { x: e.x + ux * 0.6, z: e.z + uz * 0.6, y: 1.2, vx: ux * 8, vz: uz * 8, dmg: e.dmg, life: 2.4, col: e.def.web ? 0xeeeeee : 0xc66bff, web: !!e.def.web, sz: 0.34, friendly: false }); }
    } else { mx = ux; mz = uz; }
  }
  if (e.lockT > 0) { mx *= 0.2; mz *= 0.2; }
  for (const o of enemies) { if (o === e || o.dead) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), m = e.r + o.r; if (d < m && d > 0.001) { mx += ox / d * 1.2; mz += oz / d * 1.2; } }
  tickStatus(e, dt); if (e.dead) return; const ml = Math.max(1, Math.hypot(mx, mz)), sp = e.spd * (e.slowT > 0 ? (e.frz ? 0.05 : 0.55) : 1);
  e.vx = lerp(e.vx, mx / ml * sp, Math.min(1, dt * 8)); e.vz = lerp(e.vz, mz / ml * sp, Math.min(1, dt * 8));
  e.kx *= Math.max(0, 1 - dt * 8); e.kz *= Math.max(0, 1 - dt * 8);
  let nx = e.x + (e.vx + e.kx) * dt, nz = e.z + (e.vz + e.kz) * dt; [nx, nz] = pushObst(nx, nz, e.r);
  e.x = clamp(nx, -LV.half + 0.6, LV.half - 0.6); e.z = clamp(nz, -LV.half + 0.6, LV.half - 0.6);
  if (!P.dead) { e.fx = ux; e.fz = uz; }
  if (e.lockT <= 0) playAnim(e, Math.hypot(e.vx, e.vz) > 0.5 ? e.def.move : (e.def.ranged ? 'Idle_B' : 'Idle_A'));
  if (e.def.bomber) {
    if (e.fuse <= 0 && dist < 2.6 && !P.dead) e.fuse = 0.7;
    if (e.fuse > 0) { e.fuse -= dt; if (e.fuse <= 0) { addRing(e.x, e.z, 0.5, 3.3, 0.3, 0xff7a2a); vfx('fire', e.x, 1.6, e.z, 6.5, 0xffffff, 16); sparkZ(e.x, e.z, 0.8, 0xff9a3d, 20, 10); shake = Math.max(shake, 0.3); sfx('nova'); if (!P.dead && Math.hypot(P.x - e.x, P.z - e.z) < 3.3 + PR) hurtPlayer(e.dmg, e.x, e.z); e.hp = 0; killEnemy(e); return; } }
  } else if (!P.dead && e.atkCd <= 0 && dist < e.r + PR + 0.25) { e.atkCd = 0.9; hurtPlayer(e.dmg, e.x, e.z); if ((e.def.ual || e.def.spider) && e.acts.Throw) { playAnim(e, 'Throw', true); e.lockT = 0.45; } }
}
function updateBoss(dt) {
  const b = boss; if (!b) return;
  if (b.dead) { b.deadT += dt; if (b.deathKey) { b.g.position.y = -Math.max(0, b.deadT - 1.3) * 1.5; } else { b.g.position.y = -b.deadT * 0.6; b.g.rotation.z = Math.min(3.1, b.deadT * 3); } if (b.deadT > 2) { scene.remove(b.g); b.gone = true; } return; }
  b.hitT = Math.max(0, b.hitT - dt); b.atkCd -= dt; b.slamCd -= dt; b.shootCd -= dt;
  const dx = P.x - b.x, dz = P.z - b.z, dist = Math.hypot(dx, dz) || 0.001, ux = dx / dist, uz = dz / dist;
  b.fx = ux; b.fz = uz;
  const sp = (3.0 + LV.n * 0.12) * (b.slam > 0 ? 0 : 1);
  b.vx = lerp(b.vx, dist > 2.4 ? ux * sp : 0, Math.min(1, dt * 5)); b.vz = lerp(b.vz, dist > 2.4 ? uz * sp : 0, Math.min(1, dt * 5));
  b.x = clamp(b.x + b.vx * dt, -LV.half + 2, LV.half - 2); b.z = clamp(b.z + b.vz * dt, -LV.half + 2, LV.half - 2);
  if (b.slam > 0) {
    b.slam -= dt; if (b.ring) b.ring.material.opacity = 0.4 + 0.4 * Math.sin(tAll * 30);
    if (b.slam <= 0) { addRing(b.slamX, b.slamZ, 0.5, 4.2, 0.35, 0xff8a3d); vfx('fire', b.slamX, 1.8, b.slamZ, 8, 0xffffff, 14); shake = 0.5; sfx('boss'); if (Math.hypot(P.x - b.slamX, P.z - b.slamZ) < 4.2 + PR) hurtPlayer(Math.round(b.dmg * 1.1), b.slamX, b.slamZ); sparkZ(b.slamX, b.slamZ, 0.5, 0xcccccc, 14, 8); if (b.ring) { scene.remove(b.ring); b.ring = null; } }
  } else if (b.slamCd <= 0 && !P.dead) {
    if (b.acts && b.acts[b.atkKey || 'Attack']) { playAnim(b, b.atkKey || 'Attack', true); b.lockT = 0.9; if (b.kind === 'dragon') { vfx('fire', b.x + b.fx * 3, 1.4, b.z + b.fz * 3, 7, 0xffffff, 12); } } b.slam = 0.85; b.slamCd = Math.max(2.6, 5 - LV.n * 0.12); b.slamX = P.x; b.slamZ = P.z; b.ring = mkRing(0xff3d3d, 0.7); b.ring.scale.setScalar(4.2); b.ring.position.set(P.x, 0.09, P.z); scene.add(b.ring);
  }
  if (b.shootCd <= 0 && !P.dead) { b.shootCd = Math.max(1.6, 3 - LV.n * 0.08); const n = LV.n >= 6 ? 7 : 5; for (let i = 0; i < n; i++) { const a = Math.atan2(ux, uz) + (i - (n - 1) / 2) * 0.22; addBullet(ebullets, { x: b.x + Math.sin(a) * 1.6, z: b.z + Math.cos(a) * 1.6, y: 1.0, vx: Math.sin(a) * 8.5, vz: Math.cos(a) * 8.5, dmg: Math.round(b.dmg * 0.55), life: 2.6, col: 0x7dff3d, sz: 0.34, friendly: false }); } sfx('boss'); }
  if (!P.dead && b.atkCd <= 0 && dist < b.r + PR + 0.2) { b.atkCd = 0.9; hurtPlayer(b.dmg, b.x, b.z); }
  $('bossFill').style.width = Math.max(0, b.hp / b.maxhp * 100) + '%';
}
function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i]; b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; let rm = b.life <= 0 || Math.abs(b.x) > LV.half + 1 || Math.abs(b.z) > LV.half + 1;
    if (!rm) for (const o of LV.obst) if (Math.hypot(b.x - o.x, b.z - o.z) < o.r) { rm = true; sparkZ(b.x, b.z, 1, b.col, 3, 4); break; }
    if (!rm) for (const e of enemies) {
      if (e.dead || b.hit.indexOf(e) >= 0) continue;
      if (Math.hypot(b.x - e.x, b.z - e.z) < e.r + b.sz * 0.6) { b.hit.push(e); hitEnemy(e, b.dmg, b.vx, b.vz, b.crit); if (b.el && !e.dead) applyEl(e, b.el, b.dmg); if (b.pier-- <= 0) { rm = true; break; } }
    }
    if (!rm && boss && !boss.dead && b.hit.indexOf(boss) < 0 && Math.hypot(b.x - boss.x, b.z - boss.z) < boss.r + b.sz * 0.6) { b.hit.push(boss); hitBoss(b.dmg, b.crit); if (b.pier-- <= 0) rm = true; }
    if (rm) { scene.remove(b.m); bullets.splice(i, 1); } else b.m.position.set(b.x, b.y, b.z);
  }
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i]; b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; let rm = b.life <= 0;
    if (!rm) for (const o of LV.obst) if (Math.hypot(b.x - o.x, b.z - o.z) < o.r) { rm = true; break; }
    if (!rm && !P.dead && Math.hypot(b.x - P.x, b.z - P.z) < PR + b.sz * 0.5) { hurtPlayer(b.dmg, b.x - b.vx * 0.1, b.z - b.vz * 0.1); if (b.web) { P.slowT = 2.5; toast('اتشبكت في شبكة! بطيء', 1200); } rm = true; sparkZ(b.x, b.z, 1, b.col, 6, 6); }
    if (rm) { scene.remove(b.m); ebullets.splice(i, 1); } else b.m.position.set(b.x, b.y, b.z);
  }
}
function winLevel() {
  if (state !== 'play') return; state = 'win'; track('win', 1);
  const bonus = 40 + 20 * LV.n; save.coins += bonus; run.coins += bonus; run.score += 500 * LV.n + P.hp * 5;
  if (LV.n >= save.unlocked) save.unlocked = LV.n + 1; endRunSave(); sfx('win'); banner('انتصرت!', 1500);
  $('winTxt').textContent = 'النقاط: ' + Math.floor(run.score) + '  |  فلوس: ' + run.coins + ' (مكافأة +' + bonus + ')  |  قتلى: ' + run.kills;
  playAnim(pl, 'idle');
  setTimeout(() => { if (state === 'win') { show('win'); hideHud(); } }, 1400);
}

/* ------------------------------------------------------------------ الواجهة */
const thumbs = {};
function buildWeaponBar() {
  const w = $('wbar'); w.innerHTML = ''; const d = document.createElement('div'); d.className = 'box'; d.id = 'eqBtn';
  d.innerHTML = (thumbs[save.eq] ? '<img src="' + thumbs[save.eq] + '">' : '') + '<span>تجهيز المحارب<br><small style="opacity:.8">' + WEAPONS[save.eq].name + (save.eq2 >= 0 ? ' + ' + WEAPONS[save.eq2].name : '') + '</small></span>';
  d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (state === 'play') openShop('play', 'equip'); }); w.appendChild(d);
}
function selectWeapon(i) { if (save.owned.indexOf(i) < 0) { toast('السلاح مقفول، اشتريه من المتجر', 1500); return; } if (save.eq === i) return; save.eq = i; doSave(); equipGun(); }
let hudC = {};
function setTxt(id, v) { if (hudC[id] !== v) { hudC[id] = v; $(id).textContent = v; } }
function updateHUD(force) {
  if (force) hudC = {}; const left = LV ? Math.max(0, LV.total + (LV.boss ? 1 : 0) - run.kills) : 0;
  setTxt('coinTxt', String(save.coins)); setTxt('lvTxt', endless ? 'وضع البقاء | موجة ' + (endWave + 1) + ' | ' + Math.floor(run.t / 60) + ':' + String(Math.floor(run.t % 60)).padStart(2, '0') : 'المرحلة ' + (LV ? LV.n : 1) + (LV && LV.boss ? ' (زعيم)' : '') + ' | متبقي ' + left);
  setTxt('scTxt', 'النقاط ' + Math.floor(run.score) + (P.combo >= 3 ? '  x' + (1 + Math.min(3, Math.floor(P.combo / 3) * 0.5)) : ''));
  $('hpFill').style.width = (P.hp / P.maxhp * 100) + '%'; setTxt('hpTxt', Math.ceil(P.hp) + ' / ' + P.maxhp + '   |   Lv ' + run.lvl);
  setTxt('cdS', skillCd > 0 ? Math.ceil(skillCd) + '' : ''); setTxt('cdD', P.dashCd > 0 ? P.dashCd.toFixed(1) : ''); setTxt('cdN', P.novaCd > 0 ? Math.ceil(P.novaCd) + '' : '');
  $('bD').style.opacity = P.dashCd > 0 ? 0.5 : 1; $('bN').style.opacity = P.novaCd > 0 ? 0.5 : 1;
  $('bAA').classList.toggle('act', !!save.aa); $('bAF').classList.toggle('act', !!save.af);
  document.getElementById('vig').classList.toggle('low', P.hp / P.maxhp < 0.3 && !P.dead); $('xpfill').style.width = Math.min(100, run.xp / xpNeed() * 100) + '%';
  let bf = ''; if (P.bRage > 0) bf += '<span style="color:#ff9a3d">ضرب سريع ' + Math.ceil(P.bRage) + '</span>'; if (P.bShield > 0) bf += '<span style="color:#55ddff">حماية ' + Math.ceil(P.bShield) + '</span>'; if (P.bDmg > 0) bf += '<span style="color:#ff4d6d">ضرر x2 ' + Math.ceil(P.bDmg) + '</span>'; 
  if (hudC.bf !== bf) { hudC.bf = bf; $('buffs').innerHTML = bf; }
}
const miniC = $('mini'), mctx = miniC.getContext ? miniC.getContext('2d') : null;
function drawMini() {
  if (!mctx || !LV) return; const W = 104, h = LV.half, f = x => (x / h * 0.5 + 0.5) * W;
  mctx.clearRect(0, 0, W, W); mctx.fillStyle = 'rgba(255,255,255,.18)'; for (const o of LV.obst) mctx.fillRect(f(o.x) - 1.5, f(o.z) - 1.5, 3, 3);
  mctx.fillStyle = '#ff4455'; for (const e of enemies) if (!e.dead) mctx.fillRect(f(e.x) - 2, f(e.z) - 2, 4, 4);
  if (boss && !boss.dead) { mctx.fillStyle = '#c66bff'; mctx.fillRect(f(boss.x) - 4, f(boss.z) - 4, 8, 8); }
  mctx.fillStyle = '#ffd24d'; for (const p of pickups) if (p.kind === 'coin') mctx.fillRect(f(p.x), f(p.z), 2, 2);
  mctx.fillStyle = '#55ddff'; mctx.beginPath(); mctx.arc(f(P.x), f(P.z), 3.5, 0, 6.3); mctx.fill();
}
function show(id) { for (const s of ['menu', 'shop', 'pause', 'over', 'win', 'perk', 'quest']) $(s).classList.toggle('hidden', s !== id); }
function hideAll() { show('none'); }
function openMenu() { endless = false; state = 'menu'; show('menu'); hideHud(); curLevelNum = clamp(curLevelNum, 1, save.unlocked); refreshMenu(); buildLevel(curLevelNum); }
function refreshMenu() { $('mCoins').textContent = save.coins; $('mBest').textContent = save.best; $('lvName').textContent = 'المرحلة ' + curLevelNum + (curLevelNum % 3 === 0 ? ' (زعيم)' : ''); $('lvPrev').disabled = curLevelNum <= 1; $('lvNext').disabled = curLevelNum >= save.unlocked; }
function startPlay() {
  state = 'play'; buildLevel(curLevelNum); P.inv = 1.0; hideAll(); for (const i of ['hud', 'touch', 'wbar', 'mini', 'xpbar']) $(i).classList.remove('hidden'); startMusic();
  if (endless) { LV.total = 1e9; LV.boss = false; endWave = -1; endAcc = 0; buildWeaponBar(); banner('وضع البقاء!', 1800); toast('صمد أطول وقت ممكن', 2200); } else { buildWeaponBar(); banner('المرحلة ' + curLevelNum + ' - ' + LV.th.name, 2000); toast(LV.boss ? 'الزعيم هيظهر في النص | درع الوحوش ' + Math.round(armorOf(LV.n) * 100) + '%' : 'درع الوحوش ' + Math.round(armorOf(LV.n) * 100) + '% | صحتهم ' + Math.round((1 + 0.2 * (LV.n - 1)) * (1 + 0.25 * Math.floor((LV.n - 1) / 10)) * 100) + '%', 3200); }
  try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
}
let shopTab = 'w', shopMode = 'shop', armSlot = 'chest', forgeSel = -1;
function openShop(from, mode) { shopFrom = from; shopMode = mode || 'shop'; shopTab = 'w'; state = 'shop'; inp.aim = false; inp.fire = false; inp.mx = inp.mz = 0; show('shop'); renderShop(); }
function swatch(c) { const h = ('000000' + c.toString(16)).slice(-6); return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="84" height="56"><path d="M42 6 L70 16 V34 Q70 48 42 52 Q14 48 14 34 V16 Z" fill="#' + h + '" stroke="#fff" stroke-width="2"/></svg>'); }
function renderShop() {
  const eqm = shopMode === 'equip';
  $('shopTitle').textContent = eqm ? 'تجهيز المحارب' : 'المتجر'; $('sCoins').textContent = save.coins;
  const L = $('shopList'); L.innerHTML = '';
  document.querySelectorAll('.tabs .btn').forEach(b => { b.classList.toggle('act', b.dataset.t === shopTab); b.style.display = (eqm && b.dataset.t === 'u') ? 'none' : ''; });
  const card = (img, title, desc, btnTxt, btnCls, dis, fn, bar) => {
    const c = document.createElement('div'); c.className = 'card';
    c.innerHTML = (img ? '<img src="' + img + '">' : '') + '<div class="t"><b>' + title + '</b><div>' + desc + '</div>' + (bar !== undefined ? '<div class="pbar"><i style="width:' + bar + '%"></i></div>' : '') + '</div>';
    const b = document.createElement('button'); b.className = 'btn ' + btnCls; b.textContent = btnTxt; b.disabled = dis; b.addEventListener('click', fn); c.appendChild(b); L.appendChild(c);
  };
  if (shopTab === 'w' && eqm) {
    const hd = document.createElement('div'); hd.className = 'card';
    hd.innerHTML = '<div class="t"><b>اليمين: ' + WEAPONS[save.eq].name + '</b><div>الشمال: ' + (save.eq2 >= 0 ? WEAPONS[save.eq2].name : 'فاضية (ضيف سلاح تاني تضرب بالاتنين)') + '</div></div>';
    if (save.eq2 >= 0) { const b = document.createElement('button'); b.className = 'btn o'; b.textContent = 'فضّي الشمال'; b.addEventListener('click', () => { save.eq2 = -1; doSave(); equipGun(); renderShop(); }); hd.appendChild(b); }
    L.appendChild(hd);
  }
  if (shopTab === 'w') WEAPONS.forEach((w, i) => {
    const own = save.owned.indexOf(i) >= 0, eq = save.eq === i || save.eq2 === i; if (eqm && !own) return;
    const desc = 'ضرر ' + Math.round(w.dmg * (1 + 0.15 * wlv(i))) + (w.pel > 1 ? ' x' + w.pel : '') + ' | ' + (1 / w.rate).toFixed(1) + ' طلقة/ث' + (w.pier ? ' | يخترق ' + w.pier : '');
    if (eqm) {
      const c = document.createElement('div'); c.className = 'card'; c.innerHTML = (thumbs[i] ? '<img src="' + thumbs[i] + '">' : '') + '<div class="t"><b>' + w.name + (wlv(i) ? ' +' + wlv(i) : '') + '</b><div>' + desc + '</div></div>';
      [['يمين', 'eq'], ['شمال', 'eq2']].forEach(([lb, key]) => {
        const b = document.createElement('button'); b.className = 'btn ' + (save[key] === i ? 'o' : 'g'); b.style.minWidth = '64px'; b.textContent = save[key] === i ? lb + ' ✓' : lb;
        b.addEventListener('click', () => { save[key] = i; doSave(); equipGun(); sfx('equip'); renderShop(); }); c.appendChild(b);
      });
      L.appendChild(c); return;
    }
    card(thumbs[i], w.name + (wlv(i) ? ' +' + wlv(i) : ''), desc, eq ? 'مُجهّز' : own ? 'استخدم' : w.price + ' 💰', own ? 'g' : 'o', eq || (!own && save.coins < w.price), () => {
      if (own) save.eq = i; else { save.coins -= w.price; save.owned.push(i); save.eq = i; sfx('buy'); } doSave(); equipGun(); renderShop();
    });
  });
  if (shopTab === 'b') {
    const sm = document.createElement('div'); sm.className = 'card';
    sm.innerHTML = '<div class="t"><b>اللي لابسه دلوقتي</b><div>اليمين: ' + WEAPONS[save.eq].name + ' | الشمال: ' + (save.eq2 >= 0 ? WEAPONS[save.eq2].name : 'فاضية') + '</div><div>الخوذة: ' + HELMS[save.helmEq].name + ' | الصدر: ' + ARMORS[save.armEq].name + ' | الحذاء: ' + BOOTS[save.bootEq].name + '</div><div>الشكل: ' + SKINS[save.skin].name + '</div><div>عندك ' + save.owned.length + ' أسلحة و ' + save.arm.length + ' دروع</div></div>'; L.appendChild(sm);
    let tot = 0, any = false;
    for (const k of Object.keys(LOOT)) {
      const n = save.loot[k] || 0; if (!n) continue; any = true; tot += n * LOOT[k].price;
      card(null, LOOT[k].name + ' x' + n, 'سعر القطعة ' + LOOT[k].price + ' 💰', 'بيع (' + n * LOOT[k].price + ')', 'o', false, () => { save.coins += n * LOOT[k].price; save.loot[k] = 0; sfx('buy'); doSave(); renderShop(); });
    }
    if (any) card(null, 'بيع كل الغنائم', 'تاخد ' + tot + ' 💰', 'بيع الكل', 'g', false, () => { save.coins += tot; save.loot = {}; sfx('buy'); doSave(); renderShop(); });
    else { const h = document.createElement('div'); h.className = 'sub'; h.textContent = 'الحقيبة فاضية. الوحوش بتسيب غنايم: عظام، كريستال للنخبة، جواهر وغنيمة من الزعماء.'; L.appendChild(h); }
  }
  if (shopTab === 'a') {
    const row = document.createElement('div'); row.className = 'tabs';
    [['helm', 'الخوذة'], ['chest', 'الصدر'], ['boots', 'الحذاء']].forEach(([k, lb]) => { const b = document.createElement('button'); b.className = 'btn' + (armSlot === k ? ' act' : ''); b.textContent = lb; b.addEventListener('click', () => { armSlot = k; renderShop(); }); row.appendChild(b); });
    L.appendChild(row);
    const SL = { chest: [ARMORS, 'arm', 'armEq'], helm: [HELMS, 'helm', 'helmEq'], boots: [BOOTS, 'boot', 'bootEq'] }[armSlot];
    SL[0].forEach((a, i) => {
      const own = save[SL[1]].indexOf(i) >= 0, eq = save[SL[2]] === i; if (eqm && !own) return;
      card(swatch(a.tint), a.name, a.desc, eq ? 'مُجهّز' : own ? 'البس' : a.price + ' 💰', own ? 'g' : 'o', eq || (!own && save.coins < a.price), () => {
        if (own) save[SL[2]] = i; else { save.coins -= a.price; save[SL[1]].push(i); save[SL[2]] = i; sfx('buy'); } doSave(); applyLook(); renderShop();
      });
    });
  }
  if (shopTab === 'f') {
    if (forgeSel < 0 || save.owned.indexOf(forgeSel) < 0) forgeSel = save.eq;
    const w = WEAPONS[forgeSel], lv = wlv(forgeSel), cry = save.loot.crystal || 0, need = lv + 1, cost = Math.round(150 * (lv + 1) * (1 + forgeSel * 0.12)), maxed = lv >= 10;
    const top = document.createElement('div'); top.className = 'card'; top.style.flexWrap = 'wrap'; top.style.justifyContent = 'center';
    top.innerHTML = '<div style="display:flex;align-items:center;gap:14px;width:100%;justify-content:center"><div style="text-align:center"><div style="width:96px;height:68px;border:2px dashed #7aa8ff;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.3)">' + (thumbs[forgeSel] ? '<img src="' + thumbs[forgeSel] + '" style="width:90px;height:62px;object-fit:contain">' : '') + '</div><div style="font-size:12px;margin-top:3px">' + w.name + '</div></div><div style="font-size:26px">+</div><div style="text-align:center"><div style="width:96px;height:68px;border:2px dashed #7dd3ff;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.3);font-size:34px">💎</div><div style="font-size:12px;margin-top:3px;color:' + (cry >= need ? '#7dffb0' : '#ff8a8a') + '">' + cry + ' / ' + (maxed ? '-' : need) + ' كريستال</div></div></div><div style="width:100%;text-align:center;margin-top:6px;font-size:15px"><b>+' + lv + '</b> ← <b>' + (maxed ? 'أقصى مستوى' : '+' + (lv + 1)) + '</b><div style="font-size:12px;opacity:.85">كل مستوى: +15% ضرر و +3% سرعة ضرب</div></div>';
    const ub = document.createElement('button'); ub.className = 'btn o'; ub.style.marginTop = '8px'; ub.style.width = '100%'; ub.textContent = maxed ? 'مكتمل' : 'طوّر (' + need + ' 💎 + ' + cost + ' 💰)'; ub.disabled = maxed || cry < need || save.coins < cost;
    ub.addEventListener('click', () => { save.loot.crystal = cry - need; save.coins -= cost; save.wlv[forgeSel] = lv + 1; sfx('win'); doSave(); renderShop(); toast(w.name + ' بقى +' + (lv + 1) + '!', 1400); });
    top.appendChild(ub); L.appendChild(top);
    WEAPONS.forEach((w2, i) => { if (save.owned.indexOf(i) < 0) return; card(thumbs[i], w2.name + (wlv(i) ? ' +' + wlv(i) : ''), 'ضرر ' + Math.round(w2.dmg * (1 + 0.15 * wlv(i))), forgeSel === i ? 'مختار' : 'اختار', forgeSel === i ? 'o' : 'g', forgeSel === i, () => { forgeSel = i; renderShop(); }); });
  }
  if (shopTab === 'u' && !eqm) UPS.forEach(u => {
    const lv = upLv(u.k), maxed = lv >= u.max, cost = Math.round(u.base * Math.pow(u.mul, lv));
    card(null, u.name + ' (' + lv + '/' + u.max + ')', u.desc, maxed ? 'مكتمل' : cost + ' 💰', 'o', maxed || save.coins < cost, () => { save.coins -= cost; save.up[u.k] = lv + 1; sfx('buy'); doSave(); renderShop(); }, Math.round(lv / u.max * 100));
  });
  if (shopTab === 's') SKINS.forEach((s, i) => {
    const eq = save.skin === i;
    card(s.ual ? swatch(s.c) : (ASSETS['skin_' + s.k] ? 'data:image/png;base64,' + ASSETS['skin_' + s.k] : null), s.name, 'شكل الشخصية', eq ? 'مُجهّز' : 'استخدم', 'g', eq, () => { save.skin = i; doSave(); renderShop(); });
  });
  if (eqm && shopTab !== 's') { const h = document.createElement('div'); h.className = 'sub'; h.textContent = 'اللي معاك بس بيظهر هنا. اشتري الباقي من المتجر.'; L.appendChild(h); }
}
function pauseGame() { if (state !== 'play') return; state = 'pause'; show('pause'); inp.fire = false; }
function resumeGame() { if (state !== 'pause') return; state = 'play'; hideAll(); }

/* ------------------------------------------------------------------ الإدخال */
const KD = {};
function kupdate() { inp.kx = (KD.right ? 1 : 0) - (KD.left ? 1 : 0); inp.kz = (KD.down ? 1 : 0) - (KD.up ? 1 : 0); }
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', e => {
  if (e.code === 'KeyQ' && state === 'play') useSkill();
  const k = KEYMAP[e.code]; if (k) { KD[k] = true; kupdate(); e.preventDefault(); }
  if (e.code === 'Space' || e.code === 'KeyJ') { inp.fire = true; e.preventDefault(); }
  if ((e.code === 'ShiftLeft' || e.code === 'KeyK') && state === 'play') useDash();
  if ((e.code === 'KeyE' || e.code === 'KeyL') && state === 'play') useNova();
  if (/^Digit[1-7]$/.test(e.code) && state === 'play') selectWeapon(+e.code.slice(5) - 1);
  if (e.code === 'KeyP' || e.code === 'Escape') { state === 'play' ? pauseGame() : resumeGame(); }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) { KD[k] = false; kupdate(); } if (e.code === 'Space' || e.code === 'KeyJ') inp.fire = false; });
function holdBtn(id, on) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('on'); on(); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => el.classList.remove('on'));
}
holdBtn('bD', () => { if (state === 'play') useDash(); });
holdBtn('bN', () => { if (state === 'play') useNova(); });
holdBtn('bS', () => { useSkill(); });
function stick(zone, base, knob, onMove, onEnd) {
  const st = { id: null, ox: 0, oy: 0 };
  zone.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || st.id !== null) return; e.preventDefault(); st.id = e.pointerId; st.ox = e.clientX; st.oy = e.clientY;
    base.style.display = 'block'; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; knob.style.transform = 'translate(-50%,-50%)';
    try { zone.setPointerCapture(e.pointerId); } catch (_) {} onMove(0, 0, true);
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== st.id) return; let dx = e.clientX - st.ox, dy = e.clientY - st.oy; const l = Math.hypot(dx, dy), m = 52;
    if (l > m) { dx = dx / l * m; dy = dy / l * m; } knob.style.transform = 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px))'; onMove(dx / m, dy / m, false);
  });
  const end = e => { if (e.pointerId !== st.id) return; st.id = null; base.style.display = 'none'; onEnd(); };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
}
stick($('joyzone'), $('joyBase'), $('joyKnob'), (x, y) => { const on = Math.hypot(x, y) > 0.15; inp.mx = on ? x : 0; inp.mz = on ? y : 0; }, () => { inp.mx = 0; inp.mz = 0; });
stick($('aimzone'), $('aimBase'), $('aimKnob'), (x, y, start) => { inp.aim = true; if (Math.hypot(x, y) > 0.2) { inp.ax = x; inp.az = y; } else if (start) { inp.ax = P.fx; inp.az = P.fz; } }, () => { inp.aim = false; });
function mouseAim(e) { tv.set(P.x, 1, P.z).project(camera); const dx = e.clientX - (tv.x * 0.5 + 0.5) * innerWidth, dy = e.clientY - (-tv.y * 0.5 + 0.5) * innerHeight, l = Math.hypot(dx, dy) || 1; inp.ax = dx / l; inp.az = dy / l; }
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && state === 'play') mouseAim(e); });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && state === 'play' && ['c', 'aimzone', 'joyzone'].indexOf(e.target.id) >= 0) { mouseAim(e); inp.aim = true; } });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse') inp.aim = false; });
$('bPause').addEventListener('click', pauseGame);
$('bMute').addEventListener('click', () => { save.mute = !save.mute; $('bMute').textContent = save.mute ? '🔇' : '🔊'; doSave(); });
$('bAA').addEventListener('click', () => { save.aa = !save.aa; doSave(); toast(save.aa ? 'التوجيه التلقائي: شغال' : 'التوجيه التلقائي: مقفول (وجّه بإيدك)', 1300); });
$('bAF').addEventListener('click', () => { save.af = !save.af; doSave(); toast(save.af ? 'الضرب التلقائي: شغال' : 'الضرب التلقائي: مقفول', 1300); });
$('pFx').addEventListener('click', () => setFx(!(save.fx !== false))); $('pFx').textContent = 'الظلال والجودة العالية: ' + (save.fx !== false ? 'شغال' : 'مقفول');
$('bEquip').addEventListener('click', () => openShop('menu', 'equip'));
$('pEquip').addEventListener('click', () => openShop('pause', 'equip'));
$('oEquip').addEventListener('click', () => openShop('over', 'equip'));
$('wEquip').addEventListener('click', () => openShop('win', 'equip'));
$('bPlay').addEventListener('click', () => { sfx('buy'); endless = false; startPlay(); });
$('bEndless').addEventListener('click', () => { sfx('buy'); startEndless(); });
$('bQuest').addEventListener('click', openQuest);
$('qBack').addEventListener('click', () => { show('menu'); });
setInterval(doSave, 5000);
$('bShop').addEventListener('click', () => openShop('menu'));
$('lvPrev').addEventListener('click', () => { curLevelNum = Math.max(1, curLevelNum - 1); refreshMenu(); buildLevel(curLevelNum); });
$('lvNext').addEventListener('click', () => { curLevelNum = Math.min(save.unlocked, curLevelNum + 1); refreshMenu(); buildLevel(curLevelNum); });
$('bReset').addEventListener('click', () => { if (confirm('تمسح كل التقدم والفلوس؟')) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} save = DEF_SAVE(); curLevelNum = 1; openMenu(); } });
document.querySelectorAll('.tabs .btn').forEach(b => b.addEventListener('click', () => { shopTab = b.dataset.t; renderShop(); }));
$('shopBack').addEventListener('click', () => { if (shopFrom === 'menu') openMenu(); else if (shopFrom === 'pause') { state = 'pause'; show('pause'); } else if (shopFrom === 'over') { state = 'dead'; show('over'); } else if (shopFrom === 'win') { state = 'win'; show('win'); } else if (shopFrom === 'play') { state = 'play'; hideAll(); applyLook(); } });
$('pResume').addEventListener('click', resumeGame);
$('pShop').addEventListener('click', () => openShop('pause'));
$('pMenu').addEventListener('click', openMenu);
$('oRetry').addEventListener('click', startPlay);
$('oShop').addEventListener('click', () => openShop('over'));
$('oMenu').addEventListener('click', openMenu);
$('wNext').addEventListener('click', () => { endless = false; curLevelNum = LV.n + 1; startPlay(); });
$('wShop').addEventListener('click', () => openShop('win'));
$('wMenu').addEventListener('click', () => { curLevelNum = Math.min(LV.n + 1, save.unlocked); openMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
document.addEventListener('contextmenu', e => e.preventDefault());

/* ------------------------------------------------------------------ الحلقة */
let last = 0, miniT = 0;

/* ---- طقس: أوراق / ثلج / جمر ---- */
const WXN = 240; let WX = null, WXR = null, WXK = 0, WXDOT = null;
function setWeather(k) {
  if (WX) { scene.remove(WX); WX.geometry.dispose(); WX = null; }
  if (!WXDOT) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); WXDOT = new T.CanvasTexture(c); }
  WXK = k; const geo = new T.BufferGeometry(); WXR = new Float32Array(WXN * 3); for (let i = 0; i < WXN; i++) { WXR[i * 3] = (Math.random() - 0.5) * 46; WXR[i * 3 + 1] = Math.random() * 16; WXR[i * 3 + 2] = (Math.random() - 0.5) * 34; }
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(WXN * 3), 3));
  const cfg = [{ c: 0xffe08a, s: 0.34, o: 0.85 }, { c: 0xffffff, s: 0.3, o: 0.95 }, { c: 0xffa14d, s: 0.28, o: 0.9 }][k];
  WX = new T.Points(geo, new T.PointsMaterial({ color: cfg.c, size: cfg.s, map: WXDOT, transparent: true, opacity: cfg.o, depthWrite: false, blending: k === 2 ? T.AdditiveBlending : T.NormalBlending, fog: false }));
  WX.frustumCulled = false; scene.add(WX);
}
function updWeather(dt) {
  if (!WX) return; const p = WX.geometry.attributes.position.array, fall = [0.9, 2.4, -0.8][WXK], sw = [1.1, 0.5, 0.7][WXK];
  for (let i = 0; i < WXN; i++) {
    const j = i * 3; WXR[j + 1] -= fall * dt; WXR[j] += Math.sin(tAll * 0.9 + i) * sw * dt + (WXK === 0 ? 0.6 * dt : 0);
    if (WXR[j + 1] < 0) WXR[j + 1] = 16; if (WXR[j + 1] > 16) WXR[j + 1] = 0;
    if (WXR[j] > 23) WXR[j] -= 46; if (WXR[j] < -23) WXR[j] += 46;
    p[j] = P.x + WXR[j]; p[j + 1] = WXR[j + 1]; p[j + 2] = P.z + WXR[j + 2] + 3;
  }
  WX.geometry.attributes.position.needsUpdate = true;
}
let slowT = 0, slowK = 0.3;
function loop(ts) { requestAnimationFrame(loop); const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts; let sd = dt; if (slowT > 0) { slowT -= dt; sd = dt * slowK; } tAll += sd; step(sd); renderer.render(scene, camera); }
function step(dt) {
  if (!LV || !pl.root) return;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').style.opacity = 0; }
  flash = Math.max(0, flash - dt * 2.5); $('dmgflash').style.opacity = flash; updWeather(dt);
  const active = state === 'play', anim = active || state === 'menu' || state === 'dead' || state === 'win';
  if (active) {
    run.t += dt; if (endless) endlessTick(dt); updatePlayer(dt);
    spawnT -= dt; const alive = enemies.filter(e => !e.dead).length;
    if (spawnT <= 0 && run.spawned < LV.total && alive < LV.aliveCap) { spawnEnemy(false); spawnT = Math.max(0.35, 1.1 - LV.n * 0.05); }
    if (!endless && LV.boss && !boss && run.spawned >= LV.total * 0.6) spawnBoss();
    for (const e of enemies) updateEnemy(e, dt); enemies = enemies.filter(e => !e.gone);
    updateBoss(dt); updateBullets(dt); updateHUD(false);
    updVfx(dt);
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; const k = Math.min(1, r.t / r.dur); r.m.scale.setScalar(lerp(r.r0, r.r1, k)); r.m.material.opacity = 0.8 * (1 - k); if (k >= 1) { scene.remove(r.m); rings.splice(i, 1); } }
    if (!endless && !P.dead && run.spawned >= LV.total && enemies.every(e => e.dead) && (!LV.boss || (boss && boss.dead))) winLevel();
    if (run.pend > 0 && state === 'play' && !P.dead) openPerk();
  } else if (state === 'menu') { for (const e of enemies) { e.fx = Math.sin(tAll + e.x); e.fz = Math.cos(tAll + e.z); } }
  const moving = Math.hypot(P.vx, P.vz) > 0.8;
  if (pl.ual) { if (state !== 'pause') ualAnim(moving && active); } else if (!P.dead) { if (moving && active) playAnim(pl, 'run'); else if (P.shootT > 0 && pl.acts.shoot) playAnim(pl, 'shoot'); else playAnim(pl, 'idle'); }
  if (pl.mixer) pl.mixer.update(anim ? dt : 0);
  pl.root.position.set(P.x, 0, P.z); pl.model.rotation.y = Math.atan2(P.fx, P.fz);
  { let tx = 0, ty = 0; const wk = Math.max(0, P.wakeT);
    if (state === 'play' && !P.wokeFx) { P.wokeFx = true; addRing(P.x, P.z, 0.5, 2.6, 0.7, 0x9ad7ff); sparkZ(P.x, P.z, 0.3, 0xb59a7a, 18, 7); }
    if (!P.dead && !pl.ual) { if (wk > 0) { tx = -1.3 * wk * wk; ty = -0.9 * wk; } else if (P.hurtT > 0) tx = -0.45 * (P.hurtT / 0.3); else if (P.dashT > 0) tx = 0.6; }
    pl.model.rotation.x = tx; pl.model.position.y = ty;
    if (pl.helm) { if (!pl.hhead && pl.model.children[0]) pl.hhead = pl.model.children[0].getObjectByName('Head') || -1; if (pl.ual) pl.helm.scale.setScalar(0.85); if (pl.hhead && pl.hhead !== -1) { pl.model.updateMatrixWorld(true); pl.hhead.getWorldPosition(tv); pl.helm.position.set(tv.x, tv.y + (pl.ual ? 0.18 : 0.34), tv.z); pl.helm.rotation.y = Math.atan2(P.fx, P.fz); pl.helm.visible = !P.dead; } else pl.helm.visible = false; }
    const hk = P.hurtT > 0 ? 1 : 0; if (pl.mats && pl.hk !== hk) { pl.hk = hk; for (const m of pl.mats) if (m.emissive) { if (hk) m.emissive.setRGB(0.8, 0.08, 0.08); else if (m.userData && m.userData.emi) m.emissive.copy(m.userData.emi); else m.emissive.setRGB(0, 0, 0); } } }
  pl.root.visible = !(state === 'play' && P.inv > 0 && Math.floor(tAll * 14) % 2 === 0 && !P.dead);
  if (pl.guns) for (let s = 0; s < 2; s++) {
    const G = pl.guns[s]; G.visible = !P.dead && !G.userData.off; if (!G.visible) continue;
    if (!pl.hbs[s] && pl.model && pl.model.children[0]) pl.hbs[s] = pl.model.children[0].getObjectByName(pl.ual ? (s ? 'hand_l' : 'hand_r') : (s ? 'LeftHand' : 'RightHand')) || -1;
    const mz = pl.mz[s];
    if (pl.hbs[s] && pl.hbs[s] !== -1) {
      pl.model.updateMatrixWorld(true); pl.hbs[s].getWorldPosition(tv); const k = mz * 0.3;
      G.position.set(tv.x + P.fx * k, Math.max(0.55, tv.y), tv.z + P.fz * k);
      if (!pl.guns[1 - s].userData.off && !P.dead) { const sd = s ? 1 : -1, off = 0.34; G.position.x += sd * P.fz * off; G.position.z -= sd * P.fx * off; }
    } else { const side = s ? 0.28 : -0.28; G.position.set(P.x + P.fx * (0.25 + mz * 0.25) + P.fz * side, 1.1, P.z + P.fz * (0.25 + mz * 0.25) - P.fx * side); }
    { const rc = (P.shootT > 0 ? P.shootT / 0.25 : 0) * 0.16; G.position.x -= P.fx * rc; G.position.z -= P.fz * rc; }
    G.rotation.y = Math.atan2(P.fx, P.fz);
  }
  ringP.position.set(P.x, 0.06, P.z); ringP.visible = !P.dead; ringP.material.color.setHex(P.bShield > 0 ? 0x7dffb0 : 0x55ddff); ringP.scale.setScalar(P.bShield > 0 ? 1.1 : 0.75);
  if (aimLine) { const w = WEAPONS[save.eq], len = Math.min(w.spd * w.life + 1, 13); aimLine.visible = state === 'play' && !P.dead; aimLine.position.set(P.x, 0.07, P.z); aimLine.rotation.y = Math.atan2(P.fx, P.fz); aimLine.scale.set(1, 1, len); aimLine.material.color.setHex(w.col); aimLine.material.opacity = (inp.aim || inp.fire) ? 0.38 : 0.2; }
  if (weather && weather.userData) { const u = weather.userData, pa = u.pos; for (let i = 0; i < pa.length; i += 3) { pa[i + 1] += (u.kind === 1 ? -2.4 : 0.9) * dt; pa[i] += Math.sin(tAll + i) * 0.4 * dt; if (pa[i + 1] < 0) pa[i + 1] = 16; if (pa[i + 1] > 16) pa[i + 1] = 0; } u.geo.attributes.position.needsUpdate = true; weather.position.set(camX, 0, camZ); }
  if (target && state === 'play' && save.aa) { ringT.visible = true; ringT.position.set(target.x, 0.07, target.z); ringT.scale.setScalar(target.r * 1.25 + Math.sin(tAll * 8) * 0.05); } else ringT.visible = false;
  for (const e of enemies) {
    if (e.mixer && Math.abs(e.x - P.x) < 30) e.mixer.update(anim ? dt : 0);
    e.g.position.set(e.x, e.dead ? -Math.max(0, e.deadT - 1.0) * 1.2 : (e.spawnAnim ? 0 : -Math.max(0, e.rise) / 0.9 * 2.0), e.z); e.model.rotation.y = Math.atan2(e.fx, e.fz);
    if (e.def.spider && e.dead) { e.model.rotation.z = Math.min(1, e.deadT * 3) * 3.14; e.model.position.y = 0.4; }
    if (e.def.fbx || e.def.ual) { if (e.dead) { e.model.rotation.x = -Math.min(1, e.deadT * 3) * 1.45; e.model.position.y = 0; } else if (e.def.fbx) { const mv = Math.hypot(e.x - (e.lx === undefined ? e.x : e.lx), e.z - (e.lz === undefined ? e.z : e.lz)) / Math.max(dt, 0.001) > 0.5 ? 1 : 0, ph = tAll * 9 + e.x * 3; e.lx = e.x; e.lz = e.z; e.model.position.y = Math.abs(Math.sin(ph)) * 0.14 * mv; e.model.rotation.z = Math.sin(ph) * 0.06 * mv; e.model.rotation.x = 0.1 * mv; if (e.limbs) { const sw = Math.sin(ph) * 0.85 * mv, idle = Math.sin(tAll * 2 + e.x) * 0.04; for (const l of e.limbs) { if (l.kind === 'leg') l.o.rotation.x = sw * l.side; else { l.o.rotation.z = (l.side > 0 ? -1.15 : 1.15) + idle; l.o.rotation.x = -sw * l.side * 0.6; } } } } } e.model.scale.setScalar(1 + e.hitT * 1.5);
    { const fl = e.dead ? 0 : (e.hitT > 0 ? 1 : (e.fuse > 0 && Math.sin(tAll * 40) > 0 ? 1 : 0)), key = fl + (e.elite ? 2 : 0); if (e.flash !== key) { e.flash = key; for (const m of e.mats) if (m.emissive) m.emissive.setRGB(fl ? 0.9 : (e.elite ? 0.25 : 0), fl ? 0.15 : (e.elite ? 0.18 : 0), fl ? 0.1 : 0); } }
    const show = !e.dead && e.hp < e.maxhp; e.bar.visible = show;
    if (show) { const k = Math.max(0, e.hp / e.maxhp); e.bar.fill.scale.x = 1.24 * k; e.bar.fill.position.x = -(1 - k) * 0.62; e.bar.position.set(e.x, 2.7 * e.sc, e.z); e.bar.quaternion.copy(camera.quaternion); }
  }
  if (boss && !boss.gone) {
    if (!boss.dead) { boss.g.position.set(boss.x, Math.abs(Math.sin(tAll * 8)) * 0.06, boss.z); boss.g.rotation.z = Math.sin(tAll * 6) * 0.03; }
    if (boss.mixer) { boss.lockT -= dt; if (boss.lockT <= 0 && !boss.dead) playAnim(boss, boss.walkKey || 'Walking'); boss.mixer.update(boss.dead && !(boss.acts && boss.acts[boss.deathKey]) ? 0 : dt); }
    boss.model.rotation.y = Math.atan2(boss.fx, boss.fz); boss.model.scale.setScalar(1 + boss.hitT * 1.2); if (boss.kind === 'dragon' && !boss.dead) boss.model.position.y = 0.4 + Math.sin(tAll * 2) * 0.25; if (boss.kind === 'garg' && !boss.dead) boss.model.position.y = 0.5 + Math.sin(tAll * 2) * 0.3;
  }
  for (const p of parts) if (p.life > 0) { p.life -= dt; p.vy -= 14 * dt; p.m.position.x += p.vx * dt; p.m.position.y = Math.max(0.05, p.m.position.y + p.vy * dt); p.m.position.z += p.vz * dt; if (p.life <= 0) p.m.visible = false; }
  for (let i = ftexts.length - 1; i >= 0; i--) { const f = ftexts[i]; f.t += dt; f.y += 1.4 * dt; if (f.t > 0.9) { f.el.remove(); ftexts.splice(i, 1); continue; } tv.set(f.x, f.y, f.z).project(camera); f.el.style.left = ((tv.x * 0.5 + 0.5) * innerWidth) + 'px'; f.el.style.top = ((-tv.y * 0.5 + 0.5) * innerHeight) + 'px'; f.el.style.opacity = 1 - f.t / 0.9; }
  let tx = P.x, tz = P.z; if (state === 'menu') { tx = Math.sin(tAll * 0.25) * 6; tz = Math.cos(tAll * 0.25) * 4; }
  tx = clamp(tx, -LV.half + 8, LV.half - 8); tz = clamp(tz, -LV.half + 6, LV.half - 5);
  camX = lerp(camX, tx, Math.min(1, dt * 5)); camZ = lerp(camZ, tz, Math.min(1, dt * 5));
  shake = Math.max(0, shake - dt); const sh = shake * 0.6;
  camera.position.set(camX + (Math.random() - 0.5) * sh, 18.5 + (Math.random() - 0.5) * sh * 0.5, camZ + 12); camera.lookAt(camX, 0, camZ - 0.6);
  { const ao = Math.sin(tAll * 0.02) * 0.45; sun.position.set(camX - 8 * Math.cos(ao) - 6 * Math.sin(ao), 16, camZ + 6 * Math.cos(ao) - 8 * Math.sin(ao)); } updLights(dt); sun.target.position.set(camX, 0, camZ); sun.target.updateMatrixWorld();
  miniT -= dt; if (miniT <= 0 && active) { miniT = 0.1; drawMini(); }
}

/* ------------------------------------------------------------------ صور الأسلحة المصغرة */
function makeThumbs() {
  try {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(160, 110); r.outputEncoding = T.sRGBEncoding;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight(0xffffff, 0x667788, 1.1)); const dl = new T.DirectionalLight(0xffffff, 0.8); dl.position.set(-3, 4, 3); sc.add(dl);
    WEAPONS.forEach((w, i) => {
      const m = M['bl_' + w.k]; if (!m) return;
      const g = m.scene.clone(true); const bb = new T.Box3().setFromObject(g), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
      g.position.set(-c.x, -c.y, -c.z); const wrap = new T.Group(); wrap.add(g); sc.add(wrap);
      const hw = Math.max(sz.z * 0.62, 0.5), cam = new T.OrthographicCamera(-hw, hw, hw * 110 / 160, -hw * 110 / 160, 0.1, 50); cam.position.set(-6, 0.2, 0); cam.lookAt(0, 0, 0);
      r.render(sc, cam); thumbs[i] = r.domElement.toDataURL('image/png'); sc.remove(wrap);
    });
    r.dispose(); if (r.forceContextLoss) r.forceContextLoss();
  } catch (e) { showErr('thumbs: ' + e.message); }
}

const FBXM = {}, HLIST = [];
const HCHAR = { Jason: [0xb4b49a, 2.1], Ghostface: [0x2a2a2e, 2.1], Werewolf: [0x6b4a2f, 2.4], Freddy: [0x8a3b2e, 2.1], Leatherface: [0xb08a6a, 2.3], Alien: [0x2f3f33, 2.5], Predator: [0x6f7a3a, 2.6], Dracula: [0x3a1f3f, 2.2], Frankenstein: [0x5f8a5a, 2.5], TheMummy: [0xcdbf93, 2.1], It: [0xc23a3a, 2.1], Hellraiser: [0x35353a, 2.2], PyramidHead: [0x7a2a2a, 2.6], MicahelMeyers: [0xd8d8d8, 2.1], Chucky: [0xc07a3a, 1.2] };
function normFBX(obj, h) {
  obj.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(obj), sz = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3()), s = h / (sz.y > 0.0001 ? sz.y : 1);
  obj.scale.multiplyScalar(s); obj.position.set(-c.x * s, -bb.min.y * s, -c.z * s); const w = new T.Group(); w.add(obj); return w;
}
function normFBXw(obj, w) {
  obj.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(obj), sz = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3()), s = w / Math.max(sz.x, sz.z, 0.0001);
  obj.scale.multiplyScalar(s); obj.position.set(-c.x * s, -bb.min.y * s, -c.z * s); const g = new T.Group(); g.add(obj); return g;
}
const SPCL = {};
async function loadSpider() {
  if (!T.FBXLoader || !window.SPIDERS) return;
  try {
    const mgr = new T.LoadingManager(); mgr.setURLModifier(u => u.indexOf('data:') === 0 || u.indexOf('blob:') === 0 ? u : 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=');
    const tex = await new Promise(res => new T.TextureLoader().load('data:image/jpeg;base64,' + SPIDERS.tex, t => { t.encoding = T.sRGBEncoding; res(t); }, undefined, () => res(null)));
    const obj = new T.FBXLoader(mgr).parse(b64buf(SPIDERS.fbx), '');
    obj.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const m0 = Array.isArray(o.material) ? o.material[0] : o.material; const m = new T.MeshStandardMaterial({ roughness: 0.6, metalness: 0.1 }); m.map = (m0 && m0.map && m0.map.image && m0.map.image.width) ? m0.map : tex; if (m.map) m.map.encoding = T.sRGBEncoding; if (o.isSkinnedMesh) m.skinning = true; o.material = m; });
    for (const a of obj.animations) SPCL[a.name.split('|').pop()] = a;
    FBXM.spider = normFBXw(obj, 1.0);
  } catch (e) { showErr('spider fbx: ' + (e && e.message || e)); }
}
async function loadFBX() {
  await loadSpider();
  if (!T.FBXLoader || !window.ENEMIES) return;
  const mgr = new T.LoadingManager(); mgr.setURLModifier(u => u.indexOf('data:') === 0 || u.indexOf('blob:') === 0 ? u : 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=');
  let gtex = null; try { gtex = await new Promise(res => new T.TextureLoader().load('data:image/jpeg;base64,' + ENEMIES.garg_tex, t => { t.encoding = T.sRGBEncoding; res(t); }, undefined, () => res(null))); } catch (e) {}
  for (const k of ['garg', 'horror']) {
    try {
      const obj = new T.FBXLoader(mgr).parse(b64buf(ENEMIES[k + '_fbx']), '');
      if (k === 'garg') {
        obj.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const m0 = o.material, m = new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0.05 }); m.map = (m0 && m0.map && m0.map.image && m0.map.image.width) ? m0.map : gtex; if (m.map) m.map.encoding = T.sRGBEncoding; o.material = m; });
        FBXM.garg = normFBX(obj, 4.6);
      } else {
        obj.updateMatrixWorld(true); const meshes = [], groups = {}; obj.traverse(o => { if (o.isMesh) meshes.push(o); });
        for (const o of meshes) { const nm = o.name.split('_').pop(); (groups[nm] = groups[nm] || []).push(o); }
        for (const nm of Object.keys(HCHAR)) {
          if (!groups[nm]) continue; const gr = new T.Group(), c = HCHAR[nm];
          const lm = {};
          for (const o of groups[nm]) {
            o.frustumCulled = false; const col = new T.Color(c[0]); col.offsetHSL(0, 0, (((o.id * 37) % 11) - 5) * 0.012); o.material = new T.MeshStandardMaterial({ color: col, roughness: 0.9, metalness: 0.03 });
            const kind = null; /* limb animation disabled: pivots unreliable */
            if (!kind) continue; const bb = new T.Box3().setFromObject(o), side = (bb.min.x + bb.max.x) / 2 > 0 ? 1 : -1, key = kind + side;
            (lm[key] = lm[key] || { kind, side, meshes: [], box: new T.Box3() }).meshes.push(o); lm[key].box.union(bb);
          }
          const used = new Set(); for (const k of Object.keys(lm)) for (const o of lm[k].meshes) used.add(o);
          for (const o of groups[nm]) if (!used.has(o)) gr.attach(o);
          for (const k of Object.keys(lm)) { const L2 = lm[k], bx = L2.box, pv = new T.Vector3(L2.kind === 'leg' ? (bx.min.x + bx.max.x) / 2 : (L2.side > 0 ? bx.min.x : bx.max.x), L2.kind === 'leg' ? bx.max.y : (bx.min.y + bx.max.y) / 2, (bx.min.z + bx.max.z) / 2), pg = new T.Group(); pg.name = 'limb_' + L2.kind + '_' + L2.side; pg.position.copy(pv); gr.add(pg); gr.updateMatrixWorld(true); for (const o of L2.meshes) pg.attach(o); }
          FBXM['h_' + nm] = normFBX(gr, c[1]); HLIST.push('h_' + nm);
        }
      }
    } catch (e) { showErr('fbx ' + k + ': ' + (e && e.message || e)); }
  }
}
/* ------------------------------------------------------------------ التحميل */
async function loadAll() {
  const keys = ['char', 'a_idle', 'a_run', 'a_shoot', 'a_death', 'sk_Minion', 'sk_Warrior', 'sk_Rogue', 'sk_Mage', 'kk_gen', 'kk_move']
    .concat(['ual', 'ual1', 'mon_slime', 'mon_dragon']).concat(WEAPONS.map(w => 'bl_' + w.k)).concat(['block-grass-large', 'block-snow-large', 'coin-gold', 'heart', 'tree-pine', 'tree', 'tree-pine-snow', 'rocks', 'flowers'].map(k => 'p_' + k));
  let done = 0;
  for (const k of keys) {
    try { if (!ASSETS[k]) throw new Error('missing ' + k); M[k] = await parseGLB(k); } catch (e) { showErr('load ' + k + ': ' + (e && e.message || e)); }
    done++; $('lfill').style.width = (done / (keys.length + 3) * 100) + '%'; if (done % 4 === 0) await new Promise(r => setTimeout(r, 0));
  }
  for (const g of ['kk_gen', 'kk_move', 'ual', 'ual1']) if (M[g]) for (const a of M[g].animations) CL[a.name] = a;
  await loadFBX();
  await Promise.all(Object.keys(window.LASERS || {}).map(id => new Promise(res => { try { new T.TextureLoader().load('data:image/png;base64,' + LASERS[id][0], t => { t.encoding = T.sRGBEncoding; LZ_TEX[id] = { t, a: LASERS[id][1] }; res(); }, undefined, () => res()); } catch (e) { res(); } })));
  await Promise.all(SKINS.map((s, i) => s.ual ? Promise.resolve() : new Promise(res => { try { new T.TextureLoader().load('data:image/png;base64,' + ASSETS['skin_' + s.k], t => { t.flipY = false; t.encoding = T.sRGBEncoding; SKIN_TEX[i] = t; res(); }, undefined, () => res()); } catch (e) { res(); } })));
  try {
    const obj = new T.OBJLoader().parse(atob(ASSETS.spider_obj));
    const tex = await new Promise(res => new T.TextureLoader().load('data:image/jpeg;base64,' + ASSETS.spider_tex, t => { t.encoding = T.sRGBEncoding; res(t); }, undefined, () => res(null)));
    obj.traverse(o => { if (o.isMesh) { o.material = new T.MeshStandardMaterial({ map: tex, color: tex ? 0xffffff : 0x442255, roughness: 0.7, metalness: 0.1 }); o.frustumCulled = false; } });
    SPIDER = obj;
  } catch (e) { showErr('spider: ' + (e && e.message || e)); }
  $('lfill').style.width = '100%'; makeThumbs();
}
async function init() {
  try { await loadAll(); } catch (e) { showErr('init: ' + (e && e.message || e)); }
  $('bMute').textContent = save.mute ? '🔇' : '🔊'; $('loading').classList.add('hidden'); state = 'menu'; openMenu(); requestAnimationFrame(loop);
}
window.__game = { genLevel, P, run, save, get state() { return state; }, get LV() { return LV; }, get enemies() { return enemies; }, get boss() { return boss; }, inp, step, startPlay, WEAPONS, winLevel, hitBoss, useNova, useDash, showShop: (t, eq) => { openShop('menu', eq ? 'equip' : 'shop'); shopTab = t; renderShop(); }, spawnEnemy, spawnBoss, useSkill, get fbx() { return Object.keys(FBXM); }, setLevel: n => { curLevelNum = n; } };
init();
/* سحب يدوي للقوائم (احتياطي لو الويب فيو منع السكرول) */
(function () {
  function drag(el) {
    let id = null, y0 = 0, s0 = 0, moved = false;
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; id = e.pointerId; y0 = e.clientY; s0 = el.scrollTop; moved = false; });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = e.clientY - y0; if (Math.abs(d) > 6) moved = true; if (moved) el.scrollTop = s0 - d; });
    const end = e => { if (e.pointerId === id) id = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }
  drag($('shopList')); for (const s of document.querySelectorAll('.scr')) if (s.id !== 'shop') drag(s);
})();
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) sfx('click'); }, true);
})();
