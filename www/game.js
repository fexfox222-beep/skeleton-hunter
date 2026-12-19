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
];
const UPS = [
  { k: 'hp',   name: 'الصحة',            desc: '+25 صحة لكل مستوى',          max: 8,  base: 100, mul: 1.55 },
  { k: 'dmg',  name: 'قوة الضرر',        desc: '+12% ضرر لكل مستوى',          max: 10, base: 120, mul: 1.5 },
  { k: 'spd',  name: 'سرعة الجري',       desc: '+5% سرعة لكل مستوى',          max: 6,  base: 150, mul: 1.5 },
  { k: 'rate', name: 'سرعة الإطلاق',     desc: '+8% أسرع لكل مستوى',          max: 8,  base: 160, mul: 1.5 },
  { k: 'mag',  name: 'مغناطيس الفلوس',   desc: 'يسحب الفلوس من مسافة أبعد',   max: 5,  base: 120, mul: 1.6 },
  { k: 'nova', name: 'قوة الانفجار',     desc: '+25% ضرر ومدى للانفجار',      max: 6,  base: 200, mul: 1.5 },
];
const SKINS = [
  { k: 'human-masculine', name: 'البطل' }, { k: 'human-feminine', name: 'البطلة' },
  { k: 'zombie-masculine', name: 'الزومبي' }, { k: 'shadow-creature', name: 'كائن الظل' },
];
const ETYPES = {
  minion:  { model: 'Minion',  hp: 30, spd: 2.6, dmg: 10, coin: 4,  pts: 10, r: 0.5,  sc: 0.95, move: 'Walking_A' },
  rogue:   { model: 'Rogue',   hp: 22, spd: 4.9, dmg: 12, coin: 6,  pts: 15, r: 0.5,  sc: 0.95, move: 'Running_A' },
  warrior: { model: 'Warrior', hp: 95, spd: 2.5, dmg: 20, coin: 12, pts: 30, r: 0.7,  sc: 1.15, move: 'Walking_B' },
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
const DEF_SAVE = () => ({ coins: 0, best: 0, unlocked: 1, owned: [0], eq: 0, up: {}, skin: 0, mute: false, auto: true });
let save = DEF_SAVE();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) save = Object.assign(save, s); } catch (e) {}
if (!save.up) save.up = {}; if (!save.owned || !save.owned.length) save.owned = [0];
function doSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
const upLv = k => save.up[k] || 0;

/* ------------------------------------------------------------------ الصوت */
let AC = null;
function sfx(t) {
  if (save.mute) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const P = { shoot: [620, 200, .08, 'square', .03], coin: [900, 1500, .1, 'sine', .05], hurt: [220, 60, .25, 'sawtooth', .1], kill: [320, 70, .22, 'triangle', .08], dash: [300, 700, .15, 'sine', .06], boss: [100, 45, .6, 'sawtooth', .12], win: [500, 1100, .6, 'triangle', .1], buy: [700, 1500, .2, 'sine', .09], hit: [260, 140, .05, 'square', .025], nova: [160, 40, .5, 'sawtooth', .12] }[t];
    if (!P) return;
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
    o.type = P[3]; o.frequency.setValueAtTime(P[0], n); o.frequency.exponentialRampToValueAtTime(P[1], n + P[2]);
    g.gain.setValueAtTime(P[4], n); g.gain.exponentialRampToValueAtTime(0.0005, n + P[2]);
    o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + P[2] + 0.02);
  } catch (e) {}
}

/* ------------------------------------------------------------------ مولد المراحل */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genLevel(n) {
  const R = rng(n * 7919 + 13);
  const boss = n % 3 === 0;
  const half = 24 + Math.min(10, n);
  const total = Math.min(80, 10 + 5 * n), aliveCap = Math.min(26, 7 + 2 * n);
  const types = ['minion']; if (n >= 2) types.push('rogue', 'mage'); if (n >= 3) types.push('warrior'); if (n >= 5) types.push('warrior', 'rogue', 'mage');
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
renderer.outputEncoding = T.sRGBEncoding;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(40, 16 / 9, 0.1, 300);
scene.add(new T.HemisphereLight(0xffffff, 0x8899aa, 1.0));
const sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(-8, 16, 6); scene.add(sun); scene.add(sun.target);
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const matCache = {};
const basicMat = c => matCache[c] || (matCache[c] = new T.MeshBasicMaterial({ color: c }));
const sphereGeo = new T.SphereGeometry(0.5, 10, 8), boxGeo = new T.BoxGeometry(1, 1, 1), planeGeo = new T.PlaneGeometry(1, 1);
const ringGeo = new T.RingGeometry(0.92, 1, 48); ringGeo.rotateX(-PI / 2);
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
const P = { x: 0, z: 0, vx: 0, vz: 0, kx: 0, kz: 0, fx: 0, fz: 1, hp: 100, maxhp: 100, inv: 0, dead: false, fireCd: 0, dashT: 0, dashCd: 0, novaCd: 0, combo: 0, comboT: 0, shootT: 0, dvx: 0, dvz: 0 };
const run = { coins: 0, score: 0, kills: 0, t: 0, spawned: 0 };
let enemies = [], boss = null, bullets = [], ebullets = [], pickups = [], rings = [], target = null, spawnT = 0;
let shake = 0, camX = 0, camZ = 0, flash = 0, tAll = 0;
const inp = { mx: 0, mz: 0, fire: false, kx: 0, kz: 0 };
const pl = { root: null, model: null, mixer: null, acts: {}, cur: '', gun: null, muzzle: 1, hand: null };
const SKIN_TEX = {}; let SPIDER = null;
let ringP = null, ringT = null;

function playAnim(o, name, once) {
  if (!o.acts[name]) return; if (o.cur === name && !once) return;
  const a = o.acts[name], prev = o.acts[o.cur];
  a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!once; a.enabled = true; a.fadeIn(0.12).play();
  if (prev && prev !== a) prev.fadeOut(0.12); o.cur = name;
}

/* ------------------------------------------------------------------ اللاعب */
function buildPlayer() {
  if (pl.root) { scene.remove(pl.root); scene.remove(pl.gun); }
  pl.root = new T.Group(); pl.acts = {}; pl.cur = ''; pl.mixer = null; pl.hand = null;
  const base = M.char;
  if (base) {
    const model = T.SkeletonUtils.clone(base.scene); model.scale.setScalar(0.52);
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (SKIN_TEX[save.skin]) { o.material = o.material.clone(); o.material.map = SKIN_TEX[save.skin]; o.material.needsUpdate = true; } } });
    pl.model = new T.Group(); pl.model.add(model); pl.root.add(pl.model);
    pl.mixer = new T.AnimationMixer(model);
    for (const k of ['idle', 'run', 'shoot', 'death']) { const gl = M['a_' + k]; if (gl) { const c = pickClip(gl); if (c) pl.acts[k] = pl.mixer.clipAction(c); } }
  } else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x3d7bff })); b.scale.set(0.7, 1.7, 0.5); b.position.y = 0.85; pl.model = new T.Group(); pl.model.add(b); pl.root.add(pl.model); }
  pl.gun = new T.Group(); scene.add(pl.gun); scene.add(pl.root);
  if (!ringP) { ringP = mkRing(0x55ddff, 0.9); ringP.scale.setScalar(0.75); ringT = mkRing(0xff3355, 0.9); ringT.scale.setScalar(0.9); scene.add(ringP); scene.add(ringT); }
  playAnim(pl, 'idle');
}
function equipGun() {
  const w = WEAPONS[save.eq]; if (!pl.gun) return;
  while (pl.gun.children.length) pl.gun.remove(pl.gun.children[0]);
  const m = M['bl_' + w.k]; let g;
  if (m) {
    g = m.scene.clone(true); const bb = new T.Box3().setFromObject(g), sz = bb.getSize(new T.Vector3());
    const s = w.len * 1.15 / (sz.z > 0.01 ? sz.z : 1); g.scale.setScalar(s);
    const cen = bb.getCenter(new T.Vector3()); g.position.set(-cen.x * s, -cen.y * s, -cen.z * s);
  } else { g = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x333333 })); g.scale.set(0.15, 0.2, w.len); }
  const wrap = new T.Group(); wrap.add(g); pl.gun.add(wrap); pl.muzzle = w.len * 0.6 + 0.35;
  buildWeaponBar();
}

