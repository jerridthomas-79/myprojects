import { makePreview, TAU, rand, drawGrain, clamp, smooth, lerp, roundRect } from './kit.js';

const MODES = ['Doorbell', 'Dash', 'Nanny cam'];
const G = (l, a = 1) => `rgba(${Math.round(60 + l * 100)},${Math.round(120 + l * 120)},${Math.round(20 + l * 40)},${a})`;

function raccoon(ctx, x, y, s, t, dir, moving) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const step = moving ? Math.sin(t * 12) : 0;
  ctx.fillStyle = G(.42);
  // legs
  for (const [lx, ph] of [[-.22, 0], [-.1, Math.PI], [.14, Math.PI], [.26, 0]]) {
    ctx.fillRect(lx * s + Math.sin(t * 12 + ph) * s * .03 * (moving ? 1 : 0), -s * .1, s * .06, s * .1);
  }
  ctx.beginPath(); ctx.ellipse(0, -s * .2, s * .32, s * .15, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = G(.55); ctx.beginPath(); ctx.ellipse(-s * .02, -s * .28, s * .24, s * .05, 0, 0, TAU); ctx.fill();
  // tail with rings
  ctx.save(); ctx.translate(-s * .3, -s * .25); ctx.rotate(-.5 + step * .1);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? G(.7) : G(.25); ctx.beginPath(); ctx.ellipse(-i * s * .07, -i * s * .02, s * .06, s * .05, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  // head + mask + eyeshine
  ctx.fillStyle = G(.5);
  ctx.beginPath(); ctx.ellipse(s * .36, -s * .3, s * .13, s * .1, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s * .3, -s * .38); ctx.lineTo(s * .3, -s * .46); ctx.lineTo(s * .36, -s * .39); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s * .4, -s * .38); ctx.lineTo(s * .42, -s * .46); ctx.lineTo(s * .46, -s * .37); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * .5, -s * .28, s * .05, s * .03, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = G(.02); ctx.fillRect(s * .3, -s * .33, s * .17, s * .05);
  ctx.fillStyle = 'rgba(230,255,200,.95)';
  ctx.beginPath(); ctx.arc(s * .35, -s * .31, s * .018, 0, TAU); ctx.arc(s * .43, -s * .31, s * .018, 0, TAU); ctx.fill();
  ctx.restore();
}

