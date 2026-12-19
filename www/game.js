/* صائد الهياكل - لعبة منصات ثلاثية الأبعاد | المطور: أحمد الشعراوي */
(function () {
'use strict';
const T = THREE;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function showErr(m) { const e = $('err'); e.style.display = 'block'; e.textContent += m + '\n'; }
window.addEventListener('error', ev => showErr('ERR ' + ev.message + ' @' + String(ev.filename || '').split('/').pop() + ':' + ev.lineno));
window.addEventListener('unhandledrejection', ev => showErr('PROMISE ' + ((ev.reason && ev.reason.message) || ev.reason)));

/* ------------------------------------------------------------------ بيانات اللعبة */
const WEAPONS = [
  { k: 'a', name: 'المسدس',        price: 0,    dmg: 12, rate: 0.30, spd: 26, pel: 1, spr: 0,    pier: 0, col: 0x66ddff, sz: 0.22, len: 0.9, life: 0.9 },
  { k: 'd', name: 'الرشاش',        price: 180,  dmg: 8,  rate: 0.12, spd: 28, pel: 1, spr: 0.05, pier: 0, col: 0xffe14d, sz: 0.18, len: 1.0, life: 0.8 },
  { k: 'h', name: 'الشوتجن',       price: 450,  dmg: 9,  rate: 0.65, spd: 24, pel: 5, spr: 0.24, pier: 0, col: 0xff9a3d, sz: 0.2,  len: 0.9, life: 0.4 },
  { k: 'e', name: 'القناص',        price: 800,  dmg: 70, rate: 0.95, spd: 50, pel: 1, spr: 0,    pier: 3, col: 0xb6ff5c, sz: 0.26, len: 1.5, life: 0.9 },
  { k: 'l', name: 'الليزر الثنائي', price: 1400, dmg: 24, rate: 0.20, spd: 34, pel: 2, spr: 0.06, pier: 1, col: 0xff4d6d, sz: 0.2,  len: 0.9, life: 0.8 },
  { k: 'n', name: 'مدفع البلازما',  price: 2200, dmg: 55, rate: 0.42, spd: 30, pel: 1, spr: 0,    pier: 4, col: 0xc66bff, sz: 0.45, len: 1.0, life: 0.9 },
  { k: 'r', name: 'المدمّر',        price: 4000, dmg: 32, rate: 0.10, spd: 34, pel: 2, spr: 0.08, pier: 2, col: 0x4dffb0, sz: 0.26, len: 1.1, life: 0.9 },
];
const UPS = [
  { k: 'hp',   name: 'الصحة',            desc: '+25 صحة لكل مستوى',          max: 8,  base: 100, mul: 1.55 },
  { k: 'dmg',  name: 'قوة الضرر',        desc: '+12% ضرر لكل مستوى',          max: 10, base: 120, mul: 1.5 },
  { k: 'spd',  name: 'سرعة الجري',       desc: '+5% سرعة لكل مستوى',          max: 6,  base: 150, mul: 1.5 },
  { k: 'rate', name: 'سرعة الإطلاق',     desc: '+8% أسرع لكل مستوى',          max: 8,  base: 160, mul: 1.5 },
  { k: 'mag',  name: 'مغناطيس الفلوس',   desc: 'يسحب الفلوس من مسافة أبعد',   max: 5,  base: 120, mul: 1.6 },
  { k: 'dj',   name: 'القفزة المزدوجة',  desc: 'اقفز مرتين في الهوا',          max: 1,  base: 600, mul: 1 },
];
const SKINS = [
  { k: 'human-masculine', name: 'البطل' },
  { k: 'human-feminine',  name: 'البطلة' },
  { k: 'zombie-masculine', name: 'الزومبي' },
  { k: 'shadow-creature', name: 'كائن الظل' },
];
const ETYPES = {
  minion:  { model: 'Minion',  hp: 30, spd: 2.0, dmg: 10, coin: 4,  pts: 10, w: 0.8, h: 1.7, sc: 1.0,  move: 'Walking_A', aggro: 8 },
  rogue:   { model: 'Rogue',   hp: 24, spd: 4.0, dmg: 12, coin: 6,  pts: 15, w: 0.8, h: 1.7, sc: 1.0,  move: 'Running_A', aggro: 10, hop: true },
  warrior: { model: 'Warrior', hp: 95, spd: 2.2, dmg: 20, coin: 12, pts: 30, w: 1.0, h: 1.95, sc: 1.12, move: 'Walking_B', aggro: 8 },
  mage:    { model: 'Mage',    hp: 30, spd: 1.5, dmg: 14, coin: 10, pts: 25, w: 0.8, h: 1.7, sc: 1.0,  move: 'Walking_C', aggro: 13, ranged: true },
};
const THEMES = [
  { name: 'الغابة',  sky: ['#4fb0ff', '#d9f2ff'], fog: 0xcdeaff, top: 0x62b84a, dirt: 0x7a5230, mtn: [0x6f93bd, 0x89aad0], block: 'block-grass-large', low: 'block-grass-low-large', trees: ['tree', 'tree-pine'] },
  { name: 'الثلج',   sky: ['#7ea3d8', '#eef5ff'], fog: 0xe0ecf8, top: 0xf2f8ff, dirt: 0x9fb4c9, mtn: [0xa7bddb, 0xc4d5ea], block: 'block-snow-large',  low: 'block-snow-low-large',  trees: ['tree-pine-snow'] },
  { name: 'الغروب',  sky: ['#2a1b4d', '#ff9a5c'], fog: 0x7a4470, top: 0x46823a, dirt: 0x4a3226, mtn: [0x4a2f66, 0x66407a], block: 'block-grass-large', low: 'block-grass-low-large', trees: ['tree-pine', 'tree'] },
];
const G = 38, JUMP_V = 15.2, BASE_RUN = 7.2;

/* ------------------------------------------------------------------ الحفظ */
const SAVE_KEY = 'skeleton_hunter_ahmed_v1';
let save = { coins: 0, best: 0, unlocked: 1, owned: [0], eq: 0, up: {}, skin: 0, mute: false };
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) save = Object.assign(save, s); } catch (e) {} if (!save.up) save.up = {}; if (!save.owned || !save.owned.length) save.owned = [0]; }
function doSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
const upLv = k => save.up[k] || 0;
loadSave();

/* ------------------------------------------------------------------ الصوت */
let AC = null;
function sfx(t) {
  if (save.mute) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const P = { shoot: [620, 200, .08, 'square', .035], coin: [900, 1500, .1, 'sine', .06], hurt: [220, 60, .25, 'sawtooth', .1], kill: [320, 70, .22, 'triangle', .09], jump: [320, 640, .12, 'sine', .05], boss: [100, 45, .6, 'sawtooth', .12], win: [500, 1100, .6, 'triangle', .1], buy: [700, 1500, .2, 'sine', .09], hit: [260, 140, .06, 'square', .03] }[t];
    if (!P) return;
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
    o.type = P[3]; o.frequency.setValueAtTime(P[0], n); o.frequency.exponentialRampToValueAtTime(P[1], n + P[2]);
    g.gain.setValueAtTime(P[4], n); g.gain.exponentialRampToValueAtTime(0.0005, n + P[2]);
    o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + P[2] + 0.02);
  } catch (e) {}
}