/* ------------------------------------------------------------------ بناء المرحلة */
function clearLevel() {
  if (lvGroup) scene.remove(lvGroup);
  for (const e of enemies) { scene.remove(e.g); scene.remove(e.bar); }
  if (boss) { scene.remove(boss.g); if (boss.ring) scene.remove(boss.ring); }
  for (const b of bullets.concat(ebullets)) scene.remove(b.m);
  for (const p of pickups) scene.remove(p.m); for (const r of rings) scene.remove(r.m);
  enemies = []; boss = null; bullets = []; ebullets = []; pickups = []; rings = []; target = null;
}
function buildLevel(n) {
  clearLevel(); LV = genLevel(n); const th = THEMES[(n - 1) % 3]; LV.th = th;
  scene.background = new T.Color(th.bg); scene.fog = new T.Fog(th.fog, 38, 95);
  lvGroup = new T.Group(); scene.add(lvGroup);
  const half = LV.half, ext = half + 6;
  const ground = new T.Mesh(planeGeo, new T.MeshLambertMaterial({ color: th.top })); ground.rotation.x = -PI / 2; ground.scale.set(400, 400, 1); ground.position.y = -0.06; lvGroup.add(ground);
  const bm = firstMesh(M['p_' + th.block] && M['p_' + th.block].scene);
  if (bm) {
    const nx = Math.ceil(ext / 1.92), cnt = (nx * 2) * (nx * 2); const im = new T.InstancedMesh(bm.geometry, bm.material, cnt);
    const mat = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(0.96, 0.96, 0.96), pos = new T.Vector3(), col = new T.Color();
    let i = 0;
    for (let a = -nx; a < nx; a++) for (let b = -nx; b < nx; b++) { pos.set(a * 1.92 + 0.96, -0.96, b * 1.92 + 0.96); mat.compose(pos, q, sc); im.setMatrixAt(i, mat); if (im.setColorAt) { const v = ((a + b) & 1) ? 1.0 : 0.9; col.setRGB(v, v, v); im.setColorAt(i, col); } i++; }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; lvGroup.add(im);
  }
  const R = rng(n * 31 + 5);
  for (const o of LV.obst) { const key = o.rock ? 'rocks' : th.trees[Math.floor(o.k * 10) % th.trees.length]; const m = prop('p_' + key, o.rock ? 2.6 : o.s * 1.3); m.position.set(o.x, 0, o.z); m.rotation.y = o.k * 6.28; lvGroup.add(m); }
  for (const d of LV.decor) { if (LV.obst.some(o => Math.hypot(o.x - d.x, o.z - d.z) < 2)) continue; const m = prop('p_flowers', 1.8); m.position.set(d.x, 0, d.z); m.rotation.y = d.k * 6; lvGroup.add(m); }
  for (let a = -half - 1.5; a <= half + 1.5; a += 3) for (const [x, z] of [[a, -half - 1.8], [a, half + 1.8], [-half - 1.8, a], [half + 1.8, a]]) { const m = prop('p_' + th.trees[Math.floor(R() * 10) % th.trees.length], 3.0 + R()); m.position.set(x + (R() - 0.5), 0, z + (R() - 0.5)); m.rotation.y = R() * 6; lvGroup.add(m); }
  P.x = 0; P.z = 0; P.vx = P.vz = P.kx = P.kz = 0; P.fx = 0; P.fz = 1; P.dead = false; P.inv = 0; P.combo = 0; P.dashT = 0; P.dashCd = 0; P.novaCd = 0; P.fireCd = 0;
  P.maxhp = 100 + 25 * upLv('hp'); P.hp = P.maxhp;
  run.coins = 0; run.score = 0; run.kills = 0; run.t = 0; run.spawned = 0; spawnT = 0.5;
  camX = 0; camZ = 0;
  buildPlayer(); equipGun();
  $('bossbar').classList.add('hidden'); updateHUD(true);
  if (state === 'menu') for (let i = 0; i < 5; i++) spawnEnemy(true);
}
const ENEMY_ANIMS = ['Idle_A', 'Idle_B', 'Walking_A', 'Walking_B', 'Walking_C', 'Running_A', 'Death_A', 'Throw'];
function makeBar() { const g = new T.Group(); const bg = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ color: 0x151520, depthTest: false, transparent: true })); bg.scale.set(1.3, 0.16, 1); const f = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ color: 0xff4455, depthTest: false, transparent: true })); f.scale.set(1.24, 0.1, 1); f.position.z = 0.01; bg.renderOrder = 20; f.renderOrder = 21; g.add(bg); g.add(f); g.fill = f; g.visible = false; return g; }
function spawnEnemy(menuMode) {
  const n = LV.n, half = LV.half; let x, z, tries = 0;
  do { const a = Math.random() * PI * 2, d = menuMode ? 5 + Math.random() * 8 : 15 + Math.random() * 9; x = clamp(P.x + Math.cos(a) * d, -half + 1.5, half - 1.5); z = clamp(P.z + Math.sin(a) * d, -half + 1.5, half - 1.5); tries++; } while (tries < 20 && (Math.hypot(x - P.x, z - P.z) < (menuMode ? 4 : 12) || LV.obst.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 1)));
  const type = LV.types[Math.floor(Math.random() * LV.types.length)], def = ETYPES[type];
  const hpf = 1 + 0.2 * (n - 1), spf = Math.min(1.55, 1 + 0.04 * (n - 1)), dmf = 1 + 0.12 * (n - 1);
  const e = { type, def, x, z, vx: 0, vz: 0, kx: 0, kz: 0, r: def.r, hp: Math.round(def.hp * hpf), maxhp: Math.round(def.hp * hpf), spd: def.spd * spf * (0.9 + Math.random() * 0.2), dmg: Math.round(def.dmg * dmf), fx: 0, fz: 1, dead: false, deadT: 0, hitT: 0, atkCd: 0, shootCd: 1 + Math.random() * 2, acts: {}, cur: '', lockT: 0, g: new T.Group(), bar: makeBar(), mixer: null, strafe: Math.random() < 0.5 ? 1 : -1 };
  const base = M['sk_' + def.model];
  if (base) {
    const model = T.SkeletonUtils.clone(base.scene); model.scale.setScalar(0.9 * def.sc); model.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    e.model = new T.Group(); e.model.add(model); e.g.add(e.model); e.mixer = new T.AnimationMixer(model);
    for (const k of ENEMY_ANIMS) if (CL[k]) e.acts[k] = e.mixer.clipAction(CL[k]);
    e.mixer.update(Math.random() * 2);
  } else { const b = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0xdddddd })); b.scale.set(0.7, 1.7, 0.5); b.position.y = 0.85; e.model = new T.Group(); e.model.add(b); e.g.add(e.model); }
  e.g.position.set(x, 0, z); scene.add(e.g); scene.add(e.bar); playAnim(e, 'Walking_A');
  enemies.push(e); if (!menuMode) run.spawned++; sparkZ(x, z, 0.3, 0xc9c9ff, 10, 5);
}
function spawnBoss() {
  const b = Math.round(LV.n / 3), n = LV.n, maxhp = Math.round(600 * (1 + 0.4 * (b - 1)) * (1 + 0.1 * (n - 3)));
  boss = { x: 0, z: -LV.half + 6, vx: 0, vz: 0, kx: 0, kz: 0, r: 1.7, hp: maxhp, maxhp, dmg: Math.round(24 * (1 + 0.12 * (n - 1))), fx: 0, fz: 1, dead: false, deadT: 0, hitT: 0, atkCd: 0, slamCd: 4, shootCd: 2.5, slam: 0, slamX: 0, slamZ: 0, g: new T.Group(), ring: null };
  if (SPIDER) { const s = SPIDER.clone(true); s.scale.setScalar(3.8); boss.model = new T.Group(); boss.model.add(s); }
  else { const bx = new T.Mesh(boxGeo, new T.MeshLambertMaterial({ color: 0x552266 })); bx.scale.set(3, 1.4, 3.4); bx.position.y = 0.7; boss.model = new T.Group(); boss.model.add(bx); }
  boss.g.add(boss.model); boss.g.position.set(boss.x, 0, boss.z); scene.add(boss.g);
  $('bossbar').classList.remove('hidden'); banner('العنكبوت العملاق!', 2400); sfx('boss'); shake = 0.5;
}

