import { makePreview, bustPath, drawGrain, vignette, easeInOut, lerp } from './kit.js';

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let film = true;
    let grain = 0.55;
    const controls = S.full ? [
      { type: 'toggle', label: 'Look', options: ['Clean', 'Film'], value: 'Film', onChange: v => { film = v === 'Film'; } },
      { type: 'range', label: 'Grain', min: 0, max: 1, step: .01, value: grain, onChange: v => { grain = v; } },
    ] : [];

    return {
      controls,
      draw(ctx, t, dt, { w, h, min: m, full }) {
        ctx.save();
        if (film && Math.random() < .18) ctx.translate((Math.random() - .5) * 2, (Math.random() - .5) * 2);

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        if (film) { bg.addColorStop(0, '#8A5A33'); bg.addColorStop(.55, '#5A3A22'); bg.addColorStop(1, '#2B1D14'); }
        else { bg.addColorStop(0, '#9AA7B5'); bg.addColorStop(.55, '#5E6A78'); bg.addColorStop(1, '#262C34'); }
        ctx.fillStyle = bg;
        ctx.fillRect(-4, -4, w + 8, h + 8);

        const tall = h > w * 1.2;
        const cx = w / 2, cy = full ? h * (tall ? .4 : .48) : h * .6;
        const s = full ? Math.min(m * .78, h * (tall ? .48 : .7)) : m * .82;
        // backlight
        const glow = ctx.createRadialGradient(cx, cy - s * .25, 0, cx, cy - s * .25, s * .7);
        glow.addColorStop(0, film ? 'rgba(242,216,176,.85)' : 'rgba(235,242,250,.8)');
        glow.addColorStop(1, 'rgba(242,216,176,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // silhouette with halation
        const tilt = Math.sin(t * .6) * .5;
        ctx.save();
        if (film) {
          // halation: a soft orange fringe (cheaper than shadowBlur)
          for (const [k, a] of [[1.06, .18], [1.03, .3]]) {
            bustPath(ctx, cx, cy + s * .12 + s * (1 - k) * .5, s * k, tilt);
            ctx.fillStyle = `rgba(255,120,50,${a})`; ctx.fill();
          }
        }
        bustPath(ctx, cx, cy + s * .12, s, tilt);
        ctx.fillStyle = film ? '#1E140E' : '#15191F';
        ctx.fill();
        ctx.restore();

        if (film) {
          // light leak: sweeps across every 4s
          const p = (t % 4) / 4;
          const lx = lerp(-w * .5, w * 1.5, easeInOut(Math.min(p / .7, 1)));
          const a = Math.sin(Math.min(p / .7, 1) * Math.PI);
          ctx.globalCompositeOperation = 'screen';
          const leak = ctx.createRadialGradient(lx, h * .3, 0, lx, h * .3, m * .75);
          leak.addColorStop(0, `rgba(255,120,30,${.75 * a})`);
          leak.addColorStop(.5, `rgba(255,70,20,${.3 * a})`);
          leak.addColorStop(1, 'rgba(255,60,0,0)');
          ctx.fillStyle = leak;
          ctx.fillRect(0, 0, w, h);
          // steady edge leak
          const edge = ctx.createLinearGradient(w, 0, w * .7, 0);
          edge.addColorStop(0, 'rgba(255,90,40,.35)');
          edge.addColorStop(1, 'rgba(255,90,40,0)');
          ctx.fillStyle = edge;
          ctx.fillRect(0, 0, w, h);
          // warm fade (lifted blacks)
          ctx.fillStyle = 'rgba(70,40,22,.35)';
          ctx.fillRect(0, 0, w, h);
          ctx.globalCompositeOperation = 'source-over';

          drawGrain(ctx, w, h, grain * (full ? .5 : .42), 'overlay');
          if (full && grain > .3) drawGrain(ctx, w, h, (grain - .3) * .12, 'screen');
          vignette(ctx, w, h, .6);

          // dust specks
          ctx.fillStyle = 'rgba(255,240,220,.6)';
          for (let i = 0; i < 3; i++) if (Math.random() < .25) {
            ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.5, 1 + Math.random() * 3);
          }
          // date stamp
          ctx.font = `600 ${Math.max(9, m * .055)}px ui-monospace, Menlo, monospace`;
          ctx.fillStyle = 'rgba(255,140,60,.85)';
          ctx.textAlign = 'right';
          const yy = full ? h * .2 : h - m * .06;
          ctx.fillText("'98 11 24", w - m * .06, yy);
        } else {
          vignette(ctx, w, h, .25);
        }
        ctx.restore();
      },
    };
  });
}
