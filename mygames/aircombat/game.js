/* Aircombat: a vertical-scrolling modern-jet arcade shooter.
 * All art comes from assets.js (stand-ins) or assets/*.png (if present).
 */
(() => {
'use strict';

const W = 360, H = 640;          // game area in game pixels (portrait)
const STAGE_LEN = 70;            // seconds of waves before the boss
const SCROLL = 38;               // ocean scroll speed, px/s
const WEAPON_TIME = 20;          // seconds a weapon pickup lasts
const { ASSETS, MOUNTS, CORES, makePlaceholder } = window.AIRCOMBAT_ASSETS;
const params = new URLSearchParams(location.search);

// ---------------- sprites ----------------
const SPR = {};
function silhouette(img, w, h) {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  return c;
}
ASSETS.forEach(a => {
  const ph = makePlaceholder(a, 3);
  SPR[a.key] = { img: ph, w: a.w, h: a.h, sil: silhouette(ph, a.w, a.h), custom: false };
  if (params.has('placeholders')) return;
  const im = new Image();
  im.onload = () => {
    if (!im.naturalWidth) return;
    SPR[a.key] = { img: im, w: a.w, h: a.h, sil: silhouette(im, a.w, a.h), custom: true };
    if (a.key === 'title_logo') drawLogo();
  };
  im.src = 'assets/' + a.file;
});

// ---------------- canvas ----------------
const stageEl = document.getElementById('stage');
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let scale = 1;
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  scale = Math.min(vw / W, vh / H);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  stageEl.style.width = W * scale + 'px'; stageEl.style.height = H * scale + 'px';
  cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
}
window.addEventListener('resize', resize); resize();

function spr(key, x, y, rot = 0, s = 1, alpha = 1) {
  const S = SPR[key]; if (!S) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (rot) ctx.rotate(rot); if (s !== 1) ctx.scale(s, s);
  ctx.drawImage(S.img, -S.w / 2, -S.h / 2, S.w, S.h); ctx.restore();
}
function sprFlash(key, x, y, rot, s, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; spr(key, x, y, rot, s, a); ctx.restore();
}
function shadow(key, x, y, rot = 0, s = 1, off = 1) {
  const S = SPR[key]; if (!S) return;
  ctx.save(); ctx.globalAlpha = 0.28; ctx.translate(x + 14 * off, y + 22 * off); if (rot) ctx.rotate(rot);
  ctx.scale(s * 0.7, s * 0.7); ctx.drawImage(S.sil, -S.w / 2, -S.h / 2, S.w, S.h); ctx.restore();
}

// ---------------- audio ----------------
let AC = null, noiseBuf = null, muted = localStorage.getItem('aircombat.muted') === '1';
function initAudio() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (AC.state === 'suspended') AC.resume();
}
function tone(f, dur, type = 'square', vol = 0.05, slide = 0, delay = 0) {
  if (!AC || muted) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq) {
  if (!AC || muted) return;
  const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(AC.destination); s.start(t); s.stop(t + dur);
}
let lastShot = 0;
const sfx = {
  shoot() { const n = performance.now(); if (n - lastShot < 70) return; lastShot = n; tone(900, 0.04, 'square', 0.012, -400); },
  boom() { noise(0.35, 0.22, 1200); },
  big() { noise(1.1, 0.4, 700); tone(70, 0.8, 'sawtooth', 0.06, -40); },
  hit() { tone(180, 0.18, 'sawtooth', 0.07, -120); noise(0.15, 0.12, 2500); },
  ding() { tone(1400, 0.05, 'square', 0.02); },
  pickup() { [660, 880, 1320].forEach((f, i) => tone(f, 0.09, 'square', 0.04, 0, i * 0.06)); },
  warn() { for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 440, 0.22, 'square', 0.04, 0, i * 0.25); },
  roll() { tone(260, 0.4, 'triangle', 0.06, 500); },
  thunder() { noise(0.9, 0.4, 3000); tone(120, 0.6, 'sawtooth', 0.05, -80); },
  low() { tone(520, 0.12, 'square', 0.03); tone(520, 0.12, 'square', 0.03, 0, 0.18); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.05, 0, i * 0.14)); },
};

// ---------------- state ----------------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

const WEAPONS = {
  normal: { name: 'TWIN GUNS', color: '#ffe680' },
  spread: { name: 'SPREAD', color: '#ff8a1f' },
  rapid: { name: 'RAPID', color: '#b48bff' },
  beam: { name: 'BEAM', color: '#5ff' },
  homing: { name: 'HOMING', color: '#ff5a5f' },
};
const CRATE_CYCLE = ['spread', 'rapid', 'beam', 'homing', 'energy', 'bonus'];

let S, P, pBullets, eBullets, enemies, pickups, parts, booms, popups, islands, clouds, aceGroups;
let hi = +localStorage.getItem('aircombat.hi') || 0;
let mode = 'title';           // title | play | paused | over
let oceanY = 0;

function D() { return 1 + (S.stage - 1) * 0.22; }

function newGame() {
  S = { score: 0, stage: 1, stageT: 0, phase: 'waves', phaseT: 0, waveT: 2, crateT: 9, energy: 100,
    banner: null, flash: 0, shake: 0, kills: 0, lowBeep: 0, dyingT: 0, maxStage: 1 };
  P = { x: W / 2, y: H - 110, weapon: 'normal', weaponT: 0, fireT: 0, missileT: 0, loopT: 0, loopCd: 0,
    inv: 2, specialCd: 0, alive: true, tilt: 0 };
  pBullets = []; eBullets = []; enemies = []; pickups = []; parts = []; booms = []; popups = []; aceGroups = {};
  startStage(1);
}
function startStage(n) {
  S.stage = n; S.maxStage = Math.max(S.maxStage, n); S.stageT = 0; S.phase = 'waves'; S.waveT = 2.5; S.crateT = 10;
  banner(`STAGE ${n}`, n % 2 ? 'Bomber group ahead' : 'Enemy fleet ahead');
}
function banner(title, sub, t = 3) { S.banner = { title, sub, t, max: t }; }