/* ------------------------------------------------------------------ مؤثرات */
const parts = [];
for (let i = 0; i < 80; i++) { const m = new T.Mesh(boxGeo, new T.MeshBasicMaterial({ color: 0xffffff })); m.scale.setScalar(0.15); m.visible = false; scene.add(m); parts.push({ m, life: 0, vx: 0, vy: 0, vz: 0 }); }
let pIdx = 0;
function sparkZ(x, z, y, col, n, sp) {
  for (let i = 0; i < n; i++) { const p = parts[pIdx++ % parts.length]; p.life = 0.35 + Math.random() * 0.3; p.vx = (Math.random() - 0.5) * sp; p.vy = Math.random() * sp * 0.8; p.vz = (Math.random() - 0.5) * sp; p.m.material.color.setHex(col); p.m.position.set(x, y, z); p.m.visible = true; }
}
const ftexts = [], tv = new T.Vector3();
function ftext(x, y, z, str, col) {
  if (ftexts.length > 22) { const o = ftexts.shift(); o.el.remove(); }
  const el = document.createElement('div'); el.className = 'ft'; el.textContent = str; el.style.color = col || '#fff'; $('fx').appendChild(el); ftexts.push({ el, x, y, z, t: 0 });
}
let toastT = 0, bannerT = 0;
function toast(s, ms) { const t = $('toast'); t.textContent = s; t.style.opacity = 1; toastT = (ms || 1800) / 1000; }
function banner(s, ms) { const t = $('banner'); t.textContent = s; t.style.opacity = 1; bannerT = (ms || 2200) / 1000; }
function addRing(x, z, r0, r1, dur, col) { const m = mkRing(col, 0.8); m.position.set(x, 0.08, z); m.scale.setScalar(r0); scene.add(m); rings.push({ m, r0, r1, dur, t: 0 }); }