/* ------------------------------------------------------------------ مولد المراحل (بدون رسم) */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genLevel(n) {
  const R = rng(n * 7919 + 13);
  const boss = n % 3 === 0;
  const len = Math.min(240, 80 + 15 * n);
  const solids = [], grounds = [], plats = [];
  const gapMax = Math.min(4.4, 2.4 + n * 0.2);
  let x = -8, top = 0;
  const addG = (x0, x1, t) => { const g = { x0, x1, top: t, bottom: -100, solid: true }; solids.push(g); grounds.push(g); return g; };
  addG(-8, 14, 0); x = 14;
  while (x < len) {
    if (R() < 0.6) { // فجوة
      const g = 2.2 + R() * (gapMax - 2.2);
      if (g > 3.7) { const p = { x0: x + g / 2 - 1, x1: x + g / 2 + 1, top: top + 1.2, bottom: top + 0.7, solid: false }; solids.push(p); plats.push(p); }
      x += g;
    }
    const lenSeg = 2 * Math.round((7 + R() * 12) / 2);
    const choices = [-1.5, -1, 0, 0, 0.5, 1, 1.5];
    top = clamp(top + choices[Math.floor(R() * choices.length)], 0, 3);
    addG(x, x + lenSeg, top);
    // منصات عائمة
    const np = R() < 0.55 ? 1 + (R() < 0.3 ? 1 : 0) : 0;
    for (let i = 0; i < np; i++) {
      const w = 2 * (1 + Math.floor(R() * 2)); const px = x + 1 + R() * Math.max(0.5, lenSeg - w - 2);
      const p = { x0: px, x1: px + w, top: top + 2.3 + R() * 0.5, bottom: top + 1.8, solid: false }; solids.push(p); plats.push(p);
    }
    x += lenSeg;
  }
  const arenaX0 = x + 3; // حلبة النهاية
  const flagX = arenaX0 + 30;
  const arena = addG(x, arenaX0 + 34, top); // يبدأ مباشرة بعد آخر قطعة (بدون فجوة)
  const out = { n, boss, len, solids, grounds, plats, arena, arenaX0, flagX, flagY: top, minX: -7.5, maxX: arenaX0 + 33, coins: [], hearts: [], hazards: [], enemies: [], bossSpawn: boss ? { x: arenaX0 + 16, y: top } : null, decor: [] };
  // عملات
  for (const g of grounds) {
    if (g === grounds[0]) continue;
    const cnt = 3 + Math.floor(R() * 4);
    const sx = g.x0 + 1.5 + R() * 1;
    for (let i = 0; i < cnt && sx + i < g.x1 - 0.8; i++) out.coins.push({ x: sx + i * 1.0, y: g.top + 0.9 });
  }
  for (const p of plats) { const c = Math.floor(p.x1 - p.x0); for (let i = 0; i <= c; i++) out.coins.push({ x: p.x0 + 0.3 + i * 0.9, y: p.top + 0.9 }); }
  // قلوب
  grounds.forEach((g, i) => { if (i > 1 && i % 4 === 0 && g !== arena) out.hearts.push({ x: (g.x0 + g.x1) / 2, y: g.top + 1.0 }); });
  // أخطار
  if (n >= 2) grounds.forEach((g, i) => {
    if (i < 2 || g === arena || g.x1 - g.x0 < 8) return;
    if (R() < Math.min(0.6, 0.25 + n * 0.05)) out.hazards.push({ type: (n >= 3 && R() < 0.4) ? 'spike' : 'saw', x: g.x0 + 3 + R() * (g.x1 - g.x0 - 6), y: g.top });
  });
  // وحوش
  const types = ['minion']; if (n >= 2) types.push('rogue'); if (n >= 3) types.push('warrior'); if (n >= 2) types.push('mage'); if (n >= 4) types.push('warrior', 'rogue');
  const maxPer = Math.min(3, 1 + Math.floor(n / 3));
  grounds.forEach((g, i) => {
    if (i < 1 || g === arena) return;
    const w = g.x1 - g.x0; if (w < 6) return;
    const cnt = Math.min(maxPer, Math.floor(R() * (maxPer + 1)) + (R() < 0.4 ? 1 : 0));
    for (let k = 0; k < cnt; k++) {
      const t = types[Math.floor(R() * types.length)];
      out.enemies.push({ type: t, x: g.x0 + 2 + R() * (w - 4), y: g.top, a: g.x0 + 0.8, b: g.x1 - 0.8 });
    }
  });
  plats.forEach(p => { if (n >= 2 && p.x1 - p.x0 >= 4 && R() < 0.3) out.enemies.push({ type: R() < 0.5 ? 'mage' : 'minion', x: (p.x0 + p.x1) / 2, y: p.top, a: p.x0 + 0.5, b: p.x1 - 0.5 }); });
  // حلبة بدون الزعيم: مجموعة وحوش
  if (!boss) for (let k = 0; k < 2 + Math.floor(n / 2); k++) out.enemies.push({ type: types[Math.floor(R() * types.length)], x: arenaX0 + 4 + k * 6, y: top, a: arenaX0, b: arenaX0 + 30 });
  if (out.enemies.length > 30) { const k = out.enemies.length / 30; out.enemies = out.enemies.filter((_, i) => Math.floor(i / k) !== Math.floor((i - 1) / k) || i === 0); }
  // ديكور
  for (const g of grounds) { for (let dx = g.x0 + 1; dx < g.x1 - 0.5; dx += 3.5 + R() * 4) out.decor.push({ x: dx, y: g.top, z: -(2.6 + R() * 6), s: 1.6 + R() * 1.4, k: R() }); }
  return out;
}

/* ------------------------------------------------------------------ الرسم والموديلات */
const M = {}, CL = {};
const ASSETS = window.ASSETS || {};
function b64buf(s) { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u.buffer; }
function parseGLB(key) { return new Promise((res, rej) => { new T.GLTFLoader().parse(b64buf(ASSETS[key]), '', res, rej); }); }
function pickClip(gl, rx) { const a = gl.animations || []; return a.find(x => !/target|pose/i.test(x.name) && (!rx || rx.test(x.name))) || a[a.length - 1]; }

const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = T.sRGBEncoding;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(45, 16 / 9, 0.1, 300);
scene.add(new T.HemisphereLight(0xffffff, 0x8899aa, 0.95));
const sun = new T.DirectionalLight(0xffffff, 0.85); sun.position.set(-6, 12, 9); scene.add(sun);
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

function skyTex(c) { const cv = document.createElement('canvas'); cv.width = 2; cv.height = 256; const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; }
const matCache = {};
const basicMat = c => matCache[c] || (matCache[c] = new T.MeshBasicMaterial({ color: c }));
const sphereGeo = new T.SphereGeometry(0.5, 10, 8), boxGeo = new T.BoxGeometry(1, 1, 1);

function prop(key, s) {
  const m = M[key];
  const g = new T.Group();
  if (m) { const c = m.scene.clone(true); c.scale.setScalar(s || 1); g.add(c); }
  else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0xcc9944 })); b.scale.setScalar(0.6 * (s || 1)); b.position.y = 0.3 * (s || 1); g.add(b); }
  return g;
}

/* ------------------------------------------------------------------ الحالة العامة */
let state = 'load', shopFrom = 'menu';
let LV = null, lvGroup = null, bgGroup = null, curLevelNum = Math.min(save.unlocked, 999);
const P = { x: 0, y: 0, vx: 0, vy: 0, w: 0.7, h: 1.7, face: 1, onGround: false, coyote: 0, jumps: 0, hp: 100, maxhp: 100, inv: 0, dead: false, fireCd: 0, combo: 0, comboT: 0, buf: 0, safe: { x: 0, y: 0 }, safeT: 0 };
const run = { coins: 0, score: 0, kills: 0, t: 0 };
let enemies = [], boss = null, bullets = [], ebullets = [], coinsE = [], heartsE = [], hazE = [], flagM = null;
let shake = 0, camX = 0, camY = 3, flash = 0;
const inp = { left: false, right: false, jump: false, fire: false };
let jumpHeld = false;
const pl = { root: null, model: null, mixer: null, acts: {}, cur: '', lockT: 0, hand: null, gun: null, gunKey: -1, gunMeshes: {}, muzzle: 0.9 };

function playAnim(o, name, once) {
  if (!o.acts[name]) return;
  if (o.cur === name && !once) return;
  const a = o.acts[name], prev = o.acts[o.cur];
  a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!once; a.enabled = true; a.fadeIn(0.12).play();
  if (prev && prev !== a) prev.fadeOut(0.12);
  o.cur = name;
}

