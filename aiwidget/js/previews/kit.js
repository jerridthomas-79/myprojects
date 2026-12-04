// Shared helpers for preview modules.
import { subscribe } from '../loop.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export function rand(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex, a = 1) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function mix(h1, h2, t) {
  const a = hexToRgb(h1), b = hexToRgb(h2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

// Cached grayscale noise tile, drawn with a pattern for grain.
let grain = null;
export function grainTile() {
  if (grain) return grain;
  const size = 160;
  grain = makeCanvas(size, size);
  const g = grain.getContext('2d');
  const img = g.createImageData(size, size);
  const r = rand(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return grain;
}

// Draw grain over the whole area with a random offset each frame.
export function drawGrain(ctx, w, h, alpha = .12, op = 'overlay') {
  if (alpha <= 0) return;
  const tile = grainTile();
  if (!ctx.__grainPat) ctx.__grainPat = ctx.createPattern(tile, 'repeat');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = op;
  const ox = Math.random() * 160, oy = Math.random() * 160;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = ctx.__grainPat;
  ctx.fillRect(0, 0, w + 160, h + 160);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Generic head-and-shoulders silhouette path, centered on cx; s = overall height.
// The bust's base sits at cy + s/2.
export function bustPath(ctx, cx, cy, s, tilt = 0) {
  const top = cy - s / 2;
  const headR = s * .19;
  const hx = cx + tilt * s * .04, hy = top + headR * 1.15;
  ctx.beginPath();
  ctx.ellipse(hx, hy, headR * .86, headR, tilt * .08, 0, TAU);
  // neck + shoulders
  const nw = headR * .42, ny = hy + headR * .8;
  const base = cy + s / 2, sw = s * .44;
  // drawn clockwise, same as the head, so overlaps don't cut holes
  ctx.moveTo(cx + nw, ny);
  ctx.lineTo(cx + nw, ny + s * .1);
  ctx.bezierCurveTo(cx + sw * .55, ny + s * .13, cx + sw, ny + s * .17, cx + sw, base);
  ctx.lineTo(cx - sw, base);
  ctx.bezierCurveTo(cx - sw, ny + s * .17, cx - sw * .55, ny + s * .13, cx - nw, ny + s * .1);
  ctx.lineTo(cx - nw, ny);
  ctx.closePath();
}

export function vignette(ctx, w, h, a = .55, inner = .45) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner * .5, w / 2, h / 2, Math.hypot(w, h) * .55);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function sparkle(ctx, x, y, r, color = '#fff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/*
 * makePreview(canvas, opts, setup)
 *   setup(state, ctx) returns { draw(ctx, t, dt, state), resize?(state), controls?: [...] }
 *   state: { w, h, dpr, mode, full, data, min }
 * Returns { start, stop, resize, frame, destroy, controls, running, capturesPointer }.
 * Control types: toggle {options,value,onChange}, range {min,max,step,value,onChange},
 *   text {value,maxLength,onChange}, button {label,onClick -> optional new label}.
 */
export function makePreview(canvas, opts, setup) {
  const mode = opts.mode === 'full' ? 'full' : 'box';
  const ctx = canvas.getContext('2d');
  const listeners = [];
  const state = {
    w: 0, h: 0, min: 0, dpr: 1, mode, full: mode === 'full', data: opts.data || {}, canvas,
    speed: 1,
    // pointer parallax, smoothed, -1..1 from the canvas center (full mode only)
    px: 0, py: 0, ptr: { x: 0, y: 0, nx: 0, ny: 0, down: false, seen: false },
    // add an event listener that is removed again on destroy()
    on(target, type, fn, o) { target.addEventListener(type, fn, o); listeners.push([target, type, fn, o]); },
    // pointer position in CSS px relative to the canvas
    local(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * state.w / r.width, y: (e.clientY - r.top) * state.h / r.height }; },
  };
  const fps = mode === 'full' ? 60 : 30;
  let t = opts.time ?? (mode === 'box' ? Math.random() * 20 : 0);
  let last = 0;
  let unsub = null;
  const impl = setup(state, ctx);

  function render(dt) {
    if (!state.w) return;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    impl.draw(ctx, t, dt, state);
  }
  if (state.full) {
    const move = e => {
      const p = state.local(e);
      Object.assign(state.ptr, { x: p.x, y: p.y, nx: state.w ? p.x / state.w * 2 - 1 : 0, ny: state.h ? p.y / state.h * 2 - 1 : 0, seen: true });
    };
    state.on(window, 'pointermove', move, { passive: true });
    state.on(canvas, 'pointerdown', e => { move(e); state.ptr.down = true; });
    state.on(window, 'pointerup', () => { state.ptr.down = false; });
  }
  function onFrame(now) {
    const dt = (last ? Math.min((now - last) / 1000, .1) : 0) * state.speed;
    last = now;
    t += dt;
    const k = Math.min(1, dt * 3);
    state.px += (clamp(state.ptr.nx, -1, 1) - state.px) * k;
    state.py += (clamp(state.ptr.ny, -1, 1) - state.py) * k;
    render(dt);
  }
  const api = {
    start() {
      if (unsub) return;
      last = 0;
      unsub = subscribe(onFrame, fps, state.full);
    },
    stop() {
      if (unsub) { unsub(); unsub = null; }
    },
    get running() { return !!unsub; },
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w === state.w && h === state.h && dpr === state.dpr) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.__grainPat = null;
      Object.assign(state, { w, h, dpr, min: Math.min(w, h) });
      impl.resize && impl.resize(state);
      render(0);
    },
    frame() { render(0); },
    setSpeed(v) { state.speed = v; },
    destroy() {
      api.stop();
      for (const [tg, ty, fn, o] of listeners) tg.removeEventListener(ty, fn, o);
      listeners.length = 0;
      impl.destroy && impl.destroy();
    },
    controls: impl.controls || [],
    capturesPointer: !!impl.capturesPointer,
  };
  return api;
}

// Subject placement: in full mode keep clear of the top bar and bottom info strip.
export function fit({ w, h, min, full }, k = 1) {
  if (full) {
    const tall = h > w * 1.2; // phones: the info strip takes more of the height
    const s = Math.min(w * .85, h * (tall ? .44 : .6)) * k;
    return { cx: w / 2, cy: h * (tall ? .38 : .45), s };
  }
  return { cx: w / 2, cy: h * .57, s: min * .8 * k };
}

export function hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }

// Copy horizontal slices of the canvas onto itself with offsets (glitch).
export function sliceGlitch(ctx, S, amount = 1, r = Math.random) {
  const c = ctx.canvas;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = 3 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const y = Math.floor(r() * c.height), hh = Math.max(2, Math.floor(r() * c.height * .08));
    const dx = Math.round((r() - .5) * c.width * .12 * amount);
    ctx.drawImage(c, 0, y, c.width, hh, dx, y, c.width, hh);
  }
  ctx.restore();
}