/* ------------------------------------------------------------------ القتال */
function addBullet(list, o) {
  const m = new T.Mesh(sphereGeo, basicMat(o.col)); m.rotation.y = Math.atan2(o.vx, o.vz); m.scale.set(o.sz, o.sz, o.sz * (o.friendly ? 2.6 : 1.2)); m.position.set(o.x, o.y || 1.1, o.z); scene.add(m);
  o.m = m; o.hit = []; list.push(o);
}
function curStats() { const w = WEAPONS[save.eq]; return { w, dmg: w.dmg * (1 + 0.12 * upLv('dmg')), rate: w.rate / (1 + 0.08 * upLv('rate')), spd: BASE_RUN * (1 + 0.05 * upLv('spd')) }; }
function fire(dx, dz) {
  const s = curStats(), w = s.w; P.fireCd = s.rate; P.shootT = 0.25;
  const base = Math.atan2(dx, dz), mx = P.x + dx * (0.35 + pl.muzzle * 0.6), mz = P.z + dz * (0.35 + pl.muzzle * 0.6);
  for (let i = 0; i < w.pel; i++) {
    const off = w.pel > 1 ? (i - (w.pel - 1) / 2) * w.spr : (Math.random() - 0.5) * w.spr, a = base + off;
    addBullet(bullets, { x: mx, z: mz, y: 1.1, vx: Math.sin(a) * w.spd, vz: Math.cos(a) * w.spd, dmg: s.dmg, pier: w.pier, life: w.life, col: w.col, sz: w.sz, friendly: true });
  }
  sparkZ(mx, mz, 1.1, w.col, 3, 4); sfx('shoot');
}
function hurtPlayer(d, sx, sz) {
  if (P.inv > 0 || P.dead || state !== 'play') return;
  P.hp -= d; P.inv = 0.9; shake = 0.35; flash = 1; sfx('hurt');
  const dx = P.x - sx, dz = P.z - sz, l = Math.hypot(dx, dz) || 1; P.kx = dx / l * 7; P.kz = dz / l * 7;
  ftext(P.x, 2.2, P.z, '-' + d, '#ff5470'); sparkZ(P.x, P.z, 1, 0xff3355, 8, 7);
  if (P.hp <= 0) { P.hp = 0; die(); }
}
function die() {
  P.dead = true; playAnim(pl, 'death', true); sfx('hurt');
  setTimeout(() => { if (state === 'play' && P.dead) { state = 'dead'; endRunSave(); $('overTxt').textContent = 'النقاط: ' + Math.floor(run.score) + '  |  فلوس المرحلة: ' + run.coins + '  |  قتلى: ' + run.kills; show('over'); hideHud(); } }, 1500);
}
function hideHud() { for (const i of ['hud', 'touch', 'wbar', 'bossbar', 'mini']) $(i).classList.add('hidden'); }
function endRunSave() { if (run.score > save.best) save.best = Math.floor(run.score); doSave(); }
function dropCoins(x, z, n, value) {
  for (let i = 0; i < n; i++) { const m = prop('p_coin-gold', 2.0); m.position.set(x, 0.5, z); scene.add(m); const a = Math.random() * 6.28, sp = 2 + Math.random() * 3; pickups.push({ kind: 'coin', x, z, y: 0.6, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 5 + Math.random() * 3, m, v: value, t: 0 }); }
}
function addScore(p) { const mult = 1 + Math.min(3, Math.floor(P.combo / 3) * 0.5); run.score += Math.round(p * mult * (1 + 0.1 * (LV.n - 1))); }
function hitEnemy(e, dmg, dx, dz) {
  if (e.dead) return;
  e.hp -= dmg; e.hitT = 0.12; const l = Math.hypot(dx, dz) || 1; e.kx += dx / l * 3; e.kz += dz / l * 3;
  ftext(e.x, 2.3, e.z, String(Math.round(dmg)), '#fff'); sparkZ(e.x, e.z, 1.1, 0xffffff, 4, 5); sfx('hit');
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; e.deadT = 0; P.combo++; P.comboT = 3; run.kills++; addScore(e.def.pts);
  const c = e.def.coin + Math.floor(LV.n / 2), nc = Math.min(6, Math.ceil(c / 3)); dropCoins(e.x, e.z, nc, Math.max(1, Math.round(c / nc)));
  if (Math.random() < 0.07) { const m = prop('p_heart', 2.6); m.position.set(e.x, 0.5, e.z); scene.add(m); pickups.push({ kind: 'heart', x: e.x, z: e.z, y: 0.5, vx: 0, vz: 0, vy: 4, m, v: 0, t: 0 }); }
  if (P.combo >= 3 && P.combo % 3 === 0) ftext(P.x, 2.9, P.z, 'كومبو x' + (1 + Math.min(3, Math.floor(P.combo / 3) * 0.5)), '#7dffb0');
  playAnim(e, 'Death_A', true); sfx('kill'); sparkZ(e.x, e.z, 1, 0xe8e8e8, 10, 7);
}
function hitBoss(dmg) {
  if (!boss || boss.dead) return;
  boss.hp -= dmg; boss.hitT = 0.1; ftext(boss.x, 3.2, boss.z, String(Math.round(dmg)), '#fff'); sparkZ(boss.x, boss.z, 1.2, 0xb06bff, 4, 5); sfx('hit');
  if (boss.hp <= 0) {
    boss.dead = true; boss.deadT = 0; run.kills++; addScore(500); dropCoins(boss.x, boss.z, 14, 12 + LV.n * 3);
    banner('هزمت العنكبوت العملاق!', 2600); sfx('boss'); sparkZ(boss.x, boss.z, 1, 0xb06bff, 30, 12); shake = 0.6; $('bossbar').classList.add('hidden');
    if (boss.ring) { scene.remove(boss.ring); boss.ring = null; }
  }
}
function useNova() {
  if (P.novaCd > 0 || P.dead) return;
  const lv = upLv('nova'), r = 5.5 * (1 + 0.25 * lv), dmg = (70 + curStats().dmg * 4) * (1 + 0.25 * lv);
  P.novaCd = 8; sfx('nova'); shake = 0.45; addRing(P.x, P.z, 0.5, r, 0.45, 0xc66bff);
  for (const e of enemies) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < r + e.r) hitEnemy(e, dmg, e.x - P.x, e.z - P.z);
  if (boss && !boss.dead && Math.hypot(boss.x - P.x, boss.z - P.z) < r + boss.r) hitBoss(dmg * 0.6);
  for (const b of ebullets) { if (Math.hypot(b.x - P.x, b.z - P.z) < r) b.life = 0; }
  sparkZ(P.x, P.z, 1, 0xc66bff, 24, 12);
}
function useDash() {
  if (P.dashCd > 0 || P.dead) return;
  let dx = inp.mx + inp.kx, dz = inp.mz + inp.kz; const l = Math.hypot(dx, dz); if (l < 0.1) { dx = P.fx; dz = P.fz; } else { dx /= l; dz /= l; }
  P.dashT = 0.2; P.dvx = dx * 17; P.dvz = dz * 17; P.dashCd = 1.6; P.inv = Math.max(P.inv, 0.35); sfx('dash'); sparkZ(P.x, P.z, 0.5, 0x88ddff, 10, 6);
}