/* ------------------------------------------------------------------ اللاعب */
function buildPlayer() {
  if (pl.root) scene.remove(pl.root);
  pl.root = new T.Group(); pl.acts = {}; pl.cur = ''; pl.mixer = null; pl.hand = null;
  const base = M.char;
  if (base) {
    const model = T.SkeletonUtils.clone(base.scene);
    model.scale.setScalar(0.46);
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (SKIN_TEX[save.skin]) { o.material = o.material.clone(); o.material.map = SKIN_TEX[save.skin]; o.material.needsUpdate = true; } } });
    pl.model = new T.Group(); pl.model.add(model); pl.root.add(pl.model);
    pl.mixer = new T.AnimationMixer(model);
    for (const k of ['idle', 'run', 'jump', 'shoot', 'death']) { const gl = M['a_' + k]; if (gl) { const c = pickClip(gl); if (c) pl.acts[k] = pl.mixer.clipAction(c); } }
    pl.hand = model.getObjectByName('RightHand');
  } else {
    const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x3d7bff })); b.scale.set(0.7, 1.6, 0.5); b.position.y = 0.8; pl.model = new T.Group(); pl.model.add(b); pl.root.add(pl.model);
  }
  pl.gun = new T.Group(); pl.root.add(pl.gun); pl.gunKey = -1;
  scene.add(pl.root);
  playAnim(pl, 'idle');
}
function equipGun() {
  const w = WEAPONS[save.eq]; if (!pl.gun) return;
  while (pl.gun.children.length) pl.gun.remove(pl.gun.children[0]);
  const m = M['bl_' + w.k];
  let g;
  if (m) {
    g = m.scene.clone(true);
    const bb = new T.Box3().setFromObject(g), sz = bb.getSize(new T.Vector3());
    const s = w.len / (sz.z > 0.01 ? sz.z : 1); g.scale.setScalar(s);
    const cen = bb.getCenter(new T.Vector3()); g.position.set(-cen.x * s, -cen.y * s, -cen.z * s);
  } else { g = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x333333 })); g.scale.set(0.15, 0.2, w.len); }
  const wrap = new T.Group(); wrap.add(g); pl.gun.add(wrap);
  pl.muzzle = w.len * 0.5 + 0.3;
  buildWeaponBar();
}

/* ------------------------------------------------------------------ بناء المرحلة */
function clearLevel() {
  if (lvGroup) scene.remove(lvGroup);
  if (bgGroup) scene.remove(bgGroup);
  for (const e of enemies) if (e.g) scene.remove(e.g);
  if (boss && boss.g) scene.remove(boss.g);
  for (const b of bullets.concat(ebullets)) scene.remove(b.m);
  enemies = []; boss = null; bullets = []; ebullets = []; coinsE = []; heartsE = []; hazE = [];
}
function buildLevel(n) {
  clearLevel();
  LV = genLevel(n);
  const th = THEMES[(n - 1) % 3]; LV.th = th;
  scene.background = skyTex(th.sky); scene.fog = new T.Fog(th.fog, 28, 95);
  lvGroup = new T.Group(); scene.add(lvGroup);
  const topMat = new T.MeshLambertMaterial({ color: th.top }), dirtMat = new T.MeshLambertMaterial({ color: th.dirt });
  for (const g of LV.grounds) {
    const w = g.x1 - g.x0, cx = (g.x0 + g.x1) / 2;
    const nb = Math.ceil(w / 2);
    for (let i = 0; i < nb; i++) { const b = prop('p_' + th.block, 0.96); b.position.set(g.x0 + 1 + i * 2, g.top - 0.96, 0); lvGroup.add(b); }
    const front = new T.Mesh(boxGeo, dirtMat); front.scale.set(w, 14, 2); front.position.set(cx, g.top - 0.96 - 7, 0); lvGroup.add(front);
    const bt = new T.Mesh(boxGeo, topMat); bt.scale.set(w, 0.96, 13); bt.position.set(cx, g.top - 0.49, -7.5); lvGroup.add(bt);
    const bd = new T.Mesh(boxGeo, dirtMat); bd.scale.set(w, 14, 13); bd.position.set(cx, g.top - 0.97 - 7, -7.5); lvGroup.add(bd);
  }
  for (const p of LV.plats) {
    const w = p.x1 - p.x0, nb = Math.max(1, Math.round(w / 2));
    for (let i = 0; i < nb; i++) { const b = prop('p_' + th.low, 0.96); b.position.set(p.x0 + (w / nb) * (i + 0.5), p.top - 0.48, 0); b.scale.x = (w / nb) / 2; lvGroup.add(b); }
  }
  for (const d of LV.decor) {
    const key = d.k < 0.12 ? 'rocks' : (d.k < 0.2 && n % 3 !== 2 ? 'flowers' : th.trees[Math.floor(d.k * 10) % th.trees.length]);
    const o = prop('p_' + key, key === 'rocks' || key === 'flowers' ? 1.6 : d.s * 1.4); o.position.set(d.x, d.y - 0.02, d.z); o.rotation.y = d.k * 6; lvGroup.add(o);
  }
  for (const c of LV.coins) { const m = prop('p_coin-gold', 1.5); m.position.set(c.x, c.y - 0.3, 0); lvGroup.add(m); coinsE.push({ x: c.x, y: c.y, m, got: false, ph: c.x }); }
  for (const h of LV.hearts) { const m = prop('p_heart', 2.0); m.position.set(h.x, h.y - 0.3, 0); lvGroup.add(m); heartsE.push({ x: h.x, y: h.y, m, got: false }); }
  for (const h of LV.hazards) {
    const sp = h.type === 'spike';
    const m = prop(sp ? 'p_spike-block' : 'p_saw', sp ? 1.1 : 1.5);
    const cy = sp ? h.y + 0.05 : h.y + 0.62; m.position.set(h.x, sp ? h.y : cy, 0); lvGroup.add(m);
    hazE.push({ x: h.x, y: sp ? h.y + 0.55 : cy, r: sp ? 0.5 : 0.55, m, sp });
  }
  flagM = prop('p_flag', 3.2); flagM.position.set(LV.flagX, LV.flagY, 0); lvGroup.add(flagM);
  // خلفية: جبال وسحب
  bgGroup = new T.Group(); scene.add(bgGroup);
  const R = rng(n * 31 + 5);
  for (let i = 0; i < 26; i++) {
    const h = 14 + R() * 22, r = 9 + R() * 12;
    const c = new T.Mesh(new T.ConeGeometry(r, h, 5), new T.MeshBasicMaterial({ color: th.mtn[i % 2], fog: false }));
    c.position.set(-90 + i * 8 + R() * 6, h / 2 - 6, -58 - R() * 22); bgGroup.add(c);
  }
  for (let i = 0; i < 16; i++) {
    const c = new T.Mesh(sphereGeo, new T.MeshBasicMaterial({ color: n % 3 === 2 ? 0xffc9a8 : 0xffffff, transparent: true, opacity: 0.85, fog: false }));
    c.scale.set(7 + R() * 6, 2 + R() * 1.5, 2); c.position.set(-90 + i * 12 + R() * 8, 14 + R() * 10, -40 - R() * 10); bgGroup.add(c);
  }
  // وحوش
  for (const e of LV.enemies) spawnEnemy(e);
  if (LV.boss) spawnBoss();
  // لاعب
  P.x = 1; P.y = 0; P.vx = 0; P.vy = 0; P.dead = false; P.inv = 0; P.face = 1; P.combo = 0; P.safe = { x: 1, y: 0 };
  P.maxhp = 100 + 25 * upLv('hp'); P.hp = P.maxhp;
  run.coins = 0; run.score = 0; run.kills = 0; run.t = 0;
  camX = 4; camY = 3;
  buildPlayer(); equipGun();
  $('bossbar').classList.toggle('hidden', true);
  updateHUD(true);
}
const ENEMY_ANIMS = ['Idle_A', 'Idle_B', 'Walking_A', 'Walking_B', 'Walking_C', 'Running_A', 'Death_A', 'Throw', 'Hit_A'];
function spawnEnemy(d) {
  const def = ETYPES[d.type], n = LV.n;
  const hpf = 1 + 0.22 * (n - 1), spf = Math.min(1.7, 1 + 0.05 * (n - 1)), dmf = 1 + 0.12 * (n - 1);
  const e = { type: d.type, def, x: d.x, y: d.y, vx: 0, vy: 0, w: def.w, h: def.h, hp: Math.round(def.hp * hpf), maxhp: Math.round(def.hp * hpf), spd: def.spd * spf, dmg: Math.round(def.dmg * dmf), dir: Math.random() < 0.5 ? 1 : -1, a: d.a, b: d.b, face: 1, dead: false, deadT: 0, hitT: 0, atkCd: 0, shootCd: 1 + Math.random() * 2, onGround: false, acts: {}, cur: '', lockT: 0, g: new T.Group(), mixer: null };
  const base = M['sk_' + def.model];
  if (base) {
    const model = T.SkeletonUtils.clone(base.scene); model.scale.setScalar(0.8 * def.sc);
    model.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    e.model = new T.Group(); e.model.add(model); e.g.add(e.model);
    e.mixer = new T.AnimationMixer(model);
    for (const k of ENEMY_ANIMS) if (CL[k]) e.acts[k] = e.mixer.clipAction(CL[k]);
    e.mixer.update(Math.random() * 2);
  } else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0xdddddd })); b.scale.set(0.7, 1.6, 0.5); b.position.y = 0.8; e.model = new T.Group(); e.model.add(b); e.g.add(e.model); }
  e.baseScale = 1; e.g.position.set(e.x, e.y, 0); scene.add(e.g);
  playAnim(e, 'Idle_A');
  enemies.push(e);
}
function spawnBoss() {
  const b = Math.round(LV.n / 3), n = LV.n;
  const maxhp = Math.round(500 * (1 + 0.4 * (b - 1)) * (1 + 0.1 * (n - 3)));
  boss = { x: LV.bossSpawn.x, y: LV.bossSpawn.y + 0.5, vx: 0, vy: 0, w: 2.6, h: 1.5, hp: maxhp, maxhp, dmg: Math.round(22 * (1 + 0.12 * (n - 1))), face: -1, dead: false, deadT: 0, hitT: 0, atkCd: 0, jumpCd: 3, shootCd: 2, onGround: false, active: false, g: new T.Group(), a: LV.arenaX0 + 2, b: LV.arenaX0 + 30 };
  if (SPIDER) {
    const s = SPIDER.clone(true); s.scale.setScalar(3.5); boss.model = new T.Group(); boss.model.add(s); boss.g.add(boss.model);
  } else { const bx = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x552266 })); bx.scale.set(2.6, 1.2, 1.6); bx.position.y = 0.6; boss.model = new T.Group(); boss.model.add(bx); boss.g.add(boss.model); }
  boss.g.position.set(boss.x, boss.y, 0); scene.add(boss.g);
}

