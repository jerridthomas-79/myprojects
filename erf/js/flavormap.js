/* Flavor Orbits: a 3D vector "atom" of flavor. A glowing wireframe core sits inside six
 * tilted orbit rings, one per effect. Every flower on the menu is a bead circling the ring
 * of the effect it fits, trailing its terpene colour. Tap a ring to swing it face-on with
 * every flower labelled; pinch into a bead and the orbits slow to a stop and its card opens.
 * Drawn on a 2D canvas with a small hand-rolled 3D projection. */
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
  const TAU = Math.PI * 2;
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hexToRgb(h) {
    const n = parseInt(h.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // sky colors come from the theme (css/themes.css); read again whenever the theme changes
  let MINT = [127, 217, 168];
  let GOLD = [232, 196, 104];
  let SKY = ["#132219", "#0d1511", "#080c0a"], STAR = "rgb(190,230,210)", INK = "#f2f1ec", LABEL_BG = "rgba(10,16,13,0.82)";
  function cssColor(name, fallback) {
    const probe = document.createElement("i");
    probe.style.color = `var(${name}, ${fallback})`;
    (host || document.body).appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    const m = c.match(/[\d.]+/g);
    return m ? m.slice(0, 3).map(Number) : hexToRgb(fallback);
  }
  function readTheme() {
    MINT = cssColor("--sky-accent-2", "#7fd9a8");
    GOLD = cssColor("--accent", "#e8c468");
    SKY = ["--sky-1", "--sky-2", "--sky-3"].map((n, i) => `rgb(${cssColor(n, ["#132219", "#0d1511", "#080c0a"][i])})`);
    STAR = `rgb(${cssColor("--star", "#bee6d2")})`;
    INK = `rgb(${cssColor("--sky-text", "#f2f1ec")})`;
    LABEL_BG = `rgba(${cssColor("--sky-3", "#080c0a")},0.82)`;
  }
  document.addEventListener("fyf-theme", () => built && readTheme());
  const NOTERP = "#9AA5A0";
  const reduce = () => FYF.reduceMotion();

  /* ---------- state ---------- */
  let host, canvas, ctx, ui = {};
  let W = 0, H = 0, DPR = 1, F = 1;
  let built = false, running = false, raf = 0, last = 0, time = 0, idle = 0;
  let rings = [], flowers = [], stars = [];
  let speed = 1; // orbit speed multiplier, eases toward speedTarget
  const DEFAULT = { yaw: 0.5, pitch: 0.42, d: 6.5 };
  const cam = { yaw: DEFAULT.yaw, pitch: DEFAULT.pitch, d: DEFAULT.d, T: [0, 0, 0] };
  const tgt = { yaw: DEFAULT.yaw, pitch: DEFAULT.pitch, d: DEFAULT.d, T: [0, 0, 0] };
  const view = { cx: 0, cy: 0 };
  let basis = null;
  let focus = null, ringSel = null, hover = null, picksOn = false;
  let picks = new Set(), myGoals = new Set();
  let cardMode = null;

  /* ---------- build ---------- */
  function buildRings() {
    const goalQ = CFG.journey.questions.find((q) => q.id === "goal");
    const list = M.effects.filter((e) => goalQ.answers.some((a) => a.id === e.id));
    // ring tilts: normals spread over the upper hemisphere, like an atom model
    const n = list.length;
    rings = list.map((e, i) => {
      const az = (i / n) * TAU + 0.3;
      const tilt = 0.35 + (i % 2) * 0.55; // alternate shallow / steep
      const normal = norm([Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az)]);
      const a = norm(cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      const b = cross(normal, a);
      const R = 1.35 + i * 0.24;
      return {
        id: e.id, name: e.name, blurb: e.blurb,
        goal: goalQ.answers.find((x) => x.id === e.id),
        normal, a, b, R,
        omega: (0.42 / Math.pow(R, 1.2)) * (i % 2 ? -1 : 1), // inner rings faster, alternate direction
        phase: i * 1.1,
        members: [],
      };
    });
  }
  const ringPoint = (r, th, rad) => add(mul(r.a, Math.cos(th) * (rad || r.R)), mul(r.b, Math.sin(th) * (rad || r.R)));

  function buildFlowers() {
    const P = FYF.products;
    // score every product for every effect, z-score per effect
    const raw = rings.map((r) => P.map((p) => FYF.scoreProduct(p, [r.goal]).score));
    const stats = raw.map((row) => {
      const mean = row.reduce((s, v) => s + v, 0) / row.length;
      const sd = Math.sqrt(row.reduce((s, v) => s + (v - mean) * (v - mean), 0) / row.length) || 1;
      return { mean, sd };
    });
    const z = (k, i) => (raw[k][i] - stats[k].mean) / stats[k].sd;

    // balanced assignment: best fits are placed first, each ring holds an even share
    const cap = M.balance === false ? Infinity : Math.ceil(P.length / rings.length);
    const pairs = [];
    P.forEach((_, i) => rings.forEach((_, k) => pairs.push([z(k, i), i, k])));
    pairs.sort((x, y) => y[0] - x[0]);
    const assigned = new Array(P.length).fill(-1);
    const counts = rings.map(() => 0);
    pairs.forEach(([zz, i, k]) => {
      if (assigned[i] === -1 && counts[k] < cap) {
        assigned[i] = k;
        counts[k]++;
      }
    });

    flowers = P.map((p, i) => {
      const k = assigned[i];
      const ring = rings[k];
      // the best other fit (this is its top fit if the ring it liked most was full)
      let alt = null, altZ = -Infinity;
      rings.forEach((r, kk) => {
        if (kk !== k && z(kk, i) > altZ) {
          altZ = z(kk, i);
          alt = r;
        }
      });
      const color = p.hasTerps ? FYF.TERP_COLORS[p.dominant] || NOTERP : NOTERP;
      return {
        p, i, ring,
        also: altZ > 0.4 ? alt : null,
        strength: clamp((z(k, i) + 1.2) / 3, 0.25, 1),
        color, rgb: hexToRgb(color),
        size: 0.045 + Math.min(p.total || 0.8, 3.6) * 0.012,
        th0: 0,
        pos: [0, 0, 0],
      };
    });
    // spread each ring's members evenly, strongest fits first
    rings.forEach((r) => {
      r.members = flowers.filter((f) => f.ring === r).sort((a, b) => b.strength - a.strength);
      r.members.forEach((f, j) => (f.th0 = (j / r.members.length) * TAU));
    });

    const rr = rng(5);
    for (let i = 0; i < 320; i++) {
      const dir = norm([rr() * 2 - 1, rr() * 2 - 1, rr() * 2 - 1]);
      stars.push({ p: mul(dir, 6 + rr() * 8), a: 0.2 + rr() * 0.5, tw: rr() * TAU });
    }
  }

  /* glow sprites */
  const sprites = {};
  function sprite(rgb) {
    const key = rgb.join(",");
    if (sprites[key]) return sprites[key];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, `rgba(${key},1)`);
    grd.addColorStop(0.2, `rgba(${key},0.7)`);
    grd.addColorStop(0.5, `rgba(${key},0.15)`);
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
    tgt.yaw = cam.yaw + angDiff(cam.yaw, Math.atan2(dir[0], dir[2]));
    tgt.pitch = clamp(Math.asin(clamp(dir[1], -1, 1)), -1.3, 1.3);
    if (d != null) tgt.d = d;
  }
  const nearFade = (q) => (q ? clamp((q[2] - 0.25) / 0.6, 0, 1) : 0);

  /* ---------- frame ---------- */
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (!reduce()) time += dt;
    idle += dt;

    const k = reduce() ? 1 : 1 - Math.pow(0.0025, dt);
    const speedTarget = reduce() ? 0 : focus ? 0 : ringSel ? 0.25 : 1;
    speed = lerp(speed, speedTarget, 1 - Math.pow(0.05, dt));
    rings.forEach((r) => (r.phase += r.omega * speed * dt));
    if (!focus && !ringSel && !dragging && idle > 2.5 && !reduce()) tgt.yaw += dt * 0.07;

    cam.yaw += angDiff(cam.yaw, tgt.yaw) * k;
    cam.pitch = lerp(cam.pitch, tgt.pitch, k);
    cam.d = lerp(cam.d, tgt.d, k);
    flowers.forEach((f) => (f.pos = ringPoint(f.ring, f.th0 + f.ring.phase)));
    if (focus) tgt.T = focus.pos;
    cam.T = [lerp(cam.T[0], tgt.T[0], k), lerp(cam.T[1], tgt.T[1], k), lerp(cam.T[2], tgt.T[2], k)];
    updateBasis();

    const open = !ui.card.hidden;
    const mobile = W < 760;
    const vx = open && !mobile ? (W - Math.min(380, W * 0.4) - 68) / 2 : W / 2;
    const vy = open && mobile ? H * 0.21 : H / 2;
    view.cx = lerp(view.cx || vx, vx, k);
    view.cy = lerp(view.cy || vy, vy, k);

    draw();
    if (focus && cam.d < 1.7 && cardMode !== "flower") openFlowerCard(focus);
  }

  function draw() {
    const g = ctx;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    const bg = g.createRadialGradient(view.cx, view.cy, 0, view.cx, view.cy, Math.max(W, H) * 0.8);
    bg.addColorStop(0, SKY[0]);
    bg.addColorStop(0.5, SKY[1]);
    bg.addColorStop(1, SKY[2]);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    const dimAll = !!(focus || ringSel || picksOn);

    // stars
    g.fillStyle = STAR;
    stars.forEach((s) => {
      const q = project(s.p);
      if (!q) return;
      g.globalAlpha = s.a * (0.55 + 0.45 * Math.sin(time * 1.1 + s.tw));
      g.fillRect(q[0], q[1], 1.2, 1.2);
    });

    drawCore(g, dimAll);

    // rings (back halves dimmer, front halves brighter)
    rings.forEach((r) => {
      const on = ringOn(r);
      const base = on ? (ringSel === r ? 0.95 : dimAll ? 0.75 : 0.55) : 0.1;
      const N = 120;
      let prev = null;
      g.lineWidth = ringSel === r ? 2 : 1.25;
      for (let i = 0; i <= N; i++) {
        const q = project(ringPoint(r, (i / N) * TAU));
        if (prev && q) {
          const depth = clamp(1.4 - (q[2] - cam.d + 2) * 0.32, 0.25, 1);
          g.globalAlpha = base * depth * nearFade(q);
          g.strokeStyle = `rgb(${GOLD})`;
          g.beginPath();
          g.moveTo(prev[0], prev[1]);
          g.lineTo(q[0], q[1]);
          g.stroke();
        }
        prev = q;
      }
      // fine inner guide ring with tick marks: the "instrument" look
      g.globalAlpha = base * 0.35;
      g.strokeStyle = `rgb(${MINT})`;
      g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i < 48; i++) {
        const th = (i / 48) * TAU;
        const a = project(ringPoint(r, th, r.R - 0.05));
        const b = project(ringPoint(r, th, r.R - (i % 4 ? 0.09 : 0.16)));
        if (a && b) {
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
        }
      }
      g.stroke();
    });

    // beads with comet trails, far to near
    flowers.forEach((f) => {
      f.q = project(f.pos);
      f.vis = visibility(f);
    });
    const order = flowers.filter((f) => f.q).sort((a, b) => b.q[2] - a.q[2]);
    order.forEach((f) => {
      const q = f.q;
      const nf = f === focus ? 1 : nearFade(q);
      if (nf < 0.02) return;
      const a = f.vis * nf;
      // trail
      if (speed > 0.05) {
        const dir = Math.sign(f.ring.omega);
        let prev = q;
        for (let s = 1; s <= 7; s++) {
          const t = project(ringPoint(f.ring, f.th0 + f.ring.phase - dir * s * 0.035));
          if (!t) break;
          g.globalAlpha = a * (1 - s / 8) * 0.7 * Math.min(1, speed);
          g.strokeStyle = `rgb(${f.rgb})`;
          g.lineWidth = Math.max(1, q[3] * f.size * 0.5 * (1 - s / 9));
          g.beginPath();
          g.moveTo(prev[0], prev[1]);
          g.lineTo(t[0], t[1]);
          g.stroke();
          prev = t;
        }
      }
      const s = clamp(q[3] * f.size * 3, 5, f === focus ? 130 : 70);
      g.globalAlpha = a;
      g.drawImage(sprite(f.rgb), q[0] - s, q[1] - s, s * 2, s * 2);
      if (f === focus) {
        // the flower you're looking at gets a glowing leaf instead of a dot
        drawLeaf(g, q[0], q[1], clamp(s * 0.42, 16, 54), f.rgb);
      } else {
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(q[0], q[1], clamp(q[3] * f.size * 0.35, 1.5, 14), 0, TAU);
        g.fill();
      }
      if (picks.has(f.p.id) && (picksOn || !dimAll) && f !== focus) ring(g, q, s * 0.7, GOLD, 0.95 * nf);
      if (f === hover && f !== focus) ring(g, q, s * 0.75, [255, 255, 255], 0.9);
    });

    // labels
    g.globalCompositeOperation = "source-over";
    placed = [];
    rings.forEach((r) => {
      // put the ring's label at its highest point on screen
      let best = null;
      for (let i = 0; i < 36; i++) {
        const q = project(ringPoint(r, (i / 36) * TAU));
        if (q && (!best || q[1] < best[1])) best = q;
      }
      r.q = best;
      if (best) label(g, best[0], best[1] - 14, `${r.name}`, ringOn(r) ? 1 : 0.35, true);
    });
    const named = order.filter(
      (f) => f === focus || f === hover || (picksOn && picks.has(f.p.id)) || (ringSel && f.ring === ringSel)
    );
    named.slice(-28).forEach((f) => label(g, f.q[0], f.q[1] + clamp(f.q[3] * f.size * 1.5, 10, 40) + 8, f.p.name, f.vis * nearFade(f.q) || 1, false));
  }

  function drawCore(g, dim) {
    const c = project([0, 0, 0]);
    if (!c) return;
    // glow
    const gs = c[3] * 1.1;
    g.globalAlpha = dim ? 0.18 : 0.3;
    g.drawImage(sprite(MINT), c[0] - gs, c[1] - gs, gs * 2, gs * 2);
    // wireframe sphere: latitude + longitude lines, slowly turning
    const R = 0.62, spin = time * 0.25;
    g.strokeStyle = `rgb(${MINT})`;
    g.lineWidth = 1;
    g.globalAlpha = dim ? 0.25 : 0.5;
    g.beginPath();
    for (let lat = -2; lat <= 2; lat++) {
      const y = (lat / 3) * R;
      const rr = Math.sqrt(R * R - y * y);
      let first = true;
      for (let i = 0; i <= 40; i++) {
        const th = (i / 40) * TAU;
        const q = project([Math.cos(th) * rr, y, Math.sin(th) * rr]);
        if (!q) { first = true; continue; }
        if (first) g.moveTo(q[0], q[1]);
        else g.lineTo(q[0], q[1]);
        first = false;
      }
    }
    for (let lon = 0; lon < 8; lon++) {
      const ph = (lon / 8) * Math.PI + spin;
      let first = true;
      for (let i = 0; i <= 40; i++) {
        const th = (i / 40) * TAU;
        const q = project([Math.cos(ph) * Math.sin(th) * R, Math.cos(th) * R, Math.sin(ph) * Math.sin(th) * R]);
        if (!q) { first = true; continue; }
        if (first) g.moveTo(q[0], q[1]);
        else g.lineTo(q[0], q[1]);
        first = false;
      }
    }
    g.stroke();
    // bright heart (a touch softer now that the badge sits in front of it)
    const hs = c[3] * 0.22 * (1 + 0.08 * Math.sin(time * 2));
    g.globalAlpha = dim ? 0.35 : 0.6;
    g.drawImage(sprite(GOLD), c[0] - hs, c[1] - hs, hs * 2, hs * 2);
    drawBadge(g, spin, dim);
  }

  function ringOn(r) {
    if (ringSel) return ringSel === r;
    if (focus) return focus.ring === r || focus.also === r;
    if (picksOn && myGoals.size) return myGoals.has(r.id);
    return true;
  }
  function visibility(f) {
    if (focus) return f === focus ? 1 : f.ring === focus.ring ? 0.45 : 0.15;
    if (ringSel) return f.ring === ringSel ? 1 : 0.08;
    if (picksOn) return picks.has(f.p.id) ? 1 : 0.12;
    return 0.9;
  }

  /* A seven-point fan leaf, built once in unit size: leaflets fan out from (0,0), tips up,
   * with little serrated edges. About 1 unit tall. */
  let LEAF = null, LEAF_PTS = null;
  function leafOutlines() {
    if (LEAF_PTS) return LEAF_PTS;
    const out = [];
    const fan = [[-88, 0.42], [-58, 0.66], [-29, 0.88], [0, 1], [29, 0.88], [58, 0.66], [88, 0.42]];
    fan.forEach(([deg, L]) => {
      const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
      const w = 0.1 * Math.max(0.75, L), n = 14, side = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const half = w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9) * (i % 2 ? 1 : 0.8); // teeth
        side.push([t * L, half]);
      }
      // local (along, across) → rotated so "along" points up at this leaflet's angle
      const xy = ([u, v]) => [u * sa + v * ca, -u * ca + v * sa];
      const pts = [...side.map(([u, v]) => xy([u, v])), ...side.reverse().map(([u, v]) => xy([u, -v]))];
      pts.push(pts[0]);
      out.push(pts);
    });
    out.push([[0, 0], [0, 0.28]]); // stem
    LEAF_PTS = out;
    return out;
  }
  function leafPath() {
    if (LEAF) return LEAF;
    const p = new Path2D();
    leafOutlines().forEach((pts) => {
      p.moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach(([x, y]) => p.lineTo(x, y));
    });
    LEAF = p;
    return p;
  }

  /* The medical-cannabis badge inside the core sphere: a wireframe cross with a little depth, a ring,
   * and a leaf. It spins with the sphere's longitude lines, about the same (world-up) axis. */
  let BADGE = null;
  function badgeShapes() {
    if (BADGE) return BADGE;
    const a = 0.15, b = 0.41; // cross arm half-width, arm reach
    const cross = [[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a], [-a, b]];
    const ring = [];
    for (let i = 0; i <= 48; i++) ring.push([Math.cos((i / 48) * TAU) * 0.5, Math.sin((i / 48) * TAU) * 0.5]);
    // leaf: unit outlines (y down) → badge plane (v up), scaled and lifted to sit in the cross
    const k = 0.36, lift = -0.12;
    const leaf = leafOutlines().map((pts) => pts.map(([x, y]) => [x * k, -y * k + lift]));
    BADGE = { cross, ring, leaf };
    return BADGE;
  }
  function drawBadge(g, spin, dim) {
    const { cross, ring, leaf } = badgeShapes();
    const cs = Math.cos(spin), sn = Math.sin(spin);
    // local (u along the face, v up, w through the face) → world
    const P3 = (u, v, w) => project([u * cs - w * sn, v, u * sn + w * cs]);
    const path = (pts, w) => {
      let first = true;
      pts.forEach(([u, v]) => {
        const q = P3(u, v, w);
        if (!q) return (first = true);
        if (first) g.moveTo(q[0], q[1]);
        else g.lineTo(q[0], q[1]);
        first = false;
      });
    };
    const depth = 0.045;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.lineJoin = "round";
    // the cross: front + back faces, joined at every corner
    g.strokeStyle = `rgb(${MINT})`;
    g.shadowColor = `rgb(${MINT})`;
    g.shadowBlur = 10;
    g.lineWidth = 1.3;
    g.globalAlpha = dim ? 0.3 : 0.62;
    g.beginPath();
    path(cross, depth);
    path(cross, -depth);
    cross.slice(0, -1).forEach(([u, v]) => {
      const q1 = P3(u, v, depth), q2 = P3(u, v, -depth);
      if (q1 && q2) {
        g.moveTo(q1[0], q1[1]);
        g.lineTo(q2[0], q2[1]);
      }
    });
    g.stroke();
    // a thin ring around it
    g.globalAlpha = dim ? 0.15 : 0.32;
    g.lineWidth = 1;
    g.beginPath();
    path(ring, 0);
    g.stroke();
    // the leaf, glowing gold in the middle
    g.strokeStyle = `rgb(${GOLD})`;
    g.shadowColor = `rgb(${GOLD})`;
    g.shadowBlur = 12;
    g.lineWidth = 1.4;
    g.globalAlpha = dim ? 0.4 : 0.85;
    g.beginPath();
    leaf.forEach((pts) => path(pts, 0));
    g.stroke();
    g.restore();
  }
  function drawLeaf(g, x, y, size, rgb) {
    const pulse = reduce() ? 1 : 1 + 0.07 * Math.sin(time * 2.6);
    const k = size * pulse;
    g.save();
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.translate(x, y + k * 0.36); // centre the leaf on the bead
    g.scale(k, k);
    g.shadowColor = `rgb(${rgb})`;
    g.shadowBlur = 22 * pulse;
    g.fillStyle = `rgba(${rgb}, 0.92)`;
    g.fill(leafPath());
    g.shadowBlur = 8;
    g.shadowColor = "rgba(255,255,255,0.9)";
    g.strokeStyle = "#ffffff";
    g.lineWidth = 1.6 / k;
    g.lineJoin = "round";
    g.stroke(leafPath());
    g.restore();
  }

  function ring(g, q, r, rgb, a) {
    const prev = g.globalCompositeOperation;
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = a;
    g.strokeStyle = `rgb(${rgb})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(q[0], q[1], Math.max(7, r), 0, TAU);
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
    g.fillStyle = LABEL_BG;
    roundRect(g, x - w / 2 - 7, y - 11, w + 14, 20, 10);
    g.fill();
    g.fillStyle = gold ? `rgb(${GOLD})` : INK;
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
    flowers.forEach((f) => {
      if (!f.q || f.vis < 0.12 || nearFade(f.q) < 0.3) return;
      const d = Math.hypot(f.q[0] - sx, f.q[1] - sy);
      if (d < bd) {
        bd = d;
        best = { fl: f };
      }
    });
    if (best) return best;
    // otherwise: a ring label, or the ring line itself
    rings.forEach((r) => {
      if (r.q && Math.hypot(r.q[0] - sx, r.q[1] - 14 - sy) < 40) best = best || { r };
    });
    if (best) return best;
    let rb = null, rd = 14;
    rings.forEach((r) => {
      for (let i = 0; i < 72; i++) {
        const q = project(ringPoint(r, (i / 72) * TAU));
        if (!q) continue;
        const d = Math.hypot(q[0] - sx, q[1] - sy);
        if (d < rd) {
          rd = d;
          rb = r;
        }
      }
    });
    return rb ? { r: rb } : null;
  }
  function nearestFlower(sx, sy, maxPx) {
    let best = null, bd = maxPx;
    flowers.forEach((f) => {
      if (!f.q || f.vis < 0.12) return;
      const d = Math.hypot(f.q[0] - sx, f.q[1] - sy);
      if (d < bd) {
        bd = d;
        best = f;
      }
    });
    return best;
  }

  /* ---------- actions ---------- */
  function focusFlower(f, fly) {
    const stepping = fly === "step";
    focus = f;
    ringSel = null;
    syncChips();
    hover = null;
    tgt.T = f.pos;
    lookFrom(norm(add(norm(f.pos), [0, 0.35, 0])), fly === false ? null : 0.95);
    idle = 0;
    if (fly !== false && !stepping) closeCard();
    announce(`${f.p.name}, on the ${f.ring.name} orbit.`);
  }
  // surf the orbit: step to the next/previous flower on the same ring, keeping the card open
  function step(dir) {
    if (!focus) return;
    const sib = focus.ring.members;
    const i = sib.indexOf(focus);
    const f = sib[(i + dir + sib.length) % sib.length];
    const keep = cardMode === "flower" && !ui.card.hidden;
    focusFlower(f, keep ? "step" : true);
    if (keep) openFlowerCard(f, dir);
  }
  function selectRing(r) {
    focus = null;
    ringSel = r;
    picksOn = false;
    tgt.T = [0, 0, 0];
    // look straight down the ring's axis (from whichever side we're nearer) so it's a clean circle
    const camDir = norm(sub(basis ? basis.C : [0, 0, 1], cam.T));
    const n = dot(camDir, r.normal) >= 0 ? r.normal : mul(r.normal, -1);
    lookFrom(norm(add(n, mul(camDir, 0.15))), r.R * 2.9 + 0.6);
    openRingCard(r);
    syncChips();
  }
  function reset() {
    focus = null;
    ringSel = null;
    hover = null;
    tgt.T = [0, 0, 0];
    tgt.d = DEFAULT.d;
    tgt.pitch = DEFAULT.pitch;
    closeCard();
    syncChips();
    announce("Showing all the Flavor Orbits.");
  }
  function zoom(factor, sx, sy) {
    idle = 0;
    tgt.d = clamp(tgt.d * factor, 0.8, 13);
    if (factor < 1 && !focus && tgt.d < 3.6) {
      const f = nearestFlower(sx == null ? view.cx : sx, sy == null ? view.cy : sy, 200) || nearestFlower(view.cx, view.cy, 9999);
      if (f) focusFlower(f, false);
    }
    if (factor > 1 && focus && tgt.d > 3.4) {
      focus = null;
      tgt.T = [0, 0, 0];
      if (cardMode === "flower") closeCard();
    }
  }

  /* ---------- cards ---------- */
  function flavorNotes(p) {
    const T = CFG.terpeneInfo;
    if (!p.hasTerps)
      return `The lab didn't list terpenes for this one, so its orbit comes from its type (${p.type}) and THC. Ask to smell the jar at the counter.`;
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

  const coarse = () => window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  function surfDots(n, idx) {
    // up to 15 dots; longer rings show a window that slides with you
    const max = 15;
    let a = 0, b = n;
    if (n > max) {
      a = clamp(idx - (max >> 1), 0, n - max);
      b = a + max;
    }
    let h = "";
    for (let k = a; k < b; k++) {
      const edge = n > max && ((k === a && a > 0) || (k === b - 1 && b < n));
      h += `<i class="${k === idx ? "on" : edge ? "edge" : ""}"></i>`;
    }
    return h;
  }
  function openFlowerCard(f, dir) {
    cardMode = "flower";
    const p = f.p;
    const sib = f.ring.members;
    const idx = sib.indexOf(f);
    const zones = FYF.zonesOf(p);
    const chips = [f.ring, f.also]
      .filter(Boolean)
      .map((r, n) => `<button type="button" class="beam-chip${n ? " weak" : ""}" data-effect="${esc(r.id)}">${n ? "also fits " : ""}${esc(r.name)}</button>`)
      .join("");
    const hint = coarse() ? "Swipe to surf the orbit" : "Swipe or use ← → to surf";
    ui.card.innerHTML = `
      <div class="mc-surf">
        <button type="button" class="surf-btn" data-m="prev" aria-label="Previous flower on ${esc(f.ring.name)}">‹</button>
        <div class="surf-mid">
          <span class="surf-dots" aria-hidden="true">${surfDots(sib.length, idx)}</span>
          <span class="surf-hint"><span class="sr-only">${idx + 1} of ${sib.length} on ${esc(f.ring.name)}. </span><span aria-hidden="true">${idx + 1}/${sib.length} · ${esc(hint)}</span></span>
        </div>
        <button type="button" class="surf-btn" data-m="next" aria-label="Next flower on ${esc(f.ring.name)}">›</button>
      </div>
      <div class="mc-body${dir ? (dir > 0 ? " in-next" : " in-prev") : ""}">
      <div class="mc-head">
        <p class="eyebrow">${picks.has(p.id) ? "★ One of your picks · " : ""}Orbits in</p>
        <div class="beams">${chips}</div>
      </div>
      ${FYF.cardHtml(p)}
      <div class="notes"><h3>${esc(M.notesLabel)}</h3><p>${esc(flavorNotes(p))}</p><p class="muted small">${esc(M.notesFine)}</p></div>
      <div class="mc-actions">
        ${zones.length ? `<button type="button" class="btn btn-gold btn-sm" data-m="store" data-zone="${esc(zones[0])}">Find it in the store</button>` : ""}
        <button type="button" class="btn btn-ghost btn-sm" data-m="reset">Zoom out</button>
      </div>
      <p class="price-note">${esc(FYF.priceNote())}</p>
      </div>`;
    if (dir) {
      ui.card.scrollTop = 0;
      announce(`${p.name}, ${idx + 1} of ${sib.length} on ${f.ring.name}.`);
      return;
    }
    showCard();
    // first time a flower card opens: a little nudge so people see it can be swiped
    if (!nudged && !reduce()) {
      nudged = true;
      const b = ui.card.querySelector(".mc-body");
      setTimeout(() => b && b.classList.add("nudge"), 700);
    }
  }

  function openRingCard(r) {
    cardMode = "ring";
    const also = flowers.filter((f) => f.also === r).length;
    ui.card.innerHTML = `
      <p class="eyebrow">Orbit</p>
      <h2 class="mc-title">${esc(r.name)}</h2>
      <p>${esc(r.blurb)}</p>
      <p class="muted small">${r.members.length} flowers orbit here${also ? ` (${also} more also fit)` : ""}. Strongest fit first.</p>
      <ul class="mc-list">${r.members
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
  function closeCard() {
    ui.card.classList.remove("open");
    ui.card.hidden = true;
    cardMode = null;
  }
  function announce(t) {
    if (ui.live) ui.live.textContent = t;
  }
  function syncChips() {
    ui.chips.querySelectorAll("[data-effect]").forEach((b) => b.setAttribute("aria-pressed", String(!!ringSel && ringSel.id === b.dataset.effect)));
    const pb = ui.chips.querySelector("[data-m=picks]");
    if (pb) pb.setAttribute("aria-pressed", String(picksOn));
  }
  function renderChips() {
    ui.chips.innerHTML =
      (picks.size ? `<button type="button" class="map-chip mine" data-m="picks" aria-pressed="${picksOn}">★ My picks</button>` : "") +
      rings
        .map((r) => `<button type="button" class="map-chip" data-effect="${esc(r.id)}" aria-pressed="false">${esc(r.name)} <small>${r.members.length}</small></button>`)
        .join("");
    syncChips();
  }

  /* ---------- input ---------- */
  let dragging = false, down = null, moved = false, lastPinch = 0, nudged = false;
  const SWIPE = 48;
  const isSwipe = (dx, dy) => Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.4;
  const ptrs = new Map();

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
      } else if (focus && cardMode === "flower") {
        // focused: horizontal moves are a swipe (handled on release); vertical still tilts
        tgt.pitch = clamp(tgt.pitch + (e.clientY - prev[1]) * 0.005, -1.3, 1.3);
        cam.pitch = tgt.pitch;
      } else {
        tgt.yaw -= (e.clientX - prev[0]) * 0.006;
        tgt.pitch = clamp(tgt.pitch + (e.clientY - prev[1]) * 0.005, -1.3, 1.3);
        cam.yaw = tgt.yaw;
        cam.pitch = tgt.pitch;
      }
    });
    const up = (e) => {
      const was = ptrs.has(e.pointerId);
      const single = ptrs.size === 1 && !lastPinch;
      ptrs.delete(e.pointerId);
      if (was && moved && single && e.type === "pointerup" && focus && cardMode === "flower" && down) {
        const dx = e.clientX - down[0], dy = e.clientY - down[1];
        if (isSwipe(dx, dy)) step(dx < 0 ? 1 : -1);
      }
      if (ptrs.size < 2) lastPinch = 0;
      if (!ptrs.size) dragging = false;
      if (was && !moved && e.type === "pointerup") {
        const rect = canvas.getBoundingClientRect();
        const h = pick(e.clientX - rect.left, e.clientY - rect.top, e.pointerType === "touch" ? 30 : 20);
        if (h && h.fl) focusFlower(h.fl);
        else if (h && h.r) selectRing(h.r);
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
      if (focus && cardMode === "flower" && (k === "ArrowLeft" || k === "ArrowRight")) step(k === "ArrowRight" ? 1 : -1);
      else if (k === "ArrowLeft") tgt.yaw += 0.2;
      else if (k === "ArrowRight") tgt.yaw -= 0.2;
      else if (k === "ArrowUp") tgt.pitch = clamp(tgt.pitch + 0.15, -1.3, 1.3);
      else if (k === "ArrowDown") tgt.pitch = clamp(tgt.pitch - 0.15, -1.3, 1.3);
      else if (k === "+" || k === "=") zoom(1 / 1.4);
      else if (k === "-" || k === "_") zoom(1.4);
      else return;
      idle = 0;
      e.preventDefault();
    });

    // swipe anywhere on the card (it's a bottom sheet on phones, so that's where thumbs are).
    // Touch events + an axis lock: iOS cancels pointer events as soon as the card starts to
    // scroll, so a slightly diagonal swipe used to die. Once a gesture reads as sideways we
    // own it (no scroll); if it reads as up/down, the card scrolls as normal.
    let cs = null, swallowClick = false;
    const resetBody = (b) => {
      if (!b) return;
      b.style.transition = "";
      b.style.transform = "";
      b.style.opacity = "";
    };
    ui.card.addEventListener(
      "touchstart",
      (e) => {
        if (cardMode !== "flower" || e.touches.length !== 1) return (cs = null);
        const t = e.touches[0];
        cs = { x: t.clientX, y: t.clientY, t: performance.now(), axis: null, dx: 0, dy: 0, body: ui.card.querySelector(".mc-body") };
      },
      { passive: true }
    );
    ui.card.addEventListener(
      "touchmove",
      (e) => {
        if (!cs) return;
        if (e.touches.length !== 1) {
          resetBody(cs.body);
          return (cs = null);
        }
        const t = e.touches[0];
        cs.dx = t.clientX - cs.x;
        cs.dy = t.clientY - cs.y;
        if (!cs.axis && Math.hypot(cs.dx, cs.dy) > 8) cs.axis = Math.abs(cs.dx) > Math.abs(cs.dy) * 0.8 ? "x" : "y";
        if (cs.axis !== "x") return;
        if (e.cancelable) e.preventDefault(); // keep the card still while we swipe
        if (cs.body) {
          cs.body.style.transition = "none";
          cs.body.style.transform = `translateX(${cs.dx * 0.4}px)`;
          cs.body.style.opacity = String(1 - Math.min(0.5, Math.abs(cs.dx) / 400));
        }
      },
      { passive: false }
    );
    const cardEnd = (e) => {
      if (!cs) return;
      const g = cs;
      cs = null;
      if (g.axis !== "x") return resetBody(g.body);
      swallowClick = true;
      setTimeout(() => (swallowClick = false), 350);
      const fast = Math.abs(g.dx) > 25 && performance.now() - g.t < 300; // a quick flick counts too
      if (e.type === "touchend" && (Math.abs(g.dx) > 45 || fast)) return step(g.dx < 0 ? 1 : -1);
      resetBody(g.body);
    };
    ui.card.addEventListener("touchend", cardEnd);
    ui.card.addEventListener("touchcancel", cardEnd);
    // a swipe that starts on a button shouldn't also press it
    ui.card.addEventListener(
      "click",
      (e) => {
        if (swallowClick) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true
    );

    host.addEventListener("click", (e) => {
      const t = e.target.closest("[data-effect],[data-flower],[data-m]");
      if (!t || t === canvas) return;
      if (t.dataset.effect) {
        const r = rings.find((x) => x.id === t.dataset.effect);
        if (ringSel === r && t.classList.contains("map-chip")) return reset();
        return selectRing(r);
      }
      if (t.dataset.flower) return focusFlower(flowers[+t.dataset.flower]);
      const m = t.dataset.m;
      if (m === "reset") reset();
      else if (m === "in") zoom(1 / 1.5);
      else if (m === "out") zoom(1.5);
      else if (m === "picks") {
        picksOn = !picksOn;
        focus = null;
        ringSel = null;
        closeCard();
        tgt.T = [0, 0, 0];
        tgt.d = DEFAULT.d;
        syncChips();
      } else if (m === "prev" || m === "next") {
        step(m === "next" ? 1 : -1);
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
    F = Math.min(W, H * 1.1) * 0.95;
  }

  /* ---------- public ---------- */
  FYF.map = {
    build(el) {
      if (built) return;
      built = true;
      host = el;
      host.innerHTML = `
        <canvas class="map-canvas" tabindex="0" role="img"
          aria-label="Flavor Orbits: six glowing orbit rings around a core, one per effect. Each menu flower is a bead circling the ring it fits. Use the effect buttons below to explore with a keyboard or screen reader."></canvas>
        <div class="map-top">
          <h1 class="map-title">${esc(M.title)}</h1>
          <p class="map-intro">${esc(M.intro)}</p>
          <p class="map-hint">${esc(M.hint)}</p>
        </div>
        <div class="map-ctrls" role="group" aria-label="View">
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
      buildRings();
      buildFlowers();
      renderChips();
      bindInput();
      if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
      else window.addEventListener("resize", resize);
      resize();
    },
    // line up one effect ring by id (focus, uplift, stress, pain, sleep, appetite)
    showRing(id) {
      const r = rings.find((x) => x.id === id);
      if (r) selectRing(r);
    },
    start() {
      if (running) return;
      readTheme();
      resize();
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    setPicks(result, goals) {
      picks = new Set(result.top.map((t) => t.p.id).concat(result.flip ? [result.flip.p.id] : []));
      myGoals = new Set(goals || []);
      picksOn = true;
      if (built) renderChips();
    },
    showPicks() {
      picksOn = picks.size > 0;
      focus = null;
      ringSel = null;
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
