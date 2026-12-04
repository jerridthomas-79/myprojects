import { makePreview, TAU, rand, bustPath, fit, clamp } from './kit.js';

const MAX = 420;

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let density = .55, gust = 0;
    const controls = S.full ? [
      { type: 'range', label: 'Snow', min: .1, max: 1, step: .01, value: density, onChange: v => { density = v; } },
      { type: 'button', label: 'Gust', onClick: () => { gust = 1; } },
    ] : [];
    if (S.full) S.on(canvas, 'pointerdown', () => { gust = 1; });
    const r = rand(21);
    const flakes = Array.from({ length: MAX }, (_, i) => ({ x: r(), y: r(), layer: i % 3, ph: r() * TAU, sz: .6 + r() * .8 }));
    const bokeh = Array.from({ length: 16 }, () => ({ x: r(), y: r() * .75, r: .03 + r() * .06, warm: r() < .6, ph: r() * TAU }));
    let wind = 0;
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px, py } = st;
        dt = dt || 0;
        gust = Math.max(0, gust - dt * .6);
        wind = .15 + Math.sin(t * .3) * .1 + gust * 2.4;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0D1B2A'); bg.addColorStop(1, '#1B3550');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // bokeh lights
        ctx.globalCompositeOperation = 'screen';
        for (const b of bokeh) {
          const tw = .55 + .45 * Math.sin(t * 1.3 + b.ph);
          const x = b.x * w - px * m * .015, y = b.y * h - py * m * .015, rr = b.r * m;
          const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
          const c = b.warm ? '255,190,110' : '170,210,255';
          g.addColorStop(0, `rgba(${c},${.35 * tw})`); g.addColorStop(.7, `rgba(${c},${.22 * tw})`); g.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        const count = Math.floor(MAX * (full ? density : .45));
        const drawLayer = L => {
          const sp = [.03, .06, .11][L], sz = [1, 1.8, 3.2][L] * Math.max(1, m / 520), alpha = [.45, .7, .9][L];
          const par = [.01, .025, .05][L];
          ctx.fillStyle = `rgba(255,255,255,${alpha})`;
          for (let i = L; i < count; i += 3) {
            const f = flakes[i];
            f.y += sp * dt * (1 + gust * .5);
            f.x += (wind * sp * .7 + Math.sin(t + f.ph) * .004) * dt * 3;
            if (f.y > 1.02) { f.y -= 1.04; f.x = Math.random(); }
            f.x = ((f.x % 1) + 1) % 1;
            const x = f.x * w - px * m * par, y = f.y * h - py * m * par;
            ctx.beginPath(); ctx.arc(x, y, sz * f.sz, 0, TAU); ctx.fill();
          }
        };
        drawLayer(0);
        drawLayer(1);
        // portrait
        const { cx, cy, s } = fit(st, full ? .95 : .85);
        const x = cx + px * s * .02;
        bustPath(ctx, x, cy + s * .12, s);
        ctx.fillStyle = '#081420'; ctx.fill();
        // rim light
        ctx.save(); bustPath(ctx, x, cy + s * .12, s); ctx.clip();
        const rim = ctx.createLinearGradient(x - s * .5, 0, x + s * .5, 0);
        rim.addColorStop(0, 'rgba(189,224,254,.35)'); rim.addColorStop(.25, 'rgba(189,224,254,0)'); rim.addColorStop(.85, 'rgba(255,190,110,0)'); rim.addColorStop(1, 'rgba(255,190,110,.25)');
        ctx.fillStyle = rim; ctx.fillRect(x - s, cy - s, s * 2, s * 2);
        ctx.restore();
        // knit beanie
        const headY = cy + s * .12 - s / 2 + s * .19 * 1.15;
        ctx.fillStyle = '#C1121F';
        ctx.beginPath(); ctx.ellipse(x, headY - s * .05, s * .17, s * .15, 0, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = '#E8E3DA'; ctx.fillRect(x - s * .175, headY - s * .07, s * .35, s * .05);
        ctx.beginPath(); ctx.arc(x, headY - s * .21, s * .045, 0, TAU); ctx.fill();
        // scarf
        const ny = headY + s * .19 * .8 + s * .04;
        ctx.fillStyle = '#C1121F';
        ctx.beginPath(); ctx.ellipse(x, ny + s * .02, s * .13, s * .055, 0, 0, TAU); ctx.fill();
        const sway = Math.sin(t * 1.4) * s * .02 + wind * s * .03;
        ctx.beginPath(); ctx.moveTo(x + s * .03, ny + s * .04); ctx.lineTo(x + s * .1, ny + s * .05); ctx.lineTo(x + s * .12 + sway, ny + s * .26); ctx.lineTo(x + s * .05 + sway, ny + s * .27); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, s * .006);
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + s * .06 + sway * .6, ny + s * (.15 + k * .035)); ctx.lineTo(x + s * .115 + sway * .9, ny + s * (.15 + k * .035)); ctx.stroke(); }
        // breath puffs (full)
        if (full) {
          const bp = (t % 3) / 3;
          ctx.fillStyle = `rgba(230,240,255,${.25 * (1 - bp) * (bp > .05 ? 1 : bp * 20)})`;
          ctx.beginPath(); ctx.arc(x + s * .2 + bp * s * .15 + wind * bp * s * .2, headY + s * .05 - bp * s * .05, s * (.03 + bp * .06), 0, TAU); ctx.fill();
        }
        drawLayer(2);
        // frosty vignette
        const fv = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.hypot(w, h) * .6);
        fv.addColorStop(0, 'rgba(220,235,255,0)'); fv.addColorStop(1, `rgba(220,235,255,${full ? .18 : .12})`);
        ctx.fillStyle = fv; ctx.fillRect(0, 0, w, h);
        if (full && t < 5) {
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.textAlign = 'center';
          ctx.font = `500 ${Math.max(12, m * .02)}px -apple-system, Inter, sans-serif`;
          ctx.fillText('tap anywhere for a gust', w / 2, h * .12 + 20);
        }
      },
    };
  });
}
