import { makePreview, TAU, roundRect, easeInOut, clamp, sparkle } from './kit.js';

const BG = ['#FFD6A5', '#BDB2FF', '#CAFFBF', '#9BF6FF', '#FFC6FF', '#FDFFB6'];
const CAPS = ['morning ☕', 'golden hour', 'new plant baby', 'fresh kicks', 'cake o\'clock', 'mirror check'];

function tile(ctx, i, x, y, w, h, t) {
  ctx.save(); roundRect(ctx, x, y, w, h, Math.min(w, h) * .04); ctx.clip();
  ctx.fillStyle = BG[i]; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h);
  switch (i) {
    case 0: // latte from above
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx, cy, s * .32, 0, TAU); ctx.fill();
      ctx.fillStyle = '#F2F2F2'; ctx.beginPath(); ctx.arc(cx, cy, s * .24, 0, TAU); ctx.fill();
      ctx.fillStyle = '#A0673E'; ctx.beginPath(); ctx.arc(cx, cy, s * .19, 0, TAU); ctx.fill();
      ctx.fillStyle = '#F5E6D3'; ctx.save(); ctx.translate(cx, cy + s * .02); ctx.rotate(Math.sin(t) * .05);
      ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU; const xx = 16 * Math.sin(a) ** 3, yy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); ctx.lineTo(xx / 16 * s * .09, yy / 16 * s * .09); } ctx.fill(); ctx.restore();
      ctx.fillStyle = '#FFFFFF'; roundRect(ctx, cx + s * .28, cy - s * .04, s * .14, s * .08, s * .04); ctx.fill();
      break;
    case 1: { // sunset over sea
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#BDB2FF'); g.addColorStop(.55, '#FFADAD'); g.addColorStop(1, '#FFD6A5');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#FFF4C2'; ctx.beginPath(); ctx.arc(cx, y + h * .58, s * .16, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = '#8E9CFF'; ctx.fillRect(x, y + h * .58, w, h * .42);
      ctx.strokeStyle = 'rgba(255,244,194,.7)'; ctx.lineWidth = s * .012;
      for (let k = 0; k < 5; k++) { const yy = y + h * (.62 + k * .07), ww = s * (.3 - k * .04) + Math.sin(t * 2 + k) * s * .02; ctx.beginPath(); ctx.moveTo(cx - ww / 2, yy); ctx.lineTo(cx + ww / 2, yy); ctx.stroke(); }
      break; }
    case 2: // plant
      ctx.fillStyle = '#E07A5F'; ctx.beginPath(); ctx.moveTo(cx - s * .16, cy + s * .1); ctx.lineTo(cx + s * .16, cy + s * .1); ctx.lineTo(cx + s * .12, cy + s * .38); ctx.lineTo(cx - s * .12, cy + s * .38); ctx.fill();
      ctx.fillStyle = '#4A9A5B';
      for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .45 + Math.sin(t * 1.5 + k) * .04; ctx.save(); ctx.translate(cx, cy + s * .1); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -s * .2, s * .06, s * .2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      break;
    case 3: // sneakers from above
      for (const d of [-1, 1]) {
        ctx.save(); ctx.translate(cx + d * s * .13, cy); ctx.rotate(d * .12);
        ctx.fillStyle = '#FFFFFF'; roundRect(ctx, -s * .1, -s * .3, s * .2, s * .6, s * .1); ctx.fill();
        ctx.fillStyle = '#FF6B6B'; roundRect(ctx, -s * .07, -s * .05, s * .14, s * .25, s * .06); ctx.fill();
        ctx.strokeStyle = '#3D3A5C'; ctx.lineWidth = s * .01;
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-s * .05, -s * .2 + k * s * .05); ctx.lineTo(s * .05, -s * .2 + k * s * .05); ctx.stroke(); }
        ctx.restore();
      }
      break;
    case 4: // cake slice
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(cx, cy + s * .2, s * .34, s * .1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFE8C2'; ctx.beginPath(); ctx.moveTo(cx - s * .25, cy + s * .15); ctx.lineTo(cx + s * .25, cy + s * .15); ctx.lineTo(cx + s * .05, cy - s * .2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FF8FAB'; ctx.fillRect(cx - s * .17, cy + s * .02, s * .3, s * .04);
      ctx.fillStyle = '#E63946'; ctx.beginPath(); ctx.arc(cx + s * .05, cy - s * .23, s * .04, 0, TAU); ctx.fill();
      break;
    case 5: // mirror selfie silhouette
      ctx.fillStyle = '#FFFFFF'; roundRect(ctx, x + w * .18, y + h * .08, w * .64, h * .84, s * .2); ctx.fill();
      ctx.fillStyle = '#E8E1F5'; roundRect(ctx, x + w * .22, y + h * .11, w * .56, h * .78, s * .18); ctx.fill();
      ctx.fillStyle = '#6D6875';
      ctx.beginPath(); ctx.arc(cx, cy - s * .12, s * .09, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy + s * .25, s * .2, s * .25, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = '#3D3A5C'; roundRect(ctx, cx + s * .05, cy - s * .08, s * .08, s * .13, s * .015); ctx.fill();
      break;
  }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let pos = 0, target = 0, auto = true, drag = null, liked = [], heartT = 0, lastTap = 0;
    const N = 6;
    if (S.full) {
      S.on(canvas, 'pointerdown', e => {
        const p = S.local(e);
        const now = performance.now();
        if (now - lastTap < 300) { liked[Math.round(pos)] = true; heartT = 1; }
        lastTap = now;
        drag = { x: p.x, pos }; auto = false; canvas.setPointerCapture?.(e.pointerId);
      });
      S.on(canvas, 'pointermove', e => {
        if (!drag) return;
        const tw = S.geo?.tw || S.w;
        pos = clamp(drag.pos - (S.local(e).x - drag.x) / tw, -.3, N - .7);
        target = pos;
      });
      const up = e => {
        if (!drag) return;
        const moved = pos - drag.pos;
        target = clamp(Math.round(pos + (Math.abs(moved) > .15 && Math.abs(moved) < .5 ? Math.sign(moved) * .5 : 0)), 0, N - 1);
        drag = null;
      };
      S.on(canvas, 'pointerup', up); S.on(canvas, 'pointercancel', up);
    }
    const controls = S.full ? [
      { type: 'button', label: '‹ Prev', onClick: () => { auto = false; target = Math.max(0, Math.round(target) - 1); } },
      { type: 'button', label: 'Next ›', onClick: () => { auto = false; target = Math.min(N - 1, Math.round(target) + 1); } },
    ] : [];
    return {
      controls,
      capturesPointer: S.full,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full } = st;
        dt = dt || 0;
        if (!full || auto) {
          const c = t / 1.8, i = Math.floor(c) % N, q = c % 1;
          target = i; pos = i + easeInOut(clamp((q - .7) / .3, 0, 1));
          if (pos >= N - .001 + 0) pos = N - 1;
          if (i === N - 1 && q > .7) pos = (N - 1) * (1 - easeInOut((q - .7) / .3));
        } else if (!drag) pos += (target - pos) * Math.min(1, dt * 10);
        ctx.fillStyle = full ? '#16141C' : '#FFF8F0'; ctx.fillRect(0, 0, w, h);
        let tw, th, top;
        if (full) { th = Math.min(h * .62, w * .7 * 1.25); tw = th / 1.25; top = h * .44 - th / 2; }
        else { th = h * .7; tw = th / 1.25; top = h * .16; }
        st.geo = S.geo = { tw };
        const gap = tw * .06;
        const left = w / 2 - tw / 2;
        if (full) {
          // post chrome: avatar + handle
          ctx.fillStyle = '#FFD6A5'; ctx.beginPath(); ctx.arc(left + 16, top - 26, 14, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.font = `600 ${Math.max(13, m * .018)}px -apple-system, Inter, sans-serif`; ctx.textAlign = 'left';
          ctx.fillText('you.lately', left + 38, top - 21);
        }
        for (let i = 0; i < N; i++) {
          const x = left + (i - pos) * (tw + gap);
          if (x > w || x + tw < 0) continue;
          tile(ctx, i, x, top, tw, th, t);
          if (full && liked[i]) { ctx.fillStyle = '#FF4D6D'; ctx.font = `${tw * .07}px system-ui`; ctx.textAlign = 'right'; ctx.fillText('♥', x + tw - tw * .05, top + th - tw * .05); }
        }
        // dots
        const cur = clamp(Math.round(pos), 0, N - 1);
        const dy = top + th + (full ? 22 : h * .07);
        for (let i = 0; i < N; i++) {
          ctx.fillStyle = i === cur ? (full ? '#FFD6A5' : '#3D3A5C') : (full ? 'rgba(255,255,255,.3)' : 'rgba(61,58,92,.25)');
          ctx.beginPath(); ctx.arc(w / 2 + (i - (N - 1) / 2) * (full ? 14 : m * .04), dy, i === cur ? (full ? 4 : m * .013) : (full ? 3 : m * .009), 0, TAU); ctx.fill();
        }
        if (full) {
          // counter pill
          const txt = `${cur + 1}/${N}`;
          ctx.font = `600 13px -apple-system, Inter, sans-serif`;
          const pw = ctx.measureText(txt).width + 18;
          ctx.fillStyle = 'rgba(0,0,0,.55)'; roundRect(ctx, left + tw - pw - 10, top + 10, pw, 24, 12); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, left + tw - pw / 2 - 10, top + 27);
          ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.85)';
          ctx.fillText(`${CAPS[cur]}  ·  ${liked.filter(Boolean).length ? '♥ ' + (128 + liked.filter(Boolean).length) : '♡ 128'}`, left, dy + 26);
          // big double-tap heart
          if (heartT > 0) {
            heartT -= dt * 1.6;
            const k = Math.sin((1 - heartT) * Math.PI);
            ctx.globalAlpha = Math.max(0, heartT);
            ctx.fillStyle = '#FFFFFF'; ctx.font = `${tw * .35 * (.6 + k * .5)}px system-ui`; ctx.textAlign = 'center';
            ctx.fillText('♥', w / 2, top + th * .6);
            ctx.globalAlpha = 1;
          }
          if (t < 6) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = `500 12px -apple-system, Inter, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('swipe the photos · double-tap to like', w / 2, top - 52); }
          sparkle(ctx, left + tw + 12, top + 8, 6 * Math.abs(Math.sin(t * 2)), '#FFD6A5');
        }
      },
    };
  });
}
