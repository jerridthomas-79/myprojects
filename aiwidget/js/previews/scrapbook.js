import { makePreview, TAU, rand, drawGrain, clamp, smooth } from './kit.js';

const HAND = '"Bradley Hand", "Segoe Print", "Marker Felt", "Comic Sans MS", cursive';
const backOut = p => { p = clamp(p, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

function photo(ctx, kind, x, y, s, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + s);
  const skies = [['#F7C59F', '#D96C4F'], ['#BFD8D2', '#F3EBDD'], ['#E8D6B9', '#C9B79C'], ['#A8C3B0', '#6B8F71']];
  const [a, b] = skies[kind % 4];
  g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(x, y, s, s);
  if (kind === 0) { // sunset hills
    ctx.fillStyle = '#FFF1D6'; ctx.beginPath(); ctx.arc(x + s * .6, y + s * .55, s * .16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6B8F71'; ctx.beginPath(); ctx.moveTo(x, y + s); ctx.quadraticCurveTo(x + s * .3, y + s * .5, x + s * .7, y + s * .75); ctx.quadraticCurveTo(x + s * .9, y + s * .65, x + s, y + s * .7); ctx.lineTo(x + s, y + s); ctx.fill();
  } else if (kind === 1) { // sea
    ctx.fillStyle = '#5F8FA3'; ctx.fillRect(x, y + s * .55, s, s * .45);
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = s * .015;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k <= 10; k++) ctx.lineTo(x + k / 10 * s, y + s * (.65 + i * .1) + Math.sin(k * 1.5 + t * 2 + i) * s * .012); ctx.stroke(); }
    ctx.fillStyle = '#E8D6B9'; ctx.beginPath(); ctx.ellipse(x + s * .2, y + s, s * .5, s * .15, 0, 0, TAU); ctx.fill();
  } else if (kind === 2) { // portrait silhouette
    ctx.fillStyle = '#6B5A48';
    ctx.beginPath(); ctx.arc(x + s * .5, y + s * .42, s * .15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * .5, y + s * 1.02, s * .34, s * .36, 0, 0, TAU); ctx.fill();
  } else { // mountain + tent
    ctx.fillStyle = '#4D6B53'; ctx.beginPath(); ctx.moveTo(x - s * .1, y + s); ctx.lineTo(x + s * .4, y + s * .3); ctx.lineTo(x + s * 1.1, y + s); ctx.fill();
    ctx.fillStyle = '#F3EBDD'; ctx.beginPath(); ctx.moveTo(x + s * .35, y + s * .45); ctx.lineTo(x + s * .4, y + s * .3); ctx.lineTo(x + s * .47, y + s * .45); ctx.fill();
    ctx.fillStyle = '#D96C4F'; ctx.beginPath(); ctx.moveTo(x + s * .6, y + s * .95); ctx.lineTo(x + s * .72, y + s * .75); ctx.lineTo(x + s * .84, y + s * .95); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,220,.12)'; ctx.fillRect(x, y, s, s);
  ctx.restore();
}

