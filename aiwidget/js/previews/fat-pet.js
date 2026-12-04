import { makePreview, TAU, rand, fit, clamp } from './kit.js';

const INK = '#2B2D42';

function cat(ctx, x, y, s, I, wob, t, spin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
  ctx.scale(1 + wob, 1 - wob);
  ctx.lineWidth = s * .018; ctx.strokeStyle = INK; ctx.lineJoin = ctx.lineCap = 'round';
  const rx = s * .3 * (1 + I * 1.05), ry = s * .2 * (1 + I * 1.9);
  const bodyY = -ry;
  // tail
  ctx.beginPath(); ctx.moveTo(rx * .85, bodyY + ry * .2);
  ctx.quadraticCurveTo(rx * 1.35, bodyY - ry * .2 + Math.sin(t * 3) * s * .05, rx * 1.15, bodyY - ry * .9 - s * .05);
  ctx.lineWidth = s * .06 * (1 + I * .5); ctx.strokeStyle = '#FB6F92'; ctx.stroke();
  ctx.lineWidth = s * .018; ctx.strokeStyle = INK;
  // legs (shrink into the balloon)
  const legL = s * .1 * (1 - I * .65);
  ctx.fillStyle = '#FFB3C6';
  for (const lx of [-.6, -.25, .25, .6]) {
    const ly = bodyY + ry * Math.sqrt(1 - lx * lx) * .95;
    ctx.beginPath(); ctx.ellipse(rx * lx, ly + legL * .5, s * .045, legL * .6 + s * .02, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // body
  const g = ctx.createRadialGradient(-rx * .3, bodyY - ry * .4, s * .02, 0, bodyY, Math.max(rx, ry));
  g.addColorStop(0, '#FFE5EC'); g.addColorStop(1, '#FF8FAB');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, bodyY, rx, ry, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // stripes
  ctx.strokeStyle = 'rgba(251,111,146,.6)'; ctx.lineWidth = s * .025;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * rx * .3, bodyY - ry * 1.2, ry * .5, Math.PI * .35, Math.PI * .65); ctx.stroke(); }
  // shine (stronger when inflated)
  ctx.fillStyle = `rgba(255,255,255,${.25 + I * .5})`;
  ctx.beginPath(); ctx.ellipse(-rx * .45, bodyY - ry * .5, rx * .16, ry * .1, -.6, 0, TAU); ctx.fill();
  // head sinks into the body as it inflates
  const hr = s * .17 * (1 + I * .25);
  const hx = -rx * (.72 - I * .55), hy = bodyY - ry * (.55 + I * .2);
  ctx.strokeStyle = INK; ctx.lineWidth = s * .018;
  ctx.fillStyle = '#FFB3C6';
  for (const ex of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + ex * hr * .75, hy - hr * .4); ctx.lineTo(hx + ex * hr * .6, hy - hr * 1.2); ctx.lineTo(hx + ex * hr * .1, hy - hr * .85); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill(); ctx.stroke();
  // face: from calm to shocked
  ctx.fillStyle = INK;
  const er = s * (.018 + I * .03);
  for (const ex of [-1, 1]) {
    if (I > .4) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + ex * hr * .38, hy - hr * .05, er, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + ex * hr * .38, hy - hr * .05, er * .35, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(hx + ex * hr * .38, hy - hr * .05, er, 0, TAU); ctx.fill(); }
  }
  if (I > .4) { ctx.beginPath(); ctx.ellipse(hx, hy + hr * .42, hr * .1, hr * .14, 0, 0, TAU); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(hx - hr * .08, hy + hr * .3, hr * .08, 0, Math.PI); ctx.arc(hx + hr * .08, hy + hr * .3, hr * .08, 0, Math.PI); ctx.stroke(); }
  ctx.fillStyle = '#FB6F92'; ctx.beginPath(); ctx.arc(hx, hy + hr * .18, hr * .07, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(43,45,66,.6)'; ctx.lineWidth = s * .008;
  for (const ex of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + ex * hr * .45, hy + hr * .25); ctx.lineTo(hx + ex * hr * 1.15, hy + hr * (.2 + k * .12)); ctx.stroke(); }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let I = 0, v = 0, target = 0, hold = 0, spin = 0, spinV = 0, wob = 0, wobV = 0;
    const reactions = [];
    const r = rand(2);
    const pump = amt => {
      target = Math.min(1.2, target + amt);
      wobV += .03;
      if (target >= 1.2) deflate(); else hold = 2.2;
      if (S.full) reactions.push({ x: .3 + r() * .4, life: 1, e: ['😂', '😳', '🎈', '?!', '💀'][Math.floor(r() * 5)] });
    };
    const deflate = () => { target = 0; hold = 0; spinV = 14; };
    const controls = S.full ? [
      { type: 'button', label: 'Inflate', onClick: () => pump(1) },
      { type: 'button', label: 'Deflate', onClick: deflate },
    ] : [];
    let geo = null;
    if (S.full) S.on(canvas, 'pointerdown', e => {
      const p = S.local(e);
      if (geo && Math.hypot(p.x - geo.x, p.y - geo.y) < geo.R) pump(.3);
    });
    let lastCycle = -1;
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full } = st;
        dt = Math.min(dt || 0, .05);
        if (!full) { // auto loop: inflate, wobble, deflate
          const c = Math.floor(t / 4.5), q = t % 4.5;
          if (c !== lastCycle && q > .8) { lastCycle = c; target = 1; hold = 1.6; }
        }
        if (hold > 0) { hold -= dt; if (hold <= 0 && target > 0) deflate(); }
        // springs
        const k = target > I ? 60 : 120;
        v += ((Math.min(target, 1) - I) * k - v * 9) * dt; I = clamp(I + v * dt, 0, 1.15);
        wobV += (-wob * 160 - wobV * 6) * dt + (v * dt * .9); wob += wobV * dt; wob = clamp(wob, -.25, .25);
        spinV *= Math.pow(.05, dt); spin += spinV * dt * (I > .05 ? 1 : .3);
        if (spinV < .3) spin *= .9;
        // background
        ctx.fillStyle = '#FFE5EC'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(251,111,146,.12)';
        const gs = Math.max(20, m * .08);
        for (let y = 0; y < h + gs; y += gs) for (let x = 0; x < w + gs; x += gs) { ctx.beginPath(); ctx.arc(x + (y / gs % 2) * gs / 2, y, gs * .12, 0, TAU); ctx.fill(); }
        const { cx, cy, s } = fit(st, full ? .75 : .7);
        const floor = cy + s * .45;
        // floor shadow
        ctx.fillStyle = 'rgba(43,45,66,.12)';
        ctx.beginPath(); ctx.ellipse(cx, floor, s * .3 * (1 + I), s * .04, 0, 0, TAU); ctx.fill();
        const lift = I > .7 ? (I - .7) * s * .5 + Math.sin(t * 3) * s * .02 * I : 0;
        cat(ctx, cx, floor - lift, s, I, wob, t, spin * .15);
        geo = { x: cx, y: floor - lift - s * .2 * (1 + I * 1.9), R: s * .4 * (1 + I) };
        // deflate air puffs
        if (spinV > 2) {
          ctx.strokeStyle = 'rgba(43,45,66,.4)'; ctx.lineWidth = Math.max(1.5, s * .01); ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) { const a = t * 10 + i * 1.6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * s * .5, geo.y + Math.sin(a) * s * .5); ctx.lineTo(cx + Math.cos(a) * s * .62, geo.y + Math.sin(a) * s * .62); ctx.stroke(); }
        }
        if (full) {
          // chonk-o-meter
          const mx = w * .06, my = h * .2, mh = h * .4, mw = Math.max(10, m * .018);
          ctx.fillStyle = 'rgba(43,45,66,.12)'; ctx.fillRect(mx, my, mw, mh);
          const lv = clamp(I, 0, 1);
          const mg = ctx.createLinearGradient(0, my + mh, 0, my);
          mg.addColorStop(0, '#FFB3C6'); mg.addColorStop(1, '#FB6F92');
          ctx.fillStyle = mg; ctx.fillRect(mx, my + mh * (1 - lv), mw, mh * lv);
          ctx.fillStyle = INK; ctx.font = `700 ${Math.max(11, m * .016)}px -apple-system, Inter, sans-serif`; ctx.textAlign = 'left';
          ctx.fillText('CHONK', mx - 2, my - 10);
          ctx.fillText(lv > .9 ? 'ABSOLUTE UNIT' : lv > .5 ? 'HEFTY' : lv > .15 ? 'FLUFFY' : 'NORMAL', mx + mw + 8, my + mh * (1 - lv) + 5);
          // reaction bubbles
          for (const rc of reactions) {
            rc.life -= dt * .5;
            ctx.globalAlpha = Math.max(0, rc.life);
            ctx.font = `${Math.max(18, m * .04)}px system-ui, sans-serif`; ctx.textAlign = 'center';
            ctx.fillText(rc.e, w * (rc.x + .45 * (rc.x > .5 ? 1 : -1) * .5), h * (.65 - (1 - rc.life) * .4));
          }
          ctx.globalAlpha = 1;
          while (reactions.length && reactions[0].life <= 0) reactions.shift();
          if (t < 6) { ctx.fillStyle = 'rgba(43,45,66,.5)'; ctx.font = `500 ${Math.max(12, m * .02)}px -apple-system, Inter, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('tap the cat to pump it up', w / 2, h * .12 + 20); }
        }
      },
    };
  });
}