/* ------------------------------------------------------------------ الفيزياء */
function groundTopAt(x, y) { let best = -Infinity; for (const s of LV.solids) { if (x >= s.x0 && x <= s.x1 && s.top <= y + 0.6 && s.top > best) best = s.top; } return best; }
function moveBody(b, dt) {
  const hw = b.w / 2;
  const px = b.x; b.x += b.vx * dt; b.blockedX = false;
  for (const s of LV.solids) {
    if (!s.solid) continue;
    if (b.x + hw > s.x0 && b.x - hw < s.x1 && b.y < s.top - 0.08) {
      if (px + hw <= s.x0 + 0.05) { b.x = s.x0 - hw; b.blockedX = true; b.vx = 0; }
      else if (px - hw >= s.x1 - 0.05) { b.x = s.x1 + hw; b.blockedX = true; b.vx = 0; }
    }
  }
  const py = b.y; b.vy -= G * dt; b.y += b.vy * dt; b.onGround = false;
  if (b.vy <= 0) {
    for (const s of LV.solids) {
      if (b.x + hw * 0.8 > s.x0 && b.x - hw * 0.8 < s.x1 && py >= s.top - 0.02 && b.y <= s.top) { b.y = s.top; b.vy = 0; b.onGround = true; b.floor = s; }
    }
  }
}

/* ------------------------------------------------------------------ المؤثرات */
const parts = [];
for (let i = 0; i < 70; i++) { const m = new T.Mesh(boxGeo, new T.MeshBasicMaterial({ color: 0xffffff })); m.scale.setScalar(0.14); m.visible = false; scene.add(m); parts.push({ m, life: 0, vx: 0, vy: 0, vz: 0 }); }
let pIdx = 0;
function spark(x, y, col, n, sp) {
  for (let i = 0; i < n; i++) { const p = parts[pIdx++ % parts.length]; p.life = 0.35 + Math.random() * 0.3; p.vx = (Math.random() - 0.5) * sp; p.vy = Math.random() * sp * 0.8; p.vz = (Math.random() - 0.5) * sp * 0.5; p.m.material.color.setHex(col); p.m.position.set(x, y, 0); p.m.visible = true; }
}
const ftexts = [];
const tv = new T.Vector3();
function ftext(x, y, str, col) {
  if (ftexts.length > 24) { const o = ftexts.shift(); o.el.remove(); }
  const el = document.createElement('div'); el.className = 'ft'; el.textContent = str; el.style.color = col || '#fff'; $('fx').appendChild(el);
  ftexts.push({ el, x, y, t: 0 });
}
let toastT = 0, bannerT = 0;
function toast(s, ms) { const t = $('toast'); t.textContent = s; t.style.opacity = 1; toastT = (ms || 1800) / 1000; }
function banner(s, ms) { const t = $('banner'); t.textContent = s; t.style.opacity = 1; bannerT = (ms || 2200) / 1000; }