// background
islands = []; clouds = [];
function seedBackground() {
  for (let y = -100; y < H; y += rand(220, 320)) addIsland(y);
  for (let y = -100; y < H; y += rand(160, 260)) addCloud(y);
}
function addIsland(y) { islands.push({ key: pick(['island_1', 'island_2', 'island_3']), x: rand(20, W - 20), y: y ?? -120, flip: Math.random() < 0.5 }); }
function addCloud(y) { clouds.push({ key: pick(['cloud_1', 'cloud_2']), x: rand(-20, W + 20), y: y ?? -80, s: rand(0.8, 1.5), v: rand(70, 110) }); }
seedBackground();

// ---------------- input ----------------
const keys = {};
const KEYMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd',
  Space: 'fire', KeyZ: 'fire', KeyJ: 'fire', KeyX: 'loop', KeyK: 'loop', ShiftLeft: 'loop', ShiftRight: 'loop', KeyC: 'special', KeyL: 'special' };
window.addEventListener('keydown', e => {
  initAudio();
  if (e.code === 'KeyP' || e.code === 'Escape') { if (mode === 'play') pause(); else if (mode === 'paused') resume(); return; }
  if (e.code === 'KeyM') { toggleMute(); return; }
  if ((e.code === 'Enter' || e.code === 'Space') && (mode === 'title' || mode === 'over')) { e.preventDefault(); start(); return; }
  const k = KEYMAP[e.code]; if (!k) return; e.preventDefault();
  if (!keys[k] && mode === 'play') { if (k === 'loop') doLoop(); if (k === 'special') doSpecial(); }
  keys[k] = true;
});
window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (mode === 'play') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

let touch = null; // {id, x, y}
cv.addEventListener('pointerdown', e => {
  initAudio(); if (mode !== 'play') return;
  touch = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId);
  document.body.classList.add('touching');
});
cv.addEventListener('pointermove', e => {
  if (!touch || e.pointerId !== touch.id || mode !== 'play' || !P.alive) return;
  const k = 1.35 / scale;
  P.x = clamp(P.x + (e.clientX - touch.x) * k, 16, W - 16);
  P.y = clamp(P.y + (e.clientY - touch.y) * k, 60, H - 30);
  P.tilt = clamp((e.clientX - touch.x) * 0.15, -1, 1);
  touch.x = e.clientX; touch.y = e.clientY;
});
const endTouch = e => { if (touch && e.pointerId === touch.id) touch = null; };
cv.addEventListener('pointerup', endTouch); cv.addEventListener('pointercancel', endTouch);

// ---------------- player actions ----------------
function doLoop() {
  if (!P.alive || P.loopT > 0 || P.loopCd > 0) return;
  P.loopT = 1.1; P.loopCd = 3.5; sfx.roll();
}
function doSpecial() {
  if (!P.alive || P.specialCd > 0) return;
  if (S.energy <= 20) { popup(P.x, P.y - 30, 'NEED ENERGY', '#f66'); return; }
  S.energy -= 12; P.specialCd = 1.5; S.flash = 0.5; S.shake = 0.5; sfx.thunder();
  eBullets.forEach(b => { spark(b.x, b.y, '#ffe680', 3); S.score += 10; });
  eBullets = [];
  enemies.forEach(e => {
    if (e.y < -20 || e.dying) return;
    damage(e, null, 18);
    (e.turrets || []).forEach(t => { if (!t.dead) hitTurret(e, t, 10); });
  });
  popup(P.x, P.y - 40, 'THUNDER!', '#ffe680');
}

function fire() {
  const w = P.weapon, x = P.x, y = P.y - 20;
  const shot = (dx, ang, key = 'bullet_player', speed = 620, dmg = 1, pierce = false) =>
    pBullets.push({ x: x + dx, y, vx: Math.sin(ang) * speed, vy: -Math.cos(ang) * speed, key, dmg, pierce, r: key === 'bullet_beam' ? 7 : 5, hits: new Set() });
  if (w === 'normal') { shot(-6, 0); shot(6, 0); P.fireT = 0.13; }
  else if (w === 'rapid') { shot(-7, 0); shot(7, 0); shot(0, 0); P.fireT = 0.065; }
  else if (w === 'spread') { [-0.32, -0.16, 0, 0.16, 0.32].forEach(a => shot(0, a, 'bullet_player', 560)); P.fireT = 0.17; }
  else if (w === 'beam') { shot(0, 0, 'bullet_beam', 760, 2, true); P.fireT = 0.11; }
  else if (w === 'homing') {
    shot(-6, 0); shot(6, 0); P.fireT = 0.13;
    if (P.missileT <= 0) {
      P.missileT = 0.45;
      [-1, 1].forEach(s => pBullets.push({ x: x + s * 14, y: y + 10, vx: s * 120, vy: -260, key: 'missile', dmg: 2.5, homing: true, r: 6, hits: new Set(), life: 3 }));
    }
  }
  sfx.shoot();
}