/* ------------------------------------------------------------------ تحديث */
function pushObst(x, z, r) {
  for (const ob of LV.obst) { const dx = x - ob.x, dz = z - ob.z, d = Math.hypot(dx, dz), m = ob.r + r; if (d < m && d > 0.0001) { x = ob.x + dx / d * m; z = ob.z + dz / d * m; } }
  return [x, z];
}
function updatePlayer(dt) {
  const s = curStats();
  if (P.dead) return;
  P.inv = Math.max(0, P.inv - dt); P.fireCd -= dt; P.comboT -= dt; if (P.comboT <= 0) P.combo = 0; P.dashCd -= dt; P.novaCd -= dt; P.shootT -= dt;
  let mx = inp.mx + inp.kx, mz = inp.mz + inp.kz; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  let vx = mx * s.spd, vz = mz * s.spd;
  if (P.dashT > 0) { P.dashT -= dt; vx = P.dvx; vz = P.dvz; }
  P.kx *= Math.max(0, 1 - dt * 8); P.kz *= Math.max(0, 1 - dt * 8);
  P.vx = vx; P.vz = vz;
  let nx = P.x + (vx + P.kx) * dt, nz = P.z + (vz + P.kz) * dt;
  [nx, nz] = pushObst(nx, nz, PR); P.x = clamp(nx, -LV.half + 0.6, LV.half - 0.6); P.z = clamp(nz, -LV.half + 0.6, LV.half - 0.6);
  let best = null, bd = 1e9; const w = s.w, range = w.spd * w.life + 1.5;
  for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - P.x, e.z - P.z) - e.r; if (d < bd) { bd = d; best = e; } }
  if (boss && !boss.dead) { const d = Math.hypot(boss.x - P.x, boss.z - P.z) - boss.r; if (d < bd) { bd = d; best = boss; } }
  target = best && bd < range ? best : null;
  if (target) { const dx = target.x - P.x, dz = target.z - P.z, l = Math.hypot(dx, dz) || 1; P.fx = dx / l; P.fz = dz / l; }
  else if (ml > 0.15) { P.fx = mx / ml; P.fz = mz / ml; }
  if (P.fireCd <= 0 && (inp.fire || (save.auto && target))) fire(P.fx, P.fz);
  const mag = upLv('mag'), pr = 2.6 + 1.4 * mag;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.t += dt;
    if (p.y > 0.5 || p.vy > 0) { p.vy -= 18 * dt; p.y += p.vy * dt; if (p.y < 0.5) { p.y = 0.5; p.vy = 0; p.vx *= 0.3; p.vz *= 0.3; } }
    p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 2; p.vz *= 1 - dt * 2;
    const dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz);
    if (p.t > 0.5 && d < pr && d > 0.3) { p.x += dx / d * 12 * dt; p.z += dz / d * 12 * dt; }
    p.m.position.set(p.x, p.y + Math.sin(tAll * 4 + i) * 0.05, p.z); p.m.rotation.y = tAll * 3;
    if (p.t > 0.35 && d < 0.9) {
      if (p.kind === 'coin') { save.coins += p.v; run.coins += p.v; run.score += 2; sfx('coin'); ftext(P.x, 2.4, P.z, '+' + p.v, '#ffd24d'); }
      else { const add = Math.round(P.maxhp * 0.25); P.hp = Math.min(P.maxhp, P.hp + add); ftext(P.x, 2.4, P.z, '+' + add + ' صحة', '#7dffb0'); sfx('buy'); }
      scene.remove(p.m); pickups.splice(i, 1);
    }
  }
}
function updateEnemy(e, dt) {
  if (e.dead) { e.deadT += dt; if (e.deadT > 1.6) { scene.remove(e.g); scene.remove(e.bar); e.gone = true; } return; }
  e.hitT = Math.max(0, e.hitT - dt); e.atkCd -= dt; e.shootCd -= dt; e.lockT -= dt;
  const dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz) || 0.001, ux = dx / dist, uz = dz / dist;
  let mx = 0, mz = 0;
  if (!P.dead) {
    if (e.def.ranged) {
      if (dist < 6) { mx = -ux; mz = -uz; } else if (dist > 9.5) { mx = ux; mz = uz; } else { mx = -uz * e.strafe * 0.5; mz = ux * e.strafe * 0.5; }
      if (e.shootCd <= 0 && dist < 15) { e.shootCd = Math.max(1.4, 2.6 - LV.n * 0.1); playAnim(e, 'Throw', true); e.lockT = 0.6; addBullet(ebullets, { x: e.x + ux * 0.6, z: e.z + uz * 0.6, y: 1.2, vx: ux * 8, vz: uz * 8, dmg: e.dmg, life: 2.4, col: 0xc66bff, sz: 0.34, friendly: false }); }
    } else { mx = ux; mz = uz; }
  }
  if (e.lockT > 0) { mx *= 0.2; mz *= 0.2; }
  for (const o of enemies) { if (o === e || o.dead) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), m = e.r + o.r; if (d < m && d > 0.001) { mx += ox / d * 1.2; mz += oz / d * 1.2; } }
  const ml = Math.max(1, Math.hypot(mx, mz)), sp = e.spd;
  e.vx = lerp(e.vx, mx / ml * sp, Math.min(1, dt * 8)); e.vz = lerp(e.vz, mz / ml * sp, Math.min(1, dt * 8));
  e.kx *= Math.max(0, 1 - dt * 8); e.kz *= Math.max(0, 1 - dt * 8);
  let nx = e.x + (e.vx + e.kx) * dt, nz = e.z + (e.vz + e.kz) * dt; [nx, nz] = pushObst(nx, nz, e.r);
  e.x = clamp(nx, -LV.half + 0.6, LV.half - 0.6); e.z = clamp(nz, -LV.half + 0.6, LV.half - 0.6);
  if (!P.dead) { e.fx = ux; e.fz = uz; }
  if (e.lockT <= 0) playAnim(e, Math.hypot(e.vx, e.vz) > 0.5 ? e.def.move : (e.def.ranged ? 'Idle_B' : 'Idle_A'));
  if (!P.dead && e.atkCd <= 0 && dist < e.r + PR + 0.25) { e.atkCd = 0.9; hurtPlayer(e.dmg, e.x, e.z); }
}
function updateBoss(dt) {
  const b = boss; if (!b) return;
  if (b.dead) { b.deadT += dt; b.g.position.y = -b.deadT * 0.6; b.g.rotation.z = Math.min(3.1, b.deadT * 3); if (b.deadT > 2) { scene.remove(b.g); b.gone = true; } return; }
  b.hitT = Math.max(0, b.hitT - dt); b.atkCd -= dt; b.slamCd -= dt; b.shootCd -= dt;
  const dx = P.x - b.x, dz = P.z - b.z, dist = Math.hypot(dx, dz) || 0.001, ux = dx / dist, uz = dz / dist;
  b.fx = ux; b.fz = uz;
  const sp = (3.0 + LV.n * 0.12) * (b.slam > 0 ? 0 : 1);
  b.vx = lerp(b.vx, dist > 2.4 ? ux * sp : 0, Math.min(1, dt * 5)); b.vz = lerp(b.vz, dist > 2.4 ? uz * sp : 0, Math.min(1, dt * 5));
  b.x = clamp(b.x + b.vx * dt, -LV.half + 2, LV.half - 2); b.z = clamp(b.z + b.vz * dt, -LV.half + 2, LV.half - 2);
  if (b.slam > 0) {
    b.slam -= dt; if (b.ring) b.ring.material.opacity = 0.4 + 0.4 * Math.sin(tAll * 30);
    if (b.slam <= 0) { addRing(b.slamX, b.slamZ, 0.5, 4.2, 0.35, 0xff8a3d); shake = 0.5; sfx('boss'); if (Math.hypot(P.x - b.slamX, P.z - b.slamZ) < 4.2 + PR) hurtPlayer(Math.round(b.dmg * 1.1), b.slamX, b.slamZ); sparkZ(b.slamX, b.slamZ, 0.5, 0xcccccc, 14, 8); if (b.ring) { scene.remove(b.ring); b.ring = null; } }
  } else if (b.slamCd <= 0 && !P.dead) {
    b.slam = 0.85; b.slamCd = Math.max(2.6, 5 - LV.n * 0.12); b.slamX = P.x; b.slamZ = P.z; b.ring = mkRing(0xff3d3d, 0.7); b.ring.scale.setScalar(4.2); b.ring.position.set(P.x, 0.09, P.z); scene.add(b.ring);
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
      if (Math.hypot(b.x - e.x, b.z - e.z) < e.r + b.sz * 0.6) { b.hit.push(e); hitEnemy(e, b.dmg, b.vx, b.vz); if (b.pier-- <= 0) { rm = true; break; } }
    }
    if (!rm && boss && !boss.dead && b.hit.indexOf(boss) < 0 && Math.hypot(b.x - boss.x, b.z - boss.z) < boss.r + b.sz * 0.6) { b.hit.push(boss); hitBoss(b.dmg); if (b.pier-- <= 0) rm = true; }
    if (rm) { scene.remove(b.m); bullets.splice(i, 1); } else b.m.position.set(b.x, b.y, b.z);
  }
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i]; b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; let rm = b.life <= 0;
    if (!rm) for (const o of LV.obst) if (Math.hypot(b.x - o.x, b.z - o.z) < o.r) { rm = true; break; }
    if (!rm && !P.dead && Math.hypot(b.x - P.x, b.z - P.z) < PR + b.sz * 0.5) { hurtPlayer(b.dmg, b.x - b.vx * 0.1, b.z - b.vz * 0.1); rm = true; sparkZ(b.x, b.z, 1, b.col, 6, 6); }
    if (rm) { scene.remove(b.m); ebullets.splice(i, 1); } else b.m.position.set(b.x, b.y, b.z);
  }
}
function winLevel() {
  if (state !== 'play') return; state = 'win';
  const bonus = 40 + 20 * LV.n; save.coins += bonus; run.coins += bonus; run.score += 500 * LV.n + P.hp * 5;
  if (LV.n >= save.unlocked) save.unlocked = LV.n + 1; endRunSave(); sfx('win'); banner('انتصرت!', 1500);
  $('winTxt').textContent = 'النقاط: ' + Math.floor(run.score) + '  |  فلوس: ' + run.coins + ' (مكافأة +' + bonus + ')  |  قتلى: ' + run.kills;
  playAnim(pl, 'idle');
  setTimeout(() => { if (state === 'win') { show('win'); hideHud(); } }, 1400);
}