/* ------------------------------------------------------------------ القتال */
function addBullet(list, o) {
  const m = new T.Mesh(sphereGeo, basicMat(o.col)); m.scale.set(o.sz * (o.friendly ? 2.4 : 1.3), o.sz, o.sz); m.position.set(o.x, o.y, 0); scene.add(m);
  o.m = m; o.hit = []; list.push(o);
}
function curStats() {
  const w = WEAPONS[save.eq];
  return { w, dmg: w.dmg * (1 + 0.12 * upLv('dmg')), rate: w.rate / (1 + 0.08 * upLv('rate')), spd: BASE_RUN * (1 + 0.05 * upLv('spd')) };
}
function fire() {
  const s = curStats(), w = s.w;
  P.fireCd = s.rate; pl.lockT = 0.2;
  const mx = P.x + P.face * (0.3 + pl.muzzle), gy = pl.gun && isFinite(pl.gun.position.y) ? pl.gun.position.y : 1.05;
  const my = P.y + clamp(gy, 0.7, 1.4);
  for (let i = 0; i < w.pel; i++) {
    const off = w.pel > 1 ? (i - (w.pel - 1) / 2) * w.spr : (Math.random() - 0.5) * w.spr;
    addBullet(bullets, { x: mx, y: my, vx: P.face * w.spd * Math.cos(off), vy: w.spd * Math.sin(off), dmg: s.dmg, pier: w.pier, life: w.life, col: w.col, sz: w.sz, friendly: true });
  }
  spark(mx, my, w.col, 3, 4); sfx('shoot');
}
function hurtPlayer(d, srcX) {
  if (P.inv > 0 || P.dead || state !== 'play') return;
  P.hp -= d; P.inv = 1.0; P.vy = 8; P.vx = (P.x >= srcX ? 1 : -1) * 8; shake = 0.35; flash = 1; sfx('hurt');
  ftext(P.x, P.y + 2, '-' + d, '#ff5470'); spark(P.x, P.y + 1, 0xff3355, 8, 7);
  if (P.hp <= 0) { P.hp = 0; die(); }
}
function die() {
  P.dead = true; playAnim(pl, 'death', true); sfx('hurt');
  save.coins += 0; doSave();
  setTimeout(() => { if (state === 'play' && P.dead) { state = 'dead'; endRunSave(); $('overTxt').textContent = 'النقاط: ' + Math.floor(run.score) + '  |  فلوس المرحلة: ' + run.coins + '  |  قتلى: ' + run.kills; show('over'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('wbar').classList.add('hidden'); $('bossbar').classList.add('hidden'); } }, 1500);
}
function endRunSave() { if (run.score > save.best) save.best = Math.floor(run.score); doSave(); }
function gainCoins(n, x, y) { save.coins += n; run.coins += n; ftext(x, y, '+' + n, '#ffd24d'); sfx('coin'); spark(x, y, 0xffd24d, 4, 5); }
function addScore(p, x, y) {
  const mult = 1 + Math.min(3, Math.floor(P.combo / 3) * 0.5);
  const v = Math.round(p * mult * (1 + 0.1 * (LV.n - 1))); run.score += v;
}
function hitEnemy(e, dmg, dir) {
  if (e.dead) return;
  e.hp -= dmg; e.hitT = 0.12; e.vx += dir * 2.5; ftext(e.x, e.y + e.h + 0.2, String(Math.round(dmg)), '#fff'); spark(e.x, e.y + e.h * 0.6, 0xffffff, 4, 5); sfx('hit');
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; e.deadT = 0; P.combo++; P.comboT = 3; run.kills++;
  addScore(e.def.pts, e.x, e.y);
  gainCoins(e.def.coin + Math.floor(LV.n / 2), e.x, e.y + 1.4);
  if (P.combo >= 3 && P.combo % 3 === 0) ftext(P.x, P.y + 2.6, 'كومبو x' + (1 + Math.min(3, Math.floor(P.combo / 3) * 0.5)), '#7dffb0');
  playAnim(e, 'Death_A', true); sfx('kill'); spark(e.x, e.y + 1, 0xe8e8e8, 10, 7);
}
function hitBoss(dmg, dir) {
  if (!boss || boss.dead) return;
  boss.hp -= dmg; boss.hitT = 0.1; ftext(boss.x, boss.y + 2, String(Math.round(dmg)), '#fff'); spark(boss.x, boss.y + 0.8, 0xb06bff, 4, 5); sfx('hit');
  if (boss.hp <= 0) {
    boss.dead = true; boss.deadT = 0; run.kills++; addScore(500, boss.x, boss.y); gainCoins(150 + 30 * LV.n, boss.x, boss.y + 2);
    banner('هزمت العنكبوت العملاق!', 2600); toast('الطريق للعلم مفتوح', 2200); sfx('boss'); spark(boss.x, boss.y + 1, 0xb06bff, 30, 12); shake = 0.6;
    $('bossbar').classList.add('hidden');
  }
}

/* ------------------------------------------------------------------ تحديث العالم */
function updatePlayer(dt) {
  const s = curStats();
  if (P.dead) { P.vx *= 0.9; moveBody(P, dt); return; }
  P.inv = Math.max(0, P.inv - dt); P.fireCd -= dt; P.comboT -= dt; if (P.comboT <= 0) P.combo = 0;
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  const tgt = dir * s.spd, acc = P.onGround ? 60 : 38;
  if (P.inv > 0.7) { /* knockback */ } else P.vx += clamp(tgt - P.vx, -acc * dt, acc * dt);
  if (dir) P.face = dir;
  if (P.onGround) { P.coyote = 0.1; P.jumps = 0; } else P.coyote -= dt;
  if (inp.jump && !jumpHeld) P.buf = 0.12;
  P.buf -= dt;
  if (P.buf > 0) {
    if (P.coyote > 0) { P.vy = JUMP_V; P.coyote = 0; P.buf = 0; P.jumps = 1; sfx('jump'); spark(P.x, P.y, 0xffffff, 4, 3); }
    else if (upLv('dj') && P.jumps < 2 && !P.onGround) { P.vy = JUMP_V * 0.92; P.jumps = 2; P.buf = 0; sfx('jump'); spark(P.x, P.y, 0x88ddff, 8, 5); }
  }
  if (!inp.jump && jumpHeld && P.vy > 5) P.vy *= 0.55;
  jumpHeld = inp.jump;
  if (inp.fire && P.fireCd <= 0) fire();
  moveBody(P, dt);
  P.x = clamp(P.x, LV.minX, LV.maxX);
  if (P.onGround && P.floor && P.floor.solid) { P.safeT += dt; if (P.safeT > 0.4 && P.x > P.floor.x0 + 0.8 && P.x < P.floor.x1 - 0.8) { P.safe.x = P.x; P.safe.y = P.floor.top; } } else P.safeT = 0;
  if (P.y < -9) { // سقوط
    hurtPlayerForce(Math.round(P.maxhp * 0.2));
    if (!P.dead) { P.x = P.safe.x; P.y = P.safe.y + 0.1; P.vx = 0; P.vy = 0; P.inv = 1.5; }
  }
  // عملات
  const rad = 0.9 + 0.5 * upLv('mag');
  for (const c of coinsE) { if (c.got) continue; const dx = c.x - P.x, dy = c.y - (P.y + 0.9); const d = Math.hypot(dx, dy); if (d < rad + 2.5 * (upLv('mag') > 0 ? 1 : 0) && upLv('mag') > 0 && d > 0.5) { c.x -= dx / d * 9 * dt; c.y -= dy / d * 9 * dt; } if (d < 0.9) { c.got = true; c.m.visible = false; gainCoins(1, c.x, c.y + 0.4); run.score += 5; } }
  for (const h of heartsE) { if (h.got) continue; if (Math.hypot(h.x - P.x, h.y - (P.y + 0.9)) < 1.0) { h.got = true; h.m.visible = false; const add = Math.round(P.maxhp * 0.3); P.hp = Math.min(P.maxhp, P.hp + add); ftext(P.x, P.y + 2, '+' + add + ' صحة', '#7dffb0'); sfx('buy'); spark(h.x, h.y, 0xff5470, 8, 5); } }
  for (const z of hazE) { if (Math.abs(z.x - P.x) < z.r + P.w * 0.4 && Math.abs(z.y - (P.y + 0.85)) < z.r + 0.75) hurtPlayer(15 + LV.n * 2, z.x); }
  // العلم
  if (Math.abs(LV.flagX - P.x) < 1.2) { if (boss && !boss.dead) { if (toastT <= 0) toast('اقتل العنكبوت الأول!', 1500); } else winLevel(); }
  if (boss && !boss.active && P.x > LV.arenaX0 - 6) { boss.active = true; banner('العنكبوت العملاق!', 2200); sfx('boss'); $('bossbar').classList.remove('hidden'); }
}
function hurtPlayerForce(d) { P.inv = 0; hurtPlayer(d, P.x); }

function updateEnemy(e, dt) {
  if (e.dead) { e.deadT += dt; if (e.deadT > 1.6) { scene.remove(e.g); e.gone = true; } return; }
  e.hitT = Math.max(0, e.hitT - dt); e.atkCd -= dt; e.shootCd -= dt; e.lockT -= dt;
  const dx = P.x - e.x, dist = Math.abs(dx), ady = Math.abs(P.y - e.y);
  const aggro = !P.dead && dist < e.def.aggro && ady < 3.6;
  let want = 0;
  if (e.def.ranged) {
    if (aggro) { e.face = dx > 0 ? 1 : -1; if (dist < 6) want = -e.face; else if (dist > 9.5) want = e.face; if (e.shootCd <= 0 && dist < 13) { e.shootCd = Math.max(1.3, 2.6 - LV.n * 0.1); playAnim(e, 'Throw', true); e.lockT = 0.7; addBullet(ebullets, { x: e.x + e.face * 0.5, y: e.y + 1.1, vx: e.face * 8, vy: 0, dmg: e.dmg, life: 2.2, col: 0xc66bff, sz: 0.32, friendly: false }); } }
    else want = e.dir;
  } else if (aggro) { want = dx > 0 ? 1 : -1; e.face = want; if (dist < 0.5) want = 0; }
  else want = e.dir;
  if (want !== 0 && !(aggro && !e.def.ranged)) { /* دورية */ if ((e.x <= e.a && want < 0) || (e.x >= e.b && want > 0)) { e.dir = -e.dir; want = 0; } }
  if (want) { const ahead = groundTopAt(e.x + want * 0.7, e.y + 0.3); if (ahead === -Infinity || ahead < e.y - 2.2) { if (aggro && !e.def.ranged) want = 0; else { e.dir = -e.dir; want = 0; } } }
  if (want && !aggro) e.face = want;
  const sp = e.spd * (aggro && !e.def.ranged ? 1.35 : 1);
  if (e.lockT <= 0 || !e.def.ranged) e.vx += clamp(want * sp - e.vx, -30 * dt, 30 * dt);
  if (e.blockedX && e.onGround && e.def.hop) e.vy = 11;
  if (e.blockedX && e.onGround && aggro) e.vy = 11.5;
  moveBody(e, dt);
  if (e.y < -10) { e.dead = true; e.gone = true; scene.remove(e.g); return; }
  if (e.lockT <= 0) playAnim(e, Math.abs(e.vx) > 0.4 ? e.def.move : (e.def.ranged ? 'Idle_B' : 'Idle_A'));
  if (!P.dead && e.atkCd <= 0 && Math.abs(P.x - e.x) < (e.w + P.w) / 2 + 0.1 && P.y < e.y + e.h && P.y + P.h > e.y) { e.atkCd = 0.9; hurtPlayer(e.dmg, e.x); }
}
function updateBoss(dt) {
  const b = boss; if (!b) return;
  if (b.dead) { b.deadT += dt; b.g.rotation.z = Math.min(3.1, b.deadT * 3); b.g.position.y = b.y - b.deadT * 0.4; if (b.deadT > 2) { scene.remove(b.g); boss.gone = true; } return; }
  b.hitT = Math.max(0, b.hitT - dt); b.atkCd -= dt;
  if (!b.active) { b.g.position.set(b.x, b.y, 0); return; }
  b.jumpCd -= dt; b.shootCd -= dt;
  const dx = P.x - b.x, dist = Math.abs(dx); b.face = dx > 0 ? 1 : -1;
  const sp = 2.6 + LV.n * 0.12;
  if (b.onGround) { b.vx += clamp((dist > 2.2 ? b.face * sp : 0) - b.vx, -25 * dt, 25 * dt); }
  if (b.jumpCd <= 0 && b.onGround && !P.dead) { b.vy = 15; b.vx = b.face * clamp(dist * 0.9, 3, 9); b.jumpCd = Math.max(1.8, 3.4 - LV.n * 0.08); }
  if (b.shootCd <= 0 && !P.dead) {
    b.shootCd = Math.max(1.4, 2.6 - LV.n * 0.08);
    const n = LV.n >= 6 ? 5 : 3;
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.22; addBullet(ebullets, { x: b.x + b.face * 1.2, y: b.y + 1.0, vx: b.face * 8.5 * Math.cos(a), vy: 8.5 * Math.sin(a) + 1.5, dmg: Math.round(b.dmg * 0.6), life: 2.4, col: 0x7dff3d, sz: 0.34, friendly: false }); }
    sfx('boss');
  }
  const was = b.onGround; moveBody(b, dt);
  if (b.x < b.a) { b.x = b.a; b.vx = Math.abs(b.vx); } if (b.x > b.b) { b.x = b.b; b.vx = -Math.abs(b.vx); }
  if (!was && b.onGround) { shake = Math.max(shake, 0.3); spark(b.x, b.y, 0xcccccc, 8, 6); if (Math.abs(P.x - b.x) < 2.6 && P.y < b.y + 0.6) hurtPlayer(Math.round(b.dmg * 0.8), b.x); }
  if (!P.dead && b.atkCd <= 0 && Math.abs(P.x - b.x) < (b.w + P.w) / 2 && P.y < b.y + b.h && P.y + P.h > b.y) { b.atkCd = 0.9; hurtPlayer(b.dmg, b.x); }
  $('bossFill').style.width = Math.max(0, b.hp / b.maxhp * 100) + '%';
}
function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; let rm = b.life <= 0;
    if (!rm) for (const s of LV.solids) if (s.solid && b.x > s.x0 && b.x < s.x1 && b.y < s.top && b.y > s.bottom) { rm = true; spark(b.x, b.y, b.col, 3, 4); break; }
    if (!rm) for (const e of enemies) {
      if (e.dead || e.gone || b.hit.indexOf(e) >= 0) continue;
      if (Math.abs(b.x - e.x) < e.w / 2 + b.sz * 0.6 && b.y > e.y - 0.1 && b.y < e.y + e.h + 0.1) { b.hit.push(e); hitEnemy(e, b.dmg, Math.sign(b.vx)); if (b.pier-- <= 0) { rm = true; break; } }
    }
    if (!rm && boss && boss.active && !boss.dead && b.hit.indexOf(boss) < 0 && Math.abs(b.x - boss.x) < boss.w / 2 + b.sz * 0.6 && b.y > boss.y - 0.1 && b.y < boss.y + boss.h + 0.2) { b.hit.push(boss); hitBoss(b.dmg, Math.sign(b.vx)); if (b.pier-- <= 0) rm = true; }
    if (rm) { scene.remove(b.m); bullets.splice(i, 1); } else b.m.position.set(b.x, b.y, 0);
  }
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.vy !== 0) b.vy -= 4 * dt; let rm = b.life <= 0;
    if (!rm) for (const s of LV.solids) if (s.solid && b.x > s.x0 && b.x < s.x1 && b.y < s.top && b.y > s.bottom) { rm = true; break; }
    if (!rm && !P.dead && Math.abs(b.x - P.x) < P.w / 2 + b.sz * 0.5 && b.y > P.y && b.y < P.y + P.h) { hurtPlayer(b.dmg, b.x); rm = true; spark(b.x, b.y, b.col, 6, 6); }
    if (rm) { scene.remove(b.m); ebullets.splice(i, 1); } else b.m.position.set(b.x, b.y, 0);
  }
}