// ---------------- enemies ----------------
const TYPES = {
  fighter: { key: 'enemy_fighter', hp: 1, score: 100, r: 13, layer: 'air' },
  ace: { key: 'enemy_ace', hp: 2, score: 200, r: 13, layer: 'air' },
  bomber: { key: 'enemy_bomber', hp: 14, score: 1000, r: 24, layer: 'air' },
  gunboat: { key: 'enemy_gunboat', hp: 8, score: 600, r: 17, layer: 'sea' },
  bossBomber: { key: 'boss_bomber', hp: 110, score: 20000, r: 40, layer: 'air', boss: true },
  bossShip: { key: 'boss_battleship', hp: 140, score: 30000, r: 34, layer: 'sea', boss: true },
};
function spawn(type, x, y, extra = {}) {
  const T = TYPES[type];
  const hpScale = T.hp > 2 ? D() : 1;
  const e = Object.assign({ type, key: T.key, x, y, vx: 0, vy: 0, t: 0, hp: Math.round(T.hp * hpScale), maxHp: Math.round(T.hp * hpScale),
    score: T.score, r: T.r, layer: T.layer, boss: !!T.boss, fireT: rand(0.8, 2.2) / D(), flash: 0, rot: 0 }, extra);
  if (MOUNTS[T.key]) {
    e.turrets = MOUNTS[T.key].map(([fx, fy], i) => ({ fx, fy, hp: Math.round((T.boss ? 14 : 99) * D()), maxHp: Math.round((T.boss ? 14 : 99) * D()),
      ang: Math.PI / 2, fireT: rand(1, 2.5) + i * 0.3, flash: 0, dead: false, shield: !T.boss }));
  }
  enemies.push(e); return e;
}
function turretPos(e, t) { const s = SPR[e.key]; return { x: e.x + (t.fx - 0.5) * s.w, y: e.y + (t.fy - 0.5) * s.h }; }

function spawnWave() {
  const st = S.stage, r = Math.random();
  const types = ['vee', 'swoop', 'side', 'weave', 'aces'];
  if (S.stageT > 8) types.push('bomber');
  if (S.stageT > 12) types.push('gunboats');
  if (st > 1) types.push('aces', 'swoop');
  if (st > 2) types.push('bomber', 'mixed');
  const w = pick(types);
  if (w === 'vee') {
    const cx = rand(80, W - 80);
    [0, -1, 1, -2, 2].forEach((o, i) => spawn('fighter', cx + o * 26, -20 - Math.abs(o) * 22, { ai: 'dive', vy: 150 + st * 6, wob: 0 }));
  } else if (w === 'swoop') {
    const left = r < 0.5;
    for (let i = 0; i < 4; i++) spawn('fighter', left ? 60 + i * 30 : W - 60 - i * 30, -20 - i * 30, { ai: 'swoop', dir: left ? 1 : -1, t: -i * 0.18 });
  } else if (w === 'side') {
    const left = r < 0.5, y0 = rand(80, 260);
    for (let i = 0; i < 5; i++) spawn('fighter', left ? -20 - i * 34 : W + 20 + i * 34, y0, { ai: 'side', dir: left ? 1 : -1, y0 });
  } else if (w === 'weave') {
    for (let i = 0; i < 3; i++) spawn('fighter', rand(40, W - 40), -20 - i * 60, { ai: 'dive', vy: 110, wob: rand(50, 90), ph: rand(0, 6) });
  } else if (w === 'aces') {
    const id = Math.random().toString(36).slice(2), dir = r < 0.5 ? -1 : 1, n = 5;
    aceGroups[id] = { left: n, killed: 0 };
    for (let i = 0; i < n; i++) spawn('ace', -100, -100, { ai: 'arc', dir, t: -i * 0.22, gid: id });
  } else if (w === 'bomber') {
    const n = st > 3 ? 2 : 1;
    for (let i = 0; i < n; i++) spawn('bomber', n === 1 ? rand(80, W - 80) : (i ? W * 0.72 : W * 0.28), -40 - i * 40, { ai: 'bomber' });
  } else if (w === 'gunboats') {
    const n = 2 + (st > 2 ? 1 : 0);
    for (let i = 0; i < n; i++) spawn('gunboat', 50 + i * ((W - 100) / Math.max(1, n - 1)), -50 - rand(0, 60), { ai: 'boat' });
  } else if (w === 'mixed') {
    spawn('bomber', W / 2, -40, { ai: 'bomber' });
    for (let i = 0; i < 4; i++) spawn('fighter', i < 2 ? 40 + i * 30 : W - 40 - (i - 2) * 30, -30 - i * 20, { ai: 'dive', vy: 140, wob: 30, ph: i });
  }
}
function spawnCrate() {
  pickups.push({ x: rand(50, W - 50), y: -20, kind: pick(['spread', 'rapid', 'beam', 'homing']), crate: true, cycleCd: 0, t: 0 });
}
function spawnBoss() {
  if (S.stage % 2) spawn('bossBomber', W / 2, -90, { ai: 'bossBomber' });
  else spawn('bossShip', W / 2, -180, { ai: 'bossShip' });
}

function eShoot(x, y, ang, speed) { eBullets.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 4 }); }
function aimAt(x, y) { return Math.atan2(P.y - y, P.x - x); }
function canShoot(e) { return P.alive && e.y > 10 && e.y < H - 140 && e.x > 0 && e.x < W; }

