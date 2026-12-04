import { makePreview, TAU, rand, smooth, lerp } from './kit.js';

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let alive = true, mixv = 1, frozen = 3;
    const controls = S.full ? [
      { type: 'toggle', label: 'Mode', options: ['Still', 'Alive'], value: 'Alive', onChange: v => { alive = v === 'Alive'; } },
    ] : [];
    const r = rand(8);
    const grass = Array.from({ length: 70 }, () => [r(), r(), .6 + r() * .6]);
    const birds = Array.from({ length: 4 }, () => [r(), r() * .25 + .12, r()]);
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px, py } = st;
        mixv += ((alive ? 1 : 0) - mixv) * Math.min(1, (dt || 0) * 4);
        if (!dt) mixv = alive ? 1 : 0;
        if (alive) frozen = t;
        const tt = lerp(frozen, t, 1) * mixv + 3 * (1 - mixv);
        // Ken Burns: slow push-in with pan, 10s cycle
        const cyc = (tt % 10) / 10;
        const z = lerp(1, 1.14, smooth(cyc)) * mixv + (1 - mixv);
        const pan = (smooth(cyc) - .5) * .04 * mixv;
        const layer = (depth, fn) => {
          ctx.save();
          const k = 1 + (z - 1) * (.4 + depth);
          ctx.translate(w / 2, h * .55);
          ctx.scale(k, k);
          ctx.translate(-w / 2 + (pan * w + px * m * .03 * mixv) * depth, -h * .55 + py * m * .02 * depth * mixv);
          fn();
          ctx.restore();
        };
        // sky
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#1D3557'); sky.addColorStop(.55, '#4361EE'); sky.addColorStop(.8, '#4CC9F0'); sky.addColorStop(1, '#F1FAEE');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        layer(.05, () => {
          ctx.fillStyle = 'rgba(255,248,225,.95)'; ctx.beginPath(); ctx.arc(w * .7, h * .38, m * .07, 0, TAU); ctx.fill();
          const sg = ctx.createRadialGradient(w * .7, h * .38, 0, w * .7, h * .38, m * .35);
          sg.addColorStop(0, 'rgba(255,240,200,.45)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
          ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < 4; i++) {
            const cx = ((i * .3 + tt * .01 * (1 + i * .3)) % 1.3 - .15) * w, cy = h * (.14 + i * .07);
            ctx.fillStyle = 'rgba(241,250,238,.7)';
            for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(cx + k * m * .05, cy + Math.sin(k) * m * .01, m * .06, m * .025, 0, 0, TAU); ctx.fill(); }
          }
        });
        // birds
        ctx.strokeStyle = 'rgba(29,53,87,.7)'; ctx.lineWidth = Math.max(1, m * .004);
        for (const [bx, by, ph] of birds) {
          const x = ((bx + tt * .03) % 1.2 - .1) * w, y = by * h + Math.sin(tt + ph * 6) * m * .01;
          const flap = Math.sin(tt * 8 + ph * 9) * m * .01;
          ctx.beginPath(); ctx.moveTo(x - m * .015, y - flap); ctx.quadraticCurveTo(x - m * .005, y - m * .005, x, y); ctx.quadraticCurveTo(x + m * .005, y - m * .005, x + m * .015, y - flap); ctx.stroke();
        }
        const hills = (base, amp, f, ph, col) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w * .2, h * 1.2);
          for (let x = -w * .2; x <= w * 1.2; x += 10) ctx.lineTo(x, h * base + Math.sin(x / w * f + ph) * h * amp + Math.sin(x / w * f * 2.7 + ph) * h * amp * .3);
          ctx.lineTo(w * 1.2, h * 1.2); ctx.fill();
        };
        layer(.2, () => hills(.6, .04, 4, 1, '#3A5A8C'));
        layer(.45, () => hills(.7, .035, 3, 2.5, '#2B4A6F'));
        layer(.8, () => {
          hills(.8, .02, 2, .5, '#1D3557');
          // figure on the near hill, hair and coat moving in the wind
          const fx = w * .36, fy = h * .8 + Math.sin(fx / w * 2 + .5) * h * .02, H = m * .22;
          const wind = Math.sin(tt * 2) * mixv;
          ctx.fillStyle = '#0E1C30';
          ctx.beginPath(); ctx.arc(fx, fy - H * .88, H * .08, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.moveTo(fx - H * .08, fy - H * .78); ctx.lineTo(fx + H * .08, fy - H * .78); ctx.lineTo(fx + H * .12 + wind * H * .03, fy - H * .2); ctx.lineTo(fx + H * .05, fy); ctx.lineTo(fx - H * .05, fy); ctx.lineTo(fx - H * .1, fy - H * .2); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(fx - H * .06, fy - H * .92); ctx.quadraticCurveTo(fx - H * .2, fy - H * .9 + wind * H * .03, fx - H * .25 - wind * H * .05, fy - H * .8); ctx.lineTo(fx - H * .05, fy - H * .84); ctx.fill();
        });
        // foreground grass swaying
        layer(1.2, () => {
          ctx.strokeStyle = '#0B1626'; ctx.lineCap = 'round';
          for (const [gx, gy, gs] of grass) {
            const x = gx * w * 1.2 - w * .1, y = h * (.94 + gy * .08), L = m * .07 * gs;
            const sway = Math.sin(tt * 1.6 + gx * 12) * L * .25 * mixv;
            ctx.lineWidth = Math.max(1, m * .004 * gs);
            ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * .3, y - L * .5, x + sway, y - L); ctx.stroke();
          }
          ctx.fillStyle = '#0B1626'; ctx.fillRect(-w * .2, h * .97, w * 1.4, h * .2);
        });
        // still mode: white photo border + "paused" look
        if (mixv < .99) {
          const b = (1 - mixv) * Math.min(w, h) * .04;
          ctx.strokeStyle = `rgba(241,250,238,${1 - mixv})`; ctx.lineWidth = b * 2;
          ctx.strokeRect(0, 0, w, h);
          ctx.fillStyle = `rgba(241,250,238,${.08 * (1 - mixv)})`; ctx.fillRect(0, 0, w, h);
        }
        if (full) {
          ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = `600 ${Math.max(11, m * .016)}px -apple-system, Inter, sans-serif`;
          ctx.textAlign = 'left';
          ctx.fillText(alive ? `● LIVE  ${(z).toFixed(2)}×` : 'STILL', w * .04, h * .12 + 10);
        }
      },
    };
  });
}
