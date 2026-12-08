/* Boffymania — Boffy the sloth roams the playroom grabbing candy bar minis before the timer runs out,
 * dodging an ever-growing army of toys. All pictures come from assets/manifest.js (see ASSETS.md).
 * Tuning values are in CFG and levelCfg(). */
(() => {
  "use strict";

  const W = 540, H = 960;
  const ARENA = { x0: 26, y0: 124, x1: 514, y1: 934 }; // walkable floor (the score bar covers the top)
  const CFG = {
    speed: 250,             // Boffy's top speed (px/s)
    accel: 12,              // how quickly Boffy reaches the stick's speed (lower = floatier)
    slipAccel: 1.4,         // ...while sliding on marbles
    slipTime: 1.2,
    sneakerBoost: 1.5, sneakerTime: 6,
    r: 26,                  // Boffy's collision radius
    turnRate: 12,           // how fast Boffy turns to face where he's going
    stick: 70,              // joystick radius (game px)
    lives: 3, maxLives: 5,
    chainWindow: 1.6,       // seconds between grabs to keep a chain going
    pointsMini: 10, pointsGold: 50, bagMinis: 5,
    clockBonus: 5,
    hurtTime: 0.55, invulnTime: 1.6, dropOnHit: 2,
  };
  // Level recipe: time, goal, how many minis lie on the floor at once, and how many of each toy.
  function levelCfg(L) {
    const n = (from, ...more) => (L >= from ? 1 + more.filter((m) => L >= m).length : 0);
    return {
      time: 45,
      goal: Math.min(50, 20 + (L - 1) * 3),
      field: 6 + Math.min(L, 5),
      floor: `bg_floor_${((L - 1) % 3) + 1}`,
      toys: {
        brick: 2 + Math.min(L, 7),
        racecar: n(2, 6, 9),
        ball: n(3, 8),
        marbles: n(3, 7),
        soldier: n(4, 9),
        barbarian: n(5, 10),
        top: n(6),
        teeth: n(6, 10),
        robot: n(7, 11),
        block: L >= 7 ? 2 + (L >= 9 ? 1 : 0) : 0,
        dino: n(8, 12),
      },
    };
  }

  const A = window.BOFFY_ASSETS || {};
  const ANIMS = window.BOFFY_ANIMS || {};
  const TOYINFO = window.BOFFY_TOYS || {};
  const $ = (id) => document.getElementById(id);
  const canvas = $("game"), ctx = canvas.getContext("2d");
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const angTo = (a, b) => Math.atan2(b.x - a.x, -(b.y - a.y)); // 0 = up
  const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

  // ---------------------------------------------------------------- assets
  // Loads every picture in the manifest. If the listed file is missing, the same name is tried as
  // .webp/.jpg/.jpeg too, so art saved in another format still works. bust skips the browser cache.
  const img = {};
  const EXTS = ["", ".webp", ".jpg", ".jpeg"];
  const ORIG = {};
  function loadOne(k, bust) {
    const base = (ORIG[k] = ORIG[k] || A[k].file);
    const stem = base.replace(/\.(png|webp|jpe?g)$/i, "");
    return new Promise((done) => {
      let i = 0;
      const im = new Image();
      const tryNext = () => {
        if (i >= EXTS.length) { A[k].missing = true; img[k] = im; return done(); }
        const f = EXTS[i++] ? stem + EXTS[i - 1] : base;
        im.onload = () => {
          A[k].file = f + (bust ? `?v=${bust}` : ""); A[k].missing = false; img[k] = im;
          // Centered sprites (candy, toys, badges) are trimmed to their visible outline, so empty margins in the
          // art don't change how big they look. Boffy's top-down frames keep their canvas so frames line up.
          if (A[k].anchor === "c" && !k.startsWith("boffy_top")) trim[k] = trimmed(im); else delete trim[k];
          done();
        };
        im.onerror = tryNext;
        im.src = f + (bust ? `?v=${bust}` : "");
      };
      tryNext();
    });
  }
  function loadAll(bust) {
    return Promise.all(Object.keys(A).map((k) => loadOne(k, bust))).then(fillDomImages);
  }
  const ok = (k) => img[k] && img[k].complete && img[k].naturalWidth > 0;
  const trim = {};
  // Copy of a picture cut down to its non-transparent area (+2px). Returns null if the browser won't let us
  // read the pixels (e.g. when the game is opened straight from a file instead of a web server).
  function trimmed(im) {
    try {
      const W0 = im.naturalWidth, H0 = im.naturalHeight;
      const c = document.createElement("canvas"); c.width = W0; c.height = H0;
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, W0, H0).data;
      let x0 = W0, y0 = H0, x1 = -1, y1 = -1;
      for (let y = 0; y < H0; y++) for (let i = 0; i < W0; i++) {
        if (d[(y * W0 + i) * 4 + 3] > 16) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) return null;
      x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W0 - 1, x1 + 2); y1 = Math.min(H0 - 1, y1 + 2);
      if (x1 - x0 + 1 >= W0 - 2 && y1 - y0 + 1 >= H0 - 2) return null; // nothing to trim
      const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
      o.getContext("2d").drawImage(im, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      return o;
    } catch (e) { return null; }
  }
  function fillDomImages() {
    document.querySelectorAll("img[data-key]").forEach((el) => { el.src = A[el.dataset.key]?.file || ""; });
  }
  // Draw a picture at its manifest size. anchor 'c' = (x, y) is its center and it can rotate (0 = pointing up);
  // anchor 'b' = (x, y) is its bottom-center point.
  function spr(k, x, y, o = {}, c2 = ctx) {
    const a = A[k];
    const h = ((a && a.h) || 64) * (o.scale || 1);
    if (!ok(k)) {
      c2.fillStyle = "#f0f"; c2.fillRect(x - h / 3, y - h / 2, h * 2 / 3, h);
      return;
    }
    const im = trim[k] || img[k];
    const w = h * (im.naturalWidth || im.width) / (im.naturalHeight || im.height);
    c2.save();
    c2.globalAlpha = o.alpha ?? 1;
    c2.translate(x, y);
    if (o.ang) c2.rotate(o.ang);
    if (a.anchor === "c") c2.drawImage(im, -w / 2, -h / 2, w, h);
    else c2.drawImage(im, -w / 2, -h, w, h);
    c2.restore();
  }
  const sizeOf = (k) => (A[k] && A[k].h) || 50;

  // ---------------------------------------------------------------- sound (tiny synth, no files)
  let actx = null, soundOn = localStorage.getItem("boffy.sound") !== "off";
  function tone(freq, dur = 0.12, type = "sine", vol = 0.15, when = 0, slide = 0) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* audio not available */ }
  }
  const sfx = {
    grab: (c) => tone(660 * Math.pow(2, Math.min(c, 12) / 12), 0.09, "triangle", 0.1),
    gold: () => [0, 4, 7, 12].forEach((s, i) => tone(784 * Math.pow(2, s / 12), 0.12, "triangle", 0.1, i * 0.05)),
    pickup: () => { tone(880, 0.08, "triangle", 0.1); tone(1320, 0.1, "triangle", 0.1, 0.07); },
    hurt: () => tone(180, 0.3, "sawtooth", 0.12, 0, 0.4),
    slip: () => tone(500, 0.25, "sine", 0.06, 0, 1.8),
    dart: () => tone(900, 0.08, "square", 0.04, 0, 0.5),
    tick: () => tone(1000, 0.04, "square", 0.04),
    goal: () => [0, 7, 12].forEach((s, i) => tone(523 * Math.pow(2, s / 12), 0.15, "triangle", 0.12, i * 0.08)),
    clear: () => [0, 4, 7, 12, 16].forEach((s, i) => tone(523 * Math.pow(2, s / 12), 0.2, "triangle", 0.12, i * 0.09)),
    achieve: () => [0, 4, 7, 12, 16].forEach((s, i) => tone(659 * Math.pow(2, s / 12), 0.18, "sine", 0.1, i * 0.07)),
    over: () => [0, -3, -7, -12].forEach((s, i) => tone(392 * Math.pow(2, s / 12), 0.3, "triangle", 0.12, i * 0.2)),
  };

  // ---------------------------------------------------------------- saved data (this device only)
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };
  const MAX_SCORES = 10;
  let scores = load("bm.scores", []);      // [{name, score, minis, level, date}]
  let stats = load("bm.stats", {});        // lifetime totals: games, minis, bricks
  let unlocked = load("bm.ach", {});       // {achievementId: unlock time}
  const ACH = window.BOFFY_ACHIEVEMENTS || [];

  // Unlock rules. g = this game, t = lifetime totals (including this game).
  const RULES = {
    first_mini: (g) => g.minis >= 1,
    minis50:    (g) => g.minis >= 50,
    minis150:   (g) => g.minis >= 150,
    gold:       (g) => g.golds >= 1,
    chain10:    (g) => g.bestChain >= 10,
    level3:     (g) => g.cleared >= 3,
    level5:     (g) => g.cleared >= 5,
    level10:    (g) => g.cleared >= 10,
    perfect:    (g) => g.perfects >= 1,
    speedy:     (g) => g.speedy,
    score2000:  (g) => g.score >= 2000,
    score10000: (g) => g.score >= 10000,
    score25000: (g) => g.score >= 25000,
    big_heart:  (g) => g.lives >= 5,
    bricks10:   (g, t) => t.bricks >= 10,
    minis1000:  (g, t) => t.minis >= 1000,
    games10:    (g, t) => t.games >= 10,
  };
  const STAT_KEYS = ["minis", "bricks"];
  function lifetime() {
    const t = { games: stats.games || 0 };
    for (const k of STAT_KEYS) t[k] = (stats[k] || 0) + (S && !S.folded ? S[k] : 0);
    return t;
  }
  function checkAchievements() {
    if (!S) return;
    const t = lifetime();
    for (const a of ACH) {
      if (unlocked[a.id] || !RULES[a.id] || !RULES[a.id](S, t)) continue;
      unlocked[a.id] = Date.now(); save("bm.ach", unlocked);
      S.newAch.push(a.id);
      toastQueue.push(a);
    }
  }
  const toastQueue = [];
  let toastT = 0;
  function tickToast(dt) {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $("toast").hidden = true; return; }
    const a = toastQueue.shift();
    if (!a) return;
    $("toastImg").src = A[`badge_${a.id}`]?.file || "";
    $("toastName").textContent = a.name;
    const el = $("toast"); el.hidden = true; void el.offsetWidth; el.hidden = false;
    toastT = 2.6;
    sfx.achieve();
  }

  const qualifies = (score) => score > 0 && (scores.length < MAX_SCORES || score > scores[scores.length - 1].score);
  function addScore(name, g) {
    const entry = { name, score: g.score, minis: g.minis, level: g.level, date: Date.now() };
    scores.push(entry);
    scores.sort((a, b) => b.score - a.score || a.date - b.date);
    scores = scores.slice(0, MAX_SCORES);
    save("bm.scores", scores);
    return entry;
  }
  function renderScores(ol, highlight) {
    ol.innerHTML = "";
    scores.forEach((e, i) => {
      const li = document.createElement("li");
      if (e === highlight) li.className = "me";
      const cells = [[`${i + 1}`, "rk"], [e.name, "nm"], [e.score.toLocaleString(), "sc"], [`lvl ${e.level}`, "kd"]];
      for (const [txt, cls] of cells) { const sp = document.createElement("span"); sp.className = cls; sp.textContent = txt; li.append(sp); }
      li.title = `${new Date(e.date).toLocaleDateString()} · ${e.minis} minis`;
      ol.append(li);
    });
  }
  function renderAchievements() {
    const ul = $("achList"); ul.innerHTML = "";
    let n = 0;
    for (const a of ACH) {
      const got = !!unlocked[a.id]; n += got;
      const li = document.createElement("li"); li.className = got ? "" : "locked";
      const im = document.createElement("img"); im.alt = ""; im.src = A[got ? `badge_${a.id}` : "badge_locked"]?.file || "";
      const d = document.createElement("div"), b = document.createElement("b"), sp = document.createElement("span");
      b.textContent = a.name; sp.textContent = got ? `${a.desc} · ${new Date(unlocked[a.id]).toLocaleDateString()}` : a.desc;
      d.append(b, sp); li.append(im, d); ul.append(li);
    }
    $("achSummary").textContent = `${n} of ${ACH.length} unlocked`;
  }
  const achCountText = () => `${ACH.filter((a) => unlocked[a.id]).length}/${ACH.length}`;

  // ---------------------------------------------------------------- state
  let S = null;            // current game, or null on the title screen
  let mode = "loading";    // loading | title | intro | play | pause | clear | over | scores | ach | art
  let best = load("bm.best", 0);
  let titleT = 0;

  function newGame() {
    S = {
      level: 0, score: 0, lives: CFG.lives, minis: 0, golds: 0, bricks: 0,
      chain: 0, bestChain: 0, lastGrab: -9, cleared: 0, perfects: 0, speedy: false,
      newAch: [], saved: false, folded: false,
      fx: [], texts: [],
    };
    setupLevel(1);
  }

  function setupLevel(L) {
    const c = levelCfg(L);
    Object.assign(S, {
      level: L, cfg: c, t: 0, time: c.time, levelMinis: 0, hits: 0, goalHit: false, lastTick: 99,
      boffy: { x: (ARENA.x0 + ARENA.x1) / 2, y: (ARENA.y0 + ARENA.y1) / 2 + 120, vx: 0, vy: 0, ang: 0 },
      hurtT: 0, invulnT: 0, slipT: 0, sneakerT: 0, grabT: 0, animT: 0, walkPhase: 0, shake: 0,
      toys: [], items: [], fx: [], texts: [],
      nextGold: rand(8, 13), nextClock: rand(14, 20), nextBag: rand(11, 16), nextSneaker: L >= 2 ? rand(16, 24) : 1e9,
      heartAt: S.lives < CFG.maxLives && Math.random() < 0.6 ? rand(10, 30) : 1e9,
    });
    for (const [type, n] of Object.entries(c.toys)) for (let i = 0; i < n; i++) addToy(type);
    for (let i = 0; i < c.field; i++) spawnItem("mini", true);
  }

  // ---------------------------------------------------------------- toys
  // r = collision radius (fraction of picture size); harm = hurts Boffy; solid = blocks movement; slip = marbles.
  const TOY = {
    brick:     { keys: ["toy_brick_red", "toy_brick_blue", "toy_brick_yellow"], r: 0.42, harm: true },
    block:     { keys: ["toy_block"], solid: true },
    marbles:   { keys: ["toy_marbles"], r: 0.45, slip: true },
    racecar:   { keys: ["toy_racecar"], r: 0.3, harm: true, moving: true },
    ball:      { keys: ["toy_ball"], r: 0.45, harm: true, moving: true },
    top:       { keys: ["toy_top"], r: 0.45, harm: true, moving: true },
    teeth:     { keys: ["toy_teeth"], r: 0.42, harm: true, moving: true },
    robot:     { keys: ["toy_robot"], r: 0.38, harm: true, moving: true },
    soldier:   { keys: ["toy_soldier"], r: 0.34, harm: true, moving: true },
    barbarian: { keys: ["toy_barbarian"], r: 0.32, harm: true, moving: true },
    dino:      { keys: ["toy_dino"], r: 0.34, harm: true, moving: true },
    dart:      { keys: ["toy_dart"], r: 0.3, harm: true, moving: true },
  };
  const nameOfType = (type) => TOYINFO[TOY[type].keys[0]] || { name: type, tip: "" };

  function freeSpot(r, minFromBoffy, tries = 60) {
    for (let i = 0; i < tries; i++) {
      const p = { x: rand(ARENA.x0 + r + 6, ARENA.x1 - r - 6), y: rand(ARENA.y0 + r + 6, ARENA.y1 - r - 6) };
      if (S.boffy && dist(p, S.boffy) < minFromBoffy) continue;
      if (S.toys.some((t) => !t.moving && dist(p, t) < t.r + r + 26)) continue;
      if (S.items.some((t) => dist(p, t) < r + 30)) continue;
      return p;
    }
    return null;
  }

  const setVel = (o, sp, a = o.ang) => { o.vx = Math.sin(a) * sp; o.vy = -Math.cos(a) * sp; };

  function addToy(type, at) {
    const d = TOY[type], k = pick(d.keys), size = sizeOf(k);
    const o = { type, k, r: d.solid ? size * 0.46 : size * d.r, harm: !!d.harm, solid: !!d.solid, slip: !!d.slip,
                moving: !!d.moving, vx: 0, vy: 0, ang: d.moving ? rand(-Math.PI, Math.PI) : rand(-0.4, 0.4), t: rand(0, 3), st: 0, spin: 0 };
    const p = at || freeSpot(o.r, type === "brick" || type === "block" || type === "marbles" ? 150 : 230);
    if (!p) return null;
    Object.assign(o, p);
    const L = S.level;
    if (type === "racecar") { o.ang = pick([0.5, 1.1, 2.0, 2.6, -0.5, -1.1, -2.0, -2.6]) + rand(-0.2, 0.2); setVel(o, 280 + L * 8); }
    if (type === "ball") setVel(o, 190 + L * 5);
    if (type === "top") setVel(o, 100);
    if (type === "robot") { o.ang = pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]); setVel(o, 95 + L * 3); }
    if (type === "soldier") { setVel(o, 60); o.st = rand(1.5, 2.5); }
    if (type === "dino") { o.mode = "rest"; o.st = rand(1, 2.5); }
    if (type === "teeth") o.st = rand(0.2, 0.8);
    S.toys.push(o);
    return o;
  }

  // bounce a moving thing off the arena walls and solid blocks. Returns true if it bounced.
  function bounce(o) {
    let hit = false;
    if (o.x < ARENA.x0 + o.r) { o.x = ARENA.x0 + o.r; o.vx = Math.abs(o.vx); hit = true; }
    if (o.x > ARENA.x1 - o.r) { o.x = ARENA.x1 - o.r; o.vx = -Math.abs(o.vx); hit = true; }
    if (o.y < ARENA.y0 + o.r) { o.y = ARENA.y0 + o.r; o.vy = Math.abs(o.vy); hit = true; }
    if (o.y > ARENA.y1 - o.r) { o.y = ARENA.y1 - o.r; o.vy = -Math.abs(o.vy); hit = true; }
    for (const b of S.toys) if (b.solid && pushOut(o, b, true)) hit = true;
    return hit;
  }
  // circle o vs square block b; pushes o out. reflect = also bounce its velocity.
  function pushOut(o, b, reflect) {
    const hs = b.r * 0.92;
    const cx = clamp(o.x, b.x - hs, b.x + hs), cy = clamp(o.y, b.y - hs, b.y + hs);
    const dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy);
    if (d >= o.r) return false;
    if (d === 0) { o.y = b.y - hs - o.r; return true; }
    const push = o.r - d;
    o.x += dx / d * push; o.y += dy / d * push;
    if (reflect) { if (Math.abs(dx) > Math.abs(dy)) o.vx = Math.sign(dx) * Math.abs(o.vx); else o.vy = Math.sign(dy) * Math.abs(o.vy); }
    return true;
  }

  function tickToy(o, dt) {
    const B = S.boffy, L = S.level;
    o.t += dt;
    switch (o.type) {
      case "top":
        o.st -= dt;
        if (o.st <= 0) { o.st = rand(1.2, 2); o.ang = rand(-Math.PI, Math.PI); setVel(o, 100 + L * 3); }
        o.spin += dt * 14;
        break;
      case "robot":
        o.st += dt;
        if (o.st > 1.6) { o.st = 0; o.ang += Math.PI / 2; setVel(o, 95 + L * 3); }
        break;
      case "teeth":
        o.st -= dt;
        o.vx *= Math.exp(-4 * dt); o.vy *= Math.exp(-4 * dt);
        if (o.st <= 0) { o.st = 0.75; o.ang = angTo(o, B); setVel(o, 230 + L * 6); tone(300, 0.05, "square", 0.03); }
        o.hop = Math.max(0, Math.sin((0.75 - o.st) / 0.75 * Math.PI));
        break;
      case "barbarian":
        o.ang += clamp(angDiff(o.ang, angTo(o, B)), -2.5 * dt, 2.5 * dt);
        setVel(o, Math.min(115, 58 + L * 4));
        break;
      case "soldier":
        o.st -= dt;
        if (o.aim > 0) {
          o.aim -= dt; o.vx = o.vy = 0; o.ang = angTo(o, B);
          if (o.aim <= 0) {
            const d = addToy("dart", { x: o.x + Math.sin(o.ang) * o.r * 1.6, y: o.y - Math.cos(o.ang) * o.r * 1.6 });
            if (d) { d.ang = o.ang; setVel(d, 270 + L * 6); sfx.dart(); }
            o.ang = rand(-Math.PI, Math.PI); setVel(o, 60); o.st = rand(2.2, 3.2);
          }
        } else {
          if (Math.hypot(o.vx, o.vy) > 5) o.ang = Math.atan2(o.vx, -o.vy);
          if (o.st <= 0) o.aim = 0.55;
        }
        break;
      case "dino":
        o.st -= dt;
        if (o.mode === "rest") {
          o.vx *= Math.exp(-5 * dt); o.vy *= Math.exp(-5 * dt);
          if (o.st <= 0) { o.mode = "wind"; o.st = 0.65; }
        } else if (o.mode === "wind") {
          o.ang = angTo(o, B); o.shake = 3;
          if (o.st <= 0) { o.mode = "charge"; o.st = 0.8; o.shake = 0; setVel(o, 390 + L * 6); tone(120, 0.3, "sawtooth", 0.06, 0, 0.7); }
        } else if (o.st <= 0) { o.mode = "rest"; o.st = rand(1.2, 2.2); }
        break;
    }
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.type === "dart") {
      if (o.x < ARENA.x0 || o.x > ARENA.x1 || o.y < ARENA.y0 || o.y > ARENA.y1 ||
          S.toys.some((b) => b.solid && Math.abs(o.x - b.x) < b.r && Math.abs(o.y - b.y) < b.r)) o.dead = true;
      return;
    }
    if (bounce(o)) {
      if (o.type === "robot") { o.ang += Math.PI / 2; setVel(o, 95 + L * 3); }
      if (o.type === "dino" && o.mode === "charge") { o.mode = "rest"; o.st = rand(1.2, 2); }
    }
    if (o.type === "ball") o.spin += dt * Math.hypot(o.vx, o.vy) / 30;
    else if (["racecar", "robot", "teeth", "barbarian"].includes(o.type) || (o.type === "dino" && o.mode === "charge")) {
      if (Math.hypot(o.vx, o.vy) > 5) o.ang = Math.atan2(o.vx, -o.vy);
    }
  }

  // ---------------------------------------------------------------- items
  const ITEM_KEY = { mini: "mini", gold: "mini_gold", bag: "mini_bag", clock: "pickup_clock", heart: "pickup_heart", sneaker: "pickup_sneaker" };
  function spawnItem(kind, quiet, at) {
    const k = ITEM_KEY[kind], r = sizeOf(k) * 0.55;
    const p = at || freeSpot(r, 110);
    if (!p) return null;
    const it = { kind, k, x: p.x, y: p.y, r, t: 0, ang: rand(-0.5, 0.5), life: { gold: 6, bag: 7, clock: 8, heart: 9, sneaker: 8 }[kind] || 0, pop: quiet ? 1 : 0 };
    S.items.push(it);
    return it;
  }

  // ---------------------------------------------------------------- input
  const keys = {};
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return; // typing a name
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k.startsWith("arrow") || k === " ") e.preventDefault();
    if (e.repeat) return;
    if (mode === "play" && (k === "p" || k === "escape")) setMode("pause");
    else if (mode === "pause" && (k === "p" || k === "escape")) setMode("play");
    else if (k === "enter" || k === " ") {
      if (mode === "title") start();
      else if (mode === "intro") go();
      else if (mode === "clear") next();
      else if (mode === "over" && $("nameForm").hidden) start();
      else if (mode === "scores" || mode === "ach" || mode === "art") setMode(backTo);
    } else if (k === "escape" && (mode === "scores" || mode === "ach" || mode === "art")) setMode(backTo);
  });
  addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });

  // floating joystick: touch/click anywhere and drag
  let stick = null;
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "play") return;
    const p = toGame(e);
    stick = { id: e.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!stick || e.pointerId !== stick.id) return;
    const p = toGame(e);
    stick.x = p.x; stick.y = p.y;
    // drag the base along if the finger goes past the rim, so direction changes stay quick
    const dx = stick.x - stick.ox, dy = stick.y - stick.oy, d = Math.hypot(dx, dy);
    if (d > CFG.stick) { stick.ox = stick.x - dx / d * CFG.stick; stick.oy = stick.y - dy / d * CFG.stick; }
  });
  const endStick = (e) => { if (stick && e.pointerId === stick.id) stick = null; };
  canvas.addEventListener("pointerup", endStick);
  canvas.addEventListener("pointercancel", endStick);

  function inputVec() {
    let x = 0, y = 0;
    if (keys.arrowleft || keys.a) x -= 1;
    if (keys.arrowright || keys.d) x += 1;
    if (keys.arrowup || keys.w) y -= 1;
    if (keys.arrowdown || keys.s) y += 1;
    if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d }; }
    if (stick) {
      const dx = (stick.x - stick.ox) / CFG.stick, dy = (stick.y - stick.oy) / CFG.stick, d = Math.hypot(dx, dy);
      if (d < 0.15) return { x: 0, y: 0 };
      const m = Math.min(1, d);
      return { x: dx / d * m, y: dy / d * m };
    }
    return { x: 0, y: 0 };
  }

  // ---------------------------------------------------------------- effects
  function text(s, x, y, color = "#fff", size = 26) { S.texts.push({ s, x, y, color, size, t: 0 }); }
  function burst(x, y, k, n, sc = 0.6) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(100, 260);
      S.fx.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: rand(0.5, 0.9), s: rand(sc * 0.6, sc), rot: rand(-4, 4) });
    }
  }

  // ---------------------------------------------------------------- gameplay
  function grab(it) {
    it.got = true;
    S.grabT = 0.18;
    if (it.kind === "mini" || it.kind === "gold" || it.kind === "bag") {
      const n = it.kind === "bag" ? CFG.bagMinis : 1;
      S.chain = S.t - S.lastGrab < CFG.chainWindow ? S.chain + 1 : 1;
      S.lastGrab = S.t;
      S.bestChain = Math.max(S.bestChain, S.chain);
      const mult = Math.min(5, 1 + Math.floor((S.chain - 1) / 5));
      const pts = (it.kind === "gold" ? CFG.pointsGold : CFG.pointsMini * n) * mult;
      S.score += pts; S.minis += n; S.levelMinis += n;
      if (it.kind === "gold") { S.golds++; sfx.gold(); burst(it.x, it.y, "icon_star", 10); }
      else { sfx.grab(S.chain); burst(it.x, it.y, "icon_star", it.kind === "bag" ? 8 : 3, 0.45); }
      text(`+${pts}${mult > 1 ? ` x${mult}` : ""}`, it.x, it.y - 24, it.kind === "gold" ? "#ffd84a" : "#fff", it.kind === "mini" ? 22 : 28);
      if (!S.goalHit && S.levelMinis >= S.cfg.goal) {
        S.goalHit = true; sfx.goal();
        if (S.time >= 20) S.speedy = true;
        text("Goal reached!", W / 2, 320, "#8dffa0", 38);
      }
    } else if (it.kind === "clock") {
      S.time += CFG.clockBonus; sfx.pickup(); text(`+${CFG.clockBonus} sec`, it.x, it.y - 24, "#9fd8ff", 28);
    } else if (it.kind === "heart") {
      S.lives = Math.min(CFG.maxLives, S.lives + 1); sfx.pickup(); text("+1 heart", it.x, it.y - 24, "#ff8fa3", 28);
    } else if (it.kind === "sneaker") {
      S.sneakerT = CFG.sneakerTime; sfx.pickup(); text("Zoom!", it.x, it.y - 24, "#9fd8ff", 30);
    }
  }

  function hurt(o) {
    const B = S.boffy;
    S.lives--; S.hits++; S.chain = 0;
    S.hurtT = CFG.hurtTime; S.invulnT = CFG.invulnTime; S.shake = 10;
    if (o.type === "brick") S.bricks++;
    sfx.hurt();
    const words = { brick: "OUCH!", racecar: "Vroom!", ball: "Boing!", top: "Whirr!", teeth: "Chomp!", robot: "Bzzt!",
                    soldier: "Hey!", barbarian: "Bonk!", dino: "RAWR!", dart: "Thwip!" };
    text(words[o.type] || "Ouch!", B.x, B.y - 60, "#ff6b6b", 32);
    // knock Boffy back and drop a couple of minis on the floor (he can grab them again)
    const a = Math.atan2(B.x - o.x, -(B.y - o.y));
    B.vx = Math.sin(a) * 320; B.vy = -Math.cos(a) * 320;
    const drop = Math.min(CFG.dropOnHit, S.levelMinis);
    S.levelMinis -= drop; S.minis -= drop;
    for (let i = 0; i < drop; i++) {
      const it = spawnItem("mini", true, { x: B.x, y: B.y });
      if (it) { it.fly = { vx: rand(-220, 220), vy: rand(-220, 220) }; it.wait = 0.6; it.life = 6; }
    }
    if (o.type === "dart") o.dead = true;
    if (S.lives <= 0) gameOver("hearts");
  }

  function update(dt) {
    titleT += dt;
    if (mode !== "pause") tickToast(dt);
    if (mode === "art") tickArt();
    tickAnimImgs();
    if (mode !== "play") return;

    const B = S.boffy;
    S.t += dt; S.time -= dt; S.animT += dt;
    for (const k of ["hurtT", "invulnT", "slipT", "sneakerT", "grabT"]) S[k] = Math.max(0, S[k] - dt);
    S.shake = Math.max(0, S.shake - 40 * dt);
    if (S.chain && S.t - S.lastGrab > CFG.chainWindow) S.chain = 0;

    // movement
    const iv = S.hurtT > 0 ? { x: 0, y: 0 } : inputVec();
    const top = CFG.speed * (S.sneakerT > 0 ? CFG.sneakerBoost : 1);
    const acc = S.slipT > 0 ? CFG.slipAccel : CFG.accel;
    const f = 1 - Math.exp(-acc * dt);
    B.vx += (iv.x * top - B.vx) * f; B.vy += (iv.y * top - B.vy) * f;
    B.x += B.vx * dt; B.y += B.vy * dt;
    B.r = CFG.r;
    B.x = clamp(B.x, ARENA.x0 + CFG.r, ARENA.x1 - CFG.r);
    B.y = clamp(B.y, ARENA.y0 + CFG.r, ARENA.y1 - CFG.r);
    for (const b of S.toys) if (b.solid) pushOut(B, b, false);
    const sp = Math.hypot(B.vx, B.vy);
    if (sp > 25 && (iv.x || iv.y || S.slipT > 0)) {
      B.ang += angDiff(B.ang, Math.atan2(B.vx, -B.vy)) * Math.min(1, CFG.turnRate * dt);
    }
    S.walkPhase += dt * (2 + sp / 30); // walk frames per second follow Boffy's speed

    // toys
    for (const o of S.toys) {
      if (o.moving) tickToy(o, dt);
      const d = dist(o, B);
      if (o.slip && d < o.r + CFG.r * 0.6) { if (S.slipT < 0.3) sfx.slip(); S.slipT = CFG.slipTime; }
      if (o.harm && S.invulnT <= 0 && d < o.r + CFG.r * 0.8) { hurt(o); if (mode !== "play") return; }
    }
    S.toys = S.toys.filter((o) => !o.dead);

    // items
    for (const it of S.items) {
      it.t += dt; it.pop = Math.min(1, it.pop + dt * 4);
      if (it.fly) {
        it.x += it.fly.vx * dt; it.y += it.fly.vy * dt; it.fly.vx *= Math.exp(-4 * dt); it.fly.vy *= Math.exp(-4 * dt);
        it.x = clamp(it.x, ARENA.x0 + 20, ARENA.x1 - 20); it.y = clamp(it.y, ARENA.y0 + 20, ARENA.y1 - 20);
      }
      if (it.wait > 0) { it.wait -= dt; continue; }
      if (it.life && it.t > it.life) { it.gone = true; continue; }
      if (dist(it, B) < it.r + CFG.r + 4) grab(it);
    }
    S.items = S.items.filter((it) => !it.got && !it.gone);

    // keep the floor stocked, plus timed specials
    const minisOut = S.items.filter((i) => i.kind === "mini" && !i.fly).length;
    if (minisOut < S.cfg.field && Math.random() < dt * 4) spawnItem("mini");
    if (S.t >= S.nextGold) { spawnItem("gold"); S.nextGold = S.t + rand(9, 15); }
    if (S.t >= S.nextBag) { spawnItem("bag"); S.nextBag = S.t + rand(12, 18); }
    if (S.t >= S.nextClock) { if (!S.items.some((i) => i.kind === "clock")) spawnItem("clock"); S.nextClock = S.t + rand(14, 20); }
    if (S.t >= S.nextSneaker) { spawnItem("sneaker"); S.nextSneaker = S.t + rand(18, 26); }
    if (S.t >= S.heartAt) { if (S.lives < CFG.maxLives) spawnItem("heart"); S.heartAt = 1e9; }

    tickFx(dt);
    checkAchievements();

    // timer
    const sec = Math.ceil(S.time);
    if (sec <= 5 && sec < S.lastTick && sec > 0) sfx.tick();
    S.lastTick = sec;
    if (S.time <= 0) { S.time = 0; endLevel(); return; }
    updateHud();
  }

  function tickFx(dt) {
    for (const p of S.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; }
    S.fx = S.fx.filter((p) => p.t < p.life);
    for (const t of S.texts) { t.t += dt; t.y -= 45 * dt; }
    S.texts = S.texts.filter((t) => t.t < 1.1);
  }

  function frameOf(name, t) {
    const a = ANIMS[name] || ANIMS.idle;
    const i = Math.floor(t * a.fps);
    return a.frames[a.loop ? i % a.frames.length : Math.min(i, a.frames.length - 1)];
  }
  // <img class="anim" data-anim="cheer"> elements on the cards play their animation
  function tickAnimImgs() {
    document.querySelectorAll("img.anim").forEach((el) => {
      if (el.closest("[hidden]")) return;
      const f = A[frameOf(el.dataset.anim, titleT)]?.file;
      if (f && el.getAttribute("src") !== f) el.src = f;
    });
  }

  // ---------------------------------------------------------------- draw
  function drawFloor(k) {
    if (ok(k)) ctx.drawImage(img[k], 0, 0, W, H);
    else { ctx.fillStyle = "#d9b27c"; ctx.fillRect(0, 0, W, H); }
  }
  function shadow(x, y, rx, ry = rx * 0.4) {
    ctx.fillStyle = "#0000002a"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
  }

  function draw() {
    ctx.save();
    if (S && S.shake) ctx.translate(rand(-S.shake, S.shake), rand(-S.shake, S.shake));
    if (!S || mode === "title" || ((mode === "scores" || mode === "ach" || mode === "art") && backTo === "title")) {
      drawFloor("bg_floor_1");
      ctx.restore();
      spr(frameOf("wave", titleT), W / 2, 420, { scale: 1.3 });
      return;
    }
    drawFloor(S.cfg.floor);

    // flat things on the floor first
    for (const o of S.toys) if (o.slip) spr(o.k, o.x, o.y, { ang: o.ang });
    // candy + pickups
    for (const it of S.items) {
      const blink = it.life && it.t > it.life - 2 && Math.floor(it.t * 8) % 2 === 0;
      const pulse = 1 + Math.sin(it.t * 5) * 0.06;
      const sc = (0.4 + it.pop * 0.6) * pulse;
      if (it.kind !== "mini") { ctx.fillStyle = "#ffffff66"; ctx.beginPath(); ctx.arc(it.x, it.y, it.r * 1.25 * pulse, 0, 7); ctx.fill(); }
      shadow(it.x + 3, it.y + it.r * 0.7, it.r * 0.8);
      spr(it.k, it.x, it.y - Math.sin(it.t * 4) * 2, { ang: it.ang, scale: sc, alpha: blink ? 0.35 : (it.wait > 0 ? 0.7 : 1) });
    }
    // toys
    for (const o of S.toys) {
      if (o.slip) continue;
      const hop = o.hop ? o.hop * 10 : 0;
      if (!o.solid) shadow(o.x + 4, o.y + o.r * 0.6 + 2, o.r * 0.9);
      const jit = o.shake ? rand(-o.shake, o.shake) : 0;
      const ang = o.type === "top" || o.type === "ball" ? o.spin : o.ang;
      spr(o.k, o.x + jit, o.y - hop, { ang, scale: 1 + (o.hop ? o.hop * 0.08 : 0) });
      if (o.type === "soldier" && o.aim > 0) {
        ctx.strokeStyle = "#ff4d4d88"; ctx.setLineDash([8, 8]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(S.boffy.x, S.boffy.y); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    drawBoffy();

    for (const p of S.fx) spr(p.k, p.x, p.y, { scale: p.s, ang: p.rot * p.t, alpha: 1 - p.t / p.life });
    ctx.textAlign = "center";
    for (const t of S.texts) {
      ctx.globalAlpha = 1 - Math.max(0, t.t - 0.6) / 0.5;
      ctx.font = `900 ${t.size}px "Trebuchet MS", system-ui, sans-serif`;
      ctx.lineWidth = 6; ctx.strokeStyle = "#18306b"; ctx.strokeText(t.s, t.x, t.y);
      ctx.fillStyle = t.color; ctx.fillText(t.s, t.x, t.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (stick && mode === "play") {
      ctx.fillStyle = "#ffffff30"; ctx.strokeStyle = "#ffffffaa"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(stick.ox, stick.oy, CFG.stick, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffffcc"; ctx.beginPath(); ctx.arc(stick.x, stick.y, 26, 0, 7); ctx.fill();
    }
    if (mode === "play" && S.time < 5) { // red edge pulse in the last seconds
      ctx.strokeStyle = `rgba(255,60,60,${0.25 + 0.25 * Math.sin(titleT * 12)})`; ctx.lineWidth = 18; ctx.strokeRect(0, 0, W, H);
    }
  }

  function drawBoffy() {
    const B = S.boffy;
    shadow(B.x + 4, B.y + 30, 34, 13);
    if (S.sneakerT > 0) { ctx.fillStyle = "#7fc4ff55"; ctx.beginPath(); ctx.arc(B.x, B.y, 52, 0, 7); ctx.fill(); }
    const sp = Math.hypot(B.vx, B.vy);
    let k;
    if (S.hurtT > 0) k = frameOf("hurt", S.animT);
    else if (S.grabT > 0) k = frameOf("grab", S.animT);
    else if (sp > 30) { const fr = ANIMS.walk.frames; k = fr[Math.floor(S.walkPhase) % fr.length]; }
    else k = frameOf("idle", S.animT);
    const blink = S.invulnT > 0 && S.hurtT <= 0 && Math.floor(S.invulnT * 12) % 2 === 0;
    const wob = S.hurtT > 0 ? Math.sin(S.hurtT * 40) * 0.25 : 0;
    spr(k, B.x, B.y, { ang: B.ang + wob, alpha: blink ? 0.35 : 1 });
  }

  // ---------------------------------------------------------------- HUD
  const hud = {};
  const hudReset = () => { for (const k in hud) delete hud[k]; };
  function updateHud() {
    const set = (id, v, fn) => { if (hud[id] !== v) { hud[id] = v; fn(v); } };
    set("score", Math.floor(S.score), (v) => ($("score").textContent = v.toLocaleString()));
    const mult = Math.min(5, 1 + Math.floor(Math.max(0, S.chain - 1) / 5));
    set("chain", S.chain, (v) => ($("chain").textContent = v > 1 ? `${v} chain${mult > 1 ? ` · x${mult}` : ""}` : ""));
    set("level", S.level, (v) => ($("level").textContent = `Level ${v}`));
    set("timer", Math.ceil(S.time), (v) => { $("timer").textContent = v; $("timer").classList.toggle("low", v <= 5); });
    set("minis", `${S.levelMinis}/${S.cfg.goal}`, (v) => { $("minisText").textContent = v; $("minis").classList.toggle("done", S.goalHit); });
    set("lives", S.lives, (v) => {
      $("lives").innerHTML = Array.from({ length: Math.max(0, v) }, () => `<img src="${A.pickup_heart.file}" alt="">`).join("");
      $("lives").setAttribute("aria-label", `${v} hearts`);
    });
    const p = S.hurtT > 0 || S.lives <= 1 ? "boffy_bust_sad" : "boffy_bust_happy";
    set("portrait", p, (v) => ($("portrait").src = A[v].file));
  }

  // ---------------------------------------------------------------- flow
  function setMode(m) {
    mode = m;
    $("loading").hidden = true;
    for (const id of ["title", "intro", "clear", "pause", "over", "scores", "ach", "art"]) $(id).hidden = m !== id;
    $("hud").hidden = !["intro", "play", "pause", "clear"].includes(m);
    $("achCount").textContent = achCountText();
    $("stage").classList.toggle("toast-low", m !== "play" && m !== "pause");
    $("best").textContent = best ? `Best: ${best.toLocaleString()}` : "";
    $("soundBtn").textContent = `Sound: ${soundOn ? "on" : "off"}`;
    stick = null;
    last = performance.now();
  }

  function showIntro() {
    const L = S.level, c = S.cfg, prev = L > 1 ? levelCfg(L - 1).toys : {};
    $("iTitle").textContent = `Level ${L}`;
    $("iGoal").textContent = `Grab ${c.goal} minis in ${c.time} seconds!`;
    const box = $("iNew"); box.innerHTML = "";
    const fresh = Object.keys(c.toys).filter((t) => c.toys[t] > 0 && !(prev[t] > 0));
    if (fresh.length) {
      const h = document.createElement("div"); h.className = "hdr"; h.textContent = L === 1 ? "Watch out for" : "New toys!"; box.append(h);
      for (const t of fresh) {
        const info = nameOfType(t), row = document.createElement("div"); row.className = "toy";
        const im = document.createElement("img"); im.src = A[TOY[t].keys[0]].file; im.alt = "";
        const d = document.createElement("div"), b = document.createElement("b"), sp = document.createElement("span");
        b.textContent = info.name; sp.textContent = info.tip; d.append(b, sp); row.append(im, d); box.append(row);
      }
    }
    hudReset(); updateHud();
    setMode("intro");
  }
  function go() { setMode("play"); tone(1, 0.01, "sine", 0.0001); }

  function endLevel() {
    if (S.levelMinis < S.cfg.goal) { gameOver("time"); return; }
    const L = S.level, bonus = 100 * L, perfect = S.hits === 0 ? 250 : 0;
    S.score += bonus + perfect; S.cleared = Math.max(S.cleared, L);
    if (perfect) S.perfects++;
    checkAchievements();
    $("cTitle").textContent = `Level ${L} cleared!`;
    const lines = [["Minis grabbed", `${S.levelMinis} / ${S.cfg.goal}`], ["Level bonus", `+${bonus}`]];
    if (perfect) lines.push(["No hits bonus", `+${perfect}`]);
    lines.push(["Score", Math.floor(S.score).toLocaleString()]);
    $("cLines").innerHTML = "";
    for (const [a, b] of lines) {
      const d = document.createElement("div"), s1 = document.createElement("span"), s2 = document.createElement("b");
      s1.textContent = a; s2.textContent = b; d.append(s1, s2); $("cLines").append(d);
    }
    sfx.clear();
    updateHud();
    setMode("clear");
  }
  function next() { setupLevel(S.level + 1); showIntro(); }
  function start() { newGame(); showIntro(); }

  function gameOver(reason) {
    S.score = Math.floor(S.score);
    S.hurtT = 0;
    checkAchievements();
    stats.games = (stats.games || 0) + 1;
    for (const k of STAT_KEYS) stats[k] = (stats[k] || 0) + S[k];
    save("bm.stats", stats);
    S.folded = true;
    checkAchievements();

    const isBest = S.score > best;
    if (isBest) { best = S.score; save("bm.best", best); }
    $("oTitle").textContent = reason === "time" ? "Time's up!" : "Out of hearts!";
    $("oAnim").dataset.anim = reason === "time" ? "sad" : "cry";
    $("oReason").textContent = reason === "time"
      ? `Boffy grabbed ${S.levelMinis} of ${S.cfg.goal} minis on level ${S.level}.`
      : `The toys got the better of Boffy on level ${S.level}.`;
    $("oScore").textContent = S.score.toLocaleString();
    $("oMinis").textContent = S.minis;
    $("oLevel").textContent = S.level;
    $("oBest").textContent = isBest ? "New best score!" : `Best: ${best.toLocaleString()}`;

    const canSave = qualifies(S.score);
    $("nameForm").hidden = !canSave;
    $("oTable").hidden = true;
    if (canSave) $("nameInput").value = localStorage.getItem("boffy.name") || "";
    const oa = $("oAch"); oa.innerHTML = "";
    oa.hidden = !S.newAch.length;
    if (S.newAch.length) {
      oa.append("New: ");
      for (const id of S.newAch) {
        const im = document.createElement("img"); im.src = A[`badge_${id}`]?.file || "";
        im.alt = im.title = ACH.find((a) => a.id === id)?.name || id; oa.append(im);
      }
    }
    sfx.over();
    setMode("over");
    if (canSave && matchMedia("(hover: hover)").matches) setTimeout(() => $("nameInput").focus(), 50);
  }

  $("nameForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!S || S.saved) return;
    const name = $("nameInput").value.replace(/\s+/g, " ").trim().slice(0, 12) || "Boffy fan";
    localStorage.setItem("boffy.name", name);
    const entry = addScore(name, S);
    S.saved = true;
    $("nameInput").blur();
    $("nameForm").hidden = true;
    renderScores($("oTable"), entry);
    $("oTable").hidden = false;
  });

  let backTo = "title";
  function showScores(from) {
    backTo = from; renderScores($("scoreTable"));
    $("noScores").hidden = scores.length > 0; $("clearScores").hidden = !scores.length;
    setMode("scores");
  }
  function showAch(from) { backTo = from; renderAchievements(); setMode("ach"); }
  $("playBtn").onclick = start;
  $("againBtn").onclick = start;
  $("goBtn").onclick = go;
  $("nextBtn").onclick = next;
  $("pauseBtn").onclick = () => mode === "play" && setMode("pause");
  $("resumeBtn").onclick = () => setMode("play");
  $("quitBtn").onclick = () => { S = null; setMode("title"); };
  $("menuBtn").onclick = () => { S = null; setMode("title"); };
  $("scoresBtn").onclick = () => showScores("title");
  $("oScoresBtn").onclick = () => showScores("over");
  $("achBtn").onclick = () => showAch("title");
  $("artBtn").onclick = () => showArt("title");
  document.querySelectorAll(".backBtn").forEach((b) => (b.onclick = () => setMode(backTo)));
  $("clearScores").onclick = () => {
    if (!confirm("Clear all high scores on this device?")) return;
    scores = []; save("bm.scores", scores);
    best = 0; save("bm.best", 0);
    showScores(backTo);
  };
  $("soundBtn").onclick = () => {
    soundOn = !soundOn; localStorage.setItem("boffy.sound", soundOn ? "on" : "off");
    $("soundBtn").textContent = `Sound: ${soundOn ? "on" : "off"}`;
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "play") setMode("pause"); });

  // ---------------------------------------------------------------- art preview
  // Shows every picture from the manifest, whether it loaded, its real size, and whether it is still the
  // generated placeholder or new art. Animations play at game size; top-down ones turn like they do in play.
  let artTab = "Animations";
  let artCanvases = [];
  function artStatus(k) {
    const a = A[k], im = img[k];
    if (a.missing || !ok(k)) return ["miss", "missing"];
    const ph = a.ph || [];
    // trimmed placeholders can be smaller than their listed size, so a small untouched .png still counts as placeholder
    const same = /\.png(\?|$)/.test(a.file) && ((im.naturalWidth === ph[0] && im.naturalHeight === ph[1]) ||
      (a.anchor === "c" && im.naturalWidth <= ph[0] + 8 && im.naturalHeight <= ph[1] + 8));
    return same ? ["ph", "placeholder"] : ["new", "new art"];
  }
  function showArt(from) { backTo = from; renderArt(); setMode("art"); }
  function renderArt() {
    const keys = Object.keys(A);
    const counts = { new: 0, ph: 0, miss: 0 };
    keys.forEach((k) => counts[artStatus(k)[0]]++);
    $("artSummary").textContent = `${keys.length} pictures · ${counts.new} new art · ${counts.ph} placeholder` + (counts.miss ? ` · ${counts.miss} missing` : "");
    const cats = ["Animations", ...new Set(keys.map((k) => A[k].cat || "Other")), "All"];
    const tabs = $("artTabs"); tabs.innerHTML = "";
    for (const c of cats) {
      const b = document.createElement("button");
      b.textContent = c; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", c === artTab);
      b.onclick = () => { artTab = c; renderArt(); };
      tabs.append(b);
    }
    const body = $("artBody"); body.innerHTML = ""; body.scrollTop = 0;
    artCanvases = [];
    body.classList.toggle("anims", artTab === "Animations");
    if (artTab === "Animations") {
      for (const [name, an] of Object.entries(ANIMS)) {
        const card = document.createElement("div"); card.className = "art-card anim-card";
        const cv = document.createElement("canvas"); cv.width = 240; cv.height = 240;
        const t = document.createElement("b"); t.textContent = `${name} · ${an.frames.length} frame${an.frames.length > 1 ? "s" : ""} · ${an.fps} fps`;
        const strip = document.createElement("div"); strip.className = "strip";
        const thumbs = an.frames.map((f) => { const im = document.createElement("img"); im.src = A[f]?.file || ""; im.alt = im.title = f; strip.append(im); return im; });
        card.append(cv, t, strip); body.append(card);
        artCanvases.push({ cv, an, name, thumbs });
      }
      return;
    }
    for (const k of keys) {
      if (artTab !== "All" && (A[k].cat || "Other") !== artTab) continue;
      const [cls, label] = artStatus(k);
      const card = document.createElement("div"); card.className = "art-card";
      const pic = document.createElement("div"); pic.className = "pic checker";
      if (cls !== "miss") { const im = document.createElement("img"); im.src = A[k].file; im.alt = k; pic.append(im); }
      const b = document.createElement("b"); b.textContent = k;
      const chip = document.createElement("span"); chip.className = `chip ${cls}`; chip.textContent = label;
      const info = document.createElement("span");
      info.textContent = cls === "miss" ? A[k].file : `${img[k].naturalWidth}×${img[k].naturalHeight} · ${A[k].desc || ""}`;
      card.title = `${A[k].file}\n${A[k].desc || ""}`;
      card.append(pic, b, chip, info); body.append(card);
    }
  }
  function tickArt() {
    for (const { cv, an, name, thumbs } of artCanvases) {
      const c = cv.getContext("2d");
      const i = Math.floor(titleT * an.fps) % an.frames.length;
      if (ok("bg_floor_1")) { const bg = img.bg_floor_1, sw = bg.naturalWidth * 0.5; c.drawImage(bg, sw * 0.5, bg.naturalHeight * 0.4, sw, sw, 0, 0, 240, 240); }
      else { c.fillStyle = "#d9b27c"; c.fillRect(0, 0, 240, 240); }
      const k = an.frames[i];
      if (A[k]?.anchor === "c") spr(k, 120, 120, { scale: 1.5, ang: name === "walk" ? Math.sin(titleT * 0.8) * 0.8 : 0 }, c);
      else spr(k, 120, 232, { scale: Math.min(1.4, 220 / sizeOf(k)) }, c);
      thumbs.forEach((t, j) => t.classList.toggle("on", j === i));
    }
  }
  $("artReload").onclick = async () => {
    $("artReload").disabled = true;
    await loadAll(Date.now());
    $("artReload").disabled = false;
    renderArt();
  };

  // ---------------------------------------------------------------- loop
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.imageSmoothingQuality = "high";
  }
  addEventListener("resize", resize);

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  resize();
  fillDomImages();
  loadAll().then(() => { setMode("title"); requestAnimationFrame(loop); });

  // for quick testing from the console
  window.boffy = { CFG, levelCfg, get state() { return S; }, start, go, next };
})();