function updateEnemy(e, dt) {
  e.t += dt; e.flash = Math.max(0, e.flash - dt);
  const d = D(), bs = 150 + 18 * (d - 1) * 5;
  if (e.t < 0) return;
  switch (e.ai) {
    case 'dive':
      e.vx = e.wob ? Math.cos(e.t * 2.5 + (e.ph || 0)) * e.wob : 0;
      e.x += e.vx * dt; e.y += e.vy * dt;
      break;
    case 'swoop': {
      e.vy = 220 - e.t * 150; e.vx = e.dir * (40 + e.t * 30);
      e.x += e.vx * dt; e.y += e.vy * dt;
      break;
    }
    case 'side':
      e.vx = e.dir * 160; e.vy = Math.cos(e.t * 2.4) * 70;
      e.x += e.vx * dt; e.y += e.vy * dt;
      break;
    case 'arc': {
      // Half-circle through the screen: from the left (dir -1) or right edge, dipping down to y≈300.
      const R = 230, cx = W / 2, cy = 110;
      const ang = e.dir < 0 ? Math.PI - e.t * 1.05 : e.t * 1.05;
      const nx = cx + Math.cos(ang) * R, ny = cy + Math.sin(ang) * R * 0.85;
      e.vx = (nx - e.x) / dt; e.vy = (ny - e.y) / dt;
      if (e.t < dt * 1.5) { e.vx = 0; e.vy = 1; }
      e.x = nx; e.y = ny;
      if (e.t > Math.PI / 1.05 + 0.3) e.gone = true;
      break;
    }
    case 'bomber':
      e.vy = e.y < 110 ? 70 : 16; e.vx = Math.sin(e.t * 0.7) * 25;
      e.x += e.vx * dt; e.y += e.vy * dt;
      break;
    case 'boat':
      e.vy = SCROLL + 18; e.y += e.vy * dt;
      break;
    case 'bossBomber': {
      if (e.y < 140) { e.y += 45 * dt; e.vy = 1; }
      else { e.x = W / 2 + Math.sin(e.t * 0.45) * 85; e.y = 140 + Math.sin(e.t * 0.9) * 22; }
      e.vx = 0; e.vy = 1;
      break;
    }
    case 'bossShip':
      if (e.y < 200) e.y += 32 * dt;
      e.vy = 1; e.vx = 0;
      break;
  }
  if (e.layer === 'air' && !e.boss && (e.vx || e.vy)) {
    const target = Math.atan2(e.vy, e.vx) - Math.PI / 2;
    e.rot = e.ai === 'bomber' || e.ai === 'dive' ? clamp(e.vx / 300, -0.4, 0.4) : target;
  }
  if (e.dying != null) {
    e.dying -= dt;
    if (Math.random() < dt * 14) explode(e.x + rand(-0.4, 0.4) * SPR[e.key].w, e.y + rand(-0.4, 0.4) * SPR[e.key].h, rand(0.5, 1.1), false);
    if (e.dying <= 0) { e.gone = true; bossDown(e); }
    return;
  }
  // firing
  e.fireT -= dt;
  if (e.fireT <= 0 && canShoot(e)) {
    if (e.type === 'fighter' || e.type === 'ace') {
      if (Math.random() < 0.55) eShoot(e.x, e.y + 8, aimAt(e.x, e.y), bs);
      e.fireT = rand(1.6, 3.2) / d;
    } else if (e.type === 'bomber') {
      const a = aimAt(e.x, e.y); [-0.22, 0, 0.22].forEach(o => eShoot(e.x, e.y + 20, a + o, bs * 0.9));
      e.fireT = 2.2 / d;
    } else if (e.boss && e.t > 3) {
      if (e.type === 'bossBomber') {
        const n = 10 + Math.round(d * 2), off = e.t;
        for (let i = 0; i < n; i++) eShoot(e.x, e.y + 20, off + i / n * Math.PI * 2, bs * 0.75);
        e.fireT = 3.6 / Math.sqrt(d);
      } else {
        e.burst = 7;
        e.fireT = 4.5 / Math.sqrt(d);
      }
    } else e.fireT = 99;
  }
  if (e.burst > 0) {
    e.burstT = (e.burstT || 0) - dt;
    if (e.burstT <= 0) { e.burstT = 0.12; e.burst--; const a = e.t * 3; for (let k = 0; k < 3; k++) eShoot(e.x, e.y, a + k * Math.PI * 2 / 3, bs * 0.65); }
  }
  // turrets
  (e.turrets || []).forEach(t => {
    if (t.dead) return;
    t.flash = Math.max(0, t.flash - dt);
    const p = turretPos(e, t), want = aimAt(p.x, p.y);
    let diff = ((want - t.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    t.ang += clamp(diff, -2.5 * dt, 2.5 * dt);
    t.fireT -= dt;
    if (t.fireT <= 0 && canShoot(p.y > 0 ? p : e) && p.y > 0 && e.t > 2) {
      if (e.boss && Math.random() < 0.4) [-0.15, 0, 0.15].forEach(o => eShoot(p.x, p.y, t.ang + o, bs * 0.85));
      else eShoot(p.x + Math.cos(t.ang) * 10, p.y + Math.sin(t.ang) * 10, t.ang, bs * 0.85);
      t.fireT = (e.boss ? rand(1.7, 2.8) : rand(1.8, 2.8)) / d;
    }
  });
  if (!e.boss && (e.y > H + 90 || (e.t > 1 && (e.x < -140 || e.x > W + 140)) || (e.t > 4 && e.y < -120))) e.gone = true;
}

function hitTurret(e, t, dmg) {
  t.hp -= dmg; t.flash = 0.08;
  if (t.hp <= 0 && !t.dead) {
    t.dead = true; const p = turretPos(e, t); explode(p.x, p.y, 0.8); S.score += 500; popup(p.x, p.y, '500');
  }
}
function damage(e, b, dmg) {
  if (e.dying != null || e.gone) return;
  let mult = 1;
  if (e.boss && e.turrets && e.turrets.some(t => !t.dead)) mult = 0.4; // armor until guns are gone
  e.hp -= dmg * mult; e.flash = 0.06;
  if (e.hp <= 0) kill(e);
  else if (b) sfx.ding();
}
function kill(e) {
  S.kills++;
  if (e.boss) {
    e.dying = 2.2; S.shake = 1.2; eBullets = []; sfx.big();
    (e.turrets || []).forEach(t => t.dead = true);
    return;
  }
  e.gone = true;
  S.score += e.score; popup(e.x, e.y, e.score + '');
  explode(e.x, e.y, e.type === 'bomber' ? 1.4 : e.type === 'gunboat' ? 1.1 : 0.75);
  if (e.type === 'bomber' && Math.random() < 0.5) pickups.push({ x: e.x, y: e.y, kind: S.energy < 60 ? 'energy' : 'bonus', t: 0 });
  if (e.type === 'gunboat' && Math.random() < 0.25) pickups.push({ x: e.x, y: e.y, kind: 'energy', t: 0 });
  if (e.gid && aceGroups[e.gid]) {
    const g = aceGroups[e.gid]; g.killed++;
    if (g.killed === g.left) {
      const kind = S.energy < 50 ? 'energy' : pick(['spread', 'rapid', 'beam', 'homing', 'energy']);
      pickups.push({ x: e.x, y: e.y, kind, t: 0 }); popup(e.x, e.y - 18, 'SQUADRON DOWN!', '#ffe680');
      S.score += 1000;
    }
  }
}
function bossDown(e) {
  S.score += e.score; popup(e.x, e.y, e.score + '', '#ffe680');
  for (let i = 0; i < 6; i++) explode(e.x + rand(-60, 60), e.y + rand(-60, 60), rand(1.2, 2));
  const bonus = Math.round(S.energy) * 100;
  S.score += bonus; S.energy = Math.min(100, S.energy + 50);
  banner('STAGE CLEAR', `Energy bonus ${bonus.toLocaleString()}`, 4);
  S.phase = 'clear'; S.phaseT = 5; sfx.clear();
}

// ---------------- effects ----------------
function explode(x, y, s = 1, sound = true) {
  booms.push({ x, y, s, t: 0, life: 0.55 + s * 0.15, rot: rand(0, 6) });
  for (let i = 0; i < 8 * s; i++) spark(x, y, pick(['#ffe066', '#ff8a2a', '#fff', '#777']), 1);
  if (sound) (s > 1.3 ? sfx.big : sfx.boom)();
  S && (S.shake = Math.max(S.shake, 0.12 * s));
}
function spark(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(40, 200);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.25, 0.6), color, size: rand(1.5, 3) });
  }
}
function popup(x, y, text, color = '#fff') { popups.push({ x, y, text, color, t: 0 }); }

