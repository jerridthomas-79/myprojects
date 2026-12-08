import { makePreview, TAU, bustPath, drawGrain, fit, rand, sliceGlitch, sparkle, vignette } from './kit.js';

const ERAS = ['70s', '90s', 'Y2K'];

function era70(ctx, S, t, cx, cy, s) {
  const { w, h, min: m } = S;
  ctx.fillStyle = '#E9A24B'; ctx.fillRect(0, 0, w, h);
  // rotating sunburst
  ctx.save(); ctx.translate(cx, cy - s * .1); ctx.rotate(t * .08);
  const R = Math.hypot(w, h);
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 ? '#D9783A' : '#F2B66A';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, i / 24 * TAU, (i + 1) / 24 * TAU); ctx.fill();
  }
  ctx.restore();
  // groovy stripes
  const cols = ['#8C3B1E', '#C45A26', '#E9A24B', '#F4D8A0'];
  cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, h * .82 + i * h * .045, w, h * .045); });
  bustPath(ctx, cx, cy + s * .1, s * .9);
  ctx.fillStyle = '#3B1F12'; ctx.fill();
  // afro-ish hair volume
  ctx.beginPath(); ctx.arc(cx, cy - s * .27, s * .23, 0, TAU); ctx.fill();
  if (S.full) {
    ctx.fillStyle = '#FFF1D6'; ctx.textAlign = 'center';
    ctx.font = `italic 900 ${Math.min(w * .1, h * .1)}px Georgia, "Cooper Black", serif`;
    ctx.fillText('Groovy', cx, h * .17);
  }
  ctx.fillStyle = 'rgba(120,60,20,.22)'; ctx.fillRect(0, 0, w, h);
  drawGrain(ctx, w, h, .3, 'overlay');
  vignette(ctx, w, h, .5);
}

function era90(ctx, S, t, cx, cy, s) {
  const { w, h, min: m } = S;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1B1446'); g.addColorStop(1, '#4A2A7A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // memphis shapes
  ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = m * .012;
  ctx.beginPath(); for (let i = 0; i < 8; i++) ctx.lineTo(w * .08 + i * m * .04, h * .3 + (i % 2) * m * .04); ctx.stroke();
  ctx.fillStyle = '#FF00E5'; ctx.beginPath(); ctx.moveTo(w * .85, h * .25); ctx.lineTo(w * .92, h * .38); ctx.lineTo(w * .78, h * .38); ctx.fill();
  // chromatic offset silhouette
  ctx.globalCompositeOperation = 'screen';
  const off = s * .015 * (1 + Math.sin(t * 7) * .5);
  bustPath(ctx, cx - off, cy + s * .1, s * .9); ctx.fillStyle = 'rgba(255,0,80,.8)'; ctx.fill();
  bustPath(ctx, cx + off, cy + s * .1, s * .9); ctx.fillStyle = 'rgba(0,200,255,.8)'; ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  bustPath(ctx, cx, cy + s * .1, s * .9); ctx.fillStyle = '#120024'; ctx.fill();
  // scanlines + tracking band
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  const ty = ((t * .25) % 1.2 - .1) * h;
  const tb = ctx.createLinearGradient(0, ty - m * .04, 0, ty + m * .04);
  tb.addColorStop(0, 'rgba(255,255,255,0)'); tb.addColorStop(.5, 'rgba(255,255,255,.18)'); tb.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = tb; ctx.fillRect(0, ty - m * .04, w, m * .08);
  // OSD
  ctx.fillStyle = '#E8F6FF'; ctx.textAlign = 'left';
  const fs = S.full ? Math.max(16, m * .03) : Math.max(9, m * .06);
  ctx.font = `700 ${fs}px ui-monospace, Menlo, "Courier New", monospace`;
  ctx.shadowColor = '#00E5FF'; ctx.shadowBlur = 6;
  if ((t % 1) < .7) ctx.fillText('PLAY ▶', w * .06, S.full ? h * .14 : h - fs * 1.6);
  if (S.full) {
    const sec = Math.floor(t) % 60, min = Math.floor(t / 60) % 60;
    ctx.textAlign = 'right';
    ctx.fillText(`SP  0:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`, w * .94, h * .14);
  }
  ctx.shadowBlur = 0;
  drawGrain(ctx, w, h, .12, 'screen');
}

