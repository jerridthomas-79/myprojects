import { makePreview, TAU, drawGrain, smooth, clamp, lerp, roundRect } from './kit.js';

// Same pose, two ages: a figure holding a balloon in a park.
function shot(ctx, x, y, w, h, t, adult, vivid) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y);
  const m = Math.min(w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, vivid ? '#8ED1E6' : '#CDBB9A'); sky.addColorStop(1, vivid ? '#E9F5E1' : '#E8DCC2');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = vivid ? '#2A9D8F' : '#9C8A68';
  ctx.beginPath(); ctx.ellipse(w * .5, h * 1.1, w * .9, h * .38, 0, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = vivid ? '#264653' : '#7D6B4F';
  ctx.fillRect(w * .12, h * .45, m * .03, h * .3); ctx.beginPath(); ctx.arc(w * .135, h * .42, m * .12, 0, TAU); ctx.fill();
  // figure
  const H = adult ? h * .5 : h * .32, gx = w * .55, gy = h * .86;
  ctx.fillStyle = vivid ? '#264653' : '#5C4A33';
  ctx.beginPath(); ctx.arc(gx, gy - H * .88, H * (adult ? .09 : .12), 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(gx - H * .12, gy - H * .74); ctx.lineTo(gx + H * .12, gy - H * .74); ctx.lineTo(gx + H * .16, gy - H * .3); ctx.lineTo(gx + H * .08, gy); ctx.lineTo(gx - H * .08, gy); ctx.lineTo(gx - H * .16, gy - H * .3); ctx.fill();
  // arm up holding the string
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = H * .06; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx + H * .1, gy - H * .68); ctx.lineTo(gx + H * .24, gy - H * .95); ctx.stroke();
  const bx = gx + H * .3 + Math.sin(t * 1.3) * m * .02, by = gy - H * 1.05 - m * .25;
  ctx.strokeStyle = vivid ? '#264653' : '#5C4A33'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(gx + H * .24, gy - H * .95); ctx.quadraticCurveTo(bx - m * .03, by + m * .15, bx, by + m * .09); ctx.stroke();
  ctx.fillStyle = vivid ? '#F4A261' : '#B08A5C';
  ctx.beginPath(); ctx.ellipse(bx, by, m * .07, m * .09, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(bx - m * .02, by - m * .03, m * .015, m * .025, -.4, 0, TAU); ctx.fill();
  if (!vivid) { ctx.fillStyle = 'rgba(112,66,20,.18)'; ctx.fillRect(0, 0, w, h); drawGrain(ctx, w, h, .25, 'overlay'); }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let thenYear = 1999, layout = 'Side by side', start = 0;
    const controls = S.full ? [
      { type: 'text', label: 'Then year', value: '1999', maxLength: 4, onChange: v => { const n = parseInt(v, 10); if (n > 1900 && n < 2026) { thenYear = n; start = -1; } } },
      { type: 'toggle', label: 'Layout', options: ['Side by side', 'Stacked'], value: layout, onChange: v => { layout = v; start = -1; } },
    ] : [];
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px } = st;
        if (start < 0) start = t;
        const lt = full ? t - start : t % 6;
        const fadeL = smooth(lt / 1.2);
        const popR = smooth((lt - 1.2) / .5);
        const count = smooth((lt - 1.5) / 1.6);
        ctx.fillStyle = full ? '#1B2B30' : '#F4EFE6'; ctx.fillRect(0, 0, w, h);
        const stacked = full && (layout === 'Stacked' || w < h * .8);
        let A, B; // frames [x, y, w, h]
        if (full) {
          if (stacked) { const fh = Math.min(h * .3, w * .8 * .75), fw = fh / .75; A = [w / 2 - fw / 2, h * .1 + 10, fw, fh]; B = [w / 2 - fw / 2, A[1] + fh + 14, fw, fh]; }
          else { const fw = Math.min(w * .4, h * .55 * .8), fh = fw * 1.25; A = [w / 2 - fw - 8, h * .44 - fh / 2, fw, fh]; B = [w / 2 + 8, h * .44 - fh / 2, fw, fh]; }
        } else {
          const fw = w * .44, fh = h * .62; A = [w * .04, h * .2, fw, fh]; B = [w * .52, h * .2, fw, fh];
        }
        const frame = (F, k, draw) => {
          const [x, y, fw, fh] = F;
          ctx.save();
          ctx.translate(x + fw / 2, y + fh / 2); ctx.scale(k, k); ctx.translate(-(x + fw / 2), -(y + fh / 2));
          ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 16; ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x - 6, y - 6, fw + 12, fh + 12); ctx.shadowColor = 'transparent';
          draw(x, y, fw, fh);
          ctx.restore();
        };
        // THEN: fades in from washed-out sepia
        frame(A, 1, (x, y, fw, fh) => {
          shot(ctx, x, y, fw, fh, t, false, false);
          ctx.fillStyle = `rgba(244,239,230,${1 - fadeL})`; ctx.fillRect(x, y, fw, fh);
        });
        // NOW: pops in with color
        if (popR > 0) frame(B, .85 + .15 * popR + Math.sin(popR * Math.PI) * .04, (x, y, fw, fh) => {
          ctx.save(); ctx.translate(px * 6, 0);
          shot(ctx, x, y, fw, fh, t, true, true);
          ctx.restore();
          ctx.fillStyle = `rgba(255,255,255,${(1 - popR) * .8})`; ctx.fillRect(x, y, fw, fh);
        });
        // year labels: right counts up from the then year
        const now = 2026;
        const yr = Math.round(lerp(thenYear, now, count));
        const fs = full ? Math.max(18, m * .04) : m * .08;
        ctx.font = `800 ${fs}px -apple-system, Inter, sans-serif`;
        ctx.textAlign = 'center';
        const lbl = (txt, F, col, a) => {
          const [x, y, fw, fh] = F;
          ctx.globalAlpha = a;
          ctx.fillStyle = col; roundRect(ctx, x + fw / 2 - fs * 1.6, y + fh - fs * .6, fs * 3.2, fs * 1.3, fs * .65); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.fillText(txt, x + fw / 2, y + fh + fs * .37);
          ctx.globalAlpha = 1;
        };
        lbl(String(thenYear), A, '#9C7A4C', fadeL);
        lbl(String(yr), B, '#2A9D8F', popR);
        if (full) {
          ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `600 ${Math.max(12, m * .018)}px -apple-system, Inter, sans-serif`;
          ctx.fillText(count >= 1 ? `${now - thenYear} years later` : '', w / 2, stacked ? B[1] + B[3] + fs * 1.6 : A[1] - 16);
        } else {
          ctx.fillStyle = '#264653'; ctx.font = `700 ${m * .05}px -apple-system, Inter, sans-serif`;
          ctx.fillText('then  vs  now', w / 2, h * .95);
        }
      },
    };
  });
}
