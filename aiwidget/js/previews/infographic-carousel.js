import { makePreview, TAU, roundRect, smooth, easeOut, clamp, lerp } from './kit.js';

const BLUE = '#3A86FF', YEL = '#FFBE0B', INK = '#0B0B0F', WHITE = '#FFFFFF';
const FONT = '-apple-system, "SF Pro Display", Inter, sans-serif';

function art(ctx, x, y, r, t, seed) {
  // small generative "AI art" blob
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const a = t * .4 + i * 1.7 + seed;
    const g = ctx.createRadialGradient(x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, 0, x, y, r);
    g.addColorStop(0, [YEL, '#FF5E7E', '#8338EC', '#06D6A0'][(i + seed) % 4]); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = .7; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// slide content inside a 1080x1350 frame (sw x sh), p = 0..1 progress within the slide
function slide(ctx, i, sw, sh, p, t) {
  const u = sw / 1080;
  const safe = 90 * u;
  const bg = [BLUE, WHITE, INK, YEL][i], fg = [WHITE, INK, WHITE, INK][i];
  ctx.fillStyle = bg; ctx.fillRect(0, 0, sw, sh);
  ctx.fillStyle = fg; ctx.textAlign = 'left';
  const kicker = ['AI ON SOCIAL · 2026', 'TOP FORMATS', 'TIME SAVED', 'THE TAKEAWAY'][i];
  ctx.globalAlpha = .7; ctx.font = `700 ${38 * u}px ${FONT}`; ctx.fillText(kicker, safe, safe + 60 * u); ctx.globalAlpha = 1;
  ctx.font = `600 ${30 * u}px ${FONT}`; ctx.globalAlpha = .45; ctx.textAlign = 'right'; ctx.fillText('SAMPLE DATA', sw - safe, safe + 60 * u); ctx.globalAlpha = 1; ctx.textAlign = 'left';
  if (i === 0) {
    const v = Math.round(40 * easeOut(p / .6));
    ctx.font = `900 ${340 * u}px ${FONT}`; ctx.fillText(`${v}%`, safe - 10 * u, sh * .52);
    ctx.font = `700 ${64 * u}px ${FONT}`;
    ['of posts in this sample', 'used an AI visual'].forEach((l, k) => ctx.fillText(l, safe, sh * .66 + k * 78 * u));
    art(ctx, sw * .78, sh * .84, 170 * u, t, 0);
  } else if (i === 1) {
    const data = [['Film look', .82], ['Toy box', .64], ['Chibi', .51], ['Photo dump', .43], ['Era swap', .3]];
    ctx.font = `800 ${96 * u}px ${FONT}`; ctx.fillText('What people make', safe, sh * .2);
    data.forEach(([name, v], k) => {
      const y = sh * .3 + k * 170 * u;
      const g = easeOut(clamp(p * 1.6 - k * .12, 0, 1));
      ctx.fillStyle = '#E8EEF9'; roundRect(ctx, safe, y + 50 * u, sw - safe * 2, 70 * u, 35 * u); ctx.fill();
      ctx.fillStyle = k === 0 ? BLUE : '#9EC2FF'; roundRect(ctx, safe, y + 50 * u, (sw - safe * 2) * v * g, 70 * u, 35 * u); ctx.fill();
      ctx.fillStyle = INK; ctx.font = `600 ${44 * u}px ${FONT}`; ctx.fillText(name, safe, y + 30 * u);
      ctx.textAlign = 'right'; ctx.fillText(`${Math.round(v * 100 * g)}`, sw - safe, y + 30 * u); ctx.textAlign = 'left';
    });
  } else if (i === 2) {
    const g = easeOut(clamp(p / .7, 0, 1));
    const cx = sw / 2, cy = sh * .48, R = 300 * u;
    ctx.lineWidth = 90 * u; ctx.strokeStyle = '#22222A';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = YEL; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * .68 * g); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = WHITE; ctx.textAlign = 'center';
    ctx.font = `900 ${190 * u}px ${FONT}`; ctx.fillText(`${Math.round(68 * g)}%`, cx, cy + 60 * u);
    ctx.font = `600 ${58 * u}px ${FONT}`; ctx.fillText('less time editing', cx, sh * .84);
    ctx.textAlign = 'left';
  } else {
    ctx.font = `900 ${330 * u}px ${FONT}`;
    const v = lerp(1, 3.2, easeOut(p / .6));
    ctx.fillText(`${v.toFixed(1)}×`, safe - 10 * u, sh * .5);
    ctx.font = `700 ${66 * u}px ${FONT}`;
    ['more saves on carousel', 'posts with visuals'].forEach((l, k) => ctx.fillText(l, safe, sh * .62 + k * 80 * u));
    art(ctx, sw * .72, sh * .2, 150 * u, t, 2);
    ctx.fillStyle = INK; roundRect(ctx, safe, sh * .8, 420 * u, 110 * u, 55 * u); ctx.fill();
    ctx.fillStyle = YEL; ctx.font = `800 ${44 * u}px ${FONT}`; ctx.fillText('Save this →', safe + 60 * u, sh * .8 + 70 * u);
  }
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    const N = 4, DUR = 3.2;
    let idx = 0, slideT = 0, auto = true, safeGuides = false, prevIdx = 0, swap = 1;
    const go = d => { auto = false; prevIdx = idx; idx = (idx + d + N) % N; slideT = 0; swap = 0; };
    const controls = S.full ? [
      { type: 'button', label: '‹', onClick: () => go(-1) },
      { type: 'button', label: '›', onClick: () => go(1) },
      { type: 'toggle', label: 'Guides', options: ['Clean', 'Safe area'], value: 'Clean', onChange: v => { safeGuides = v === 'Safe area'; } },
    ] : [];
    let geo = null;
    if (S.full) S.on(canvas, 'pointerdown', e => {
      if (!geo) return;
      const p = S.local(e);
      if (p.x < geo.x || p.x > geo.x + geo.w || p.y < geo.y || p.y > geo.y + geo.h) return;
      go(p.x < geo.x + geo.w / 2 ? -1 : 1);
    });
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full } = st;
        dt = dt || 0;
        slideT += dt; swap = Math.min(1, swap + dt * 4);
        if (auto && slideT > DUR) { prevIdx = idx; idx = (idx + 1) % N; slideT = 0; swap = 0; }
        if (!full && !dt) { idx = Math.floor(t / DUR) % N; slideT = t % DUR; }
        ctx.fillStyle = full ? '#0B0B0F' : '#0B0B0F'; ctx.fillRect(0, 0, w, h);
        let sw, sh, x, y;
        if (full) { sh = Math.min(h * .66, w * .9 * 1.25); sw = sh / 1.25; x = w / 2 - sw / 2; y = h * .44 - sh / 2 + 8; }
        else { sh = h * .86; sw = sh / 1.25; x = w / 2 - sw / 2; y = h * .1; }
        geo = { x, y, w: sw, h: sh };
        const draw = (k, off, prog) => {
          ctx.save(); ctx.beginPath(); roundRect(ctx, x, y, sw, sh, sw * .025); ctx.clip();
          ctx.translate(x + off, y); slide(ctx, k, sw, sh, prog, t); ctx.restore();
        };
        const e = smooth(swap);
        if (e < 1) draw(prevIdx, -e * sw, 1);
        draw(idx, (1 - e) * sw, slideT / DUR);
        // story-style progress bar
        const pb = 4 * sw / 1080 * 2.5, gap = sw * .012, segW = (sw - sw * .08 - gap * (N - 1)) / N;
        for (let i = 0; i < N; i++) {
          const sx = x + sw * .04 + i * (segW + gap), sy = y + sw * .03;
          ctx.fillStyle = 'rgba(128,128,128,.35)'; roundRect(ctx, sx, sy, segW, pb, pb / 2); ctx.fill();
          const f = i < idx ? 1 : i > idx ? 0 : (auto ? clamp(slideT / DUR, 0, 1) : 1);
          if (f > 0) { ctx.fillStyle = idx === 1 || idx === 3 ? INK : WHITE; roundRect(ctx, sx, sy, segW * f, pb, pb / 2); ctx.fill(); }
        }
        if (full) {
          if (safeGuides) {
            const u = sw / 1080;
            ctx.strokeStyle = 'rgba(255,59,48,.9)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 90 * u, y + 90 * u, sw - 180 * u, sh - 180 * u); ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(255,59,48,.9)'; ctx.font = `600 11px ${FONT}`; ctx.textAlign = 'left';
            ctx.fillText('1080 × 1350 · 90px safe margin', x + 90 * u, y + sh + 18);
          }
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.textAlign = 'center'; ctx.font = `600 13px ${FONT}`;
          ctx.fillText(`${idx + 1} / ${N}`, w / 2, y + sh + (safeGuides ? 38 : 22));
          if (t < 6) ctx.fillText('tap the left or right side of the slide', w / 2, y - 14);
        }
      },
    };
  });
}