function eraY2K(ctx, S, t, cx, cy, s) {
  const { w, h, min: m, px, py } = S;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#00E5FF'); g.addColorStop(.5, '#C9B8FF'); g.addColorStop(1, '#FF00E5');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // glossy orbs
  for (let i = 0; i < 5; i++) {
    const ox = w * ((i * .23 + .1 + Math.sin(t * .4 + i) * .03) % 1) + px * m * .03 * (i % 3), oy = h * (.2 + (i % 3) * .28) + Math.cos(t * .5 + i) * m * .02 + py * m * .03;
    const r = m * (.05 + (i % 2) * .04);
    const og = ctx.createRadialGradient(ox - r * .3, oy - r * .4, r * .1, ox, oy, r);
    og.addColorStop(0, '#FFFFFF'); og.addColorStop(.4, 'rgba(255,255,255,.5)'); og.addColorStop(1, 'rgba(255,0,229,.25)');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, r, 0, TAU); ctx.fill();
  }
  // chrome silhouette
  bustPath(ctx, cx, cy + s * .1, s * .9);
  const cg = ctx.createLinearGradient(0, cy - s * .4, 0, cy + s * .55);
  const shift = Math.sin(t * 1.2) * .08 + py * .05;
  cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(.35 + shift, '#9AA4B5'); cg.addColorStop(.5 + shift, '#2A2F3A'); cg.addColorStop(.62 + shift, '#E9EEF5'); cg.addColorStop(1, '#7A8496');
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, s * .006); ctx.stroke();
  // chrome text
  ctx.textAlign = 'center';
  const fs = S.full ? Math.min(w * .14, h * .12) : m * .2;
  ctx.font = `italic 900 ${fs}px -apple-system, "Arial Black", Inter, sans-serif`;
  const ty = S.full ? h * .2 : h * .42;
  const tg = ctx.createLinearGradient(0, ty - fs * .8, 0, ty);
  tg.addColorStop(0, '#FFFFFF'); tg.addColorStop(.48, '#B8C2D4'); tg.addColorStop(.52, '#3A4050'); tg.addColorStop(1, '#E6ECF5');
  ctx.lineWidth = fs * .06; ctx.strokeStyle = '#FF00E5'; ctx.strokeText('Y2K', cx, ty);
  ctx.fillStyle = tg; ctx.fillText('Y2K', cx, ty);
  for (let i = 0; i < 6; i++) {
    const k = Math.abs(Math.sin(t * 2.4 + i * 1.7));
    sparkle(ctx, w * (.1 + (i * .17) % .85), h * (.15 + ((i * .31) % .7)), m * .03 * k + .5, '#FFFFFF');
  }
  // digicam date stamp
  ctx.fillStyle = '#FF9A3C'; ctx.textAlign = 'right';
  const ds = S.full ? Math.max(18, m * .032) : Math.max(9, m * .055);
  ctx.font = `600 ${ds}px ui-monospace, Menlo, monospace`;
  ctx.shadowColor = 'rgba(255,120,0,.8)'; ctx.shadowBlur = 4;
  ctx.fillText('2003 07 14', S.full ? w * .94 : w - ds * .6, S.full ? h * .68 : h - ds * .7);
  ctx.shadowBlur = 0;
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let pick = 'Auto', last = -1, glitchT = 0;
    const controls = S.full ? [
      { type: 'toggle', label: 'Era', options: ['Auto', ...ERAS], value: pick, onChange: v => { pick = v; } },
    ] : [];
    const r = rand(11);
    return {
      controls,
      draw(ctx, t, dt, st) {
        const period = 2;
        const idx = pick === 'Auto' ? Math.floor(t / period) % 3 : ERAS.indexOf(pick);
        if (idx !== last) { if (last >= 0) glitchT = .35; last = idx; }
        glitchT = Math.max(0, glitchT - (dt || 0));
        const { cx, cy, s } = fit(st, st.full ? .9 : .82);
        const x = cx + st.px * s * .03;
        [era70, era90, eraY2K][idx](ctx, st, t, x, cy, s);
        // glitch on switch (and just before the next auto switch)
        const pre = pick === 'Auto' ? (t % period) > period - .12 : false;
        if (glitchT > 0 || pre) {
          const amt = Math.max(glitchT / .35, pre ? .6 : 0);
          sliceGlitch(ctx, st, amt, r);
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = `rgba(255,0,229,${.25 * amt})`; ctx.fillRect(0, r() * st.h, st.w, st.h * .05);
          ctx.fillStyle = `rgba(0,229,255,${.25 * amt})`; ctx.fillRect(0, r() * st.h, st.w, st.h * .03);
          ctx.globalCompositeOperation = 'source-over';
        }
        if (st.full) {
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'left';
          ctx.font = `600 ${Math.max(12, st.min * .018)}px -apple-system, Inter, sans-serif`;
          ctx.fillText(['1970s · warm film', '1990s · VHS', '2000s · Y2K chrome'][idx].toUpperCase(), st.w * .06, st.h * .72);
        }
      },
    };
  });
}