// ---------------- player damage ----------------
function hurt(amount) {
  if (P.inv > 0 || P.loopT > 0 || !P.alive) return;
  S.energy -= amount * (1 + (S.stage - 1) * 0.08); P.inv = 1.1; S.shake = 0.4; S.flash = Math.max(S.flash, 0.15); sfx.hit();
  spark(P.x, P.y, '#fff', 10);
  if (S.energy <= 0) die();
}
function die() {
  S.energy = 0; P.alive = false; explode(P.x, P.y, 2); S.dyingT = 2.2; touch = null;
}

// ---------------- update ----------------
function update(dt) {
  oceanY = (oceanY + SCROLL * dt) % SPR.ocean_tile.h;
  islands.forEach(o => o.y += SCROLL * dt);
  islands = islands.filter(o => o.y < H + 140);
  if (!islands.length || islands[islands.length - 1].y > rand(120, 400)) addIsland();
  clouds.forEach(o => o.y += o.v * dt);
  clouds = clouds.filter(o => o.y < H + 100);
  if (Math.random() < dt * 0.35) addCloud();
  if (mode !== 'play') return;

  S.flash = Math.max(0, S.flash - dt); S.shake = Math.max(0, S.shake - dt);
  if (S.banner) { S.banner.t -= dt; if (S.banner.t <= 0) S.banner = null; }

  // player
  if (P.alive) {
    let mx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), my = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
    if (mx || my) { const l = Math.hypot(mx, my); P.x += mx / l * 230 * dt; P.y += my / l * 230 * dt; }
    P.x = clamp(P.x, 16, W - 16); P.y = clamp(P.y, 60, H - 30);
    if (!touch) P.tilt += (mx - P.tilt) * Math.min(1, dt * 8); else P.tilt *= 0.9;
    P.inv = Math.max(0, P.inv - dt); P.loopT = Math.max(0, P.loopT - dt); P.loopCd = Math.max(0, P.loopCd - dt);
    P.specialCd = Math.max(0, P.specialCd - dt); P.fireT -= dt; P.missileT -= dt;
    if ((keys.fire || touch || autoFire) && P.fireT <= 0 && P.loopT <= 0) fire();
    if (P.weapon !== 'normal') { P.weaponT -= dt; if (P.weaponT <= 0) { P.weapon = 'normal'; popup(P.x, P.y - 30, 'WEAPON EXPIRED', '#aaa'); } }
    S.energy -= dt * 0.45;
    if (S.energy < 25) { S.lowBeep -= dt; if (S.lowBeep <= 0) { sfx.low(); S.lowBeep = 2; } }
    if (S.energy <= 0) die();
  } else {
    S.dyingT -= dt;
    if (S.dyingT <= 0) { gameOver(); return; }
  }

  // stage flow
  S.stageT += dt;
  if (S.phase === 'waves') {
    S.waveT -= dt;
    if (S.waveT <= 0) { spawnWave(); S.waveT = rand(1.9, 3.3) / Math.sqrt(D()); }
    if (S.stageT > STAGE_LEN) { S.phase = 'warning'; S.phaseT = 4; banner('WARNING', S.stage % 2 ? 'Heavy jet bomber inbound' : 'Missile cruiser ahead', 3.6); sfx.warn(); }
  } else if (S.phase === 'warning') {
    S.phaseT -= dt; if (S.phaseT <= 0) { spawnBoss(); S.phase = 'boss'; }
  } else if (S.phase === 'boss') {
    if (Math.random() < dt * 0.25 && enemies.length < 5) spawnWave();
  } else if (S.phase === 'clear') {
    S.phaseT -= dt; if (S.phaseT <= 0) startStage(S.stage + 1);
  }
  S.crateT -= dt; if (S.crateT <= 0 && S.phase !== 'clear') { spawnCrate(); S.crateT = rand(12, 17); }

  // bullets
  pBullets.forEach(b => {
    if (b.homing) {
      b.life -= dt;
      let best = null, bd = 1e9;
      enemies.forEach(e => { if (e.y > -10 && !e.dying) { const dd = dist2(b, e); if (dd < bd) { bd = dd; best = e; } } });
      const sp = Math.min(520, Math.hypot(b.vx, b.vy) + 500 * dt);
      let a = Math.atan2(b.vy, b.vx);
      if (best) { const want = Math.atan2(best.y - b.y, best.x - b.x); let df = ((want - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; a += clamp(df, -6 * dt, 6 * dt); }
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
      if (Math.random() < 0.6) parts.push({ x: b.x, y: b.y, vx: 0, vy: 30, t: 0, life: 0.3, color: '#ccc', size: 2 });
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
  });
  pBullets = pBullets.filter(b => b.y > -30 && b.y < H + 30 && b.x > -30 && b.x < W + 30 && !b.dead && !(b.life <= 0));
  eBullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
  eBullets = eBullets.filter(b => b.y > -20 && b.y < H + 20 && b.x > -20 && b.x < W + 20);

  enemies.forEach(e => updateEnemy(e, dt));

  // player bullets vs enemies
  pBullets.forEach(b => {
    for (const e of enemies) {
      if (b.dead) break;
      if (e.gone || e.dying != null || e.t < 0 || e.y < -40 || b.hits.has(e)) continue;
      if (e.turrets) {
        for (const t of e.turrets) {
          if (t.dead) continue; const p = turretPos(e, t);
          if ((p.x - b.x) ** 2 + (p.y - b.y) ** 2 < (9 + b.r) ** 2) {
            if (!t.shield) hitTurret(e, t, b.dmg); else damage(e, b, b.dmg);
            spark(b.x, b.y, '#ffe680', 2); if (!b.pierce) b.dead = true; b.hits.add(e); break;
          }
        }
        if (b.dead || b.hits.has(e)) continue;
      }
      if (hitsBody(e, b)) {
        damage(e, b, b.dmg); spark(b.x, b.y, '#ffe680', 2); b.hits.add(e);
        if (!b.pierce) b.dead = true;
      }
    }
    // shooting a crate changes what it holds
    pickups.forEach(p => {
      if (b.dead || !p.crate || p.cycleCd > 0) return;
      if ((p.x - b.x) ** 2 + (p.y - b.y) ** 2 < 16 ** 2) {
        p.kind = CRATE_CYCLE[(CRATE_CYCLE.indexOf(p.kind) + 1) % CRATE_CYCLE.length]; p.cycleCd = 0.22; p.y -= 6; b.dead = true; sfx.ding();
      }
    });
  });
  enemies = enemies.filter(e => !e.gone);

  // dangers to player
  if (P.alive) {
    eBullets = eBullets.filter(b => {
      if ((b.x - P.x) ** 2 + (b.y - P.y) ** 2 < (b.r + 6) ** 2 && P.loopT <= 0 && P.inv <= 0) { hurt(10); return false; }
      return true;
    });
    enemies.forEach(e => {
      if (e.layer !== 'air' || e.dying != null || e.t < 0) return;
      if (hitsBody(e, P, 8)) { hurt(e.boss ? 15 : 18); if (!e.boss) { e.hp = 0; kill(e); } }
    });
  }

  // pickups
  pickups.forEach(p => {
    p.t += dt; p.cycleCd = Math.max(0, p.cycleCd - dt);
    p.y += (p.crate ? 55 : 45) * dt; p.x += Math.sin(p.t * 2) * 20 * dt;
    if (P.alive && (p.x - P.x) ** 2 + (p.y - P.y) ** 2 < 24 ** 2) { collect(p); p.gone = true; }
  });
  pickups = pickups.filter(p => !p.gone && p.y < H + 30);

  // effects
  parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; });
  parts = parts.filter(p => p.t < p.life);
  booms.forEach(b => b.t += dt); booms = booms.filter(b => b.t < b.life);
  popups.forEach(p => { p.t += dt; p.y -= 30 * dt; }); popups = popups.filter(p => p.t < 1);
}
function hitsBody(e, b, extra = 0) {
  const s = SPR[e.key];
  if (e.boss) {
    const c = CORES[e.key];
    // bosses: a box for the hull plus the core
    const hw = e.key === 'boss_bomber' ? s.w * 0.45 : s.w * 0.33, hh = e.key === 'boss_bomber' ? s.h * 0.18 : s.h * 0.45;
    const cy = e.y + (c[1] - 0.5) * s.h;
    if (e.key === 'boss_bomber') {
      if (Math.abs(b.x - e.x) < s.w * 0.08 + extra && Math.abs(b.y - e.y) < s.h * 0.45 + extra) return true;
      return Math.abs(b.x - e.x) < hw + extra && Math.abs(b.y - (e.y - s.h * 0.05)) < hh + extra;
    }
    return Math.abs(b.x - e.x) < hw + extra && Math.abs(b.y - cy) < hh + extra;
  }
  return (e.x - b.x) ** 2 + (e.y - b.y) ** 2 < (e.r + (b.r || 0) + extra) ** 2;
}
function collect(p) {
  sfx.pickup();
  if (p.kind === 'energy') { S.energy = Math.min(100, S.energy + 30); popup(p.x, p.y, '+ENERGY', '#5f5'); }
  else if (p.kind === 'bonus') { S.score += 5000; popup(p.x, p.y, '5000', '#ffe066'); }
  else {
    if (P.weapon === p.kind) P.weaponT = Math.min(40, P.weaponT + WEAPON_TIME); else { P.weapon = p.kind; P.weaponT = WEAPON_TIME; }
    popup(p.x, p.y, WEAPONS[p.kind].name + '!', WEAPONS[p.kind].color);
    S.score += 300;
  }
}

