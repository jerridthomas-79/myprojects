/* The store: an isometric wireframe drawn as inline SVG, with clickable zones,
 * pan / pinch-zoom, and the gold "walk" path. Also draws the landing storefront. */
(function () {
  "use strict";
  const FYF = (window.FYF = window.FYF || {});
  const CFG = window.FYF_CONFIG;
  const NS = "http://www.w3.org/2000/svg";
  const C = Math.cos(Math.PI / 6);
  const S = 0.5;
  const U = 44; // pixels per world unit

  const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  FYF.reduceMotion = reduceMotion;

  /* ---------- iso helpers ---------- */
  const P = (x, y, z) => [(x - y) * C * U, (x + y) * S * U - (z || 0) * U];
  const pts = (list) => list.map((p) => P(p[0], p[1], p[2]).map((n) => n.toFixed(1)).join(",")).join(" ");

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const poly = (g, corners, cls) => el("polygon", { points: pts(corners), class: cls || "" }, g);
  const line = (g, a, b, cls) => {
    const [x1, y1] = P(...a);
    const [x2, y2] = P(...b);
    return el("line", { x1, y1, x2, y2, class: cls || "" }, g);
  };

  /* Solid box (hidden lines removed): top, +y face, +x face. */
  function box(g, x0, y0, z0, x1, y1, z1, cls) {
    const b = el("g", { class: "solid " + (cls || "") }, g);
    poly(b, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]);
    poly(b, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]);
    poly(b, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
    return b;
  }

  /* Draw flat on a wall. faceX: plane y=const, local u runs +x (down-right on screen).
   * faceY: plane x=const, local u runs -y (toward the back, up-right on screen).
   * Local units are pixels; v runs downward. */
  function faceX(g, x, y, z) {
    const [e, f] = P(x, y, z);
    return el("g", { transform: `matrix(${C},${S},0,1,${e.toFixed(1)},${f.toFixed(1)})` }, g);
  }
  function faceY(g, x, y, z) {
    const [e, f] = P(x, y, z);
    return el("g", { transform: `matrix(${C},${-S},0,1,${e.toFixed(1)},${f.toFixed(1)})` }, g);
  }
  function text(g, x, y, str, cls, attrs) {
    const t = el("text", Object.assign({ x, y, class: cls || "" }, attrs || {}), g);
    t.textContent = str;
    return t;
  }
  function icon(g, name, x, y, size) {
    const s = size / 24;
    const ig = el("g", { transform: `translate(${x},${y}) scale(${s})`, class: "icon-path" }, g);
    el("path", { d: FYF.ICONS[name] }, ig);
    return ig;
  }

  function figure(g, x, y, cls) {
    const [bx, by] = P(x, y, 0);
    const f = el("g", { class: "solid figure " + (cls || "") }, g);
    el("path", {
      d: `M${bx - 0.32 * U},${by - 1.35 * U} Q${bx},${by - 1.55 * U} ${bx + 0.32 * U},${by - 1.35 * U} L${bx + 0.26 * U},${by - 0.1 * U} L${bx - 0.26 * U},${by - 0.1 * U} Z`,
    }, f);
    el("circle", { cx: bx, cy: by - 1.78 * U, r: 0.21 * U }, f);
    el("path", { d: `M${bx - 0.14 * U},${by - 1.3 * U} L${bx},${by - 1.05 * U} L${bx + 0.14 * U},${by - 1.3 * U}`, class: "fine" }, f);
    return f;
  }

  /* ---------- zones ---------- */
  // walk: floor point (x,y) in front of the zone. anchor: world point for the hover label.
  const ZONES = [];
  function zoneDefs() {
    if (ZONES.length) return ZONES;
    CFG.shelves.forEach((s, i) => {
      const x0 = 1 + i * 2;
      ZONES.push({ id: s.id, label: `${s.name} · ${s.terpene}`, kind: "shelf", i, x0, walk: [x0 + 0.9, 1.35], anchor: [x0 + 0.9, 0, 6.1] });
    });
    ZONES.push(
      { id: "counter", label: CFG.zones.counter.title, walk: [6, 6.1], anchor: [6, 4.9, 2.9] },
      { id: "value", label: CFG.zones.value.title, walk: [9.4, 4.75], anchor: [10.5, 4.75, 2.4] },
      { id: "shake", label: CFG.zones.shake.title, walk: [6.2, 7.5], anchor: [6.2, 8.7, 1.9] },
      { id: "sale", label: CFG.zones.sale.title, walk: [2.5, 6.25], anchor: [2.5, 5.3, 3.4] },
      { id: "lab", label: CFG.zones.lab.title, walk: [1.1, 3], anchor: [0, 3, 4.6] },
      { id: "order", label: CFG.zones.order.title, walk: [1.2, 7.65], anchor: [0, 7.65, 3.9] },
      { id: "board", label: CFG.zones.board.title, walk: [10.4, 7.7], anchor: [10.4, 8.7, 3.55] }
    );
    ZONES.push({ id: "exit", label: (CFG.zones.exit || {}).title || "Exit", walk: [3.1, 9.1], anchor: [3.1, 9.6, 3.0] });
    if (CFG.zones.refresh) ZONES.push({ id: "refresh", label: CFG.zones.refresh.title, walk: [11.4, 2.85], anchor: [11.4, 1.7, 2.95] });
    (CFG.staff || []).slice(0, 2).forEach((p, i) =>
      ZONES.push({ id: p.id, label: `${p.name} · ${p.role}`, kind: "staff", i, x: i ? 7 : 5, walk: [6, 6.1], anchor: [i ? 7 : 5, 3.9, 2.3] })
    );
    return ZONES;
  }
  FYF.zoneList = () => zoneDefs();

  function drawShelf(g, z) {
    const s = CFG.shelves[z.i];
    const x0 = z.x0, x1 = x0 + 1.8;
    // icon + name on the wall above
    const w = faceX(g, x0, 0, 4.75);
    icon(w, s.icon, 4, 2, 22);
    text(w, 30, 17, s.name.toUpperCase(), "wall-text");
    // shelving unit
    box(g, x0, 0, 0, x1, 0.6, 3.6);
    const f = faceX(g, x0, 0.6, 3.6);
    const width = 1.8 * U;
    [0.9, 1.8, 2.7].forEach((zz) => {
      const v = (3.6 - zz) * U;
      el("line", { x1: 0, y1: v, x2: width, y2: v }, f);
    });
    // jars on each shelf
    const count = Math.max(1, Math.min(4, Math.ceil(FYF.productsFor(s.id).length / 6)));
    [0.9, 1.8, 2.7, 3.6].forEach((zz, row) => {
      const base = (3.6 - zz) * U + (row === 3 ? 0.9 * U : 0);
      if (row === 3) return;
      for (let j = 0; j < 4; j++) {
        const jx = 8 + j * 18;
        const h = 16;
        const jar = el("g", { class: j < count + (row % 2) ? "jar" : "jar dim" }, f);
        el("rect", { x: jx, y: base - h - 1, width: 11, height: h, rx: 2 }, jar);
        el("line", { x1: jx - 1, y1: base - h + 2, x2: jx + 12, y2: base - h + 2 }, jar);
      }
    });
    el("line", { x1: 0, y1: 3.6 * U - 1, x2: width, y2: 3.6 * U - 1 }, f);
  }

  // the people behind the desk: their own zones, drawn before the counter so the desk hides their legs
  function drawStaff(g, z) {
    const body = el("g", { class: "staff-body" }, g);
    const f = figure(body, z.x, 3.9);
    const [bx, by] = P(z.x, 3.9, 0);
    if (z.i === 0) {
      // beanie + a friendly wave now and then
      el("path", { d: `M${bx - 0.22 * U},${by - 1.8 * U} q${0.22 * U},${-0.36 * U} ${0.44 * U},0 Z`, class: "staff-hat" }, f);
      const arm = el("g", { class: "wave-arm" }, body);
      el("path", { d: `M${bx + 0.28 * U},${by - 1.28 * U} L${bx + 0.5 * U},${by - 1.78 * U}` }, arm);
      el("circle", { cx: bx + 0.52 * U, cy: by - 1.84 * U, r: 3.2 }, arm);
    } else {
      el("circle", { cx: bx, cy: by - 2.02 * U, r: 0.1 * U, class: "staff-bun" }, f); // hair bun
      el("rect", { x: bx + 0.06 * U, y: by - 1.2 * U, width: 0.14 * U, height: 0.1 * U, rx: 1, class: "staff-badge" }, f);
    }
  }

  // free water + cups on a little canopied cart in the back corner
  function drawRefresh(g) {
    const x0 = 11, x1 = 11.85, y0 = 0.9, y1 = 2.5;
    [[x0 + 0.05, y1 - 0.05], [x1 - 0.05, y1 - 0.05], [x1 - 0.05, y0 + 0.05]].forEach(([x, y]) => line(g, [x, y, 1.05], [x, y, 2.2], "fine pole"));
    box(g, x0, y0, 0.22, x1, y1, 1.05);
    [[x1, y0 + 0.3], [x1, y1 - 0.3]].forEach(([x, y]) => {
      const [px, py] = P(x, y, 0.12);
      el("circle", { cx: px, cy: py, r: 5, class: "wheel" }, g);
    });
    const f = faceX(g, x0, y1, 1.0);
    text(f, 0.42 * U, 0.5 * U, "H₂O", "wall-text", { "text-anchor": "middle" });
    // water jug + a stack of cups
    const [jx, jy] = P(11.45, 1.4, 1.05);
    const jug = el("g", { class: "jug" }, g);
    el("rect", { x: jx - 8, y: jy - 26, width: 16, height: 24, rx: 5 }, jug);
    el("rect", { x: jx - 3, y: jy - 30, width: 6, height: 5, rx: 1 }, jug);
    el("path", { d: `M${jx - 8},${jy - 15} q8,4 16,0`, class: "fine" }, jug);
    const [cx, cy] = P(11.4, 2.15, 1.05);
    for (let i = 0; i < 3; i++) el("path", { d: `M${cx - 5},${cy - 4 - i * 4} l1.5,5 h7 l1.5,-5 Z`, class: "cup" }, g);
    // striped canopy
    const c = box(g, x0 - 0.1, y0 - 0.05, 2.2, x1 + 0.1, y1 + 0.1, 2.32, "canopy");
    c.classList.add("canopy");
  }

  // a glowing EXIT sign on two posts by the entrance: tap it to go back out front
  function drawExit(g) {
    const y = 9.6;
    line(g, [2.6, y, 0], [2.6, y, 1.75], "exit-post");
    line(g, [3.6, y, 0], [3.6, y, 1.75], "exit-post");
    const f = faceX(g, 2.4, y, 2.55);
    el("rect", { x: 0, y: 0, width: 1.4 * U, height: 0.8 * U, rx: 5, class: "exit-panel" }, f);
    text(f, 0.5 * U, 0.54 * U, "EXIT", "exit-text", { "text-anchor": "middle" });
    el("path", { d: `M${1.06 * U},${0.4 * U} h${0.22 * U} m-5,-5 l5,5 l-5,5`, class: "exit-arrow" }, f);
  }

  function drawCounter(g) {
    // speech bubble over the staff (taps fall through to the people behind it)
    const [bx, by] = P(6, 3.9, 2.55);
    const b = el("g", { class: "solid bubble-shape no-hit" }, g);
    el("path", { d: `M${bx - 34},${by - 26} h68 a6 6 0 0 1 6 6 v18 a6 6 0 0 1 -6 6 h-28 l-6 8 l-6 -8 h-28 a6 6 0 0 1 -6 -6 v-18 a6 6 0 0 1 6 -6 Z` }, b);
    text(b, bx, by - 7, "Ask us!", "bubble-text", { "text-anchor": "middle" });
    const desk = el("g", { class: "hit-src" }, g); // only the desk itself catches taps
    box(desk, 4, 4.5, 0, 8, 5.4, 1.1);
    const f = faceX(desk, 4, 5.4, 1.1);
    text(f, 2 * U, 0.62 * U, "CONSULT", "wall-text", { "text-anchor": "middle" });
    box(desk, 6.6, 4.65, 1.1, 7.2, 5.0, 1.25); // tablet
  }

  function drawValue(g) {
    box(g, 10, 3, 0, 11, 6.5, 1.6);
    const f = faceY(g, 11, 6.5, 1.6);
    const len = 3.5 * U;
    [0.55, 1.1].forEach((zz) => el("line", { x1: 0, y1: zz * U, x2: len, y2: zz * U }, f));
    text(f, len / 2, 0.42 * U, "$100 OZ & UNDER", "wall-text small", { "text-anchor": "middle" });
    for (let j = 0; j < 6; j++) el("rect", { x: 10 + j * 24, y: 0.62 * U, width: 14, height: 14, rx: 2, class: "jar" }, f);
    for (let j = 0; j < 6; j++) el("rect", { x: 10 + j * 24, y: 1.17 * U, width: 14, height: 14, rx: 2, class: "jar" }, f);
  }

  function drawShake(g) {
    box(g, 5.4, 8, 0, 7, 9.4, 1.1);
    const top = el("g", { class: "shake-dots" }, g);
    for (let i = 0; i < 26; i++) {
      const x = 5.55 + ((i * 37) % 13) / 10;
      const y = 8.15 + ((i * 23) % 11) / 10;
      const [px, py] = P(x, y, 1.1);
      el("circle", { cx: px, cy: py, r: 1.3 }, top);
    }
    const f = faceX(g, 5.4, 9.4, 1.1);
    text(f, 0.8 * U, 0.65 * U, "SHAKE", "wall-text", { "text-anchor": "middle" });
  }

  function drawSale(g) {
    // two posts + a bar with hanging tags, left of the counter
    const y = 5.3;
    box(g, 1.6, 5.0, 0, 3.4, 5.6, 0.5);
    line(g, [1.6, y, 0.5], [1.6, y, 2.2]);
    line(g, [3.4, y, 0.5], [3.4, y, 2.2]);
    line(g, [1.6, y, 2.2], [3.4, y, 2.2]);
    const f = faceX(g, 1.6, y, 2.2);
    for (let j = 0; j < 4; j++) {
      const x = 10 + j * 18;
      el("line", { x1: x + 5, y1: 0, x2: x + 5, y2: 8 }, f);
      el("path", { d: `M${x},${8} h10 v16 l-5 5 l-5 -5 Z` }, f);
    }
    const sign = faceX(g, 2.0, y, 3.0);
    el("rect", { x: 0, y: 0, width: 1.0 * U, height: 0.55 * U, rx: 3 }, sign);
    text(sign, 0.5 * U, 0.38 * U, "SALE", "wall-text", { "text-anchor": "middle" });
  }

  function drawLab(g) {
    const f = faceY(g, 0, 4.6, 4.1);
    const w = 3.1 * U, h = 2.0 * U;
    el("rect", { x: 0, y: 0, width: w, height: h, rx: 4 }, f);
    el("rect", { x: 5, y: 5, width: w - 10, height: h - 10, rx: 2, class: "fine" }, f);
    text(f, 12, 22, "LAB BOARD", "wall-text");
    text(f, 12, 38, "What are terpenes?", "wall-text small");
    const terps = ["Myrcene", "Limonene", "Linalool", "Pinene", "Terpinolene"];
    terps.forEach((t, i) => {
      const y = 50 + i * 7;
      el("line", { x1: 12, y1: y, x2: 12 + [70, 58, 30, 40, 16][i], y2: y, class: "bar", style: `stroke:${FYF.TERP_COLORS[t]}` }, f);
    });
    el("line", { x1: w * 0.5, y1: h, x2: w * 0.5, y2: h + 0.4 * U }, f);
  }

  function drawOrder(g) {
    const f = faceY(g, 0, 9.0, 3.3);
    const w = 2.7 * U, h = 2.2 * U;
    el("rect", { x: 0, y: 0, width: w, height: h, rx: 3 }, f);
    el("line", { x1: w / 2, y1: 0, x2: w / 2, y2: h }, f);
    text(f, w / 2, -10, "ORDER WINDOW", "wall-text", { "text-anchor": "middle" });
    // arrow
    el("path", { d: `M${w / 2 - 18},${h / 2} h30 m-8,-7 l8,7 l-8,7`, class: "fine" }, f);
    box(g, 0, 6.4, 0, 0.55, 8.95, 1.05);
  }

  // the Questions bulletin board: a freestanding cork board by the entrance with a pulsing "?"
  function drawBoard(g) {
    const x0 = 9.3, y = 8.7, top = 2.9;
    line(g, [x0 + 0.25, y, 0], [x0 + 0.25, y, top - 1.7]);
    line(g, [x0 + 1.95, y, 0], [x0 + 1.95, y, top - 1.7]);
    const f = faceX(g, x0, y, top);
    const w = 2.2 * U, h = 1.75 * U;
    el("rect", { x: 0, y: 0, width: w, height: h, rx: 6, class: "board-frame" }, f);
    el("rect", { x: 5, y: 5, width: w - 10, height: h - 10, rx: 3, class: "board-cork" }, f);
    text(f, 10, 19, "QUESTIONS?", "wall-text board-head");
    // a few pinned notes
    [[10, 26, -6, "n1"], [40, 24, 4, "n2"], [68, 28, -3, "n3"], [22, 50, 5, "n4"], [54, 52, -5, "n5"]].forEach(([nx, ny, rot, c]) => {
      const n = el("g", { transform: `rotate(${rot} ${nx + 11} ${ny + 9})`, class: "board-note " + c }, f);
      el("rect", { x: nx, y: ny, width: 22, height: 18, rx: 1.5 }, n);
      el("line", { x1: nx + 4, y1: ny + 7, x2: nx + 18, y2: ny + 7 }, n);
      el("line", { x1: nx + 4, y1: ny + 12, x2: nx + 14, y2: ny + 12 }, n);
      el("circle", { cx: nx + 11, cy: ny + 2, r: 1.8, class: "board-pin" }, n);
    });
    // the "?" badge, pinned to the top corner; it gently fades in and out (CSS)
    const q = el("g", { class: "q-badge" }, f);
    el("circle", { cx: w - 4, cy: 2, r: 13 }, q);
    text(q, w - 4, 7, "?", "q-mark", { "text-anchor": "middle" });
  }

  /* ---------- the shop's look, per theme ----------
   * room: box (the original) | round (curved corners) | long (a wider room with a back window)
   * floor: dots | planks | tiles | checker
   * decor: extra touches; front: which storefront dressing the landing page gets */
  const SHOP = {
    classic: { room: "box", floor: "dots", decor: [] },
    market: { room: "box", floor: "planks", decor: ["bunting", "rug"], front: "market" },
    prairie: { room: "long", floor: "tiles", decor: ["window", "plants"], front: "prairie" },
    dusk: { room: "round", floor: "dots", decor: ["lights", "rug"], front: "dusk" },
    pop: { room: "round", floor: "checker", decor: ["bunting", "balloons"], front: "pop" },
    calm: { room: "round", floor: "planks", decor: ["hanging", "plants"], front: "calm" },
    neon: { room: "box", floor: "tiles", decor: ["neon", "lava"], front: "neon" },
  };
  const themeId = () => document.documentElement.getAttribute("data-theme") || "classic";
  const shopStyle = () => SHOP[themeId()] || SHOP.classic;
  FYF.shopStyles = SHOP;

  const D = 10, H = 5.7, R1 = 1, R2 = 1.2;
  function arc(cx, cy, r, a0, a1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  // the wall's footprint, front-left → back-left → back-right, and the floor outline
  function roomShape(st) {
    const W = st.room === "long" ? 14 : 12;
    if (st.room !== "round") return { W, round: false, wall: [[0, D], [0, 0], [W, 0]], floor: [[0, 0], [W, 0], [W, D], [0, D]] };
    const wall = [[0, D], ...arc(R1, R1, R1, Math.PI, 1.5 * Math.PI, 10), ...arc(W - R2, R2, R2, 1.5 * Math.PI, 2 * Math.PI, 10)];
    return { W, round: true, wall, floor: [...wall, [W, D]] };
  }
  const at = (list, z) => list.map(([x, y]) => [x, y, z]);
  function polyline(g, list, cls) {
    return el("polyline", { points: pts(list), class: cls || "" }, g);
  }

  function drawRoom(world, st, room) {
    const { W } = room;
    // clip floor patterns to the floor's outline
    const defs = svg.querySelector("defs");
    const cp = el("clipPath", { id: "floor-clip" }, defs);
    poly(cp, at(room.floor, 0));
    poly(world, at(room.floor, 0), "floor");
    const pat = el("g", { class: "floor-pat floor-" + st.floor, "clip-path": "url(#floor-clip)" }, world);
    if (st.floor === "planks") {
      for (let y = 0.5; y < D; y += 0.5) line(pat, [0, y, 0], [W, y, 0]);
      for (let y = 0; y < D; y += 0.5) for (let x = ((y * 2) % 3) + 0.8; x < W; x += 3) line(pat, [x, y, 0], [x, y + 0.5, 0], "joint");
    } else if (st.floor === "tiles") {
      for (let x = 1; x < W; x++) line(pat, [x, 0, 0], [x, D, 0]);
      for (let y = 1; y < D; y++) line(pat, [0, y, 0], [W, y, 0]);
    } else if (st.floor === "checker") {
      for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) if ((x + y) % 2 === 0) poly(pat, [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]], "check");
    } else {
      for (let x = 0; x <= W; x++)
        for (let y = 0; y <= D; y++) {
          const [px, py] = P(x, y, 0);
          el("circle", { cx: px, cy: py, r: 1.1 }, pat);
        }
    }
    pat.classList.add("floor-dots");
    // walls
    if (room.round) {
      poly(world, [...at(room.wall, 0), ...at(room.wall, H).reverse()], "wall");
      polyline(world, at(room.wall, H), "wall-rim");
    } else {
      poly(world, [[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], "wall");
      poly(world, [[0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H]], "wall");
    }
    const deco = st.decor || [];
    if (deco.includes("window")) {
      // a big sunny window on the long room's extra stretch of back wall
      const f = faceX(world, 11.95, 0, 4.7);
      const w = 1.75 * U, h = 3.1 * U;
      const win = el("g", { class: "room-window" }, f);
      el("rect", { x: 0, y: 0, width: w, height: h, rx: 4 }, win);
      el("circle", { cx: w * 0.68, cy: h * 0.28, r: 9, class: "win-sun" }, win);
      el("path", { d: `M4,${h * 0.78} q${w * 0.3},-14 ${w * 0.55},-4 t${w * 0.45},-6 V${h - 4} H4 Z`, class: "win-hill" }, win);
      el("line", { x1: w / 2, y1: 0, x2: w / 2, y2: h }, win);
      el("line", { x1: 0, y1: h / 2, x2: w, y2: h / 2 }, win);
    }
    if (deco.includes("bunting") || deco.includes("lights")) garland(world, room, deco.includes("lights") ? "lights" : "bunting");
    if (deco.includes("neon")) {
      polyline(world, at(room.wall, 5.6), "neon-tube t1");
      polyline(world, at(room.wall, 0.06), "neon-tube t2");
    }
    if (deco.includes("rug")) {
      const ring = arc(6, 6.95, 1, 0, 2 * Math.PI, 28).map(([x, y]) => [6 + (x - 6) * 1.9, 6.95 + (y - 6.95) * 0.75, 0]);
      poly(world, ring, "rug");
      poly(world, ring.map(([x, y]) => [6 + (x - 6) * 0.86, 6.95 + (y - 6.95) * 0.8, 0]), "rug-in");
    }
    if (deco.includes("hanging")) {
      [[0.55, 2.8], [0.6, 9.7]].forEach(([x, y], i) => {
        const [tx, ty] = P(x, y, H);
        const [px, py] = P(x, y, 4.3);
        const hg = el("g", { class: "hang-plant", style: `animation-delay:${-i * 1.7}s` }, world);
        el("line", { x1: tx, y1: ty, x2: px, y2: py - 8, class: "fine" }, hg);
        el("path", { d: `M${px - 10},${py - 8} h20 l-3,10 h-14 Z`, class: "pot" }, hg);
        el("path", { d: `M${px - 8},${py} q-6,14 -2,26 M${px + 7},${py} q8,12 2,30 M${px},${py + 2} q-2,10 3,18`, class: "vine" }, hg);
      });
    }
  }

  // a sagging string along the left wall: little flags, or twinkly bulbs
  function garland(world, room, kind) {
    const y0 = D - 0.25, y1 = room.round ? R1 + 0.15 : 0.15;
    const f = faceY(world, 0, y0, 5.45);
    const len = (y0 - y1) * U;
    const spans = 5, sw = len / spans, sag = 16;
    const g = el("g", { class: "garland " + kind }, f);
    let d = "M0,0";
    for (let i = 0; i < spans; i++) d += ` q${sw / 2},${sag * 2} ${sw},0`;
    el("path", { d, class: "string" }, g);
    let n = 0;
    for (let i = 0; i < spans; i++)
      for (const t of [0.2, 0.4, 0.6, 0.8]) {
        const x = i * sw + t * sw;
        const y = 2 * t * (1 - t) * sag * 2; // the quadratic curve's height at t
        if (kind === "lights") el("circle", { cx: x, cy: y + 4, r: 3, class: `bulb b${n % 3}`, style: `animation-delay:${((n * 0.37) % 2.4).toFixed(2)}s` }, g);
        else el("path", { d: `M${x - 6},${y} l6,13 l6,-13 Z`, class: `flag f${n % 5}` }, g);
        n++;
      }
  }

  /* ---------- Easter eggs ---------- */
  function egg(parent, id, label) {
    return el("g", { class: `egg egg-${id}`, "data-egg": id, role: "button", tabindex: "0", "aria-label": label }, parent);
  }
  // a rotating group whose fill-box is centred on (0,0), so CSS can spin it in place
  function spinner(g, cls, r) {
    const s = el("g", { class: cls }, g);
    el("circle", { cx: 0, cy: 0, r, class: "pivot" }, s);
    return s;
  }
  function drawClock(world) {
    const g = egg(world, "clock", "Wall clock, stuck at 4:20");
    const f = faceY(g, 0, 5.95, 4.45);
    const c = el("g", { transform: `translate(${0.45 * U},${0.4 * U})` }, f);
    el("circle", { cx: 0, cy: 0, r: 0.38 * U, class: "clock-face" }, c);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      el("line", { x1: Math.sin(a) * 13, y1: -Math.cos(a) * 13, x2: Math.sin(a) * 15, y2: -Math.cos(a) * 15, class: "tick" }, c);
    }
    const hand = (cls, deg, len) => {
      const s = spinner(c, cls, len);
      const a = (deg * Math.PI) / 180;
      el("line", { x1: 0, y1: 0, x2: Math.sin(a) * len, y2: -Math.cos(a) * len }, s);
    };
    hand("hand hour", 130, 8); // 4:20
    hand("hand minute", 120, 12.5);
    el("circle", { cx: 0, cy: 0, r: 1.6, class: "clock-pin" }, c);
  }
  function drawCat(world) {
    const [px, py] = P(4.6, 4.95, 1.1);
    const g = egg(world, "cat", "The shop cat, napping on the counter");
    const c = el("g", { transform: `translate(${px},${py - 6})` }, g);
    el("path", { d: "M-15,1 q-9,4 -3,9 q6,3 13,-1", class: "cat-tail" }, c);
    el("ellipse", { cx: 0, cy: 0, rx: 15, ry: 7.5, class: "cat-body" }, c);
    el("path", { d: "M8,-6 l1.5,-7 l4.5,4.5 Z M14.5,-8.5 l3.5,-5.5 l1.5,7 Z", class: "cat-body" }, c);
    el("circle", { cx: 13.5, cy: -3, r: 6.2, class: "cat-body" }, c);
    el("path", { d: "M10.5,-3 q1.6,1.4 3.2,0 M15,-3.2 q1.4,1.3 2.8,0", class: "cat-eye" }, c);
    ["z", "z", "Z"].forEach((t, i) => text(c, 18 + i * 5, -12 - i * 6, t, "zzz", { style: `animation-delay:${i * 0.8}s` }));
  }
  function drawPlantEgg(world, x, y, id) {
    const [px, py] = P(x, y, 0);
    const g = id ? egg(world, id, "A potted plant") : el("g", { class: "deco-plant" }, world);
    const c = el("g", { transform: `translate(${px},${py})` }, g);
    el("path", { d: "M-11,-20 h22 l-3,20 h-16 Z", class: "pot" }, c);
    const sway = el("g", { class: "leaves" }, c);
    el("path", { d: "M0,-20 V-48", class: "stem" }, sway);
    // fan leaves: seven pointed leaflets
    [[0, -46, 1], [-2, -32, 0.72]].forEach(([lx, ly, k]) => {
      [-78, -52, -26, 0, 26, 52, 78].forEach((deg, i) => {
        const L = [9, 14, 19, 23, 19, 14, 9][i] * k, w = 3.6 * k;
        el("path", { d: `M0,0 Q${w},${-L / 2} 0,${-L} Q${-w},${-L / 2} 0,0 Z`, transform: `translate(${lx},${ly}) rotate(${deg})`, class: "leaflet" }, sway);
      });
    });
  }
  function drawLava(world) {
    const [px, py] = P(10.45, 3.45, 1.6);
    const g = egg(world, "lava", "A lava lamp");
    const c = el("g", { transform: `translate(${px},${py})` }, g);
    el("path", { d: "M-8,0 l3,-9 h10 l3,9 Z", class: "lamp-base" }, c);
    el("path", { d: "M-5,-9 l-3,-26 q8,-10 16,0 l-3,26 Z", class: "lamp-glass" }, c);
    [[0, -14, 3.2, 0], [-1, -24, 2.4, 1.3], [1.5, -19, 1.8, 2.6]].forEach(([bx, by, r, d]) =>
      el("circle", { cx: bx, cy: by, r, class: "blob", style: `animation-delay:${-d}s` }, c)
    );
    el("path", { d: "M-4.5,-38 h9 l-1.5,-5 h-6 Z", class: "lamp-base" }, c);
  }
  function drawBalloons(world) {
    const [tx, ty] = P(10.1, 6.45, 1.6);
    const g = el("g", { class: "balloons no-hit" }, world);
    [[8, -66, "spark", 0], [24, -54, "bright", 1.1], [-8, -52, "clear", 2]].forEach(([dx, dy, c, d]) => {
      const b = el("g", { class: "balloon", style: `--zc: var(--z-${c}); animation-delay:${-d}s` }, g);
      el("path", { d: `M${tx},${ty} q${dx / 2 + 6},${dy / 2} ${dx},${dy + 11}`, class: "fine string" }, b);
      el("ellipse", { cx: tx + dx, cy: ty + dy, rx: 9, ry: 11 }, b);
      el("path", { d: `M${tx + dx - 2},${ty + dy + 13} l2,-2.5 l2,2.5 Z` }, b);
    });
  }

  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!msg || !hostRef) return;
    const where = hostRef.parentNode;
    if (!toastEl || !where.contains(toastEl)) {
      toastEl = document.createElement("div");
      toastEl.className = "egg-toast";
      toastEl.setAttribute("role", "status");
      where.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 4200);
  }
  function poke(g) {
    g.classList.remove("poked");
    void g.getBBox();
    g.classList.add("poked");
    setTimeout(() => g.classList.remove("poked"), 1600);
    toast((CFG.eggs || {})[g.dataset.egg]);
  }

  /* ---------- build store SVG ---------- */
  let svg, world, labelG, walkG, built = false, dirty = false, hostRef = null, onZoneRef = null, activeId = null;
  const view = { x: 0, y: 0, w: 900, h: 780 };
  let contentBox = { x: -410, y: -250, w: 900, h: 760 };

  FYF.store = {};

  FYF.store.build = function (host, onZone) {
    if (built && !dirty) return;
    if (built) {
      // the theme changed while the store was hidden: draw it fresh now
      svg.remove();
      ZONES.forEach((z) => (z.g = z.label$ = null));
    }
    built = true;
    dirty = false;
    hostRef = host;
    onZoneRef = onZone;
    const st = shopStyle();
    svg = el("svg", {
      class: "store-svg",
      role: "group",
      "aria-label": "Map of the East River Farms store. Use the zone buttons or Tab to explore.",
      preserveAspectRatio: "xMidYMid meet",
    });
    host.appendChild(svg);
    const defs = el("defs", {}, svg);
    const glow = el("filter", { id: "glow", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
    el("feGaussianBlur", { stdDeviation: "2.2", result: "b" }, glow);
    const m = el("feMerge", {}, glow);
    el("feMergeNode", { in: "b" }, m);
    el("feMergeNode", { in: "SourceGraphic" }, m);

    world = el("g", { class: "world" }, svg);

    const room = roomShape(st);
    drawRoom(world, st, room);
    // "FIND YOUR FLAVOR" across the top of the back wall
    const banner = faceX(world, 1, 0, 5.6);
    text(banner, 5 * U, 0.4 * U, "FIND YOUR FLAVOR  ·  FLAVOR WALL", "wall-text banner", { "text-anchor": "middle" });
    // entrance marks on the front edge
    const ent = faceX(world, 1.5, 10, 0);
    text(ent, 1.2 * U, 18, "ENTRANCE", "wall-text small", { "text-anchor": "middle" });

    // zones, roughly back-to-front so solids overlap correctly
    const defsZ = zoneDefs();
    const has = (id) => defsZ.some((d) => d.id === id);
    const deco = st.decor || [];
    const order = ["lab", "egg:clock", ...CFG.shelves.map((s) => s.id), "refresh", "staff-a", "staff-b", "counter", "egg:cat", "value"];
    if (deco.includes("balloons")) order.push("deco:balloons");
    if (deco.includes("lava")) order.push("egg:lava");
    order.push("order", "shake", "sale", "egg:plant");
    if (deco.includes("plants")) order.push("deco:plants");
    order.push("board", "exit");
    order.forEach((id) => {
      if (id === "egg:clock") return drawClock(world);
      if (id === "egg:cat") return drawCat(world);
      if (id === "egg:lava") return drawLava(world);
      if (id === "egg:plant") return drawPlantEgg(world, 11.45, 7.35, "plant");
      if (id === "deco:balloons") return drawBalloons(world);
      if (id === "deco:plants") {
        drawPlantEgg(world, 0.55, 5.45);
        if (room.W > 12) drawPlantEgg(world, 13.3, 5.6);
        return;
      }
      if (!has(id)) return;
      const z = defsZ.find((d) => d.id === id);
      const g = el("g", {
        class: "zone",
        "data-zone": id,
        role: "button",
        tabindex: "0",
        "aria-label": zoneAria(z),
        style: `--zc: var(--z-${id})`, // the section's color, from the theme
      }, world);
      if (z.kind === "shelf") drawShelf(g, z);
      else if (id === "counter") drawCounter(g);
      else if (id === "value") drawValue(g);
      else if (id === "shake") drawShake(g);
      else if (id === "sale") drawSale(g);
      else if (id === "lab") drawLab(g);
      else if (id === "order") drawOrder(g);
      else if (id === "board") drawBoard(g);
      else if (id === "refresh") drawRefresh(g);
      else if (id === "exit") drawExit(g);
      else if (z.kind === "staff") drawStaff(g, z);
      z.g = g;
    });

    walkG = el("g", { class: "walk" }, world);
    labelG = el("g", { class: "zone-labels" }, world);

    // hit areas + always-on small labels (added after layout so getBBox works)
    defsZ.forEach((z) => {
      // a padded box catches taps; the counter skips it so the staff behind the desk stay tappable
      if (!z.g.querySelector(".hit-src")) {
        const bb = z.g.getBBox();
        el("rect", { x: bb.x - 6, y: bb.y - 6, width: bb.width + 12, height: bb.height + 12, class: "hit" }, z.g).parentNode.insertBefore(
          z.g.lastChild,
          z.g.firstChild
        );
      }
      const [ax, ay] = P(...z.anchor);
      const lg = el("g", { class: "zlabel", "data-for": z.id, "aria-hidden": "true" }, labelG);
      const t = text(lg, ax, ay, z.label, "zlabel-text", { "text-anchor": "middle" });
      const tb = t.getBBox();
      el("rect", { x: tb.x - 6, y: tb.y - 3, width: tb.width + 12, height: tb.height + 6, rx: 4 }, lg).parentNode.insertBefore(lg.lastChild, t);
      z.label$ = lg;
    });

    // eggs get a padded tap box too
    world.querySelectorAll(".egg").forEach((g) => {
      const bb = g.getBBox();
      g.insertBefore(el("rect", { x: bb.x - 4, y: bb.y - 4, width: bb.width + 8, height: bb.height + 8, class: "hit" }), g.firstChild);
    });

    const all = world.getBBox();
    contentBox = { x: all.x - 16, y: all.y - 16, w: all.width + 32, h: all.height + 32 };

    // interactions
    const fire = (g) => onZone && onZone(g.dataset.zone, g);
    svg.addEventListener("click", (e) => {
      if (dragMoved) return;
      const eg = e.target.closest && e.target.closest(".egg");
      if (eg) return poke(eg);
      const g = e.target.closest && e.target.closest(".zone");
      if (g) fire(g);
    });
    svg.addEventListener("keydown", (e) => {
      const eg = e.target.closest && e.target.closest(".egg");
      if (eg && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        return poke(eg);
      }
      const g = e.target.closest && e.target.closest(".zone");
      if (g && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        fire(g);
      }
    });
    const hot = (id, on) => {
      const z = defsZ.find((d) => d.id === id);
      if (z) z.label$.classList.toggle("show", on);
    };
    svg.addEventListener("pointerover", (e) => {
      const g = e.target.closest && e.target.closest(".zone");
      if (g) hot(g.dataset.zone, true);
    });
    svg.addEventListener("pointerout", (e) => {
      const g = e.target.closest && e.target.closest(".zone");
      if (g && !g.contains(e.relatedTarget)) hot(g.dataset.zone, false);
    });
    svg.addEventListener("focusin", (e) => {
      const g = e.target.closest && e.target.closest(".zone");
      if (g) hot(g.dataset.zone, true);
    });
    svg.addEventListener("focusout", (e) => {
      const g = e.target.closest && e.target.closest(".zone");
      if (g) hot(g.dataset.zone, false);
    });

    setupPanZoom();
    new ResizeObserverSafe(svg, () => FYF.store.fit(null, false));
    FYF.store.fit(null, false);
    if (activeId) FYF.store.setActive(activeId);
  };

  const rendered = (n) => !!n && n.getClientRects().length > 0;
  // a new theme means a new shop: redraw now if it's on screen, otherwise next time it shows
  document.addEventListener("fyf-theme", () => {
    if (built) {
      dirty = true;
      if (rendered(svg)) FYF.store.build(hostRef, onZoneRef);
    }
    if (frontHost && rendered(frontHost)) FYF.store.buildFront(frontHost);
  });

  function zoneAria(z) {
    if (z.kind === "shelf") {
      const s = CFG.shelves[z.i];
      return `Flavor Wall, ${s.name} shelf: ${s.terpene}, ${s.aroma}. ${FYF.productsFor(s.id).length} products.`;
    }
    const n = FYF.productsFor(z.id).length;
    return z.label + (n ? `. ${n} products.` : "");
  }

  function ResizeObserverSafe(target, cb) {
    let last = "";
    const run = () => {
      const r = target.getBoundingClientRect();
      const key = Math.round(r.width) + "x" + Math.round(r.height);
      if (key !== last && r.width && r.height) {
        last = key;
        cb();
      }
    };
    if (window.ResizeObserver) new ResizeObserver(run).observe(target);
    else window.addEventListener("resize", run);
  }

  /* ---------- camera ---------- */
  function applyView() {
    svg.setAttribute("viewBox", `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`);
  }
  function svgSize() {
    const r = svg.getBoundingClientRect();
    return { w: r.width || 1, h: r.height || 1, left: r.left, top: r.top };
  }

  let anim = null;
  function animateTo(target, ms) {
    if (anim) cancelAnimationFrame(anim);
    if (!ms || reduceMotion()) {
      Object.assign(view, target);
      applyView();
      return;
    }
    const from = Object.assign({}, view);
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ["x", "y", "w", "h"].forEach((p) => (view[p] = from[p] + (target[p] - from[p]) * e));
      applyView();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  /* Fit a box (world px) into a region of the SVG element (fractions of its size). */
  /* Fit a box into the view. No box = the "home" view: a close-up centred on the Consult Counter
   * that spills past the screen edges (drag to look around). "all" = the whole store. */
  function homeBox() {
    const [cx, cy] = P(6, 3.6, 1.2);
    const w = contentBox.w * 0.6, h = contentBox.h * 0.6;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }
  FYF.store.fit = function (box, animate, region) {
    if (!svg) return;
    const b = box === "all" ? contentBox : box || homeBox();
    const sz = svgSize();
    const r = Object.assign({ x: 0, y: 0, w: 1, h: 1 }, region || FYF.store.defaultRegion());
    const rw = sz.w * r.w, rh = sz.h * r.h;
    const k = Math.max(b.w / rw, b.h / rh); // world px per screen px
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const target = {
      x: cx - (sz.w * r.x + rw / 2) * k,
      y: cy - (sz.h * r.y + rh / 2) * k,
      w: sz.w * k,
      h: sz.h * k,
    };
    animateTo(target, animate === false ? 0 : 500);
  };
  // overridable by app.js so the open panel doesn't hide the store
  FYF.store.defaultRegion = () => ({ x: 0, y: 0, w: 1, h: 1 });

  FYF.store.zoomBy = function (f, cx, cy) {
    const sz = svgSize();
    const px = cx == null ? sz.w / 2 : cx;
    const py = cy == null ? sz.h / 2 : cy;
    const k = view.w / sz.w;
    const wx = view.x + px * k, wy = view.y + py * k;
    const minW = contentBox.w / 5, maxW = contentBox.w * 2.5;
    const nw = Math.min(maxW, Math.max(minW, view.w / f));
    const nk = nw / sz.w;
    view.x = wx - px * nk;
    view.y = wy - py * nk;
    view.w = nw;
    view.h = sz.h * nk;
    applyView();
  };

  let dragMoved = false;
  function setupPanZoom() {
    const ptrs = new Map();
    let last = null; // {x,y,dist}
    let down = null;
    svg.addEventListener("pointerdown", (e) => {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        down = { x: e.clientX, y: e.clientY };
        dragMoved = false;
      }
      last = summary();
    });
    const summary = () => {
      const a = [...ptrs.values()];
      if (!a.length) return null;
      const x = a.reduce((s, p) => s + p.x, 0) / a.length;
      const y = a.reduce((s, p) => s + p.y, 0) / a.length;
      const dist = a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0;
      return { x, y, dist, n: a.length };
    };
    svg.addEventListener("pointermove", (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = summary();
      if (!dragMoved && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) {
        dragMoved = true;
        try {
          svg.setPointerCapture(e.pointerId);
        } catch (err) {}
        svg.classList.add("dragging");
      }
      if (dragMoved && last && now.n === last.n) {
        if (anim) cancelAnimationFrame(anim);
        const sz = svgSize();
        const k = view.w / sz.w;
        view.x -= (now.x - last.x) * k;
        view.y -= (now.y - last.y) * k;
        applyView();
        if (now.n > 1 && last.dist) FYF.store.zoomBy(now.dist / last.dist, now.x - sz.left, now.y - sz.top);
      }
      last = now;
    });
    const up = (e) => {
      ptrs.delete(e.pointerId);
      last = summary();
      if (!ptrs.size) {
        svg.classList.remove("dragging");
        // let the click handler see dragMoved, then reset
        setTimeout(() => (dragMoved = false), 0);
      }
    };
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    svg.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const sz = svgSize();
        FYF.store.zoomBy(Math.exp(-e.deltaY * 0.0015), e.clientX - sz.left, e.clientY - sz.top);
      },
      { passive: false }
    );
  }

  /* ---------- highlight + walk ---------- */
  FYF.store.setActive = function (id) {
    activeId = id;
    zoneDefs().forEach((z) => {
      if (!z.g) return;
      z.g.classList.toggle("is-active", z.id === id);
      z.label$.classList.toggle("pin", z.id === id);
    });
  };
  // glide the camera in close to one zone (used before opening the bulletin board)
  FYF.store.zoomToZone = function (id) {
    const z = zoneDefs().find((d) => d.id === id);
    if (!z || !z.g) return;
    const b = z.g.getBBox();
    FYF.store.fit({ x: b.x - 24, y: b.y - 24, w: b.width + 48, h: b.height + 48 }, true);
    FYF.store.setActive(id);
  };
  FYF.store.focusZone = function (id) {
    const z = zoneDefs().find((d) => d.id === id);
    if (z && z.g) z.g.focus({ preventScroll: true });
  };

  FYF.store.clearWalk = function () {
    if (walkG) walkG.innerHTML = "";
  };

  /* Animate gold footsteps from the Consult Counter to a zone. Resolves when done. */
  FYF.store.walk = function (toId, region) {
    FYF.store.clearWalk();
    const z = zoneDefs().find((d) => d.id === toId);
    if (!z || toId === "counter") return Promise.resolve();
    const start = [6, 6.1];
    const [tx, ty] = z.walk;
    let route;
    if (ty >= start[1]) route = [start, [tx, start[1]], [tx, ty]];
    else {
      const side = tx < 6 ? 3.7 : 8.7;
      route = [start, [side, start[1]], [side, ty], [tx, ty]];
    }
    // sample dots along the route
    const spacing = 0.33;
    const dots = [];
    for (let i = 0; i < route.length - 1; i++) {
      const [ax, ay] = route[i], [bx, by] = route[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      const n = Math.max(1, Math.round(len / spacing));
      for (let j = i === 0 ? 0 : 1; j <= n; j++) dots.push([ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n]);
    }
    const rm = reduceMotion();
    const per = rm ? 0 : 1600 / dots.length;
    const [sx, sy] = P(start[0], start[1], 0);
    el("ellipse", { cx: sx, cy: sy, rx: 13, ry: 7.5, class: "walk-start" }, walkG);
    dots.forEach(([x, y], i) => {
      const [px, py] = P(x, y, 0);
      el("circle", { cx: px, cy: py, r: 2.6, class: "walk-dot", style: `animation-delay:${(i * per).toFixed(0)}ms` }, walkG);
    });
    const [ex, ey] = P(tx, ty, 0);
    el("ellipse", { cx: ex, cy: ey, rx: 16, ry: 9, class: "walk-end", style: `animation-delay:${rm ? 0 : 1600}ms` }, walkG);

    // frame the route + the zone
    const xs = [], ys = [];
    route.forEach(([x, y]) => {
      const [px, py] = P(x, y, 0);
      xs.push(px);
      ys.push(py);
    });
    const zb = z.g.getBBox();
    xs.push(zb.x, zb.x + zb.width);
    ys.push(zb.y, zb.y + zb.height);
    const bx = Math.min(...xs) - 40, by = Math.min(...ys) - 40;
    FYF.store.fit({ x: bx, y: by, w: Math.max(...xs) - bx + 40, h: Math.max(...ys) - by + 40 }, true, region);
    FYF.store.setActive(toId);
    return new Promise((res) => setTimeout(res, rm ? 50 : 1900));
  };

  /* ---------- storefront dressing, per theme ---------- */
  // striped awning over a window, from x0 to x1 along the front wall
  function awning(g, x0, x1, kind) {
    const wav = kind === "pop";
    const w = wav ? 0.8 : 0.4, n = Math.round((x1 - x0) / w), k = wav ? 4 : 2;
    const top = 3.42, out = 5.75, low = 2.95;
    const a = el("g", { class: "awning awning-" + kind }, g);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w;
      poly(a, [[x, 5, top], [x + w, 5, top], [x + w, out, low], [x, out, low]], `aw aw-${i % k}`);
    }
    const f = faceX(a, x0, out, low);
    const r = (w * U) / 2;
    for (let i = 0; i < n; i++) el("path", { d: `M${i * 2 * r},0 a${r},${r * (wav ? 0.8 : 1)} 0 0 0 ${2 * r},0 Z`, class: `aw aw-${i % k}` }, f);
  }
  function stars(g, list) {
    list.forEach(([x, y, r], i) => {
      el("path", { d: `M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r} Z`, class: "star", style: `animation-delay:${(i * 0.53) % 3}s` }, g);
    });
  }
  const NIGHT = [[-250, -190, 6], [-120, -235, 4], [90, -250, 5], [190, -205, 4], [300, -235, 6], [250, -140, 3.5], [-300, -110, 4], [460, -100, 4]];
  function moon(g) {
    el("path", { d: "M412,-218 a30,30 0 1 0 22,50 a24,24 0 1 1 -22,-50 Z", class: "moon" }, g);
  }
  function bulbs(g, x0, x1, z) {
    const f = faceX(g, x0, 5.02, z);
    const len = (x1 - x0) * U, spans = 2, sw = len / spans;
    let d = "M0,0";
    for (let i = 0; i < spans; i++) d += ` q${sw / 2},28 ${sw},0`;
    el("path", { d, class: "string" }, f);
    let n = 0;
    for (let i = 0; i < spans; i++)
      for (const t of [0.17, 0.39, 0.61, 0.83]) {
        el("circle", { cx: i * sw + t * sw, cy: 2 * t * (1 - t) * 28 + 4, r: 3.4, class: `bulb b${n % 3}`, style: `animation-delay:${((n * 0.41) % 2.4).toFixed(2)}s` }, f);
        n++;
      }
  }

  function frontBack(g, kind) {
    // things behind the building: sky
    if (kind === "neon" || kind === "dusk") {
      const sky = el("g", { class: "sky" }, g);
      moon(sky);
      stars(sky, NIGHT);
    } else if (kind === "prairie") {
      const sky = el("g", { class: "sky" }, g);
      const sun = el("g", { transform: "translate(390,-180)" }, sky);
      const rays = spinner(sun, "sun-rays", 44);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        el("line", { x1: Math.cos(a) * 32, y1: Math.sin(a) * 32, x2: Math.cos(a) * 42, y2: Math.sin(a) * 42 }, rays);
      }
      el("circle", { cx: 0, cy: 0, r: 24, class: "sun" }, sun);
      [[-240, -170, 0], [150, -230, 6]].forEach(([x, y, d]) => {
        const c = el("g", { class: "cloud", style: `animation-delay:${-d}s` }, sky);
        el("path", { d: `M${x},${y} a14,14 0 0 1 22,-12 a18,18 0 0 1 32,4 a12,12 0 0 1 10,20 h-62 a10,10 0 0 1 -2,-12 Z` }, c);
      });
    } else if (kind === "pop") {
      const sky = el("g", { class: "sky confetti" }, g);
      [[-260, -170, "spark"], [-150, -230, "bright"], [120, -245, "clear"], [260, -200, "mellow"], [420, -150, "calm"], [-320, -90, "clear"]].forEach(([x, y, c], i) =>
        el("rect", { x, y, width: 9, height: 9, rx: 2, transform: `rotate(${i * 23} ${x + 4} ${y + 4})`, style: `--zc: var(--z-${c})` }, sky)
      );
    }
  }
  function frontFacade(g, kind) {
    // drawn on the wall, before the sign / windows / doors
    const f = faceX(g, 0, 5, 5.2);
    if (kind === "prairie") {
      // a stepped false front, like an old main-street shop
      el("path", { d: `M0,0 V${-0.55 * U} H${2.6 * U} V${-1.05 * U} H${9.4 * U} V${-0.55 * U} H${12 * U} V0 Z`, class: "facade" }, f);
      el("line", { x1: 2.6 * U, y1: -0.3 * U, x2: 9.4 * U, y2: -0.3 * U, class: "fine" }, f);
    } else if (kind === "neon") {
      const b = el("g", { class: "bricks" }, f);
      for (let r = 0, v = 0.3 * U; v < 5.2 * U; r++, v += 0.3 * U) {
        el("line", { x1: 0, y1: v, x2: 12 * U, y2: v }, b);
        for (let u = r % 2 ? 0.35 * U : 0.7 * U; u < 12 * U; u += 0.7 * U) el("line", { x1: u, y1: v - 0.3 * U, x2: u, y2: v }, b);
      }
    } else if (kind === "calm") {
      const sl = el("g", { class: "slats" }, f);
      [[0, 3.4], [8.6, 12]].forEach(([a, b]) => {
        for (let u = a + 0.3; u < b; u += 0.32) el("line", { x1: u * U, y1: 4, x2: u * U, y2: 1.9 * U }, sl);
      });
    }
  }
  function frontExtras(g, kind, fw) {
    if (kind === "market" || kind === "pop") {
      awning(g, 0.7, 4.9, kind);
      awning(g, 7.9, 11.3, kind);
    }
    if (kind === "market") {
      // a chalkboard A-frame on the sidewalk
      const f = faceX(g, 9.7, 6.9, 1.65);
      const a = el("g", { class: "aframe" }, f);
      el("path", { d: `M4,${1.4 * U} L${0.12 * U},${1.65 * U} M${1.1 * U - 4},${1.4 * U} L${0.98 * U},${1.65 * U}`, class: "legs" }, a);
      el("rect", { x: 0, y: 0, width: 1.1 * U, height: 1.45 * U, rx: 3, class: "chalk" }, a);
      text(a, 0.55 * U, 16, "TODAY", "chalk-text", { "text-anchor": "middle" });
      text(a, 0.55 * U, 32, "find your", "chalk-text small", { "text-anchor": "middle" });
      text(a, 0.55 * U, 44, "flavor ✦", "chalk-text small", { "text-anchor": "middle" });
    }
    if (kind === "prairie") {
      [[4.05, 5.65, 1.1], [4.55, 5.75, 1.35], [8.35, 5.65, 1.25], [8.85, 5.75, 1.05]].forEach(([x, y, h], i) => {
        const [bx, by] = P(x, y, 0.6);
        const [hx, hy] = P(x, y, 0.6 + h);
        const fl = el("g", { class: "sunflower", style: `animation-delay:${-i * 0.9}s` }, g);
        el("path", { d: `M${bx},${by} Q${bx + 4},${(by + hy) / 2} ${hx},${hy}`, class: "stem" }, fl);
        const head = el("g", { transform: `translate(${hx},${hy})` }, fl);
        for (let p = 0; p < 10; p++) el("ellipse", { cx: 0, cy: -9, rx: 3, ry: 6, transform: `rotate(${p * 36})`, class: "petal" }, head);
        el("circle", { cx: 0, cy: 0, r: 5.5, class: "seeds" }, head);
      });
    }
    if (kind === "dusk") {
      fw.querySelectorAll(".glass").forEach((n) => n.classList.add("lit"));
      bulbs(g, 0.2, 3.4, 4.95);
      bulbs(g, 8.6, 11.8, 4.95);
    }
    if (kind === "pop") {
      // a spinning OPEN! burst in the right window
      const burst = el("g", { transform: `translate(${9.6 * U},${0.95 * U})` }, fw);
      const s = spinner(burst, "burst", 30);
      let d = "";
      for (let i = 0; i < 24; i++) {
        const r = i % 2 ? 22 : 30, a = (i * Math.PI) / 12;
        d += (i ? "L" : "M") + (Math.cos(a) * r).toFixed(1) + "," + (Math.sin(a) * r).toFixed(1);
      }
      el("path", { d: d + "Z", class: "burst-shape" }, s);
      text(burst, 0, 4, "OPEN!", "burst-text", { "text-anchor": "middle" });
      // balloons tied to the left planter
      const [tx, ty] = P(4.0, 5.6, 0.6);
      [[-14, -78, "spark", 0], [4, -92, "bright", 1.2], [-30, -64, "clear", 2.1]].forEach(([dx, dy, c, dl]) => {
        const b = el("g", { class: "balloon", style: `--zc: var(--z-${c}); animation-delay:${-dl}s` }, g);
        el("path", { d: `M${tx},${ty} q${dx / 2 - 6},${dy / 2} ${dx},${dy + 13}`, class: "string" }, b);
        el("ellipse", { cx: tx + dx, cy: ty + dy, rx: 11, ry: 13.5, class: "balloon-shape" }, b);
      });
    }
    if (kind === "calm") {
      [[2.6, 0], [9.5, 1.6]].forEach(([x, d]) => {
        const [tx, ty] = P(x, 5.02, 5.0);
        const [px, py] = P(x, 5.02, 3.95);
        const h = el("g", { class: "hang-plant", style: `animation-delay:${-d}s` }, g);
        el("line", { x1: tx, y1: ty, x2: px, y2: py - 10, class: "string" }, h);
        el("path", { d: `M${px - 12},${py - 10} h24 l-4,12 h-16 Z`, class: "pot" }, h);
        el("path", { d: `M${px - 9},${py} q-7,16 -2,30 M${px + 8},${py} q9,14 2,34 M${px},${py + 2} q-3,12 3,22`, class: "vine" }, h);
      });
    }
    if (kind === "neon") {
      // OPEN sign glowing in the right window
      const o = el("g", { class: "open-sign" }, fw);
      el("rect", { x: 8.7 * U, y: 0.42 * U, width: 1.85 * U, height: 0.78 * U, rx: 0.39 * U }, o);
      text(o, 9.625 * U, 0.97 * U, "OPEN", "open-text", { "text-anchor": "middle" });
      // street lamp, with a pool of light on the sidewalk
      const [bx, by] = P(13.1, 5.7, 0);
      const [hx, hy] = P(13.1, 5.7, 4.3);
      const lamp = el("g", { class: "lamp" }, g);
      el("ellipse", { cx: bx - 40, cy: by + 2, rx: 70, ry: 22, class: "lamp-pool" }, lamp);
      el("path", { d: `M${hx - 40},${hy + 8} L${bx - 105},${by + 2} L${bx + 25},${by + 2} Z`, class: "lamp-cone" }, lamp);
      el("line", { x1: bx, y1: by, x2: hx, y2: hy, class: "pole" }, lamp);
      el("path", { d: `M${hx},${hy} q-10,-14 -40,-4`, class: "pole" }, lamp);
      el("path", { d: `M${hx - 50},${hy + 8} h20 l-4,-8 h-12 Z`, class: "lamp-head" }, lamp);
    }
  }

  /* ---------- landing storefront ---------- */
  let frontHost = null, frontTheme = null;
  FYF.store.buildFront = function (host) {
    frontHost = host;
    const theme = themeId();
    if (frontTheme === theme && host.querySelector(".front-svg")) return;
    if (!rendered(host)) return; // hidden: drawn when the landing page shows again
    host.querySelectorAll(".front-svg").forEach((n) => n.remove());
    frontTheme = theme;
    const kind = shopStyle().front || "";
    const s = el("svg", {
      class: "front-svg",
      viewBox: "-330 -130 700 500",
      role: "group",
      "aria-label": `Drawing of the ${CFG.brand.name} storefront at ${CFG.brand.address}, with glass doors.`,
    });
    host.appendChild(s);
    const g = el("g", { class: "front-world front-" + (kind || "classic") }, s);
    frontBack(g, kind);
    // sidewalk
    poly(g, [[-1, 5, 0], [13, 5, 0], [13, 8, 0], [-1, 8, 0]], "floor");
    const dots = el("g", { class: "floor-dots" }, g);
    for (let x = -1; x <= 13; x++) for (let y = 5.5; y <= 8; y += 1.25) {
      const [px, py] = P(x, y, 0);
      el("circle", { cx: px, cy: py, r: 1 }, dots);
    }
    box(g, 0, 0, 0, 12, 5, 5.2, "building");
    frontFacade(g, kind);
    // sign over the doors: the client's logo (white on transparent) on a dark sign
    const sign = faceX(g, 3.6, 5, 5.0);
    el("rect", { x: 0, y: 0, width: 4.8 * U, height: 1.62 * U, rx: 5, class: "sign" + (kind === "neon" ? " neon-sign" : "") }, sign);
    if (CFG.brand.logo) {
      el("image", { href: CFG.brand.logo, x: 0.45 * U, y: 0.12 * U, width: 3.9 * U, height: 1.38 * U, class: "sign-logo", preserveAspectRatio: "xMidYMid meet" }, sign);
    } else {
      text(sign, 2.4 * U, 0.8 * U, CFG.brand.name.toUpperCase(), "sign-text", { "text-anchor": "middle" });
      text(sign, 2.4 * U, 1.2 * U, CFG.brand.tagline.toUpperCase(), "sign-sub", { "text-anchor": "middle" });
    }
    // windows
    const fw = faceX(g, 0, 5, 3.2);
    [[0.8, 4.0], [8.0, 3.2]].forEach(([u, w]) => {
      el("rect", { x: u * U, y: 0, width: w * U, height: 2.6 * U, class: "glass" }, fw);
      el("line", { x1: (u + 0.4) * U, y1: 0.4 * U, x2: (u + 1.2) * U, y2: 1.2 * U, class: "fine" }, fw);
    });
    text(fw, 1.2 * U, 1.9 * U, CFG.brand.address, "window-text");
    text(fw, 1.2 * U, 2.25 * U, CFG.brand.city, "window-text dim");
    text(fw, 8.4 * U, 2.25 * U, "MEDICAL · OPEN", "window-text dim");
    // automatic sliding doors: tap them to walk in (app.js listens for .door-hit)
    const dw = el("g", { class: "door-hit", role: "button", tabindex: "0", "aria-label": "Open the doors and step inside" }, faceX(g, 5.2, 5, 3.2));
    const clip = el("clipPath", { id: "door-clip" }, el("defs", {}, s));
    el("rect", { x: 0, y: 0, width: 2.6 * U, height: 3.2 * U }, clip);
    el("rect", { x: 0, y: 0, width: 2.6 * U, height: 3.2 * U, class: "door-frame" }, dw);
    el("rect", { x: 3, y: 3, width: 2.6 * U - 6, height: 3.2 * U - 6, class: "door-glow" }, dw);
    const leaves = el("g", { "clip-path": "url(#door-clip)" }, dw);
    [0, 1].forEach((i) => {
      const leaf = el("g", { class: "door door-" + (i ? "r" : "l") }, leaves);
      el("rect", { x: i * 1.3 * U + 3, y: 3, width: 1.3 * U - 6, height: 3.2 * U - 6, class: "glass solid-leaf" }, leaf);
      el("line", { x1: i ? 1.3 * U + 10 : 1.3 * U - 10, y1: 1.4 * U, x2: i ? 1.3 * U + 10 : 1.3 * U - 10, y2: 1.9 * U, class: "handle" }, leaf);
    });
    // planters
    box(g, 3.9, 5.4, 0, 4.7, 6.0, 0.6, "planter");
    box(g, 8.2, 5.4, 0, 9.0, 6.0, 0.6, "planter");
    [[4.3, 5.7], [8.6, 5.7]].forEach(([x, y]) => {
      const [px, py] = P(x, y, 0.6);
      el("path", { d: `M${px},${py} q-10,-22 -2,-38 M${px},${py} q8,-18 14,-26 M${px},${py} q-16,-8 -22,-20`, class: "plant" }, g);
    });
    frontExtras(g, kind, fw);
    const bb = g.getBBox();
    if (bb.width > 0) s.setAttribute("viewBox", `${bb.x - 12} ${bb.y - 12} ${bb.width + 24} ${bb.height + 24}`);
    return s;
  };
})();
