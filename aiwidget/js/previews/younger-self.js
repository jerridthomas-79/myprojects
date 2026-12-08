import { makePreview, TAU, rand, easeInOut, smooth, clamp, lerp, sparkle, mix } from './kit.js';

// Simple standing figure. x = center, gy = ground, H = height.
function person(ctx, x, gy, H, { lean = 0, walk = 0, armFwd = 0, hair = 0 }) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.rotate(lean);
  const headR = H * .1;
  const hipY = -H * .47, shY = -H * .76;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // legs
  ctx.lineWidth = H * .085;
  const sw = Math.sin(walk) * H * .1;
  ctx.beginPath(); ctx.moveTo(-H * .04, hipY); ctx.lineTo(-H * .04 + sw, 0); ctx.moveTo(H * .04, hipY); ctx.lineTo(H * .04 - sw, 0); ctx.stroke();
  // torso
  ctx.beginPath();
  ctx.moveTo(-H * .11, shY); ctx.quadraticCurveTo(-H * .13, hipY, -H * .09, hipY + H * .04);
  ctx.lineTo(H * .09, hipY + H * .04); ctx.quadraticCurveTo(H * .13, hipY, H * .11, shY);
  ctx.quadraticCurveTo(0, shY - H * .04, -H * .11, shY);
  ctx.fill();
  // arms
  ctx.lineWidth = H * .06;
  const a1 = -sw * .8 + armFwd * H * .22, a2 = sw * .8 + armFwd * H * .22;
  ctx.beginPath();
  ctx.moveTo(-H * .1, shY + H * .03); ctx.lineTo(-H * .12 + a1, hipY + H * .02 - Math.abs(armFwd) * H * .14);
  ctx.moveTo(H * .1, shY + H * .03); ctx.lineTo(H * .12 + a2, hipY + H * .02 - Math.abs(armFwd) * H * .14);
  ctx.stroke();
  // head + hair
  ctx.beginPath(); ctx.arc(0, shY - headR * 1.25, headR, 0, TAU); ctx.fill();
  if (hair) { ctx.beginPath(); ctx.arc(H * .02 * Math.sign(hair), shY - headR * 1.05, headR * .7, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let now = 1;
    const controls = S.full ? [
      { type: 'range', label: 'Then · Now', min: 0, max: 1, step: .01, value: now, onChange: v => { now = v; } },
    ] : [];
    const r = rand(5);
    const motes = Array.from({ length: 26 }, () => [r(), r(), .4 + r() * .6]);
    return {
      controls,
      draw(ctx, t, dt, { w, h, min: m, full }) {
        const gy = full ? h * .7 : h * .86;
        const H = full ? Math.min(h * .5, w * .55) : m * .56;
        const meet = H * .17;
        let ax, cx, lean = 0, arm = 0, walk = 0, adultA = 1, warm, fade = 1;
        if (full) {
          // then (child alone, cool light) <-> now (adult hugging, warm light)
          warm = now;
          const hug = smooth((now - .35) / .5);
          ax = w / 2 + lerp(H * .7, meet, smooth(now / .6)) - hug * H * .05;
          cx = w / 2 - meet * .9 + hug * H * .04 + Math.sin(t * .8) * H * .01;
          adultA = smooth(now / .5);
          lean = hug * .14 + Math.sin(t * .9) * .01; arm = hug;
        } else {
          const L = 9, p = (t % L) / L;
          const approach = easeInOut(clamp(p / .35, 0, 1));
          ax = lerp(w / 2 + H * .9, w / 2 + meet, approach);
          cx = lerp(w / 2 - H * .9, w / 2 - meet * .9, approach);
          walk = approach < 1 ? t * 5 : 0;
          const hug = smooth((p - .35) / .12) * (1 - smooth((p - .84) / .08));
          lean = hug * .14; arm = hug;
          ax -= hug * H * .05; cx += hug * H * .04;
          warm = .25 + .75 * smooth((p - .25) / .3) * (1 - smooth((p - .88) / .1));
          fade = p < .05 ? smooth(p / .05) : 1 - smooth((p - .92) / .08);
        }
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, mix('#3B3848', '#6D6875', warm));
        bg.addColorStop(.75, mix('#6D6875', '#E5989B', warm));
        bg.addColorStop(1, mix('#3B3848', '#6D6875', warm));
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // warm backlight with bloom
        const lx = w / 2, ly = gy - H * .55;
        const gl = ctx.createRadialGradient(lx, ly, 0, lx, ly, H * (.8 + warm * .5));
        gl.addColorStop(0, `rgba(255,241,230,${.55 + warm * .4})`);
        gl.addColorStop(.35, `rgba(255,180,162,${.25 + warm * .35})`);
        gl.addColorStop(1, 'rgba(255,180,162,0)');
        ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#4A4552'; ctx.fillRect(0, gy, w, h - gy);
        const gg = ctx.createLinearGradient(0, gy, 0, gy + H * .12);
        gg.addColorStop(0, `rgba(255,180,162,${.25 + warm * .3})`); gg.addColorStop(1, 'rgba(255,180,162,0)');
        ctx.fillStyle = gg; ctx.fillRect(0, gy, w, H * .12);

        ctx.fillStyle = ctx.strokeStyle = '#2E2A36';
        if (full) { ctx.shadowColor = `rgba(255,200,180,${.4 + warm * .5})`; ctx.shadowBlur = m * .035; }
        ctx.globalAlpha = fade * adultA;
        if (ctx.globalAlpha > .01) person(ctx, ax, gy, H, { lean: -lean, walk, armFwd: -arm, hair: -1 });
        ctx.globalAlpha = fade;
        person(ctx, cx, gy, H * .6, { lean: lean * 1.2, walk: walk * 1.2, armFwd: arm, hair: 1 });
        ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
        if (arm > .6) {
          ctx.globalAlpha = fade * (arm - .6) * 2.5 * (.6 + .4 * Math.sin(t * 2));
          sparkle(ctx, w / 2 - H * .02, gy - H * 1.08, m * .028, '#FFF1E6');
          sparkle(ctx, w / 2 + H * .24, gy - H * .92, m * .017, '#FFF1E6');
        }
        ctx.globalAlpha = 1;
        for (const [mx, my, sp] of motes) {
          const y = ((my - t * .02 * sp) % 1 + 1) % 1;
          ctx.fillStyle = `rgba(255,236,225,${(.2 + .3 * sp * Math.sin(y * Math.PI)) * (.5 + warm * .5)})`;
          ctx.beginPath(); ctx.arc(mx * w + Math.sin(t * sp + mx * 9) * m * .02, y * gy, m * .006 * sp + .4, 0, TAU); ctx.fill();
        }
        // gentle bloom haze
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(255,180,162,${.05 + warm * .08})`; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      },
    };
  });
}