// ---------------- draw ----------------
function draw() {
  ctx.save();
  if (S && S.shake > 0 && mode === 'play') ctx.translate(rand(-1, 1) * S.shake * 6, rand(-1, 1) * S.shake * 6);
  // ocean
  const ot = SPR.ocean_tile;
  for (let y = -ot.h + oceanY; y < H; y += ot.h) for (let x = 0; x < W; x += ot.w) ctx.drawImage(ot.img, x, y, ot.w, ot.h);
  islands.forEach(o => spr(o.key, o.x, o.y, o.flip ? Math.PI : 0));

  if (S) {
    // sea enemies + wakes
    enemies.forEach(e => {
      if (e.layer !== 'sea') return;
      const s = SPR[e.key];
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(e.x + rand(-s.w * 0.4, s.w * 0.4), e.y - s.h * 0.5 - rand(0, 18), rand(2, 5), 0, Math.PI * 2); ctx.fill(); }
      drawEnemy(e);
    });
    // shadows for things in the air
    enemies.forEach(e => { if (e.layer === 'air') shadow(e.key, e.x, e.y, e.rot, 1, e.boss ? 1.6 : 1); });
    if (P.alive) shadow('player', P.x, P.y, 0, 1 + loopLift() * 0.3, 1 + loopLift() * 1.5);
    // pickups
    pickups.forEach(p => {
      const k = 'pickup_' + p.kind, pulse = 1 + Math.sin(p.t * 6) * 0.06;
      if (p.crate) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(p.x, p.y, 18, p.t * 2, p.t * 2 + Math.PI * 2); ctx.stroke(); ctx.restore(); }
      spr(k, p.x, p.y, 0, pulse);
    });
    // air enemies
    enemies.forEach(e => { if (e.layer === 'air') drawEnemy(e); });
    // player
    if (P.alive) drawPlayer();
    pBullets.forEach(b => spr(b.key, b.x, b.y, Math.atan2(b.vy, b.vx) + Math.PI / 2));
    eBullets.forEach(b => spr('bullet_enemy', b.x, b.y));
    booms.forEach(b => {
      const k = b.t / b.life;
      spr('explosion', b.x, b.y, b.rot, b.s * (0.4 + k * 0.9), 1 - k * k);
    });
    parts.forEach(p => { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); });
    ctx.globalAlpha = 1;
  }
  clouds.forEach(o => spr(o.key, o.x, o.y, 0, o.s, 0.75));
  ctx.restore();

  if (S && (mode === 'play' || mode === 'paused')) drawHud();
  if (S && S.flash > 0) { ctx.fillStyle = `rgba(255,255,230,${Math.min(0.8, S.flash)})`; ctx.fillRect(0, 0, W, H); }
}
function loopLift() { return P.loopT > 0 ? Math.sin((1 - P.loopT / 1.1) * Math.PI) : 0; }
function drawPlayer() {
  if (P.inv > 0 && Math.floor(P.inv * 16) % 2 === 0) return;
  const lift = loopLift();
  ctx.save(); ctx.translate(P.x, P.y);
  if (P.loopT > 0) {
    const k = 1 - P.loopT / 1.1;
    ctx.scale(Math.cos(k * Math.PI * 2) * (1 + lift * 0.35), 1 + lift * 0.35);
  } else ctx.scale(1 - Math.abs(P.tilt) * 0.18, 1);
  if (SPR.player.custom) {
    const flicker = 2 * Math.sin(performance.now() / 34);
    for (const x of [-2.3, 2.3]) {
      const flame = ctx.createLinearGradient(0, 17, 0, 25 + flicker);
      flame.addColorStop(0, '#efffff');
      flame.addColorStop(0.24, '#83f6ff');
      flame.addColorStop(0.56, '#508fffbb');
      flame.addColorStop(1, '#7357f000');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(x - 2, 17);
      ctx.lineTo(x + 2, 17);
      ctx.lineTo(x, 25 + flicker);
      ctx.fill();
    }
  }
  spr('player', 0, 0);
  ctx.restore();
}
function drawEnemy(e) {
  const s = SPR[e.key];
  spr(e.key, e.x, e.y, e.rot);
  if (e.flash > 0) sprFlash(e.key, e.x, e.y, e.rot, 1, 0.7);
  (e.turrets || []).forEach(t => {
    const p = turretPos(e, t);
    if (t.dead) { ctx.fillStyle = 'rgba(30,25,20,.8)'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill(); if (Math.random() < 0.3) parts.push({ x: p.x + rand(-3, 3), y: p.y, vx: rand(-10, 10), vy: -30, t: 0, life: 0.6, color: 'rgba(60,60,60,.6)', size: 4 }); return; }
    spr('turret', p.x, p.y, t.ang + Math.PI / 2);
    if (t.flash > 0) sprFlash('turret', p.x, p.y, t.ang + Math.PI / 2, 1, 0.8);
  });
  if (e.boss && e.dying == null && e.t > 0) {
    // boss health bar
    const bw = 200, x = (W - bw) / 2, y = 54;
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 2, y - 2, bw + 4, 8);
    ctx.fillStyle = '#ff5a5f'; ctx.fillRect(x, y, bw * Math.max(0, e.hp / e.maxHp), 4);
  }
  void s;
}
function txt(t, x, y, size, color = '#fff', align = 'left', weight = 900) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, size * 0.2); ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineJoin = 'round';
  ctx.strokeText(t, x, y); ctx.fillStyle = color; ctx.fillText(t, x, y);
}
function drawHud() {
  ctx.fillStyle = 'rgba(5,18,32,.85)';
  ctx.fillRect(46, 6, W - 52, 43);
  ctx.strokeStyle = '#6bb9ce77'; ctx.lineWidth = 1;
  ctx.strokeRect(46.5, 6.5, W - 53, 42);
  txt(S.score.toLocaleString(), 52, 18, 16);
  txt('HI ' + Math.max(hi, S.score).toLocaleString(), W / 2 + 30, 18, 12, '#ffe680', 'center');
  txt('STAGE ' + S.stage, W - 10, 18, 12, '#bfe8ff', 'right');
  // energy
  const ex = 52, ey = 32, ew = 170, eh = 9, en = clamp(S.energy, 0, 100) / 100;
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(ex - 2, ey - 2, ew + 4, eh + 4);
  ctx.fillStyle = en > 0.5 ? '#3fd16a' : en > 0.25 ? '#ffd23f' : (Math.floor(performance.now() / 200) % 2 ? '#ff4040' : '#a01818');
  ctx.fillRect(ex, ey, ew * en, eh);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(ex, ey, ew * en, 3);
  ctx.fillStyle = 'rgba(5,18,32,.42)';
  for (let i = 1; i < 10; i++) ctx.fillRect(ex + i * ew / 10 - 0.5, ey, 1, eh);
  txt('ENERGY', ex + ew + 6, ey + 5, 9, '#fff', 'left', 800);
  // weapon
  const wpn = WEAPONS[P.weapon];
  txt(wpn.name, W - 10, 40, 11, wpn.color, 'right');
  if (P.weapon !== 'normal') {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W - 72, 50, 62, 4);
    ctx.fillStyle = wpn.color; ctx.fillRect(W - 72, 50, 62 * Math.min(1, P.weaponT / WEAPON_TIME), 4);
  }
  // loop + special readiness (keyboard players)
  if (!isTouch) {
    txt(P.loopCd > 0 ? 'LOOP …' : 'LOOP [X]', 10, H - 14, 10, P.loopCd > 0 ? '#888' : '#bfe8ff');
    txt('THUNDER [C]', W - 10, H - 14, 10, S.energy > 20 ? '#ffe680' : '#888', 'right');
  }
  if (S.banner) {
    const b = S.banner, k = Math.min(1, (b.max - b.t) * 4, b.t * 2);
    ctx.globalAlpha = k;
    const warn = b.title === 'WARNING';
    if (warn) { ctx.fillStyle = 'rgba(200,0,0,.25)'; ctx.fillRect(0, H * 0.38, W, 80); }
    txt(b.title, W / 2, H * 0.42, 34, warn ? (Math.floor(performance.now() / 250) % 2 ? '#ff4d4d' : '#fff') : '#ffe680', 'center');
    txt(b.sub, W / 2, H * 0.42 + 34, 14, '#fff', 'center', 700);
    ctx.globalAlpha = 1;
  }
  popups.forEach(p => { ctx.globalAlpha = 1 - p.t; txt(p.text, p.x, p.y, 11, p.color, 'center', 800); });
  ctx.globalAlpha = 1;
  // touch button cooldown visuals
  btnLoop.classList.toggle('cool', P.loopCd > 0);
  btnThunder.classList.toggle('cool', S.energy <= 20 || P.specialCd > 0);
}