function tape(ctx, len, th, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len / 2, -th / 2);
  for (let i = 0; i <= 4; i++) ctx.lineTo(-len / 2 + (i % 2) * th * .12, -th / 2 + i / 4 * th);
  ctx.lineTo(len / 2, th / 2);
  for (let i = 0; i <= 4; i++) ctx.lineTo(len / 2 - (i % 2) * th * .12, th / 2 - i / 4 * th);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = th * .18;
  for (let x = -len / 2; x < len / 2 + th; x += th * .55) { ctx.beginPath(); ctx.moveTo(x, -th); ctx.lineTo(x - th, th); ctx.stroke(); }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    const TAPES = ['rgba(217,108,79,.75)', 'rgba(107,143,113,.75)', 'rgba(201,183,156,.85)', 'rgba(242,190,120,.75)'];
    const notes = ['best day', 'us ♡', 'summer!', 'remember?'];
    let frames = [];
    let start = 0, clock = 0, drag = null;
    const layout = seed => {
      const r = rand(seed);
      const n = S.full ? 4 : 3;
      const slots = S.full ? [[-.62, -.08], [-.2, .12], [.22, -.1], [.62, .1]] : [[-.27, -.02], [.24, -.1], [.02, .25]];
      frames = slots.slice(0, n).map(([fx, fy], i) => ({ fx: fx + (r() - .5) * .06, fy: fy + (r() - .5) * .06, rot: (r() - .5) * .35, kind: (i + seed) % 4, tape: TAPES[(i + seed) % 4], note: notes[(i + seed) % 4], delay: i * .55, ox: 0, oy: 0 }));
      start = clock;
    };
    let seed = 1;
    layout(seed);
    const controls = S.full ? [
      { type: 'button', label: 'Shuffle', onClick: () => { seed++; layout(seed); } },
    ] : [];
    if (S.full) {
      S.capturesPointer = true;
      const geo = () => { const u = Math.min(S.w * .3, S.h * .36); return { u, cx: S.w / 2, cy: S.h * .44 }; };
      S.on(canvas, 'pointerdown', e => {
        const p = S.local(e), { u, cx, cy } = geo();
        for (let i = frames.length - 1; i >= 0; i--) {
          const f = frames[i];
          const fx = cx + f.fx * u * 1.6 + f.ox, fy = cy + f.fy * u * 1.6 + f.oy;
          const dx = p.x - fx, dy = p.y - fy;
          const lx = dx * Math.cos(-f.rot) - dy * Math.sin(-f.rot), ly = dx * Math.sin(-f.rot) + dy * Math.cos(-f.rot);
          if (Math.abs(lx) < u * .45 && Math.abs(ly) < u * .55) {
            frames.splice(i, 1); frames.push(f);
            drag = { f, sx: p.x - f.ox, sy: p.y - f.oy };
            canvas.setPointerCapture?.(e.pointerId);
            canvas.style.cursor = 'grabbing';
            break;
          }
        }
      });
      S.on(canvas, 'pointermove', e => {
        if (!drag) { const p = S.local(e); canvas.style.cursor = 'grab'; return; }
        const p = S.local(e);
        drag.f.ox = p.x - drag.sx; drag.f.oy = p.y - drag.sy;
        drag.f.rot += (Math.sin(p.x * .01) * .002);
      });
      const up = () => { drag = null; canvas.style.cursor = 'grab'; };
      S.on(canvas, 'pointerup', up); S.on(canvas, 'pointercancel', up);
    }
    return {
      controls,
      capturesPointer: S.full,
      destroy() { canvas.style.cursor = ''; },
      draw(ctx, t, dt, { w, h, min: m, full }) {
        clock = t;
        let lt = t - start;
        let out = 0;
        if (!full) { lt = t % 8; out = smooth((lt - 7.3) / .6); }
        // paper background
        ctx.fillStyle = '#F3EBDD'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(107,143,113,.12)'; ctx.lineWidth = 1;
        const gs = Math.max(16, m * .05);
        for (let y = gs; y < h; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        drawGrain(ctx, w, h, .14, 'multiply');

        const u = full ? Math.min(w * .3, h * .36) : m * .42;
        const cx = w / 2, cy = full ? h * .44 : h * .56;
        const spread = full ? 1.6 : 1;
        // doodle: a heart drawing itself + arrow
        const dp = clamp((lt - 1.8) / 1.6, 0, 1) * (1 - out);
        if (dp > 0) {
          ctx.strokeStyle = '#D96C4F'; ctx.lineWidth = Math.max(1.5, m * .006); ctx.lineCap = 'round';
          const hx = cx + u * (full ? .95 : .72), hy = cy - u * (full ? .7 : .62), hs = u * .12;
          ctx.beginPath();
          const N = 60;
          for (let i = 0; i <= N * dp; i++) {
            const a = i / N * TAU;
            const x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
            const X = hx + x / 16 * hs + Math.sin(i * 1.7) * .6, Y = hy + y / 16 * hs;
            i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
          }
          ctx.stroke();
          // looping arrow
          ctx.beginPath();
          const ap = clamp(dp * 1.4 - .4, 0, 1);
          for (let i = 0; i <= 40 * ap; i++) {
            const k = i / 40;
            const X = hx - hs * 1.6 - k * u * .4 + Math.sin(k * 9) * hs * .3, Y = hy + hs * 1.3 + k * u * .25 + Math.cos(k * 9) * hs * .3;
            i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
          }
          ctx.stroke();
        }
        // torn note
        ctx.save();
        ctx.translate(cx - u * (full ? 1.05 : .78), cy + u * (full ? .62 : .62));
        ctx.rotate(-.08);
        ctx.globalAlpha = 1 - out;
        ctx.fillStyle = '#FFFDF6'; ctx.shadowColor = 'rgba(60,40,20,.18)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
        ctx.beginPath(); ctx.moveTo(-u * .3, -u * .1);
        for (let i = 0; i <= 12; i++) ctx.lineTo(-u * .3 + i / 12 * u * .6, -u * .1 + (i % 2 ? -1 : 1) * u * .012);
        ctx.lineTo(u * .3, u * .12); ctx.lineTo(-u * .3, u * .12); ctx.closePath(); ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#4A3B2E'; ctx.font = `${u * .1}px ${HAND}`; ctx.textAlign = 'center';
        const txt = 'so many good days';
        const tp = clamp((lt - 2.6) / 1.5, 0, 1);
        ctx.fillText(txt.slice(0, Math.round(txt.length * tp)), 0, u * .04);
        ctx.restore();
        ctx.globalAlpha = 1;

        // polaroids
        for (const f of frames) {
          const p = clamp((lt - f.delay) / .7, 0, 1);
          if (p <= 0) continue;
          const drop = backOut(p);
          const fx = cx + f.fx * u * spread + f.ox, fy = cy + f.fy * u * spread + f.oy;
          const y = fy - (1 - drop) * h * .9 - out * h * .2;
          const rot = f.rot + (1 - drop) * .4;
          ctx.save();
          ctx.globalAlpha = 1 - out;
          ctx.translate(fx, y); ctx.rotate(rot);
          const pw = u * .78, ph = u * .94;
          ctx.shadowColor = 'rgba(60,40,20,.28)'; ctx.shadowBlur = u * .06; ctx.shadowOffsetY = u * .03 * (drag && drag.f === f ? 2.5 : 1);
          ctx.fillStyle = '#FFFEFA'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
          ctx.shadowColor = 'transparent';
          const ps = pw * .86;
          photo(ctx, f.kind, -ps / 2, -ph / 2 + pw * .07, ps, t);
          ctx.fillStyle = '#4A3B2E'; ctx.font = `${u * .085}px ${HAND}`; ctx.textAlign = 'center';
          ctx.fillText(f.note, 0, ph / 2 - u * .06);
          // tape lands after the frame
          const tp = clamp((lt - f.delay - .7) / .25, 0, 1);
          if (tp > 0) {
            ctx.save(); ctx.translate(0, -ph / 2); ctx.rotate(-.12 + f.rot * .5); ctx.scale(tp, 1);
            tape(ctx, pw * .55, u * .12, f.tape);
            ctx.restore();
          }
          ctx.restore();
        }
        ctx.globalAlpha = 1;
        if (full && lt < 5 && lt > 3) {
          ctx.fillStyle = `rgba(74,59,46,${Math.sin((lt - 3) / 2 * Math.PI) * .6})`;
          ctx.font = `${Math.max(13, m * .024)}px ${HAND}`; ctx.textAlign = 'center';
          ctx.fillText('drag the photos around', w / 2, h * .1 + 20);
        }
      },
    };
  });
}