/* ------------------------------------------------------------------ الفوز */
function winLevel() {
  if (state !== 'play') return; state = 'win';
  const bonus = 40 + 20 * LV.n; save.coins += bonus; run.coins += bonus; run.score += 500 * LV.n + P.hp * 5;
  if (LV.n >= save.unlocked) save.unlocked = LV.n + 1; endRunSave(); sfx('win');
  $('winTxt').textContent = 'النقاط: ' + Math.floor(run.score) + '  |  فلوس: ' + run.coins + ' (مكافأة +' + bonus + ')  |  قتلى: ' + run.kills;
  playAnim(pl, 'idle');
  setTimeout(() => { if (state === 'win') { show('win'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('wbar').classList.add('hidden'); $('bossbar').classList.add('hidden'); } }, 900);
}

/* ------------------------------------------------------------------ الواجهة */
const thumbs = {};
function buildWeaponBar() {
  const w = $('wbar'); w.innerHTML = '';
  WEAPONS.forEach((x, i) => {
    const d = document.createElement('div'); const own = save.owned.indexOf(i) >= 0;
    d.className = 'slot' + (save.eq === i ? ' sel' : '') + (own ? '' : ' lock');
    d.innerHTML = (thumbs[i] ? '<img src="' + thumbs[i] + '">' : '<span>' + x.name + '</span>') + '<b>' + (i + 1) + '</b>';
    const sel = e => { e.preventDefault(); e.stopPropagation(); selectWeapon(i); };
    d.addEventListener('pointerdown', sel); w.appendChild(d);
  });
}
function selectWeapon(i) {
  if (save.owned.indexOf(i) < 0) { toast('السلاح مقفول، اشتريه من المتجر', 1500); return; }
  if (save.eq === i && pl.gunKey === i) return;
  save.eq = i; pl.gunKey = i; doSave(); equipGun();
}
let hudC = {};
function setTxt(id, v) { if (hudC[id] !== v) { hudC[id] = v; $(id).textContent = v; } }
function updateHUD(force) {
  if (force) hudC = {};
  setTxt('coinTxt', String(save.coins)); setTxt('lvTxt', 'المرحلة ' + (LV ? LV.n : 1) + (LV && LV.boss ? ' (زعيم)' : '')); setTxt('scTxt', 'النقاط ' + Math.floor(run.score) + (P.combo >= 3 ? '  x' + (1 + Math.min(3, Math.floor(P.combo / 3) * 0.5)) : ''));
  $('hpFill').style.width = (P.hp / P.maxhp * 100) + '%'; setTxt('hpTxt', Math.ceil(P.hp) + ' / ' + P.maxhp);
}
function show(id) { for (const s of ['menu', 'shop', 'pause', 'over', 'win']) $(s).classList.toggle('hidden', s !== id); }
function hideAll() { show('none'); }
function openMenu() {
  state = 'menu'; show('menu'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('wbar').classList.add('hidden'); $('bossbar').classList.add('hidden');
  curLevelNum = clamp(curLevelNum, 1, save.unlocked); refreshMenu();
  if (!LV || LV.n !== curLevelNum || true) buildLevel(curLevelNum);
}
function refreshMenu() { $('mCoins').textContent = save.coins; $('mBest').textContent = save.best; $('lvName').textContent = 'المرحلة ' + curLevelNum + (curLevelNum % 3 === 0 ? ' (زعيم)' : ''); $('lvPrev').disabled = curLevelNum <= 1; $('lvNext').disabled = curLevelNum >= save.unlocked; }
function startPlay() {
  buildLevel(curLevelNum); P.inv = 1.0; state = 'play'; hideAll(); $('hud').classList.remove('hidden'); $('touch').classList.remove('hidden'); $('wbar').classList.remove('hidden');
  buildWeaponBar(); banner('المرحلة ' + curLevelNum + ' - ' + LV.th.name, 2000); if (LV.boss) toast('في آخر المرحلة زعيم العنكبوت', 2400);
  try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
}
let shopTab = 'w';
function openShop(from) { shopFrom = from; state = 'shop'; show('shop'); renderShop(); }
function renderShop() {
  $('sCoins').textContent = save.coins; const L = $('shopList'); L.innerHTML = '';
  document.querySelectorAll('.tabs .btn').forEach(b => b.classList.toggle('act', b.dataset.t === shopTab));
  const card = (img, title, desc, btnTxt, btnCls, dis, fn, bar) => {
    const c = document.createElement('div'); c.className = 'card';
    c.innerHTML = (img ? '<img src="' + img + '">' : '') + '<div class="t"><b>' + title + '</b><div>' + desc + '</div>' + (bar !== undefined ? '<div class="pbar"><i style="width:' + bar + '%"></i></div>' : '') + '</div>';
    const b = document.createElement('button'); b.className = 'btn ' + btnCls; b.textContent = btnTxt; b.disabled = dis; b.addEventListener('click', fn); c.appendChild(b); L.appendChild(c);
  };
  if (shopTab === 'w') WEAPONS.forEach((w, i) => {
    const own = save.owned.indexOf(i) >= 0, eq = save.eq === i;
    const desc = 'ضرر ' + w.dmg + (w.pel > 1 ? ' x' + w.pel : '') + ' | ' + (1 / w.rate).toFixed(1) + ' طلقة/ث' + (w.pier ? ' | يخترق ' + w.pier : '');
    card(thumbs[i], w.name, desc, eq ? 'مُجهّز' : own ? 'استخدم' : w.price + ' 💰', own ? 'g' : 'o', eq || (!own && save.coins < w.price), () => {
      if (own) { save.eq = i; } else { save.coins -= w.price; save.owned.push(i); save.eq = i; sfx('buy'); }
      doSave(); equipGunSafe(); renderShop();
    });
  });
  if (shopTab === 'u') UPS.forEach(u => {
    const lv = upLv(u.k), maxed = lv >= u.max, cost = Math.round(u.base * Math.pow(u.mul, lv));
    card(null, u.name + ' (' + lv + '/' + u.max + ')', u.desc, maxed ? 'مكتمل' : cost + ' 💰', 'o', maxed || save.coins < cost, () => { save.coins -= cost; save.up[u.k] = lv + 1; sfx('buy'); doSave(); renderShop(); }, Math.round(lv / u.max * 100));
  });
  if (shopTab === 's') SKINS.forEach((s, i) => {
    const eq = save.skin === i;
    card(ASSETS['skin_' + s.k] ? 'data:image/png;base64,' + ASSETS['skin_' + s.k] : null, s.name, 'شكل الشخصية', eq ? 'مُجهّز' : 'استخدم', 'g', eq, () => { save.skin = i; doSave(); renderShop(); });
  });
}
function equipGunSafe() { if (pl.gun) { pl.gunKey = save.eq; equipGun(); } }
function pauseGame() { if (state !== 'play') return; state = 'pause'; show('pause'); }
function resumeGame() { if (state !== 'pause') return; state = 'play'; hideAll(); }

/* ------------------------------------------------------------------ الإدخال */
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyJ: 'fire', KeyK: 'fire', KeyX: 'fire' };
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (k) { inp[k] = true; e.preventDefault(); }
  if (/^Digit[1-7]$/.test(e.code) && state === 'play') selectWeapon(+e.code.slice(5) - 1);
  if (e.code === 'KeyP' || e.code === 'Escape') { state === 'play' ? pauseGame() : resumeGame(); }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) inp[k] = false; });