// ---------------- screens ----------------
const $ = id => document.getElementById(id);
const screens = ['title', 'how', 'pauseScr', 'overScr'];
function show(id) { screens.forEach(s => $(s).classList.toggle('hidden', s !== id)); $('touchBtns').classList.toggle('hidden', !(id === null && isTouch)); $('btnPause').classList.toggle('hidden', id !== null); }
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let autoFire = false;
const btnLoop = $('btnLoop'), btnThunder = $('btnThunder');

function start() {
  initAudio(); newGame(); mode = 'play'; show(null);
  // Practice shortcuts: ?stage=3 starts at that stage, ?skip=69 jumps ahead in the stage (past 70 = straight to the boss).
  if (params.get('stage')) startStage(Math.max(1, +params.get('stage') | 0));
  if (params.get('skip')) S.stageT = +params.get('skip') || 0;
}
function pause() { mode = 'paused'; touch = null; show('pauseScr'); }
function resume() { mode = 'play'; show(null); last = performance.now(); }
function gameOver() {
  mode = 'over';
  const best = S.score > hi; if (best) { hi = S.score; localStorage.setItem('aircombat.hi', hi); }
  $('ovScore').textContent = S.score.toLocaleString(); $('ovHi').textContent = hi.toLocaleString();
  $('ovStage').textContent = S.maxStage; $('ovKills').textContent = S.kills;
  $('newHi').classList.toggle('hidden', !best);
  show('overScr');
}
function toggleMute() {
  muted = !muted; localStorage.setItem('aircombat.muted', muted ? '1' : '0');
  document.querySelectorAll('.mute').forEach(b => b.textContent = muted ? '🔇 Sound: Off' : '🔊 Sound: On');
}
function drawLogo() {
  const c = $('logo'), s = SPR.title_logo, g = c.getContext('2d'), k = 3;
  c.width = s.w * k; c.height = s.h * k; g.clearRect(0, 0, c.width, c.height); g.drawImage(s.img, 0, 0, c.width, c.height);
}
drawLogo();
$('titleHi').textContent = hi.toLocaleString();

$('btnPlay').onclick = start;
$('btnHow').onclick = () => show('how');
$('btnHowBack').onclick = () => show('title');
$('btnPause').onclick = () => mode === 'play' && pause();
$('btnResume').onclick = resume;
$('btnRestart').onclick = start;
$('btnQuit').onclick = () => { mode = 'title'; S = null; $('titleHi').textContent = hi.toLocaleString(); show('title'); };
$('btnAgain').onclick = start;
$('btnOverHome').onclick = () => { mode = 'title'; S = null; $('titleHi').textContent = hi.toLocaleString(); show('title'); };
document.querySelectorAll('.mute').forEach(b => b.onclick = toggleMute);
muted = !muted; toggleMute();
const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); initAudio(); if (mode === 'play') fn(); });
tap(btnLoop, doLoop); tap(btnThunder, doSpecial);

// ---------------- loop ----------------
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (mode !== 'paused') update(dt);
  draw();
  requestAnimationFrame(frame);
}
show('title');
requestAnimationFrame(frame);
})();