function bin(ctx, x, y, s, tip, lidOff) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-tip * Math.PI / 2);
  ctx.fillStyle = G(.3);
  ctx.beginPath(); ctx.moveTo(-s * .16, 0); ctx.lineTo(-s * .19, -s * .5); ctx.lineTo(s * .19, -s * .5); ctx.lineTo(s * .16, 0); ctx.fill();
  ctx.strokeStyle = G(.18); ctx.lineWidth = s * .012;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * .17 + i * s * .085, -s * .03); ctx.lineTo(-s * .19 + i * s * .095, -s * .47); ctx.stroke(); }
  ctx.restore();
  // lid flies off
  ctx.save(); ctx.translate(x + lidOff[0], y - s * .52 + lidOff[1]); ctx.rotate(lidOff[2]);
  ctx.fillStyle = G(.4); ctx.fillRect(-s * .21, -s * .03, s * .42, s * .05);
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let mode = 'Doorbell';
    const controls = S.full ? [
      { type: 'toggle', label: 'Camera', options: MODES, value: mode, onChange: v => { mode = v; } },
    ] : [];
    const r = rand(31);
    const trash = Array.from({ length: 8 }, () => [r() * .5 + .1, r() * .3, r()]);
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full } = st;
        const md = full ? mode : 'Doorbell';
        const L = 9, p = t % L;
        // background per camera
        ctx.fillStyle = G(.03); ctx.fillRect(0, 0, w, h);
        const gy = h * (md === 'Dash' ? .62 : .78);
        if (md === 'Dash') {
          // road at night from a car hood
          ctx.fillStyle = G(.08); ctx.beginPath(); ctx.moveTo(w * .42, h * .45); ctx.lineTo(w * .58, h * .45); ctx.lineTo(w * 1.2, h); ctx.lineTo(-w * .2, h); ctx.fill();
          ctx.strokeStyle = G(.5, .8); ctx.lineWidth = Math.max(2, m * .008);
          for (let i = 0; i < 6; i++) {
            const k = ((i / 6) + t * .6) % 1, k2 = k + .06;
            const y1 = lerp(h * .45, h, k * k), y2 = lerp(h * .45, h, k2 * k2);
            ctx.lineWidth = Math.max(1, m * .015 * k); ctx.beginPath(); ctx.moveTo(w / 2, y1); ctx.lineTo(w / 2, y2); ctx.stroke();
          }
          ctx.fillStyle = G(.12); for (let i = 0; i < 7; i++) ctx.fillRect(i * w * .15 - (t * 40 % (w * .15)), h * .3, w * .05, h * .15);
          const hl = ctx.createRadialGradient(w / 2, h * .8, 0, w / 2, h * .8, h * .5);
          hl.addColorStop(0, G(.6, .35)); hl.addColorStop(1, G(.6, 0));
          ctx.fillStyle = hl; ctx.fillRect(0, 0, w, h);
        } else if (md === 'Nanny cam') {
          ctx.fillStyle = G(.1); ctx.fillRect(0, 0, w, gy);
          ctx.fillStyle = G(.15); ctx.fillRect(w * .08, h * .2, w * .25, h * .3);
          ctx.fillStyle = G(.06); ctx.fillRect(w * .1, h * .22, w * .21, h * .26);
          ctx.fillStyle = G(.2); roundRect(ctx, w * .55, gy - h * .25, w * .38, h * .25, 8); ctx.fill();
          ctx.fillStyle = G(.26); roundRect(ctx, w * .57, gy - h * .32, w * .34, h * .1, 8); ctx.fill();
          ctx.fillStyle = G(.18); ctx.fillRect(0, gy, w, h - gy);
        } else {
          ctx.fillStyle = G(.12); ctx.fillRect(0, gy, w, h - gy);
          ctx.strokeStyle = G(.18); ctx.lineWidth = Math.max(2, m * .012);
          for (let x = 0; x < w; x += m * .06) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy - h * .28); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(0, gy - h * .22); ctx.lineTo(w, gy - h * .22); ctx.stroke();
          ctx.fillStyle = G(.08); ctx.fillRect(w * .03, h * .12, w * .12, gy - h * .12);
        }
        // action: raccoon walks in, bumps bin, bin tips, trash spills, raccoon digs, leaves
        const bx = w * .62, by = md === 'Dash' ? h * .66 : gy, bs = m * (md === 'Dash' ? .32 : .48);
        const rx = p < 2.5 ? lerp(-w * .2, bx - bs * .45, smooth(p / 2.5)) : p < 6 ? bx - bs * .45 + Math.sin(p * 3) * bs * .03 : lerp(bx - bs * .45, w * 1.3, smooth((p - 6) / 2.5));
        const tip = smooth((p - 2.6) / .4);
        const lidQ = clamp((p - 2.7) / .8, 0, 1);
        const lid = [lidQ * bs * .7, -Math.sin(lidQ * Math.PI) * bs * .4 + lidQ * bs * .5, lidQ * 4];
        bin(ctx, bx, by, bs, tip, lid);
        if (tip > .5) for (const [tx, ty, k] of trash) {
          const q = clamp((p - 2.9 - k * .3) / .6, 0, 1);
          ctx.fillStyle = G(.25 + k * .3);
          ctx.fillRect(bx + bs * (.2 + tx * q), by - bs * .05 - Math.sin(q * Math.PI) * bs * ty * .5, bs * .05, bs * .04);
        }
        raccoon(ctx, rx, by, bs * .7, t, 1, !(p > 2.5 && p < 6));
        // motion box (doorbell)
        if (md === 'Doorbell' && p > 1 && p < 7.5 && full) {
          ctx.strokeStyle = 'rgba(200,255,120,.8)'; ctx.lineWidth = 2; ctx.strokeRect(rx - bs * .3, by - bs * .45, bs * .75, bs * .5);
        }
        // night-vision bloom + grain + scanlines
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(80,140,20,.12)'; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
        drawGrain(ctx, w, h, .3, 'overlay');
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
        // fisheye: strong curved vignette
        const fe = md === 'Doorbell' ? .62 : .75;
        const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * fe * .45, w / 2, h / 2, Math.hypot(w, h) * fe * .62);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.92)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        // overlays
        const fs = full ? Math.max(13, m * .022) : Math.max(8, m * .05);
        ctx.font = `600 ${fs}px ui-monospace, Menlo, "Courier New", monospace`;
        ctx.fillStyle = 'rgba(230,255,210,.9)';
        const sec = 14 + Math.floor(t);
        const ts = `2026-12-04 02:${String(13 + Math.floor(sec / 60) % 47).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
        const top = full ? h * .11 + 14 : fs * 3.2;
        ctx.textAlign = 'right'; ctx.fillText(ts, w - fs, full ? h * .7 : h - fs * .8);
        ctx.textAlign = 'left';
        if ((t % 1) < .6) { ctx.fillStyle = '#FF3B30'; ctx.beginPath(); ctx.arc(fs * 1.2, top - fs * .35, fs * .35, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(230,255,210,.9)'; ctx.fillText('REC', fs * 1.8, top);
        if (full) {
          const label = { Doorbell: 'FRONT DOOR · IR', Dash: 'CAM 1 · 0 MPH · G-SENSOR ●', 'Nanny cam': 'NURSERY · 68°F · 🎙' }[md];
          ctx.fillText(label, fs * 4.5, top);
          if (md === 'Doorbell' && p > 1 && p < 7.5 && (t % .8) < .55) {
            ctx.fillStyle = 'rgba(255,59,48,.85)'; ctx.textAlign = 'center';
            roundRect(ctx, w / 2 - fs * 7, top + fs, fs * 14, fs * 1.8, fs * .9); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.fillText('MOTION DETECTED', w / 2, top + fs * 2.25);
          }
          if (md === 'Dash') {
            ctx.fillStyle = G(.05); ctx.beginPath(); ctx.ellipse(w / 2, h * 1.02, w * .7, h * .2, 0, Math.PI, TAU); ctx.fill();
          }
        }
      },
    };
  });
}
