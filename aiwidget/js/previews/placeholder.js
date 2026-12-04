// Fallback preview: accent gradient + name. Used for any widget without its own module.
import { makePreview, rgba, TAU } from './kit.js';

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => ({
    draw(ctx, t, dt, { w, h, min: m, data }) {
      const [a, b] = [data.palette?.[0] || '#222', data.accent || '#888'];
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, a); g.addColorStop(1, b);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = rgba('#ffffff', .15);
      ctx.beginPath(); ctx.arc(w / 2 + Math.cos(t) * m * .2, h / 2 + Math.sin(t) * m * .2, m * .15, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.textAlign = 'center';
      ctx.font = `600 ${m * .07}px -apple-system, Inter, sans-serif`;
      ctx.fillText(data.name || '', w / 2, h * .9);
    },
  }));
}
