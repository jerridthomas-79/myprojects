import { makePreview, TAU, clamp, smooth, fit, rand, sparkle } from './kit.js';

// Subject outlines (unit size, centered).
function shapePath(kind, s) {
  const p = new Path2D();
  if (kind === 'Mascot') {
    p.arc(0, s * .05, s * .36, 0, TAU);
    p.moveTo(-s * .38, -s * .12); p.lineTo(-s * .3, -s * .48); p.lineTo(-s * .08, -s * .28); p.closePath();
    p.moveTo(s * .08, -s * .28); p.lineTo(s * .3, -s * .48); p.lineTo(s * .38, -s * .12); p.closePath();
    p.moveTo(s * .38, s * .05); p.arc(s * .38, s * .05, s * .1, 0, TAU);
  } else if (kind === 'Star') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .22 : .48) * s;
      i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r + s * .04) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r + s * .04);
    }
    p.closePath();
  } else {
    for (let i = 0; i <= 60; i++) {
      const a = i / 60 * TAU;
      const x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      i ? p.lineTo(x / 34 * s, y / 34 * s) : p.moveTo(x / 34 * s, y / 34 * s);
    }
    p.closePath();
  }
  return p;
}

function subject(ctx, kind, s, t) {
  const p = shapePath(kind, s);
  const col = kind === 'Heart' ? '#FF4D6D' : '#FFD60A';
  ctx.fillStyle = col; ctx.fill(p);
  // soft shading
  ctx.save(); ctx.clip(p);
  const g = ctx.createRadialGradient(-s * .15, -s * .2, 0, 0, 0, s * .6);
  g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
  ctx.fillStyle = g; ctx.fillRect(-s, -s, s * 2, s * 2);
  ctx.restore();
  // face
  const blink = (t % 3) < .12 ? .1 : 1;
  ctx.fillStyle = '#111';
  ctx.save(); ctx.scale(1, blink);
  ctx.beginPath(); ctx.arc(-s * .1, s * .02 / blink, s * .035, 0, TAU); ctx.arc(s * .1, s * .02 / blink, s * .035, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#111'; ctx.lineWidth = s * .018; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, s * .08, s * .06, .3, Math.PI - .3); ctx.stroke();
  ctx.fillStyle = '#3A86FF';
  ctx.beginPath(); ctx.ellipse(-s * .2, s * .1, s * .04, s * .025, 0, 0, TAU); ctx.ellipse(s * .2, s * .1, s * .04, s * .025, 0, 0, TAU); ctx.fill();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let kind = 'Mascot', peelBoost = 0, peelTarget = 0;
    let geo = null;
    const save = () => canvas.toBlob(b => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'aiwidget-sticker.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
    const controls = S.full ? [
      { type: 'toggle', label: 'Subject', options: ['Mascot', 'Star', 'Heart'], value: kind, onChange: v => { kind = v; } },
      { type: 'button', label: 'Export PNG', onClick: save },
    ] : [];
    if (S.full) S.on(canvas, 'pointerdown', e => {
      if (!geo) return;
      const p = S.local(e);
      if (Math.hypot(p.x - geo.x, p.y - geo.y) < geo.s * .6) peelTarget = peelTarget ? 0 : 1;
    });
    const r = rand(4);
    const minis = Array.from({ length: 9 }, () => ({ x: r(), y: r(), rot: (r() - .5) * .8, k: Math.floor(r() * 3), s: .5 + r() * .5 }));
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px, py } = st;
        ctx.fillStyle = '#111111'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,.06)';
        const gs = Math.max(14, m * .045);
        for (let y = gs / 2; y < h; y += gs) for (let x = gs / 2; x < w; x += gs) ctx.fillRect(x, y, 1.5, 1.5);
        // full: a sheet of little stickers in the background
        if (full) for (const mn of minis) {
          ctx.save(); ctx.translate(mn.x * w + px * 10, mn.y * h + py * 10); ctx.rotate(mn.rot); ctx.globalAlpha = .35;
          const ss = m * .08 * mn.s;
          const pp = shapePath(['Mascot', 'Star', 'Heart'][mn.k], ss);
          ctx.lineJoin = 'round'; ctx.lineWidth = ss * .12; ctx.strokeStyle = '#fff'; ctx.stroke(pp);
          ctx.fillStyle = mn.k === 2 ? '#FF4D6D' : mn.k === 1 ? '#3A86FF' : '#FFD60A'; ctx.fill(pp);
          ctx.restore();
        }
        ctx.globalAlpha = 1;

        const L = 6.5, lt = full ? (t % L) : t % L;
        const trace = clamp(lt / 1.4, 0, 1);
        const border = smooth((lt - 1.4) / .5);
        const lift = smooth((lt - 2) / .5) * (1 - smooth((lt - 5.8) / .6));
        let peel = smooth((lt - 2.8) / .7) * (1 - smooth((lt - 4.6) / .8));
        if (full) { peelBoost += (peelTarget - peelBoost) * Math.min(1, (dt || 0) * 5); peel = Math.max(peel, peelBoost); }
        const { cx, cy, s } = fit(st, full ? .85 : .82);
        const x = cx + (full ? px * s * .03 : 0), y = cy - lift * s * .03 + (full ? py * s * .02 : 0);
        geo = { x, y, s };
        const bw = s * .09;
        const path = shapePath(kind, s);
        ctx.save(); ctx.translate(x, y);
        ctx.rotate(-.04 + lift * .03 + (full ? px * .04 : 0));
        ctx.scale(1 + lift * .05, 1 + lift * .05);

        // fold line near the bottom-right corner
        const f = peel * s * .42;
        const d = [Math.SQRT1_2, -Math.SQRT1_2]; // direction of the fold line
        const P0 = [s * .5 - f, s * .5 - f * 0]; // point on the fold
        const n = [Math.SQRT1_2, Math.SQRT1_2]; // normal pointing to the flap
        const fp = [s * .45 - f * .7, s * .45 - f * .7];
        const halfPlane = (sign) => { // region on one side of the fold
          const p = new Path2D(); const big = s * 3;
          const a = [fp[0] + d[0] * big, fp[1] + d[1] * big], b = [fp[0] - d[0] * big, fp[1] - d[1] * big];
          p.moveTo(...a); p.lineTo(...b); p.lineTo(b[0] + n[0] * big * sign, b[1] + n[1] * big * sign); p.lineTo(a[0] + n[0] * big * sign, a[1] + n[1] * big * sign); p.closePath();
          return p;
        };

        if (border > 0) {
          ctx.save();
          if (peel > .01) ctx.clip(halfPlane(-1));
          if (full) { ctx.shadowColor = `rgba(0,0,0,${.35 + lift * .3})`; ctx.shadowBlur = s * (.03 + lift * .08); ctx.shadowOffsetY = s * (.01 + lift * .04); }
          else { // hard offset shadow in box mode (no blur)
            ctx.save(); ctx.translate(s * .01, s * (.02 + lift * .04)); ctx.lineJoin = 'round'; ctx.lineWidth = bw * 2 * border;
            ctx.strokeStyle = ctx.fillStyle = `rgba(0,0,0,${.3 + lift * .2})`; ctx.stroke(path); ctx.fill(path); ctx.restore();
          }
          ctx.lineJoin = 'round'; ctx.lineWidth = bw * 2 * border; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(path);
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = '#fff'; ctx.fill(path);
          subject(ctx, kind, s, t);
          // glossy sheen
          ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = bw * 2;
          const outline = new Path2D(); outline.addPath(path);
          ctx.clip(path);
          const shx = (lt / L) * s * 3 - s * 1.5;
          const sg = ctx.createLinearGradient(shx - s * .2, -s, shx + s * .2, s);
          sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, `rgba(255,255,255,${.25 * lift})`); sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg; ctx.fillRect(-s, -s, s * 2, s * 2);
          ctx.restore();
          ctx.restore();
          if (peel > .01) {
            // flap: reflect the part beyond the fold back over the sticker
            const [dx, dy] = d;
            const a = dx * dx - dy * dy, b = 2 * dx * dy, c = dy * dy - dx * dx;
            const ex = fp[0] - (a * fp[0] + b * fp[1]), ey = fp[1] - (b * fp[0] + c * fp[1]);
            ctx.save();
            ctx.transform(a, b, b, c, ex, ey);
            ctx.clip(halfPlane(1));
            if (full) { ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = s * .04; }
            const bg = ctx.createLinearGradient(fp[0], fp[1], fp[0] + n[0] * s * .4, fp[1] + n[1] * s * .4);
            bg.addColorStop(0, '#DADADA'); bg.addColorStop(1, '#FFFFFF');
            ctx.lineJoin = 'round'; ctx.lineWidth = bw * 2; ctx.strokeStyle = bg; ctx.stroke(path);
            ctx.fillStyle = bg; ctx.fill(path);
            ctx.restore();
          }
        } else {
          subject(ctx, kind, s, t);
        }
        // marching-ants outline tracing around
        if (trace < 1 || border < 1) {
          ctx.save();
          ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.5, s * .012); ctx.strokeStyle = '#3A86FF';
          ctx.setLineDash([s * .04, s * .025]); ctx.lineDashOffset = -t * s * .2;
          ctx.globalAlpha = 1 - border;
          ctx.beginPath(); ctx.rect(-s, -s, s * 2 * trace, s * 2); ctx.clip();
          ctx.lineWidth = Math.max(1.5, s * .012); ctx.stroke(path);
          ctx.restore();
        }
        ctx.restore();
        if (full) {
          sparkle(ctx, x + s * .55, y - s * .5, s * .04 * Math.abs(Math.sin(t * 2)), '#FFD60A');
          if (t < 6) {
            ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.textAlign = 'center';
            ctx.font = `500 ${Math.max(12, m * .02)}px -apple-system, Inter, sans-serif`;
            ctx.fillText('tap the sticker to peel it', w / 2, h * .12 + 20);
          }
        }
      },
    };
  });
}