/* ------------------------------------------------------------------ الواجهة */
const thumbs = {};
function buildWeaponBar() {
  const w = $('wbar'); w.innerHTML = '';
  WEAPONS.forEach((x, i) => {
    const d = document.createElement('div'), own = save.owned.indexOf(i) >= 0;
    d.className = 'slot' + (save.eq === i ? ' sel' : '') + (own ? '' : ' lock');
    d.innerHTML = (thumbs[i] ? '<img src="' + thumbs[i] + '">' : '<span>' + x.name + '</span>') + '<b>' + (i + 1) + '</b>';
    d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); selectWeapon(i); }); w.appendChild(d);
  });
}
function selectWeapon(i) { if (save.owned.indexOf(i) < 0) { toast('السلاح مقفول، اشتريه من المتجر', 1500); return; } if (save.eq === i) return; save.eq = i; doSave(); equipGun(); }
let hudC = {};
function setTxt(id, v) { if (hudC[id] !== v) { hudC[id] = v; $(id).textContent = v; } }
function updateHUD(force) {
  if (force) hudC = {}; const left = LV ? Math.max(0, LV.total + (LV.boss ? 1 : 0) - run.kills) : 0;
  setTxt('coinTxt', String(save.coins)); setTxt('lvTxt', 'المرحلة ' + (LV ? LV.n : 1) + (LV && LV.boss ? ' (زعيم)' : '') + ' | متبقي ' + left);
  setTxt('scTxt', 'النقاط ' + Math.floor(run.score) + (P.combo >= 3 ? '  x' + (1 + Math.min(3, Math.floor(P.combo / 3) * 0.5)) : ''));
  $('hpFill').style.width = (P.hp / P.maxhp * 100) + '%'; setTxt('hpTxt', Math.ceil(P.hp) + ' / ' + P.maxhp);
  setTxt('cdD', P.dashCd > 0 ? P.dashCd.toFixed(1) : ''); setTxt('cdN', P.novaCd > 0 ? Math.ceil(P.novaCd) + '' : '');
  $('bD').style.opacity = P.dashCd > 0 ? 0.5 : 1; $('bN').style.opacity = P.novaCd > 0 ? 0.5 : 1; $('bAuto').style.opacity = save.auto ? 1 : 0.45;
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
function show(id) { for (const s of ['menu', 'shop', 'pause', 'over', 'win']) $(s).classList.toggle('hidden', s !== id); }
function hideAll() { show('none'); }
function openMenu() { state = 'menu'; show('menu'); hideHud(); curLevelNum = clamp(curLevelNum, 1, save.unlocked); refreshMenu(); buildLevel(curLevelNum); }
function refreshMenu() { $('mCoins').textContent = save.coins; $('mBest').textContent = save.best; $('lvName').textContent = 'المرحلة ' + curLevelNum + (curLevelNum % 3 === 0 ? ' (زعيم)' : ''); $('lvPrev').disabled = curLevelNum <= 1; $('lvNext').disabled = curLevelNum >= save.unlocked; }
function startPlay() {
  state = 'play'; buildLevel(curLevelNum); P.inv = 1.0; hideAll(); for (const i of ['hud', 'touch', 'wbar', 'mini']) $(i).classList.remove('hidden');
  buildWeaponBar(); banner('المرحلة ' + curLevelNum + ' - ' + LV.th.name, 2000); if (LV.boss) toast('الزعيم هيظهر في النص: العنكبوت العملاق', 2600);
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
    card(thumbs[i], w.name, 'ضرر ' + w.dmg + (w.pel > 1 ? ' x' + w.pel : '') + ' | ' + (1 / w.rate).toFixed(1) + ' طلقة/ث' + (w.pier ? ' | يخترق ' + w.pier : ''), eq ? 'مُجهّز' : own ? 'استخدم' : w.price + ' 💰', own ? 'g' : 'o', eq || (!own && save.coins < w.price), () => {
      if (own) save.eq = i; else { save.coins -= w.price; save.owned.push(i); save.eq = i; sfx('buy'); } doSave(); renderShop();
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
function pauseGame() { if (state !== 'play') return; state = 'pause'; show('pause'); inp.fire = false; }
function resumeGame() { if (state !== 'pause') return; state = 'play'; hideAll(); }

/* ------------------------------------------------------------------ الإدخال */
const KD = {};
function kupdate() { inp.kx = (KD.right ? 1 : 0) - (KD.left ? 1 : 0); inp.kz = (KD.down ? 1 : 0) - (KD.up ? 1 : 0); }
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (k) { KD[k] = true; kupdate(); e.preventDefault(); }
  if (e.code === 'Space' || e.code === 'KeyJ') { inp.fire = true; e.preventDefault(); }
  if ((e.code === 'ShiftLeft' || e.code === 'KeyK') && state === 'play') useDash();
  if ((e.code === 'KeyE' || e.code === 'KeyL') && state === 'play') useNova();
  if (/^Digit[1-7]$/.test(e.code) && state === 'play') selectWeapon(+e.code.slice(5) - 1);
  if (e.code === 'KeyP' || e.code === 'Escape') { state === 'play' ? pauseGame() : resumeGame(); }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) { KD[k] = false; kupdate(); } if (e.code === 'Space' || e.code === 'KeyJ') inp.fire = false; });
function holdBtn(id, on, off) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('on'); on(); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => { el.classList.remove('on'); if (off) off(); });
}
holdBtn('bF', () => { inp.fire = true; }, () => { inp.fire = false; });
holdBtn('bD', () => { if (state === 'play') useDash(); });
holdBtn('bN', () => { if (state === 'play') useNova(); });
const joy = { id: null, ox: 0, oy: 0 };
const jz = $('joyzone'), jb = $('joyBase'), jk = $('joyKnob');
jz.addEventListener('pointerdown', e => { if (joy.id !== null) return; e.preventDefault(); joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; jb.style.display = 'block'; jb.style.left = e.clientX + 'px'; jb.style.top = e.clientY + 'px'; jk.style.transform = 'translate(-50%,-50%)'; try { jz.setPointerCapture(e.pointerId); } catch (_) {} });
jz.addEventListener('pointermove', e => {
  if (e.pointerId !== joy.id) return; let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const l = Math.hypot(dx, dy), m = 52;
  if (l > m) { dx = dx / l * m; dy = dy / l * m; } jk.style.transform = 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px))';
  if (l > 8) { inp.mx = dx / m; inp.mz = dy / m; } else { inp.mx = 0; inp.mz = 0; }
});
const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.id = null; inp.mx = 0; inp.mz = 0; jb.style.display = 'none'; };
jz.addEventListener('pointerup', joyEnd); jz.addEventListener('pointercancel', joyEnd);
$('bPause').addEventListener('click', pauseGame);
$('bMute').addEventListener('click', () => { save.mute = !save.mute; $('bMute').textContent = save.mute ? '🔇' : '🔊'; doSave(); });
$('bAuto').addEventListener('click', () => { save.auto = !save.auto; doSave(); toast(save.auto ? 'النار التلقائية: شغالة' : 'النار التلقائية: مقفولة (استخدم زر نار)', 1400); });
$('bPlay').addEventListener('click', () => { sfx('buy'); startPlay(); });
$('bShop').addEventListener('click', () => openShop('menu'));
$('lvPrev').addEventListener('click', () => { curLevelNum = Math.max(1, curLevelNum - 1); refreshMenu(); buildLevel(curLevelNum); });
$('lvNext').addEventListener('click', () => { curLevelNum = Math.min(save.unlocked, curLevelNum + 1); refreshMenu(); buildLevel(curLevelNum); });
$('bReset').addEventListener('click', () => { if (confirm('تمسح كل التقدم والفلوس؟')) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} save = DEF_SAVE(); curLevelNum = 1; openMenu(); } });
document.querySelectorAll('.tabs .btn').forEach(b => b.addEventListener('click', () => { shopTab = b.dataset.t; renderShop(); }));
$('shopBack').addEventListener('click', () => { if (shopFrom === 'menu') openMenu(); else if (shopFrom === 'pause') { state = 'pause'; show('pause'); } else if (shopFrom === 'over') { state = 'dead'; show('over'); } else if (shopFrom === 'win') { state = 'win'; show('win'); } equipGun(); });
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
document.addEventListener('contextmenu', e => e.preventDefault());

