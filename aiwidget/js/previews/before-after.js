import { makePreview, TAU, rand, drawGrain, sparkle, roundRect, clamp } from './kit.js';

// One composition (hill, house, tree, sun, clouds), rendered in several styles.
function scene(ctx, style, w, h, t, R) {
  const m = Math.min(w, h);
  const hillY = h * .68;
  const hx = w * .58, hs = m * .2; // house
  const tx = w * .28; // tree
  if (style === 'flat') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#C4C4CA'); g.addColorStop(1, '#A1A1AA');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8E8E96'; ctx.beginPath(); ctx.ellipse(w * .5, h * 1.05, w * .9, h * .4, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#B4B4BB'; ctx.fillRect(hx - hs * .5, hillY - hs * .7, hs, hs * .7);
    ctx.fillStyle = '#7A7A82'; ctx.beginPath(); ctx.moveTo(hx - hs * .6, hillY - hs * .7); ctx.lineTo(hx, hillY - hs * 1.15); ctx.lineTo(hx + hs * .6, hillY - hs * .7); ctx.fill();
    ctx.fillStyle = '#6E6E76'; ctx.fillRect(tx - m * .015, hillY - m * .18, m * .03, m * .18);
    ctx.beginPath(); ctx.arc(tx, hillY - m * .22, m * .09, 0, TAU); ctx.fill();
    if (w > 400) drawGrain(ctx, w, h, .06, 'overlay');
    return;
  }
  const neon = style === 'Neon', oil = style === 'Oil paint';
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (neon) { g.addColorStop(0, '#070512'); g.addColorStop(1, '#1A0B2E'); }
  else if (oil) { g.addColorStop(0, '#3E6FA8'); g.addColorStop(.6, '#E9B872'); g.addColorStop(1, '#C8553D'); }
  else { g.addColorStop(0, '#2F7BEA'); g.addColorStop(.55, '#22D3EE'); g.addColorStop(1, '#FCE7C8'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // sun
  const sx = w * .78, sy = h * .3;
  if (neon) { ctx.shadowColor = '#FF3EA5'; ctx.shadowBlur = m * .05; ctx.strokeStyle = '#FF3EA5'; ctx.lineWidth = m * .008; ctx.beginPath(); ctx.arc(sx, sy, m * .08, 0, TAU); ctx.stroke(); }
  else {
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, m * .3);
    sg.addColorStop(0, '#FFF7D6'); sg.addColorStop(.25, 'rgba(255,240,190,.7)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFF7D6'; ctx.beginPath(); ctx.arc(sx, sy, m * .07, 0, TAU); ctx.fill();
  }
  ctx.shadowBlur = 0;
  // clouds
  if (!neon) for (let i = 0; i < 3; i++) {
    const cx = ((i * .37 + t * .01) % 1.2 - .1) * w, cy = h * (.15 + i * .08);
    ctx.fillStyle = oil ? 'rgba(255,236,210,.85)' : '#FFFFFF';
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(cx + k * m * .045, cy - (k % 2) * m * .02, m * .045, 0, TAU); ctx.fill(); }
  }
  const outline = (fn, fill, stroke) => {
    fn();
    if (neon) { ctx.shadowColor = stroke; ctx.shadowBlur = m * .03; ctx.strokeStyle = stroke; ctx.lineWidth = m * .006; ctx.stroke(); ctx.shadowBlur = 0; }
    else { ctx.fillStyle = fill; ctx.fill(); if (!oil) { ctx.strokeStyle = '#18181B'; ctx.lineWidth = m * .006; ctx.stroke(); } }
  };
  outline(() => { ctx.beginPath(); ctx.ellipse(w * .5, h * 1.05, w * .9, h * .4, 0, Math.PI, TAU); }, oil ? '#6B8F3A' : '#4ADE80', '#22D3EE');
  outline(() => { ctx.beginPath(); ctx.rect(hx - hs * .5, hillY - hs * .7, hs, hs * .7); }, oil ? '#F2E3C6' : '#FFFFFF', '#22D3EE');
  outline(() => { ctx.beginPath(); ctx.moveTo(hx - hs * .6, hillY - hs * .7); ctx.lineTo(hx, hillY - hs * 1.15); ctx.lineTo(hx + hs * .6, hillY - hs * .7); ctx.closePath(); }, oil ? '#A33B2A' : '#EF4444', '#FF3EA5');
  outline(() => { ctx.beginPath(); ctx.rect(hx - hs * .32, hillY - hs * .5, hs * .2, hs * .18); ctx.rect(hx + hs * .1, hillY - hs * .5, hs * .2, hs * .18); }, '#FDE68A', '#FDE68A');
  outline(() => { ctx.beginPath(); ctx.rect(tx - m * .015, hillY - m * .18, m * .03, m * .18); }, oil ? '#5A3A22' : '#92400E', '#22D3EE');
  outline(() => { ctx.beginPath(); ctx.arc(tx, hillY - m * .22, m * .09, 0, TAU); }, oil ? '#3F6B2F' : '#16A34A', '#4ADE80');
  if (oil) {
    // brush dabs
    for (let i = 0; i < 160; i++) {
      const x = R[i * 3] * w, y = R[i * 3 + 1] * h, a = R[i * 3 + 2] * TAU;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = .18;
      ctx.fillStyle = y < hillY * .9 ? (R[i * 3 + 2] > .5 ? '#FFE6B0' : '#5A86C2') : '#2F5A22';
      ctx.fillRect(-m * .02, -m * .004, m * .04, m * .008);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    drawGrain(ctx, w, h, .2, 'overlay');
  } else if (!neon) {
    for (let i = 0; i < 5; i++) sparkle(ctx, w * (.15 + i * .18), h * (.1 + (i % 2) * .2), m * .018 * (.5 + .5 * Math.abs(Math.sin(t * 2 + i))), '#FFFFFF');
  } else {
    ctx.strokeStyle = 'rgba(34,211,238,.25)'; ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) { const y = hillY + (h - hillY) * (i / 12) ** 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let style = 'Anime', manualX = null, dragging = false;
    const controls = S.full ? [
      { type: 'toggle', label: 'AI style', options: ['Anime', 'Oil paint', 'Neon'], value: style, onChange: v => { style = v; } },
      { type: 'button', label: 'Auto sweep', onClick: () => { manualX = null; } },
    ] : [];
    const r = rand(77); const R = Array.from({ length: 600 }, r);
    if (S.full) {
      const set = e => { manualX = clamp(S.local(e).x / S.w, 0, 1); };
      S.on(canvas, 'pointerdown', e => { dragging = true; set(e); canvas.setPointerCapture?.(e.pointerId); });
      S.on(canvas, 'pointermove', e => { if (dragging) set(e); canvas.style.cursor = 'ew-resize'; });
      const up = () => { dragging = false; };
      S.on(canvas, 'pointerup', up); S.on(canvas, 'pointercancel', up);
    }
    return {
      controls,
      capturesPointer: S.full,
      destroy() { canvas.style.cursor = ''; },
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full } = st;
        const auto = .5 - .42 * Math.cos(t * TAU / 5);
        const f = manualX ?? auto;
        const x = f * w;
        scene(ctx, full ? style : 'Anime', w, h, t, R);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x, h); ctx.clip();
        scene(ctx, 'flat', w, h, t, R);
        ctx.restore();
        // divider + handle
        ctx.fillStyle = '#F4F4F5'; ctx.fillRect(x - 1, 0, 2, h);
        const hy = full ? h * .45 : h * .55, hr = Math.max(14, m * (full ? .035 : .07));
        ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#F4F4F5'; ctx.beginPath(); ctx.arc(x, hy, hr, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#18181B';
        for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * hr * .2, hy - hr * .3); ctx.lineTo(x + d * hr * .55, hy); ctx.lineTo(x + d * hr * .2, hy + hr * .3); ctx.fill(); }
        // tags
        const fs = Math.max(8, full ? m * .016 : m * .045);
        ctx.font = `600 ${fs}px -apple-system, Inter, sans-serif`;
        const tag = (txt, tx, align, on) => {
          const tw = ctx.measureText(txt).width + fs * 1.4, th = fs * 2;
          const xx = align === 'left' ? tx : tx - tw, yy = full ? h * .12 + 6 : h - th - fs;
          ctx.globalAlpha = on ? 1 : .35;
          ctx.fillStyle = 'rgba(24,24,27,.7)'; roundRect(ctx, xx, yy, tw, th, th / 2); ctx.fill();
          ctx.fillStyle = '#F4F4F5'; ctx.textAlign = 'center'; ctx.fillText(txt, xx + tw / 2, yy + th * .66);
          ctx.globalAlpha = 1;
        };
        tag('BEFORE', fs, 'left', f > .15);
        tag('AFTER', w - fs, 'right', f < .85);
        if (full && manualX === null && t < 6) {
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'center'; ctx.font = `500 ${Math.max(12, m * .02)}px -apple-system, Inter, sans-serif`;
          ctx.fillText('drag anywhere to compare', w / 2, h * .7);
        }
      },
    };
  });
}
