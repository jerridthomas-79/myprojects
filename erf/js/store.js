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

  function drawCounter(g) {
    figure(g, 5, 3.9);
    figure(g, 7, 3.9);
    // speech bubble over the staff
    const [bx, by] = P(6, 3.9, 2.55);
    const b = el("g", { class: "solid bubble-shape" }, g);
    el("path", { d: `M${bx - 34},${by - 26} h68 a6 6 0 0 1 6 6 v18 a6 6 0 0 1 -6 6 h-28 l-6 8 l-6 -8 h-28 a6 6 0 0 1 -6 -6 v-18 a6 6 0 0 1 6 -6 Z` }, b);
    text(b, bx, by - 7, "Ask us!", "bubble-text", { "text-anchor": "middle" });
    box(g, 4, 4.5, 0, 8, 5.4, 1.1);
    const f = faceX(g, 4, 5.4, 1.1);
    text(f, 2 * U, 0.62 * U, "CONSULT", "wall-text", { "text-anchor": "middle" });
    box(g, 6.6, 4.65, 1.1, 7.2, 5.0, 1.25); // tablet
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

  /* ---------- build store SVG ---------- */
  let svg, world, labelG, walkG, built = false;
  const view = { x: 0, y: 0, w: 900, h: 780 };
  let contentBox = { x: -410, y: -250, w: 900, h: 760 };

  FYF.store = {};

  FYF.store.build = function (host, onZone) {
    if (built) return;
    built = true;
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

    // floor + dot grid
    poly(world, [[0, 0, 0], [12, 0, 0], [12, 10, 0], [0, 10, 0]], "floor");
    const dots = el("g", { class: "floor-dots" }, world);
    for (let x = 0; x <= 12; x++)
      for (let y = 0; y <= 10; y++) {
        const [px, py] = P(x, y, 0);
        el("circle", { cx: px, cy: py, r: 1.1 }, dots);
      }
    // walls
    poly(world, [[0, 0, 0], [12, 0, 0], [12, 0, 5.7], [0, 0, 5.7]], "wall");
    poly(world, [[0, 0, 0], [0, 10, 0], [0, 10, 5.7], [0, 0, 5.7]], "wall");
    // "FIND YOUR FLAVOR" across the top of the back wall
    const banner = faceX(world, 1, 0, 5.6);
    text(banner, 5 * U, 0.4 * U, "FIND YOUR FLAVOR  ·  FLAVOR WALL", "wall-text banner", { "text-anchor": "middle" });
    // entrance marks on the front edge
    const ent = faceX(world, 1.5, 10, 0);
    text(ent, 1.2 * U, 18, "ENTRANCE", "wall-text small", { "text-anchor": "middle" });

    // zones, roughly back-to-front so solids overlap correctly
    const order = ["lab", ...CFG.shelves.map((s) => s.id), "counter", "value", "order", "shake", "sale", "board"];
    const defsZ = zoneDefs();
    order.forEach((id) => {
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
      z.g = g;
    });

    walkG = el("g", { class: "walk" }, world);
    labelG = el("g", { class: "zone-labels" }, world);

    // hit areas + always-on small labels (added after layout so getBBox works)
    defsZ.forEach((z) => {
      const bb = z.g.getBBox();
      el("rect", { x: bb.x - 6, y: bb.y - 6, width: bb.width + 12, height: bb.height + 12, class: "hit" }, z.g).parentNode.insertBefore(
        z.g.lastChild,
        z.g.firstChild
      );
      const [ax, ay] = P(...z.anchor);
      const lg = el("g", { class: "zlabel", "data-for": z.id, "aria-hidden": "true" }, labelG);
      const t = text(lg, ax, ay, z.label, "zlabel-text", { "text-anchor": "middle" });
      const tb = t.getBBox();
      el("rect", { x: tb.x - 6, y: tb.y - 3, width: tb.width + 12, height: tb.height + 6, rx: 4 }, lg).parentNode.insertBefore(lg.lastChild, t);
      z.label$ = lg;
    });

    const all = world.getBBox();
    contentBox = { x: all.x - 16, y: all.y - 16, w: all.width + 32, h: all.height + 32 };

    // interactions
    const fire = (g) => onZone && onZone(g.dataset.zone, g);
    svg.addEventListener("click", (e) => {
      if (dragMoved) return;
      const g = e.target.closest && e.target.closest(".zone");
      if (g) fire(g);
    });
    svg.addEventListener("keydown", (e) => {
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
  };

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
  FYF.store.fit = function (box, animate, region) {
    if (!svg) return;
    const b = box || contentBox;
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

  /* ---------- landing storefront ---------- */
  FYF.store.buildFront = function (host) {
    const s = el("svg", {
      class: "front-svg",
      viewBox: "-330 -130 700 500",
      role: "img",
      "aria-label": `Drawing of the ${CFG.brand.name} storefront at ${CFG.brand.address}, with glass doors.`,
    });
    host.appendChild(s);
    const g = el("g", { class: "front-world" }, s);
    // sidewalk
    poly(g, [[-1, 5, 0], [13, 5, 0], [13, 8, 0], [-1, 8, 0]], "floor");
    const dots = el("g", { class: "floor-dots" }, g);
    for (let x = -1; x <= 13; x++) for (let y = 5.5; y <= 8; y += 1.25) {
      const [px, py] = P(x, y, 0);
      el("circle", { cx: px, cy: py, r: 1 }, dots);
    }
    box(g, 0, 0, 0, 12, 5, 5.2, "building");
    // sign over the doors: the client's logo (white on transparent) on a dark sign
    const sign = faceX(g, 3.6, 5, 5.0);
    el("rect", { x: 0, y: 0, width: 4.8 * U, height: 1.62 * U, rx: 5, class: "sign" }, sign);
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
    // doors (two leaves that swing in)
    const dw = faceX(g, 5.2, 5, 3.2);
    el("rect", { x: 0, y: 0, width: 2.6 * U, height: 3.2 * U, class: "door-frame" }, dw);
    el("rect", { x: 3, y: 3, width: 2.6 * U - 6, height: 3.2 * U - 6, class: "door-glow" }, dw);
    [0, 1].forEach((i) => {
      const leaf = el("g", { class: "door door-" + (i ? "r" : "l") }, dw);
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
    const bb = g.getBBox();
    if (bb.width > 0) s.setAttribute("viewBox", `${bb.x - 12} ${bb.y - 12} ${bb.width + 24} ${bb.height + 24}`);
    return s;
  };
})();