/* ------------------------------------------------------------------ الحلقة */
let last = 0, miniT = 0;
function loop(ts) { requestAnimationFrame(loop); const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts; tAll += dt; step(dt); renderer.render(scene, camera); }
function step(dt) {
  if (!LV || !pl.root) return;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').style.opacity = 0; }
  flash = Math.max(0, flash - dt * 2.5); $('dmgflash').style.opacity = flash;
  const active = state === 'play', anim = active || state === 'menu' || state === 'dead' || state === 'win';
  if (active) {
    run.t += dt; updatePlayer(dt);
    spawnT -= dt; const alive = enemies.filter(e => !e.dead).length;
    if (spawnT <= 0 && run.spawned < LV.total && alive < LV.aliveCap) { spawnEnemy(false); spawnT = Math.max(0.35, 1.1 - LV.n * 0.05); }
    if (LV.boss && !boss && run.spawned >= LV.total * 0.6) spawnBoss();
    for (const e of enemies) updateEnemy(e, dt); enemies = enemies.filter(e => !e.gone);
    updateBoss(dt); updateBullets(dt); updateHUD(false);
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; const k = Math.min(1, r.t / r.dur); r.m.scale.setScalar(lerp(r.r0, r.r1, k)); r.m.material.opacity = 0.8 * (1 - k); if (k >= 1) { scene.remove(r.m); rings.splice(i, 1); } }
    if (!P.dead && run.spawned >= LV.total && enemies.every(e => e.dead) && (!LV.boss || (boss && boss.dead))) winLevel();
  } else if (state === 'menu') { for (const e of enemies) { e.fx = Math.sin(tAll + e.x); e.fz = Math.cos(tAll + e.z); } }
  const moving = Math.hypot(P.vx, P.vz) > 0.8;
  if (!P.dead) { if (moving && active) playAnim(pl, 'run'); else if (P.shootT > 0 && pl.acts.shoot) playAnim(pl, 'shoot'); else playAnim(pl, 'idle'); }
  if (pl.mixer) pl.mixer.update(anim ? dt : 0);
  pl.root.position.set(P.x, 0, P.z); pl.model.rotation.y = Math.atan2(P.fx, P.fz);
  pl.root.visible = !(state === 'play' && P.inv > 0 && Math.floor(tAll * 14) % 2 === 0 && !P.dead);
  if (pl.gun) {
    pl.gun.position.set(P.x + P.fx * (0.25 + pl.muzzle * 0.25) - P.fz * 0.28, 1.1, P.z + P.fz * (0.25 + pl.muzzle * 0.25) + P.fx * 0.28);
    pl.gun.rotation.y = Math.atan2(P.fx, P.fz); pl.gun.visible = !P.dead;
  }
  ringP.position.set(P.x, 0.06, P.z); ringP.visible = !P.dead;
  if (target && state === 'play') { ringT.visible = true; ringT.position.set(target.x, 0.07, target.z); ringT.scale.setScalar(target.r * 1.25 + Math.sin(tAll * 8) * 0.05); } else ringT.visible = false;
  for (const e of enemies) {
    if (e.mixer && Math.abs(e.x - P.x) < 30) e.mixer.update(anim ? dt : 0);
    e.g.position.set(e.x, e.dead ? -Math.max(0, e.deadT - 1.0) * 1.2 : 0, e.z); e.model.rotation.y = Math.atan2(e.fx, e.fz); e.model.scale.setScalar(1 + e.hitT * 1.5);
    const show = !e.dead && e.hp < e.maxhp; e.bar.visible = show;
    if (show) { const k = Math.max(0, e.hp / e.maxhp); e.bar.fill.scale.x = 1.24 * k; e.bar.fill.position.x = -(1 - k) * 0.62; e.bar.position.set(e.x, 2.5 * e.def.sc, e.z); e.bar.quaternion.copy(camera.quaternion); }
  }
  if (boss && !boss.gone) {
    if (!boss.dead) { boss.g.position.set(boss.x, Math.abs(Math.sin(tAll * 8)) * 0.06, boss.z); boss.g.rotation.z = Math.sin(tAll * 6) * 0.03; }
    boss.model.rotation.y = Math.atan2(boss.fx, boss.fz); boss.model.scale.setScalar(1 + boss.hitT * 1.2);
  }
  for (const p of parts) if (p.life > 0) { p.life -= dt; p.vy -= 14 * dt; p.m.position.x += p.vx * dt; p.m.position.y = Math.max(0.05, p.m.position.y + p.vy * dt); p.m.position.z += p.vz * dt; if (p.life <= 0) p.m.visible = false; }
  for (let i = ftexts.length - 1; i >= 0; i--) { const f = ftexts[i]; f.t += dt; f.y += 1.4 * dt; if (f.t > 0.9) { f.el.remove(); ftexts.splice(i, 1); continue; } tv.set(f.x, f.y, f.z).project(camera); f.el.style.left = ((tv.x * 0.5 + 0.5) * innerWidth) + 'px'; f.el.style.top = ((-tv.y * 0.5 + 0.5) * innerHeight) + 'px'; f.el.style.opacity = 1 - f.t / 0.9; }
  let tx = P.x, tz = P.z; if (state === 'menu') { tx = Math.sin(tAll * 0.25) * 6; tz = Math.cos(tAll * 0.25) * 4; }
  tx = clamp(tx, -LV.half + 8, LV.half - 8); tz = clamp(tz, -LV.half + 6, LV.half - 5);
  camX = lerp(camX, tx, Math.min(1, dt * 5)); camZ = lerp(camZ, tz, Math.min(1, dt * 5));
  shake = Math.max(0, shake - dt); const sh = shake * 0.6;
  camera.position.set(camX + (Math.random() - 0.5) * sh, 17.5 + (Math.random() - 0.5) * sh * 0.5, camZ + 11.5); camera.lookAt(camX, 0, camZ - 0.5);
  sun.position.set(camX - 8, 16, camZ + 6); sun.target.position.set(camX, 0, camZ); sun.target.updateMatrixWorld();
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

