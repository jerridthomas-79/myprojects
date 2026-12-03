/* Flavor Map: a 3D "flavor mind". A brain-shaped nebula of points, with glowing effect
 * regions on its surface. Every flower on the menu floats around it and beams into the
 * effect its terpenes + type fit best. Drag to spin, zoom all the way into a flower to
 * open its card. Drawn on a 2D canvas with a small hand-rolled 3D projection. */
(function () {
  "use strict";
  const FYF = window.FYF;
  const CFG = window.FYF_CONFIG;
  const M = CFG.flavorMap;
  const esc = FYF.esc;

  /* ---------- tiny vector + random helpers ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => mul(a, 1 / (len(a) || 1));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const fib = (i, n) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.399963229728653;
    return [Math.cos(th) * r, y, Math.sin(th) * r];
  };
  function hexToRgb(h) {
    const n = parseInt(h.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  const MINT = [127, 217, 168];
  const GOLD = [232, 196, 104];
  const NOTERP = "#9AA5A0";
  const reduce = () => FYF.reduceMotion();

  /* ---------- state ---------- */
  let host, canvas, ctx, ui = {};
  let W = 0, H = 0, DPR = 1, F = 1;
  let built = false, running = false, raf = 0, last = 0, time = 0, idle = 0;
  let brain = [], links = [], dust = [], effects = [], flowers = [], sparks = [];
  const DEFAULT = { yaw: 0.55, pitch: 0.24, d: 4.7 };
  const cam = { yaw: DEFAULT.yaw, pitch: DEFAULT.pitch, d: DEFAULT.d, T: [0, 0, 0] };
  const tgt = { yaw: DEFAULT.yaw, pitch: DEFAULT.pitch, d: DEFAULT.d, T: [0, 0, 0] };
  let basis = null;
  const view = { cx: 0, cy: 0 };
  let focus = null, effectSel = null, hover = null, picksOn = false;
  let picks = new Set(), myGoals = new Set();
  let cardMode = null; // "flower" | "effect" | null

  /* ---------- build the scene ---------- */
  function buildBrain() {
    const r = rng(11);
    const pts = [];
    const hemi = (side, n) => {
      for (let i = 0; i < n; i++) {
        const [x, y, z] = fib(i, n);
        const th = Math.atan2(z, x);
        // folds (gyri): a couple of crossing waves pushed in and out of the surface
        const w = 1 + 0.06 * Math.sin(8 * th + 6 * y) * Math.cos(9 * y + 2 * th) + 0.03 * Math.sin(17 * th - 11 * y);
        let px = 0.58 * x * w + side * 0.34;
        let py = 0.68 * y * w;
        let pz = 0.98 * z * w;
        if (side * px < 0.03) px = side * (0.03 + r() * 0.02); // flat inner wall: leaves the centre groove
        if (py < -0.32) py = -0.32 + (py + 0.32) * 0.45; // flatter underside
        if (pz > 0.55) py *= 0.96; // slightly lower frontal lobe
        pts.push({ p: [px, py, pz], a: 0.55 + r() * 0.45 });
      }
    };
    hemi(-1, 430);
    hemi(1, 430);
    // cerebellum: a striped little bun at the back, underneath
    for (let i = 0; i < 140; i++) {
      const [x, y, z] = fib(i, 140);
      const stripe = 1 + 0.08 * Math.sin(y * 22);
      pts.push({ p: [x * 0.52 * stripe, -0.47 + y * 0.22, -0.6 + z * 0.3 * stripe], a: 0.5 + r() * 0.4 });
    }
    // brain stem
    for (let i = 0; i < 36; i++) {
      const t = i / 35;
      const a = r() * Math.PI * 2;
      pts.push({ p: [Math.cos(a) * 0.09, lerp(-0.45, -1.05, t), lerp(-0.25, -0.42, t) + Math.sin(a) * 0.09], a: 0.5 });
    }
    brain = pts;
    // connect near neighbours (neural mesh)
    const seen = new Set();
    for (let i = 0; i < pts.length; i++) {
      const near = [];
      for (let j = 0; j < pts.length; j++) {
        if (i === j) continue;
        const dd = len(sub(pts[i].p, pts[j].p));
        if (dd < 0.21) near.push([dd, j]);
      }
      near.sort((a, b) => a[0] - b[0]);
      near.slice(0, 2).forEach(([, j]) => {
        const k = i < j ? i + "," + j : j + "," + i;
        if (!seen.has(k)) {
          seen.add(k);
          links.push([i, j]);
        }
      });
    }
    // drifting nebula dust
    for (let i = 0; i < 280; i++) {
      const dir = norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]);
      dust.push({ p: mul(dir, 2.6 + r() * 5), a: 0.15 + r() * 0.35, tw: r() * 6.28 });
    }
  }

  function buildEffects() {
    const goalQ = CFG.journey.questions.find((q) => q.id === "goal");
    const list = M.effects.filter((e) => goalQ.answers.some((a) => a.id === e.id));
    effects = list.map((e, i) => {
      const pos = e.pos ? norm(e.pos) : fib(i, list.length);
      // sit just outside the brain surface
      const surf = [pos[0] * 0.98, pos[1] * 0.78, pos[2] * 1.04];
      return { id: e.id, name: e.name, blurb: e.blurb, goal: goalQ.answers.find((a) => a.id === e.id), pos: surf, dir: norm(pos), count: 0 };
    });
  }

  function buildFlowers() {
    const P = FYF.products;
    // score every product for every effect, then z-score per effect so each gets a fair share
    const raw = effects.map((e) => P.map((p) => FYF.scoreProduct(p, [e.goal]).score));
    const stats = raw.map((row) => {
      const mean = row.reduce((s, v) => s + v, 0) / row.length;
      const sd = Math.sqrt(row.reduce((s, v) => s + (v - mean) * (v - mean), 0) / row.length) || 1;
      return { mean, sd };
    });
    const r = rng(29);
    flowers = P.map((p, i) => {
      const zs = effects.map((e, k) => ({ k, z: (raw[k][i] - stats[k].mean) / stats[k].sd }));
      zs.sort((a, b) => b.z - a.z);
      const prim = effects[zs[0].k];
      const second = zs[1].z > 0.5 && zs[0].z - zs[1].z < 0.55 ? effects[zs[1].k] : null;
      prim.count++;
      const dir = norm(add(mul(prim.dir, 1.2), mul(fib(i, P.length), 0.85)));
      const radius = 1.75 + r() * 0.6;
      const color = p.hasTerps ? FYF.TERP_COLORS[p.dominant] || NOTERP : NOTERP;
      return {
        p, i,
        home: mul(dir, radius),
        pos: mul(dir, radius),
        prim, second,
        strength: clamp((zs[0].z + 1.2) / 3, 0.3, 1),
        color, rgb: hexToRgb(color),
        size: 0.035 + Math.min(p.total || 0.8, 3.6) * 0.012,
        phase: r() * 6.283,
        speed: 0.22 + r() * 0.18,
      };
    });
  }

  /* glow sprites, one per colour */
  const sprites = {};
  function sprite(rgb) {
    const key = rgb.join(",");
    if (sprites[key]) return sprites[key];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, `rgba(${key},1)`);
    grd.addColorStop(0.18, `rgba(${key},0.75)`);
    grd.addColorStop(0.45, `rgba(${key},0.18)`);
    grd.addColorStop(1, `rgba(${key},0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return (sprites[key] = c);
  }

  /* ---------- camera ---------- */
  function updateBasis() {
    const cp = Math.cos(cam.pitch);
    const off = [cp * Math.sin(cam.yaw), Math.sin(cam.pitch), cp * Math.cos(cam.yaw)];
    const C = add(cam.T, mul(off, cam.d));
    const f = mul(off, -1);
    const r = norm(cross(f, [0, 1, 0]));
    const u = cross(r, f);
    basis = { C, f, r, u };
  }
  function project(p) {
    const v = sub(p, basis.C);
    const z = dot(v, basis.f);
    if (z < 0.08) return null;
    const s = F / z;
    return [view.cx + dot(v, basis.r) * s, view.cy - dot(v, basis.u) * s, z, s];
  }
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  function lookFrom(dir, d) {
    tgt.yaw = Math.atan2(dir[0], dir[2]);
    tgt.pitch = clamp(Math.asin(clamp(dir[1], -1, 1)), -1.15, 1.15);
    if (d != null) tgt.d = d;
  }

  /* ---------- frame ---------- */
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (!reduce()) time += dt;
    idle += dt;

    // camera easing
    const k = reduce() ? 1 : 1 - Math.pow(0.0025, dt);
    if (!focus && !effectSel && !dragging && idle > 2.5 && !reduce()) tgt.yaw += dt * 0.09;
    cam.yaw += angDiff(cam.yaw, tgt.yaw) * k;
    cam.pitch = lerp(cam.pitch, tgt.pitch, k);
    cam.d = lerp(cam.d, tgt.d, k);
    cam.T = [lerp(cam.T[0], tgt.T[0], k), lerp(cam.T[1], tgt.T[1], k), lerp(cam.T[2], tgt.T[2], k)];
    updateBasis();
    const open = !ui.card.hidden;
    const mobile = W < 760;
    const vx = open && !mobile ? (W - Math.min(380, W * 0.4) - 68) / 2 : W / 2;
    const vy = open && mobile ? H * 0.21 : H / 2;
    view.cx = lerp(view.cx || vx, vx, k);
    view.cy = lerp(view.cy || vy, vy, k);

    // flowers drift a little around their home
    flowers.forEach((fl) => {
      const t = time * fl.speed + fl.phase;
      fl.pos = add(fl.home, [Math.sin(t) * 0.04, Math.cos(t * 1.3) * 0.05, Math.sin(t * 0.7) * 0.04]);
    });
    if (focus) tgt.T = focus.pos;

    draw();

    // show the flower card once we're properly zoomed in
    if (focus && cam.d < 1.7 && cardMode !== "flower") openFlowerCard(focus);
  }

  function draw() {
    const g = ctx;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    const bg = g.createRadialGradient(W / 2, H * 0.48, 0, W / 2, H * 0.48, Math.max(W, H) * 0.75);
    bg.addColorStop(0, "#14241c");
    bg.addColorStop(0.55, "#0e1512");
    bg.addColorStop(1, "#090e0c");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";

    const dimAll = focus || effectSel || picksOn;

    // dust
    dust.forEach((d) => {
      const q = project(d.p);
      if (!q) return;
      g.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(time * 1.3 + d.tw));
      g.fillStyle = "rgb(150,220,190)";
      const s = Math.max(0.6, q[3] * 0.008);
      g.fillRect(q[0], q[1], s, s);
    });

    // soft glow behind the brain
    const core = project([0, 0, 0]);
    if (core) {
      const cs = core[3] * 1.5;
      g.globalAlpha = dimAll ? 0.12 : 0.22;
      g.drawImage(sprite(MINT), core[0] - cs, core[1] - cs, cs * 2, cs * 2);
    }
    // brain
    const bp = brain.map((b) => project(b.p));
    g.globalAlpha = dimAll ? 0.1 : 0.2;
    g.strokeStyle = `rgb(${MINT})`;
    g.lineWidth = 1;
    g.beginPath();
    links.forEach(([i, j]) => {
      const a = bp[i], b = bp[j];
      if (a && b) {
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
      }
    });
    g.stroke();
    g.fillStyle = `rgb(${MINT})`;
    brain.forEach((b, i) => {
      const q = bp[i];
      if (!q) return;
      const depth = clamp(1.25 - (q[2] - cam.d + 1.2) * 0.45, 0.25, 1);
      g.globalAlpha = b.a * depth * (dimAll ? 0.45 : 0.9);
      const s = Math.max(1, q[3] * 0.013);
      g.fillRect(q[0] - s / 2, q[1] - s / 2, s, s);
    });

    // synapse sparks: random links flash gold
    if (!reduce() && Math.random() < 0.35) sparks.push({ l: links[(Math.random() * links.length) | 0], t: 0 });
    g.strokeStyle = `rgb(${GOLD})`;
    g.lineWidth = 1.4;
    sparks = sparks.filter((s) => (s.t += 0.016) < 0.7);
    sparks.forEach((s) => {
      const a = bp[s.l[0]], b = bp[s.l[1]];
      if (!a || !b) return;
      g.globalAlpha = Math.sin((s.t / 0.7) * Math.PI) * 0.8;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    });

    // effect nodes (project now, draw after beams)
    effects.forEach((e) => (e.q = project(e.pos)));

    // beams
    flowers.forEach((fl) => {
      fl.q = project(fl.pos);
      fl.vis = visibility(fl);
    });
    g.lineWidth = 1;
    flowers.forEach((fl) => {
      if (!fl.q) return;
      [fl.prim, fl.second].forEach((e, n) => {
        if (!e || !e.q) return;
        const ev = effectSel ? (effectSel === e ? 1 : 0.15) : 1;
        const a = fl.vis * ev * (n ? 0.28 : dimAll ? 0.75 : 0.42) * fl.strength * nearFade(fl.q);
        if (a < 0.02) return;
        const grd = g.createLinearGradient(fl.q[0], fl.q[1], e.q[0], e.q[1]);
        grd.addColorStop(0, `rgba(${fl.rgb},${a})`);
        grd.addColorStop(1, `rgba(${GOLD},${a * 0.5})`);
        g.globalAlpha = 1;
        g.strokeStyle = grd;
        g.lineWidth = fl === focus || fl === hover ? 2 : 1;
        g.beginPath();
        g.moveTo(fl.q[0], fl.q[1]);
        g.lineTo(e.q[0], e.q[1]);
        g.stroke();
        // light pulse travelling down the beam into the effect
        if (!reduce() && a > 0.08) {
          const t = (time * (0.35 + fl.speed * 0.5) + fl.phase + n * 0.5) % 1;
          const q = project([lerp(fl.pos[0], e.pos[0], t), lerp(fl.pos[1], e.pos[1], t), lerp(fl.pos[2], e.pos[2], t)]);
          if (q) {
            const s = Math.max(4, q[3] * 0.05);
            g.globalAlpha = Math.min(1, a * 1.6) * Math.sin(t * Math.PI);
            g.drawImage(sprite(fl.rgb), q[0] - s, q[1] - s, s * 2, s * 2);
          }
        }
      });
    });

    // effect nodes
    effects.forEach((e) => {
      if (!e.q) return;
      const on = effectSel ? effectSel === e : focus ? focus.prim === e || focus.second === e : picksOn ? myGoals.has(e.id) : true;
      const pulse = reduce() ? 1 : 1 + 0.12 * Math.sin(time * 2.2 + e.pos[0] * 3);
      const s = Math.max(14, e.q[3] * 0.2) * pulse * (on ? 1 : 0.7);
      g.globalAlpha = on ? 0.95 : 0.35;
      g.drawImage(sprite(GOLD), e.q[0] - s, e.q[1] - s, s * 2, s * 2);
      g.globalAlpha = on ? 1 : 0.5;
      g.fillStyle = "#fff6dc";
      g.beginPath();
      g.arc(e.q[0], e.q[1], Math.max(2.5, e.q[3] * 0.018), 0, 6.283);
      g.fill();
    });

    // flowers, far to near
    const order = flowers.filter((f) => f.q).sort((a, b) => b.q[2] - a.q[2]);
    order.forEach((fl) => {
      const q = fl.q;
      const nf = fl === focus ? 1 : nearFade(q);
      if (nf < 0.02) return;
      const s = clamp(q[3] * fl.size * 3.2, 5, fl === focus ? 120 : 70);
      g.globalAlpha = fl.vis * nf;
      g.drawImage(sprite(fl.rgb), q[0] - s, q[1] - s, s * 2, s * 2);
      g.globalAlpha = Math.min(1, fl.vis + 0.1) * nf;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(q[0], q[1], clamp(q[3] * fl.size * 0.38, 1.4, 14), 0, 6.283);
      g.fill();
      if (picks.has(fl.p.id) && (picksOn || !dimAll)) ring(g, q, s * 0.75, GOLD, 0.9);
      if (fl === focus || fl === hover) ring(g, q, s * 0.8, [255, 255, 255], 0.9);
    });

    // labels (normal blending), nudged so they don't overlap
    g.globalCompositeOperation = "source-over";
    placed = [];
    effects.forEach((e) => {
      if (!e.q) return;
      const on = effectSel ? effectSel === e : focus ? focus.prim === e || focus.second === e : true;
      label(g, e.q[0], e.q[1] - Math.max(16, e.q[3] * 0.08), e.name, on ? 1 : 0.45, true);
    });
    const named = order.filter(
      (fl) => fl === focus || fl === hover || (picksOn && picks.has(fl.p.id)) || (effectSel && fl.prim === effectSel && fl.q[3] > F / 3.4)
    );
    named.slice(-14).forEach((fl) => label(g, fl.q[0], fl.q[1] + Math.max(14, fl.q[3] * fl.size * 1.6) + 6, fl.p.name, fl.vis, false));
  }

  // things very close to the camera fade out instead of filling the screen
  function nearFade(q) {
    return q ? clamp((q[2] - 0.25) / 0.6, 0, 1) : 0;
  }

  function visibility(fl) {
    if (focus) return fl === focus ? 1 : fl.prim === focus.prim ? 0.35 : 0.14;
    if (effectSel) return fl.prim === effectSel ? 1 : fl.second === effectSel ? 0.7 : 0.1;
    if (picksOn) return picks.has(fl.p.id) ? 1 : 0.12;
    return 0.85;
  }

  function ring(g, q, r, rgb, a) {
    const prev = g.globalCompositeOperation;
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = a;
    g.strokeStyle = `rgb(${rgb})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(q[0], q[1], Math.max(7, r), 0, 6.283);
    g.stroke();
    g.globalCompositeOperation = prev;
  }

  let placed = [];
  function label(g, x, y, text, a, gold) {
    g.globalAlpha = a;
    g.font = `${gold ? 700 : 600} ${gold ? 13 : 12}px system-ui, -apple-system, sans-serif`;
    const w = g.measureText(text).width;
    const hit = (yy) => placed.some((r) => Math.abs(r[0] - x) < (r[2] + w) / 2 + 10 && Math.abs(r[1] - yy) < 21);
    for (let i = 0; i < 6 && hit(y); i++) y += i % 2 ? -22 * (i + 1) : 22 * (i + 1);
    if (hit(y)) return;
    placed.push([x, y, w]);
    g.fillStyle = "rgba(10,16,13,0.82)";
    roundRect(g, x - w / 2 - 7, y - 11, w + 14, 20, 10);
    g.fill();
    g.fillStyle = gold ? "#e8c468" : "#f2f1ec";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, x, y);
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  /* ---------- picking ---------- */
  function pick(sx, sy, radius) {
    let best = null, bd = radius || 26;
    effects.forEach((e) => {
      if (!e.q) return;
      const d = Math.hypot(e.q[0] - sx, e.q[1] - sy);
      if (d < Math.max(bd, 22)) {
        bd = d;
        best = { e };
      }
    });
    flowers.forEach((fl) => {
      if (!fl.q || fl.vis < 0.12) return;
      const d = Math.hypot(fl.q[0] - sx, fl.q[1] - sy);
      if (d < bd) {
        bd = d;
        best = { fl };
      }
    });
    return best;
  }
  function nearestFlower(sx, sy, maxPx) {
    let best = null, bd = maxPx;
    flowers.forEach((fl) => {
      if (!fl.q || fl.vis < 0.12) return;
      const d = Math.hypot(fl.q[0] - sx, fl.q[1] - sy);
      if (d < bd) {
        bd = d;
        best = fl;
      }
    });
    return best;
  }

  /* ---------- actions ---------- */
  function focusFlower(fl, fly) {
    focus = fl;
    hover = null;
    tgt.T = fl.pos;
    lookFrom(norm(fl.home), fly === false ? null : 0.95);
    idle = 0;
    if (fly !== false) closeCard(true);
    announce(`${fl.p.name}. Beams into ${fl.prim.name}.`);
  }
  function selectEffect(e) {
    focus = null;
    effectSel = e;
    picksOn = false;
    tgt.T = mul(e.pos, 0.45);
    lookFrom(norm(add(e.dir, [0, 0.25, 0])), 4.0);
    openEffectCard(e);
    syncChips();
  }
  function reset() {
    focus = null;
    effectSel = null;
    hover = null;
    tgt.T = [0, 0, 0];
    tgt.d = DEFAULT.d;
    tgt.pitch = DEFAULT.pitch;
    closeCard();
    syncChips();
    announce("Showing the whole Flavor Map.");
  }
  function zoom(factor, sx, sy) {
    idle = 0;
    tgt.d = clamp(tgt.d * factor, 0.8, 11);
    if (factor < 1 && !focus && tgt.d < 3.4) {
      // zooming in: home in on the flower nearest the pointer
      const fl = nearestFlower(sx == null ? W / 2 : sx, sy == null ? H / 2 : sy, 200) || nearestFlower(W / 2, H / 2, 9999);
      if (fl) focusFlower(fl, false);
    }
    if (factor > 1 && focus && tgt.d > 3.2) {
      focus = null;
      tgt.T = effectSel ? mul(effectSel.pos, 0.45) : [0, 0, 0];
      if (cardMode === "flower") closeCard();
    }
  }

  /* ---------- cards ---------- */
  function flavorNotes(p) {
    const T = CFG.terpeneInfo;
    if (!p.hasTerps)
      return `The lab didn't list terpenes for this one, so its beam comes from its type (${p.type}) and THC. Ask to smell the jar at the counter.`;
    const [a, b] = p.terps;
    const ia = T[a[0]] || {}, ib = (b && T[b[0]]) || {};
    let s = `Expect ${ia.smell || a[0].toLowerCase()} up front`;
    if (b) s += `, with ${ib.smell || b[0].toLowerCase()} underneath`;
    s += `. ${a[0]} leads at ${a[1].toFixed(2)}%`;
    if (p.total) s += ` of ${p.total.toFixed(2)}% total terpenes`;
    s += p.total >= 2.5 ? ", so it's a loud, aromatic jar." : p.total && p.total < 1 ? ", on the quieter side." : ".";
    if (ia.oftenFor) s += ` People often choose ${a[0].toLowerCase()}-forward flower for ${ia.oftenFor}.`;
    return s;
  }

  function siblings(fl) {
    return flowers.filter((x) => x.prim === fl.prim).sort((a, b) => b.strength - a.strength);
  }

  function openFlowerCard(fl) {
    cardMode = "flower";
    const p = fl.p;
    const sib = siblings(fl);
    const idx = sib.indexOf(fl);
    const zones = FYF.zonesOf(p);
    const beams = [fl.prim, fl.second]
      .filter(Boolean)
      .map((e, n) => `<button type="button" class="beam-chip${n ? " weak" : ""}" data-effect="${esc(e.id)}">${n ? "also " : ""}${esc(e.name)}</button>`)
      .join("");
    ui.card.innerHTML = `
      <div class="mc-head">
        <p class="eyebrow">${picks.has(p.id) ? "★ One of your picks · " : ""}Beams into</p>
        <div class="beams">${beams}</div>
      </div>
      ${FYF.cardHtml(p)}
      <div class="notes"><h3>${esc(M.notesLabel)}</h3><p>${esc(flavorNotes(p))}</p><p class="muted small">${esc(M.notesFine)}</p></div>
      <div class="mc-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-m="prev" aria-label="Previous flower in ${esc(fl.prim.name)}">‹</button>
        <span class="muted small">${idx + 1} of ${sib.length} in ${esc(fl.prim.name)}</span>
        <button type="button" class="btn btn-ghost btn-sm" data-m="next" aria-label="Next flower in ${esc(fl.prim.name)}">›</button>
      </div>
      <div class="mc-actions">
        ${zones.length ? `<button type="button" class="btn btn-gold btn-sm" data-m="store" data-zone="${esc(zones[0])}">Find it in the store</button>` : ""}
        <button type="button" class="btn btn-ghost btn-sm" data-m="reset">Zoom out</button>
      </div>
      <p class="price-note">${esc(FYF.priceNote())}</p>`;
    showCard();
  }

  function openEffectCard(e) {
    cardMode = "effect";
    const list = flowers.filter((f) => f.prim === e).sort((a, b) => b.strength - a.strength);
    const also = flowers.filter((f) => f.second === e).length;
    ui.card.innerHTML = `
      <p class="eyebrow">Effect</p>
      <h2 class="mc-title">${esc(e.name)}</h2>
      <p>${esc(e.blurb)}</p>
      <p class="muted small">${list.length} flowers beam here${also ? `, ${also} more beam here faintly` : ""}. Strongest fit first.</p>
      <ul class="mc-list">${list
        .map(
          (f) => `<li><button type="button" data-flower="${f.i}"><i style="background:${f.color}"></i><span>${esc(f.p.name)}</span><small>${esc(
            f.p.type
          )} · ${FYF.pct(f.p.thc, 0)}${f.p.price35 != null ? " · " + FYF.money(f.p.price35) : ""}</small></button></li>`
        )
        .join("")}</ul>
      <div class="mc-actions"><button type="button" class="btn btn-ghost btn-sm" data-m="reset">Zoom out</button></div>`;
    showCard();
  }

  function showCard() {
    ui.card.hidden = false;
    ui.card.scrollTop = 0;
    requestAnimationFrame(() => ui.card.classList.add("open"));
  }
  function closeCard(keepMode) {
    ui.card.classList.remove("open");
    ui.card.hidden = true;
    if (!keepMode) cardMode = null;
    else cardMode = null;
  }

  function announce(t) {
    if (ui.live) ui.live.textContent = t;
  }

  function syncChips() {
    ui.chips.querySelectorAll("[data-effect]").forEach((b) => b.setAttribute("aria-pressed", String(!!effectSel && effectSel.id === b.dataset.effect)));
    const pb = ui.chips.querySelector("[data-m=picks]");
    if (pb) pb.setAttribute("aria-pressed", String(picksOn));
  }

  function renderChips() {
    ui.chips.innerHTML =
      (picks.size ? `<button type="button" class="map-chip mine" data-m="picks" aria-pressed="${picksOn}">★ My picks</button>` : "") +
      effects
        .map((e) => `<button type="button" class="map-chip" data-effect="${esc(e.id)}" aria-pressed="false">${esc(e.name)} <small>${e.count}</small></button>`)
        .join("");
    syncChips();
  }

  /* ---------- input ---------- */
  let dragging = false, down = null, moved = false;
  const ptrs = new Map();
  let lastPinch = 0;

  function bindInput() {
    canvas.addEventListener("pointerdown", (e) => {
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      down = [e.clientX, e.clientY];
      moved = false;
      idle = 0;
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        lastPinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!ptrs.has(e.pointerId)) {
        // hover (mouse)
        const h = pick(e.clientX - rect.left, e.clientY - rect.top, 18);
        hover = h && h.fl ? h.fl : null;
        canvas.style.cursor = h ? "pointer" : "grab";
        return;
      }
      const prev = ptrs.get(e.pointerId);
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (!moved && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) {
        moved = true;
        dragging = true;
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      if (!moved) return;
      idle = 0;
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (lastPinch) zoom(lastPinch / dist, (a[0] + b[0]) / 2 - rect.left, (a[1] + b[1]) / 2 - rect.top);
        lastPinch = dist;
      } else {
        const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
        tgt.yaw -= dx * 0.006;
        tgt.pitch = clamp(tgt.pitch + dy * 0.005, -1.2, 1.2);
        cam.yaw = tgt.yaw;
        cam.pitch = tgt.pitch;
      }
    });
    const up = (e) => {
      const was = ptrs.has(e.pointerId);
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) lastPinch = 0;
      if (!ptrs.size) dragging = false;
      if (was && !moved && e.type === "pointerup") {
        const rect = canvas.getBoundingClientRect();
        const h = pick(e.clientX - rect.left, e.clientY - rect.top, e.pointerType === "touch" ? 30 : 20);
        if (h && h.fl) focusFlower(h.fl);
        else if (h && h.e) selectEffect(h.e);
      }
    };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", () => (hover = null));
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        zoom(Math.exp(e.deltaY * 0.0016), e.clientX - rect.left, e.clientY - rect.top);
      },
      { passive: false }
    );
    canvas.addEventListener("keydown", (e) => {
      const k = e.key;
      if (k === "ArrowLeft") tgt.yaw += 0.2;
      else if (k === "ArrowRight") tgt.yaw -= 0.2;
      else if (k === "ArrowUp") tgt.pitch = clamp(tgt.pitch + 0.15, -1.2, 1.2);
      else if (k === "ArrowDown") tgt.pitch = clamp(tgt.pitch - 0.15, -1.2, 1.2);
      else if (k === "+" || k === "=") zoom(1 / 1.4);
      else if (k === "-" || k === "_") zoom(1.4);
      else return;
      idle = 0;
      e.preventDefault();
    });

    // overlay UI (chips, card, controls)
    host.addEventListener("click", (e) => {
      const t = e.target.closest("[data-effect],[data-flower],[data-m]");
      if (!t || t === canvas) return;
      if (t.dataset.effect) {
        const ef = effects.find((x) => x.id === t.dataset.effect);
        if (effectSel === ef && t.classList.contains("map-chip")) return reset();
        return selectEffect(ef);
      }
      if (t.dataset.flower) return focusFlower(flowers[+t.dataset.flower]);
      const m = t.dataset.m;
      if (m === "reset") reset();
      else if (m === "in") zoom(1 / 1.5);
      else if (m === "out") zoom(1.5);
      else if (m === "picks") {
        picksOn = !picksOn;
        focus = null;
        effectSel = null;
        closeCard();
        tgt.T = [0, 0, 0];
        tgt.d = DEFAULT.d;
        syncChips();
      } else if (m === "prev" || m === "next") {
        const sib = siblings(focus);
        const i = sib.indexOf(focus);
        const n = sib[(i + (m === "next" ? 1 : -1) + sib.length) % sib.length];
        cardMode = null;
        focusFlower(n);
      } else if (m === "store") {
        FYF.map.onStore && FYF.map.onStore(t.dataset.zone);
      }
    });
  }

  function resize() {
    const r = host.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    F = Math.min(W, H * 1.15) * 0.95;
  }

  /* ---------- public ---------- */
  FYF.map = {
    build(el) {
      if (built) return;
      built = true;
      host = el;
      host.innerHTML = `
        <canvas class="map-canvas" tabindex="0" role="img"
          aria-label="Flavor Map: a 3D cloud shaped like a brain with six glowing effect regions. Each menu flower is a light beaming into the effect it fits best. Use the effect buttons below to explore with a keyboard or screen reader."></canvas>
        <div class="map-top">
          <h1 class="map-title">${esc(M.title)}</h1>
          <p class="map-intro">${esc(M.intro)}</p>
          <p class="map-hint">${esc(M.hint)}</p>
        </div>
        <div class="map-ctrls" role="group" aria-label="Map view">
          <button type="button" class="btn btn-icon" data-m="in" aria-label="Zoom in">+</button>
          <button type="button" class="btn btn-icon" data-m="out" aria-label="Zoom out">−</button>
          <button type="button" class="btn btn-icon" data-m="reset" aria-label="Reset view">⟲</button>
        </div>
        <div class="map-legend" aria-hidden="true">${Object.entries(FYF.TERP_COLORS)
          .slice(0, 6)
          .map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`)
          .join("")}<span><i style="background:${NOTERP}"></i>not listed</span></div>
        <div class="map-chips" role="group" aria-label="Effects"></div>
        <aside class="map-card" role="region" aria-label="Details" hidden></aside>
        <p class="map-fine">${esc(M.disclaimer)}</p>
        <p class="sr-only" aria-live="polite"></p>`;
      canvas = host.querySelector("canvas");
      ctx = canvas.getContext("2d");
      ui.card = host.querySelector(".map-card");
      ui.chips = host.querySelector(".map-chips");
      ui.live = host.querySelector(".sr-only");
      buildBrain();
      buildEffects();
      buildFlowers();
      renderChips();
      bindInput();
      if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
      else window.addEventListener("resize", resize);
      resize();
    },
    start() {
      if (running) return;
      resize();
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    /* highlight the journey results: picks + chosen goals */
    setPicks(result, goals) {
      picks = new Set(result.top.map((t) => t.p.id).concat(result.flip ? [result.flip.p.id] : []));
      myGoals = new Set(goals || []);
      if (built) {
        picksOn = true;
        renderChips();
      } else picksOn = true;
    },
    showPicks() {
      picksOn = picks.size > 0;
      focus = null;
      effectSel = null;
      if (built) {
        closeCard();
        renderChips();
      }
      tgt.T = [0, 0, 0];
      tgt.d = DEFAULT.d;
    },
    reset,
  };
})();