const BTN = { bL: 'left', bR: 'right', bJ: 'jump', bF: 'fire' };
function touchSync(e) {
  const on = { left: false, right: false, jump: false, fire: false };
  let any = false;
  for (const t of e.touches) { const el = document.elementFromPoint(t.clientX, t.clientY); const b = el && el.closest && el.closest('.tb'); if (b) { on[BTN[b.id]] = true; any = true; } }
  if (state === 'play' && (any || e.type === 'touchend' || e.type === 'touchcancel')) {
    for (const k in on) { inp[k] = on[k]; }
    for (const id in BTN) $(id).classList.toggle('on', on[BTN[id]]);
  }
  if (any && e.cancelable) e.preventDefault();
}
['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t => document.addEventListener(t, touchSync, { passive: false }));
for (const id in BTN) {
  const el = $(id), k = BTN[id];
  el.addEventListener('mousedown', () => { inp[k] = true; el.classList.add('on'); });
  addEventListener('mouseup', () => { inp[k] = false; el.classList.remove('on'); });
}
$('bPause').addEventListener('click', pauseGame);
$('bMute').addEventListener('click', () => { save.mute = !save.mute; $('bMute').textContent = save.mute ? '🔇' : '🔊'; doSave(); });
$('bPlay').addEventListener('click', () => { sfx('buy'); startPlay(); });
$('bShop').addEventListener('click', () => openShop('menu'));
$('lvPrev').addEventListener('click', () => { curLevelNum = Math.max(1, curLevelNum - 1); refreshMenu(); buildLevel(curLevelNum); });
$('lvNext').addEventListener('click', () => { curLevelNum = Math.min(save.unlocked, curLevelNum + 1); refreshMenu(); buildLevel(curLevelNum); });
$('bReset').addEventListener('click', () => { if (confirm('تمسح كل التقدم والفلوس؟')) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} save = { coins: 0, best: 0, unlocked: 1, owned: [0], eq: 0, up: {}, skin: 0, mute: false }; curLevelNum = 1; openMenu(); } });
document.querySelectorAll('.tabs .btn').forEach(b => b.addEventListener('click', () => { shopTab = b.dataset.t; renderShop(); }));
$('shopBack').addEventListener('click', () => { if (shopFrom === 'menu') openMenu(); else if (shopFrom === 'pause') { state = 'pause'; show('pause'); } else if (shopFrom === 'over') { state = 'dead'; show('over'); } else if (shopFrom === 'win') { state = 'win'; show('win'); } if (pl.gun) { pl.gunKey = -1; equipGun(); } });
$('pResume').addEventListener('click', resumeGame);
$('pShop').addEventListener('click', () => openShop('pause'));
$('pMenu').addEventListener('click', openMenu);
$('oRetry').addEventListener('click', startPlay);
$('oShop').addEventListener('click', () => openShop('over'));
$('oMenu').addEventListener('click', openMenu);
$('wNext').addEventListener('click', () => { curLevelNum = LV.n + 1; startPlay(); });
$('wShop').addEventListener('click', () => openShop('win'));
$('wMenu').addEventListener('click', () => { curLevelNum = Math.min(LV.n + 1, save.unlocked); openMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

/* ------------------------------------------------------------------ الحلقة */
let last = 0, tAll = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts; tAll += dt;
  step(dt); renderer.render(scene, camera);
}
function step(dt) {
  if (!LV || !pl.root) return;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').style.opacity = 0; }
  flash = Math.max(0, flash - dt * 2.5); $('dmgflash').style.opacity = flash;
  if (state === 'play') {
    run.t += dt;
    updatePlayer(dt);
    for (const e of enemies) if (Math.abs(e.x - P.x) < 40 || e.dead) { updateEnemy(e, dt); }
    enemies = enemies.filter(e => !e.gone);
    updateBoss(dt);
    updateBullets(dt);
    updateHUD(false);
  } else if (state === 'menu') { P.vx = 0; }
  // رسم اللاعب
  const moving = Math.abs(P.vx) > 0.6;
  if (!P.dead) { if (pl.lockT > 0) pl.lockT -= dt; if (!P.onGround) playAnim(pl, 'jump'); else if (pl.lockT > 0 && pl.acts.shoot) playAnim(pl, 'shoot'); else playAnim(pl, moving ? 'run' : 'idle'); }
  if (pl.mixer) pl.mixer.update(state === 'pause' || state === 'shop' ? 0 : dt);
  pl.root.position.set(P.x, P.y, 0);
  pl.model.rotation.y = P.face > 0 ? Math.PI / 2 : -Math.PI / 2;
  pl.root.visible = !(state === 'play' && P.inv > 0 && Math.floor(tAll * 14) % 2 === 0 && !P.dead);
  if (pl.gun) {
    let hy = 1.05;
    if (pl.hand) { pl.hand.getWorldPosition(tv); pl.root.worldToLocal(tv); if (isFinite(tv.y)) hy = tv.y; }
    const ty = clamp(hy, 0.75, 1.3);
    pl.gun.position.set(P.face * (0.12 + pl.muzzle * 0.4), lerp(pl.gun.position.y || ty, ty, 0.35), 0);
    pl.gun.rotation.y = P.face > 0 ? Math.PI / 2 : -Math.PI / 2; pl.gun.visible = !P.dead;
  }
  // وحوش
  for (const e of enemies) {
    if (e.mixer && Math.abs(e.x - camX) < 24) e.mixer.update((state === 'play' || state === 'menu' || state === 'dead' || state === 'win') ? dt : 0);
    e.g.position.set(e.x, e.dead ? e.y - Math.max(0, e.deadT - 1.0) * 1.2 : e.y, 0);
    e.model.rotation.y = e.face > 0 ? Math.PI / 2 : -Math.PI / 2;
    e.model.scale.setScalar(1 + e.hitT * 1.5);
  }
  if (boss && !boss.gone) {
    if (!boss.dead) { boss.g.position.set(boss.x, boss.y + 0.05 + Math.sin(tAll * 9) * 0.04 * (boss.onGround ? 1 : 0), 0); boss.g.rotation.z = Math.sin(tAll * 7) * 0.03; }
    boss.model.rotation.y = boss.face > 0 ? Math.PI / 2 : -Math.PI / 2; boss.model.scale.setScalar(1 + boss.hitT * 1.2);
  }
  // عناصر
  for (const c of coinsE) if (!c.got) { c.m.rotation.y = tAll * 3 + c.ph; c.m.position.set(c.x, c.y - 0.3 + Math.sin(tAll * 4 + c.ph) * 0.07, 0); }
  for (const h of heartsE) if (!h.got) { h.m.rotation.y = tAll * 2; h.m.position.y = h.y - 0.3 + Math.sin(tAll * 3) * 0.1; }
  for (const z of hazE) if (!z.sp) z.m.rotation.z = -tAll * 8;
  if (flagM) flagM.rotation.y = Math.sin(tAll * 2) * 0.2;
  // جزيئات
  for (const p of parts) if (p.life > 0) { p.life -= dt; p.vy -= 14 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; if (p.life <= 0) p.m.visible = false; }
  // نصوص عائمة
  for (let i = ftexts.length - 1; i >= 0; i--) { const f = ftexts[i]; f.t += dt; f.y += 1.4 * dt; if (f.t > 0.9) { f.el.remove(); ftexts.splice(i, 1); continue; } tv.set(f.x, f.y, 0).project(camera); f.el.style.left = ((tv.x * 0.5 + 0.5) * innerWidth) + 'px'; f.el.style.top = ((-tv.y * 0.5 + 0.5) * innerHeight) + 'px'; f.el.style.opacity = 1 - f.t / 0.9; }
  // الكاميرا
  let tx, ty;
  if (state === 'menu') { tx = 6 + Math.sin(tAll * 0.3) * 3; ty = 3.4; } else { tx = clamp(P.x + P.face * 2.2, LV.minX + 5, LV.maxX - 5); ty = Math.max(3.0, P.y + 2.3); }
  camX = lerp(camX, tx, Math.min(1, dt * 4)); camY = lerp(camY, ty, Math.min(1, dt * 3));
  shake = Math.max(0, shake - dt); const sh = shake * 0.5;
  camera.position.set(camX + (Math.random() - 0.5) * sh, camY + 1.2 + (Math.random() - 0.5) * sh, 13.5); camera.lookAt(camX, camY - 0.5, 0);
  if (bgGroup) { bgGroup.position.x = camX * 0.9; }
  sun.position.set(camX - 6, 12, 9); sun.target.position.set(camX, 0, 0); sun.target.updateMatrixWorld();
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

/* ------------------------------------------------------------------ التحميل */
const SKIN_TEX = {}; let SPIDER = null;
async function loadAll() {
  const keys = ['char', 'a_idle', 'a_run', 'a_jump', 'a_shoot', 'a_death', 'sk_Minion', 'sk_Warrior', 'sk_Rogue', 'sk_Mage', 'kk_gen', 'kk_move']
    .concat(WEAPONS.map(w => 'bl_' + w.k))
    .concat(['block-grass-large', 'block-grass-low-large', 'block-snow-large', 'block-snow-low-large', 'coin-gold', 'flag', 'saw', 'heart', 'spike-block', 'tree-pine', 'tree', 'tree-pine-snow', 'rocks', 'flowers'].map(k => 'p_' + k));
  let done = 0;
  for (const k of keys) {
    try { if (!ASSETS[k]) throw new Error('missing ' + k); M[k] = await parseGLB(k); } catch (e) { showErr('load ' + k + ': ' + (e && e.message || e)); }
    done++; $('lfill').style.width = (done / (keys.length + 3) * 100) + '%';
    if (done % 4 === 0) await new Promise(r => setTimeout(r, 0));
  }
  for (const g of ['kk_gen', 'kk_move']) if (M[g]) for (const a of M[g].animations) CL[a.name] = a;
  // جلود الشخصية
  await Promise.all(SKINS.map((s, i) => new Promise(res => { try { new T.TextureLoader().load('data:image/png;base64,' + ASSETS['skin_' + s.k], t => { t.flipY = false; t.encoding = T.sRGBEncoding; SKIN_TEX[i] = t; res(); }, undefined, () => res()); } catch (e) { res(); } })));
  // العنكبوت
  try {
    const obj = new T.OBJLoader().parse(atob(ASSETS.spider_obj));
    const tex = await new Promise(res => new T.TextureLoader().load('data:image/jpeg;base64,' + ASSETS.spider_tex, t => { t.encoding = T.sRGBEncoding; res(t); }, undefined, () => res(null)));
    obj.traverse(o => { if (o.isMesh) { o.material = new T.MeshStandardMaterial({ map: tex, color: tex ? 0xffffff : 0x442255, roughness: 0.7, metalness: 0.1 }); o.frustumCulled = false; } });
    SPIDER = obj;
  } catch (e) { showErr('spider: ' + (e && e.message || e)); }
  $('lfill').style.width = '100%';
  makeThumbs();
}
async function init() {
  try {
    await loadAll();
  } catch (e) { showErr('init: ' + (e && e.message || e)); }
  $('bMute').textContent = save.mute ? '🔇' : '🔊';
  $('loading').classList.add('hidden');
  state = 'menu'; openMenu();
  requestAnimationFrame(loop);
}
window.__game = { genLevel, P, run, save, get state() { return state; }, get LV() { return LV; }, get enemies() { return enemies; }, get boss() { return boss; }, inp, step, startPlay, WEAPONS, winLevel, hitBoss, setLevel: n => { curLevelNum = n; } };
init();
})();