/* ------------------------------------------------------------------ التحميل */
async function loadAll() {
  const keys = ['char', 'a_idle', 'a_run', 'a_shoot', 'a_death', 'sk_Minion', 'sk_Warrior', 'sk_Rogue', 'sk_Mage', 'kk_gen', 'kk_move']
    .concat(WEAPONS.map(w => 'bl_' + w.k)).concat(['block-grass-large', 'block-snow-large', 'coin-gold', 'heart', 'tree-pine', 'tree', 'tree-pine-snow', 'rocks', 'flowers'].map(k => 'p_' + k));
  let done = 0;
  for (const k of keys) {
    try { if (!ASSETS[k]) throw new Error('missing ' + k); M[k] = await parseGLB(k); } catch (e) { showErr('load ' + k + ': ' + (e && e.message || e)); }
    done++; $('lfill').style.width = (done / (keys.length + 3) * 100) + '%'; if (done % 4 === 0) await new Promise(r => setTimeout(r, 0));
  }
  for (const g of ['kk_gen', 'kk_move']) if (M[g]) for (const a of M[g].animations) CL[a.name] = a;
  await Promise.all(SKINS.map((s, i) => new Promise(res => { try { new T.TextureLoader().load('data:image/png;base64,' + ASSETS['skin_' + s.k], t => { t.flipY = false; t.encoding = T.sRGBEncoding; SKIN_TEX[i] = t; res(); }, undefined, () => res()); } catch (e) { res(); } })));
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
window.__game = { genLevel, P, run, save, get state() { return state; }, get LV() { return LV; }, get enemies() { return enemies; }, get boss() { return boss; }, inp, step, startPlay, WEAPONS, winLevel, hitBoss, useNova, useDash, setLevel: n => { curLevelNum = n; } };
init();
})();
