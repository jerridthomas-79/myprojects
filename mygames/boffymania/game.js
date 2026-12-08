/* Boffymania — Boffy the sloth strolls up the street giving kids hugs, high fives and candy.
 * All pictures come from assets/manifest.js (see ASSETS.md). Tuning values are in CFG. */
(() => {
  "use strict";

  const W = 540, H = 960;
  const CFG = {
    boffyY: 770,              // Boffy's feet (game px from top)
    minX: 70, maxX: 470,      // how far Boffy can walk left/right
    moveSpeed: 420,           // px/s sideways with keys
    startSpeed: 120,          // street scroll px/s
    maxSpeed: 300,
    speedUp: 2.2,             // px/s gained per second played
    kidX: [100, 440],         // kids stand on the sidewalks
    reachX: 170, reachY: 85,  // how close Boffy must be to help a kid
    kidGap: [230, 340],       // distance between kids (shrinks as speed rises)
    obstacleGap: [300, 520],
    bagGap: [700, 1000],
    lives: 3, maxLives: 5,
    candy: 3, maxCandy: 9, bagCandy: 3,
    points: 100, comboStep: 5, // multiplier goes up every 5 in a row
    heartChance: 0.12,         // chance a pickup is a heart instead of a candy bag
    hurtTime: 0.9, invulnTime: 1.6,
  };
  const KINDS = ["hug", "five", "candy"];
  const KIDS = ["kid1", "kid2", "kid3", "kid4", "kid5", "kid6"];
  const OBSTACLES = ["obstacle_puddle", "obstacle_cone", "obstacle_skateboard", "obstacle_banana"];

  const A = window.BOFFY_ASSETS || {};
  const ANIMS = window.BOFFY_ANIMS || {};
  const $ = (id) => document.getElementById(id);
  const canvas = $("game"), ctx = canvas.getContext("2d");
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------------------------------------------------------- assets
  const img = {};
  // Loads every picture in the manifest. If the listed file is missing, the same name is tried as
  // .webp/.jpg/.jpeg too, so art saved in another format still works. bust=true skips the browser cache.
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
        im.onload = () => { A[k].file = f + (bust ? `?v=${bust}` : ""); A[k].missing = false; img[k] = im; done(); };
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
  // Draw a sprite by its manifest height, anchored at bottom-center (x, y).
  function spr(k, x, y, scale = 1, flip = false, alpha = 1) {
    const h = ((A[k] && A[k].h) || 64) * scale;
    if (!ok(k)) { // missing file: magenta box with its name so it's easy to spot
      ctx.fillStyle = "#f0f"; ctx.fillRect(x - h / 3, y - h, h * 2 / 3, h);
      ctx.fillStyle = "#000"; ctx.font = "10px sans-serif"; ctx.textAlign = "center"; ctx.fillText(k, x, y - h / 2);
      return;
    }
    const im = img[k], w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
  }
  function fillDomImages() {
    document.querySelectorAll("img[data-key]").forEach((el) => { el.src = A[el.dataset.key]?.file || ""; });
  }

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
    good: (n) => [0, 4, 7, 12].forEach((s, i) => tone(523 * Math.pow(2, (s + Math.min(n, 8)) / 12), 0.14, "triangle", 0.12, i * 0.06)),
    wrong: () => { tone(330, 0.12, "square", 0.06); tone(262, 0.18, "square", 0.06, 0.1); },
    bump: () => tone(160, 0.3, "sawtooth", 0.12, 0, 0.4),
    miss: () => tone(392, 0.35, "sine", 0.12, 0, 0.6),
    pickup: () => { tone(880, 0.08, "triangle", 0.1); tone(1320, 0.1, "triangle", 0.1, 0.07); },
    empty: () => tone(200, 0.15, "square", 0.05),
    achieve: () => [0, 4, 7, 12, 16].forEach((s, i) => tone(659 * Math.pow(2, s / 12), 0.18, "sine", 0.1, i * 0.07)),
    over: () => [0, -3, -7, -12].forEach((s, i) => tone(392 * Math.pow(2, s / 12), 0.3, "triangle", 0.12, i * 0.2)),
  };

  // ---------------------------------------------------------------- saved data (this device only)
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };
  const MAX_SCORES = 10;
  let scores = load("boffy.scores", []);          // [{name, score, kids, combo, date}]
  let stats = load("boffy.stats", {});            // lifetime totals: games, hugs, fives, candies, bags, kids
  let unlocked = load("boffy.ach", {});           // {achievementId: unlock time}
  const ACH = window.BOFFY_ACHIEVEMENTS || [];

  // Unlock rules. g = this walk, t = lifetime totals (including this walk).
  const RULES = {
    first_hug:   (g) => g.hugs >= 1,
    first_five:  (g) => g.fives >= 1,
    first_candy: (g) => g.candies >= 1,
    combo5:      (g) => g.bestCombo >= 5,
    combo10:     (g) => g.bestCombo >= 10,
    combo20:     (g) => g.bestCombo >= 20,
    kids25:      (g) => g.kidsHappy >= 25,
    kids50:      (g) => g.kidsHappy >= 50,
    score1000:   (g) => g.score >= 1000,
    score5000:   (g) => g.score >= 5000,
    score10000:  (g) => g.score >= 10000,
    tiptoe:      (g) => g.score >= 1000 && g.bumps === 0,
    big_heart:   (g) => g.lives >= 5,
    marathon:    (g) => g.t >= 120,
    hugs100:     (g, t) => t.hugs >= 100,
    bags50:      (g, t) => t.bags >= 50,
    games10:     (g, t) => t.games >= 10,
  };
  const STAT_KEYS = ["hugs", "fives", "candies", "bags", "kidsHappy"];
  function lifetime() { // saved totals + this walk so far
    const t = { games: stats.games || 0 };
    for (const k of STAT_KEYS) t[k] = (stats[k] || 0) + (S && !S.folded ? S[k] : 0);
    return t;
  }
  function checkAchievements() {
    const t = lifetime();
    for (const a of ACH) {
      if (unlocked[a.id] || !RULES[a.id] || !RULES[a.id](S, t)) continue;
      unlocked[a.id] = Date.now(); save("boffy.ach", unlocked);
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
    const el = $("toast"); el.hidden = true; void el.offsetWidth; el.hidden = false; // restart animation
    toastT = 2.6;
    sfx.achieve();
  }

  const qualifies = (score) => score > 0 && (scores.length < MAX_SCORES || score > scores[scores.length - 1].score);
  function addScore(name, g) {
    const entry = { name, score: g.score, kids: g.kidsHappy, combo: g.bestCombo, date: Date.now() };
    scores.push(entry);
    scores.sort((a, b) => b.score - a.score || a.date - b.date);
    scores = scores.slice(0, MAX_SCORES);
    save("boffy.scores", scores);
    return entry;
  }
  function renderScores(ol, highlight) {
    ol.innerHTML = "";
    scores.forEach((e, i) => {
      const li = document.createElement("li");
      if (e === highlight) li.className = "me";
      const cells = [[`${i + 1}`, "rk"], [e.name, "nm"], [e.score.toLocaleString(), "sc"], [`${e.kids} kids`, "kd"]];
      for (const [txt, cls] of cells) { const sp = document.createElement("span"); sp.className = cls; sp.textContent = txt; li.append(sp); }
      li.title = `${new Date(e.date).toLocaleDateString()} · best combo ${e.combo}`;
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
  let mode = "loading";    // loading | title | play | pause | over
  let best = Math.max(+localStorage.getItem("boffy.best") || 0, scores[0]?.score || 0);
  let scroll = 0;          // background offset (keeps moving on the title screen)
  let titleT = 0;

  function newGame() {
    S = {
      t: 0, speed: CFG.startSpeed, dist: 0, score: 0, kidsHappy: 0, combo: 0, bestCombo: 0,
      hugs: 0, fives: 0, candies: 0, bags: 0, bumps: 0, newAch: [], saved: false,
      lives: CFG.lives, candy: CFG.candy,
      x: W / 2, targetX: W / 2, dir: 0, facing: false,
      anim: "idle", animT: 0, actT: 0, hurtT: 0, invulnT: 0, sadT: 0,
      kids: [], obs: [], items: [], deco: [], fx: [], texts: [],
      nextKid: 200, nextOb: 600, nextBag: 500, nextDeco: 0,
      shake: 0,
    };
    for (let y = -200; y < H + 200; y += 170) spawnDeco(y);
  }

  // ---------------------------------------------------------------- spawning
  function spawnKid() {
    const side = Math.random() < 0.5 ? 0 : 1;
    // keep the same side from stacking right on top of another kid
    S.kids.push({ id: pick(KIDS), side, x: CFG.kidX[side], y: -60, want: pick(KINDS), state: "wait", t: 0, wrongT: 0 });
  }
  function spawnObstacle() {
    const k = pick(S.t < 15 ? ["obstacle_puddle", "obstacle_cone"] : OBSTACLES);
    const o = { k, x: rand(150, 390), y: -60, vx: 0, r: k === "obstacle_puddle" ? 42 : 26 };
    if (k === "obstacle_skateboard") { o.x = rand(160, 380); o.vx = pick([-1, 1]) * rand(80, 150); o.r = 34; }
    // never put an obstacle right where a kid is about to need Boffy
    S.obs.push(o);
  }
  function spawnItem() {
    const heart = S.lives < CFG.maxLives && Math.random() < CFG.heartChance;
    S.items.push({ k: heart ? "pickup_heart" : "pickup_candy_bag", x: rand(120, 420), y: -50, t: Math.random() * 6 });
  }
  function spawnDeco(y) {
    for (const side of [0, 1]) {
      if (Math.random() < 0.25) continue;
      const k = pick(["tree", "tree", "bush", "lamp"]);
      const x = k === "lamp" ? (side ? 488 : 52) : (side ? rand(505, 540) : rand(0, 35));
      S.deco.push({ k, x, y: y + rand(-40, 40), flip: side === 1 });
    }
  }

  // ---------------------------------------------------------------- input
  const keys = {};
  addEventListener("keydown", (e) => {
    if (e.repeat || e.target.tagName === "INPUT") return; // typing a name
    keys[e.key] = true;
    const k = e.key.toLowerCase();
    if (mode === "play") {
      if (k === "1" || k === "j" || k === "z") act("hug");
      if (k === "2" || k === "k" || k === "x") act("five");
      if (k === "3" || k === "l" || k === "c") act("candy");
      if (k === "p" || k === "escape") setMode("pause");
    } else if (mode === "pause" && (k === "p" || k === "escape")) setMode("play");
    else if (mode === "title" && (k === "enter" || k === " ")) start();
    else if (mode === "over" && (k === "enter" || k === " ") && $("nameForm").hidden) start();
    else if ((mode === "scores" || mode === "ach" || mode === "art") && (k === "escape" || k === "enter")) setMode(backTo);
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  });
  addEventListener("keyup", (e) => { keys[e.key] = false; });

  // drag anywhere on the street to steer Boffy
  let dragId = null;
  function toGameX(clientX) {
    const r = canvas.getBoundingClientRect();
    return (clientX - r.left) / r.width * W;
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "play") return;
    dragId = e.pointerId; canvas.setPointerCapture(dragId);
    S.targetX = clamp(toGameX(e.clientX), CFG.minX, CFG.maxX); S.dragging = true;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== dragId || mode !== "play") return;
    S.targetX = clamp(toGameX(e.clientX), CFG.minX, CFG.maxX);
  });
  const endDrag = (e) => { if (e.pointerId === dragId) { dragId = null; if (S) S.dragging = false; } };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  document.querySelectorAll(".act").forEach((b) => {
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.classList.add("pressed"); setTimeout(() => b.classList.remove("pressed"), 120);
      if (mode === "play") act(b.dataset.act);
    });
  });

  // ---------------------------------------------------------------- actions
  function kidInReach() {
    let best = null, bd = 1e9;
    for (const k of S.kids) {
      if (k.state !== "wait") continue;
      const dx = Math.abs(k.x - S.x), dy = Math.abs(k.y - CFG.boffyY);
      if (dx < CFG.reachX && dy < CFG.reachY && dy + dx * 0.3 < bd) { best = k; bd = dy + dx * 0.3; }
    }
    return best;
  }

  function act(kind) {
    if (S.hurtT > 0 || S.actT > 0.15) return;
    if (kind === "candy" && S.candy <= 0) {
      sfx.empty(); text("No candy!", S.x, CFG.boffyY - 150, "#ff6b6b"); return;
    }
    S.anim = kind; S.animT = 0; S.actT = 0.5;
    S.facing = false;
    const kid = kidInReach();
    if (!kid) return; // nobody close enough: Boffy just does the move (candy isn't used up)
    S.facing = kid.side === 0;
    if (kid.want !== kind) {
      kid.wrongT = 0.7; S.combo = 0; sfx.wrong();
      text(kind === "hug" ? "Not a hug!" : kind === "five" ? "No five!" : "No candy!", kid.x, kid.y - 140, "#ff6b6b");
      return;
    }
    if (kind === "candy") S.candy--;
    S[{ hug: "hugs", five: "fives", candy: "candies" }[kind]]++;
    kid.state = "happy"; kid.t = 0;
    S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo); S.kidsHappy++;
    const mult = 1 + Math.floor((S.combo - 1) / CFG.comboStep);
    const pts = CFG.points * mult;
    S.score += pts;
    sfx.good(S.combo);
    text(mult > 1 ? `+${pts}  x${mult}` : `+${pts}`, kid.x, kid.y - 140, "#ffe45c");
    burst(kid.x, kid.y - 70, kind === "hug" ? "icon_hug" : kind === "candy" ? "icon_candy" : "icon_star", 10);
    if (S.combo > 0 && S.combo % CFG.comboStep === 0) { text(`${S.combo} in a row!`, W / 2, 320, "#fff", 34); S.cheerT = 1.2; }
  }

  function hurt(msg) {
    if (S.invulnT > 0) return;
    S.lives--; S.bumps++; S.combo = 0; S.hurtT = CFG.hurtTime; S.invulnT = CFG.invulnTime; S.shake = 12;
    S.anim = "ouch"; S.actT = 0;
    sfx.bump();
    text(msg, S.x, CFG.boffyY - 160, "#ff6b6b");
    if (S.lives <= 0) gameOver();
  }

  // ---------------------------------------------------------------- effects
  function text(s, x, y, color = "#fff", size = 26) { S.texts.push({ s, x, y, color, size, t: 0 }); }
  function burst(x, y, k, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(120, 300);
      S.fx.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, t: 0, life: rand(0.6, 1), s: rand(0.4, 0.8), rot: rand(-3, 3) });
    }
  }

  // ---------------------------------------------------------------- update
  function update(dt) {
    titleT += dt;
    if (mode === "art") tickArt();
    if (mode !== "pause") tickToast(dt);
    if (mode !== "play") {
      if (mode === "title") scroll += 60 * dt;
      if (mode === "over" && S) { S.animT += dt; tickFx(dt); }
      return;
    }
    S.t += dt;
    S.speed = Math.min(CFG.maxSpeed, CFG.startSpeed + S.t * CFG.speedUp);
    const slow = S.hurtT > 0 ? 0.35 : 1;
    const dy = S.speed * slow * dt;
    S.dist += dy; scroll += dy;
    S.score += dy * 0.05; // a little for distance walked

    // timers
    S.animT += dt;
    S.actT = Math.max(0, S.actT - dt);
    S.hurtT = Math.max(0, S.hurtT - dt);
    S.invulnT = Math.max(0, S.invulnT - dt);
    S.sadT = Math.max(0, (S.sadT || 0) - dt);
    S.cheerT = Math.max(0, (S.cheerT || 0) - dt);
    S.shake = Math.max(0, S.shake - 40 * dt);

    // steering
    let move = 0;
    if (keys.ArrowLeft || keys.a || keys.A) move -= 1;
    if (keys.ArrowRight || keys.d || keys.D) move += 1;
    if (move) S.targetX = clamp(S.x + move * CFG.moveSpeed * dt * 1.5, CFG.minX, CFG.maxX);
    const canMove = S.hurtT <= 0;
    const prevX = S.x;
    if (canMove) {
      const diff = S.targetX - S.x;
      const step = clamp(diff, -CFG.moveSpeed * dt, CFG.moveSpeed * dt);
      S.x = clamp(S.x + step, CFG.minX, CFG.maxX);
    }
    S.dir = Math.abs(S.x - prevX) > 0.5 ? Math.sign(S.x - prevX) : 0;

    // spawns (by distance walked)
    const tight = 1 - (S.speed - CFG.startSpeed) / (CFG.maxSpeed - CFG.startSpeed) * 0.3;
    if (S.dist >= S.nextKid) { spawnKid(); S.nextKid = S.dist + rand(...CFG.kidGap) * tight; }
    if (S.dist >= S.nextOb) { spawnObstacle(); S.nextOb = S.dist + rand(...CFG.obstacleGap) * tight; }
    if (S.dist >= S.nextBag) { spawnItem(); S.nextBag = S.dist + rand(...CFG.bagGap); }
    if (S.dist >= S.nextDeco) { spawnDeco(-120); S.nextDeco = S.dist + 170; }

    // world moves down
    for (const list of [S.kids, S.obs, S.items, S.deco]) for (const o of list) o.y += dy;

    // kids
    for (const k of S.kids) {
      k.t += dt; k.wrongT = Math.max(0, k.wrongT - dt);
      if (k.state === "wait" && k.y > CFG.boffyY + CFG.reachY) {
        k.state = "sad"; k.t = 0;
        S.combo = 0; S.sadT = 1; sfx.miss();
        text("Aww…", k.x, k.y - 140, "#cfe3ff");
        if (S.invulnT <= 0) { S.lives--; S.shake = 6; if (S.lives <= 0) { gameOver(); return; } }
      }
    }
    // obstacles
    for (const o of S.obs) {
      if (o.vx) { o.x += o.vx * dt; if (o.x < 140 || o.x > 400) o.vx *= -1; }
      if (!o.hit && Math.abs(o.x - S.x) < o.r + 20 && Math.abs(o.y - CFG.boffyY) < 22) {
        o.hit = true;
        hurt({ obstacle_puddle: "Splash!", obstacle_cone: "Bonk!", obstacle_skateboard: "Whoa!", obstacle_banana: "Slip!" }[o.k] || "Ouch!");
        if (mode !== "play") return;
      }
    }
    // pickups
    for (const it of S.items) {
      it.t += dt;
      if (!it.got && Math.abs(it.x - S.x) < 50 && Math.abs(it.y - CFG.boffyY) < 40) {
        it.got = true; sfx.pickup();
        if (it.k === "pickup_heart") { S.lives = Math.min(CFG.maxLives, S.lives + 1); text("+1 heart", it.x, it.y - 80, "#ff8fa3"); }
        else { S.bags++; S.candy = Math.min(CFG.maxCandy, S.candy + CFG.bagCandy); text(`+${CFG.bagCandy} candy`, it.x, it.y - 80, "#ffb3de"); }
        burst(it.x, it.y - 30, "icon_star", 6);
      }
    }
    // tidy up
    S.kids = S.kids.filter((k) => k.y < H + 160);
    S.obs = S.obs.filter((o) => o.y < H + 100);
    S.items = S.items.filter((i) => !i.got && i.y < H + 100);
    S.deco = S.deco.filter((d) => d.y < H + 220);
    tickFx(dt);
    checkAchievements();

    // which animation should Boffy play?
    let want;
    if (S.hurtT > 0) want = "ouch";
    else if (S.actT > 0) want = S.anim;
    else if (S.cheerT > 0) want = "cheer";
    else if (S.sadT > 0 && !S.dir) want = "sad";
    else want = "walk";
    if (want !== S.anim) { S.anim = want; S.animT = 0; }
    if (want === "walk" && S.dir) S.facing = S.dir < 0;

    updateHud();
  }

  function tickFx(dt) {
    for (const p of S.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; }
    S.fx = S.fx.filter((p) => p.t < p.life);
    for (const t of S.texts) { t.t += dt; t.y -= 50 * dt; }
    S.texts = S.texts.filter((t) => t.t < 1.1);
  }

  function frameOf(name, t) {
    const a = ANIMS[name] || ANIMS.idle;
    const i = Math.floor(t * a.fps);
    return a.frames[a.loop ? i % a.frames.length : Math.min(i, a.frames.length - 1)];
  }

  // ---------------------------------------------------------------- draw
  function drawBg() {
    const k = "bg_street";
    if (ok(k)) {
      const im = img[k], h = W * im.naturalHeight / im.naturalWidth; // tile height at full width
      const off = scroll % h;
      for (let y = off - h; y < H; y += h) ctx.drawImage(im, 0, y, W, h + 1);
    } else { ctx.fillStyle = "#6c707c"; ctx.fillRect(0, 0, W, H); }
  }

  function draw() {
    ctx.save();
    if (S && S.shake) ctx.translate(rand(-S.shake, S.shake), rand(-S.shake, S.shake));
    drawBg();
    if (!S || mode === "title") {
      ctx.restore();
      spr(frameOf("wave", titleT), W / 2, 410, 1.45);
      return;
    }

    // flat things first (puddles, items), then everything that stands, sorted by feet
    for (const o of S.obs) if (o.k === "obstacle_puddle") spr(o.k, o.x, o.y + 18);
    for (const it of S.items) {
      const bob = Math.sin(it.t * 5) * 5;
      ctx.fillStyle = "#0002"; ctx.beginPath(); ctx.ellipse(it.x, it.y, 22, 7, 0, 0, 7); ctx.fill();
      spr(it.k, it.x, it.y - 6 + bob);
    }
    const stand = [];
    for (const d of S.deco) stand.push({ y: d.y, f: () => spr(d.k, d.x, d.y, 1, d.flip) });
    for (const o of S.obs) if (o.k !== "obstacle_puddle") stand.push({ y: o.y, f: () => spr(o.k, o.x, o.y + 10, 1, o.vx < 0) });
    for (const k of S.kids) stand.push({ y: k.y, f: () => drawKid(k) });
    stand.push({ y: CFG.boffyY, f: drawBoffy });
    stand.sort((a, b) => a.y - b.y).forEach((s) => s.f());
    for (const k of S.kids) if (k.state === "wait") drawBubble(k);

    for (const p of S.fx) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * p.t);
      spr(p.k, 0, 0, p.s, false, 1 - p.t / p.life); ctx.restore();
    }
    ctx.textAlign = "center";
    for (const t of S.texts) {
      ctx.globalAlpha = 1 - Math.max(0, t.t - 0.6) / 0.5;
      ctx.font = `900 ${t.size}px "Trebuchet MS", system-ui, sans-serif`;
      ctx.lineWidth = 6; ctx.strokeStyle = "#18306b"; ctx.strokeText(t.s, t.x, t.y);
      ctx.fillStyle = t.color; ctx.fillText(t.s, t.x, t.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawKid(k) {
    const hop = k.state === "happy" ? Math.abs(Math.sin(k.t * 9)) * 12 : 0;
    const wob = k.wrongT > 0 ? Math.sin(k.t * 40) * 4 : 0;
    ctx.fillStyle = "#0002"; ctx.beginPath(); ctx.ellipse(k.x, k.y, 26, 8, 0, 0, 7); ctx.fill();
    spr(`${k.id}_${k.state}`, k.x + wob, k.y - hop, 1, k.side === 1);
  }

  function drawBubble(k) {
    const inReach = Math.abs(k.x - S.x) < CFG.reachX && Math.abs(k.y - CFG.boffyY) < CFG.reachY;
    const s = (inReach ? 1.15 : 0.95) + Math.sin(k.t * 6) * 0.04;
    const bx = k.x + (k.side === 0 ? 34 : -34), by = k.y - 104;
    if (inReach) {
      ctx.fillStyle = "#fff36a66"; ctx.beginPath(); ctx.arc(bx, by - 34 * s, 46 * s, 0, 7); ctx.fill();
    }
    spr("bubble", bx, by, s);
    spr(`icon_${k.want}`, bx, by - 18 * s, s);
    if (k.wrongT > 0) {
      ctx.font = "900 34px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "#ff4d4d"; ctx.fillText("?", bx + 34, by - 60);
    }
  }

  function drawBoffy() {
    const x = S.x, y = CFG.boffyY;
    ctx.fillStyle = "#0003"; ctx.beginPath(); ctx.ellipse(x, y, 36, 10, 0, 0, 7); ctx.fill();
    const blink = S.invulnT > 0 && S.hurtT <= 0 && Math.floor(S.invulnT * 12) % 2 === 0;
    const name = mode === "over" ? "cry" : mode === "pause" ? "idle" : S.anim;
    spr(frameOf(name, mode === "pause" ? titleT : S.animT), x, y + 4, 1, S.facing, blink ? 0.35 : 1);
  }

  // ---------------------------------------------------------------- HUD + screens
  const hud = { score: -1, lives: -1, candy: -1, combo: -1, portrait: "" };
  function updateHud() {
    const sc = Math.floor(S.score);
    if (sc !== hud.score) { $("score").textContent = sc.toLocaleString(); hud.score = sc; }
    if (S.lives !== hud.lives) {
      $("lives").innerHTML = Array.from({ length: Math.max(0, S.lives) }, () => `<img src="${A.pickup_heart.file}" alt="">`).join("");
      $("lives").setAttribute("aria-label", `${S.lives} lives`); hud.lives = S.lives;
    }
    if (S.candy !== hud.candy) { $("candy").innerHTML = `<img src="${A.icon_candy.file}" alt="candy">×${S.candy}`; hud.candy = S.candy; }
    if (S.combo !== hud.combo) {
      const mult = 1 + Math.floor(Math.max(0, S.combo - 1) / CFG.comboStep);
      $("combo").textContent = S.combo > 1 ? `${S.combo} in a row${mult > 1 ? ` · x${mult}` : ""}` : "";
      hud.combo = S.combo;
    }
    const p = S.hurtT > 0 || S.sadT > 0 || S.lives <= 1 ? "boffy_bust_sad" : "boffy_bust_happy";
    if (p !== hud.portrait) { $("portrait").src = A[p].file; hud.portrait = p; }
  }

  function setMode(m) {
    mode = m;
    $("loading").hidden = true;
    $("title").hidden = m !== "title";
    $("pause").hidden = m !== "pause";
    $("over").hidden = m !== "over";
    $("scores").hidden = m !== "scores";
    $("ach").hidden = m !== "ach";
    $("art").hidden = m !== "art";
    $("achCount").textContent = achCountText();
    $("stage").classList.toggle("toast-low", m !== "play" && m !== "pause");
    $("hud").hidden = !(m === "play" || m === "pause");
    $("actions").hidden = !(m === "play" || m === "pause");
    $("best").textContent = best ? `Best: ${best.toLocaleString()}` : "";
    $("soundBtn").textContent = `Sound: ${soundOn ? "on" : "off"}`;
    last = performance.now();
  }

  function start() {
    newGame();
    Object.assign(hud, { score: -1, lives: -1, candy: -1, combo: -1, portrait: "" });
    setMode("play");
    updateHud();
    tone(1, 0.01, "sine", 0.0001); // unlock audio on iOS
  }

  function gameOver() {
    S.score = Math.floor(S.score);
    S.anim = "cry"; S.animT = 0; S.hurtT = 0; S.invulnT = 0;
    checkAchievements(); // final score / totals
    // fold this walk into the lifetime totals
    stats.games = (stats.games || 0) + 1;
    for (const k of STAT_KEYS) stats[k] = (stats[k] || 0) + S[k];
    save("boffy.stats", stats);
    S.folded = true;
    checkAchievements(); // "play 10 games"

    const isBest = S.score > best;
    if (isBest) { best = S.score; localStorage.setItem("boffy.best", best); }
    $("oScore").textContent = S.score.toLocaleString();
    $("oKids").textContent = S.kidsHappy;
    $("oCombo").textContent = S.bestCombo;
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
  $("scoresBtn").onclick = () => showScores("title");
  $("oScoresBtn").onclick = () => showScores("over");
  $("achBtn").onclick = () => showAch("title");
  $("artBtn").onclick = () => showArt("title");
  document.querySelectorAll(".backBtn").forEach((b) => (b.onclick = () => setMode(backTo)));
  $("clearScores").onclick = () => {
    if (!confirm("Clear all high scores on this device?")) return;
    scores = []; save("boffy.scores", scores);
    best = 0; localStorage.removeItem("boffy.best");
    showScores(backTo);
  };

  $("playBtn").onclick = start;
  $("againBtn").onclick = start;
  $("pauseBtn").onclick = () => setMode("pause");
  $("resumeBtn").onclick = () => setMode("play");
  $("quitBtn").onclick = () => { S = null; setMode("title"); };
  $("menuBtn").onclick = () => { S = null; setMode("title"); };
  $("soundBtn").onclick = () => {
    soundOn = !soundOn; localStorage.setItem("boffy.sound", soundOn ? "on" : "off");
    $("soundBtn").textContent = `Sound: ${soundOn ? "on" : "off"}`;
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "play") setMode("pause"); });

  // ---------------------------------------------------------------- art preview
  // Shows every picture from the manifest, whether it loaded, its real size, and whether it is still the
  // generated placeholder (same pixel size as the placeholder) or new art. Animations play on the street.
  let artTab = "Animations";
  let artCanvases = [];
  function artStatus(k) {
    const a = A[k], im = img[k];
    if (a.missing || !ok(k)) return ["miss", "missing"];
    const ph = a.ph || [];
    const same = im.naturalWidth === ph[0] && im.naturalHeight === ph[1] && /\.png(\?|$)/.test(a.file);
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
        const t = document.createElement("b"); t.textContent = `${name} · ${an.frames.length} frames · ${an.fps} fps`;
        const strip = document.createElement("div"); strip.className = "strip";
        const thumbs = an.frames.map((f) => { const im = document.createElement("img"); im.src = A[f]?.file || ""; im.alt = im.title = f; strip.append(im); return im; });
        card.append(cv, t, strip); body.append(card);
        artCanvases.push({ cv, an, thumbs });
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
    for (const { cv, an, thumbs } of artCanvases) {
      const c = cv.getContext("2d");
      const i = Math.floor(titleT * an.fps) % an.frames.length;
      // a slice of the street behind, then the frame at its in-game size (2x for a sharp canvas)
      if (ok("bg_street")) {
        const bg = img.bg_street, sx = bg.naturalWidth * 0.3, sw = bg.naturalWidth * 0.4;
        c.drawImage(bg, sx, 0, sw, sw, 0, 0, 240, 240);
      } else { c.fillStyle = "#6c707c"; c.fillRect(0, 0, 240, 240); }
      const k = an.frames[i];
      c.fillStyle = "#0003"; c.beginPath(); c.ellipse(120, 222, 44, 12, 0, 0, 7); c.fill();
      if (ok(k)) {
        const im = img[k], h = Math.min(220, (A[k].h || 128) * 1.6), w = h * im.naturalWidth / im.naturalHeight;
        c.drawImage(im, 120 - w / 2, 226 - h, w, h);
      }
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
  window.boffy = { CFG, get state() { return S; }, start };
})();
