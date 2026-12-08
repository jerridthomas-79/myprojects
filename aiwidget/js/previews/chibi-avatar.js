import { makePreview, TAU, rand, sparkle, fit, roundRect, clamp } from './kit.js';

const HAIR = ['#6B4F9E', '#F28CB4', '#F5C45E', '#3D3A5C', '#6FC7B3'];
const OUTFIT = ['#9B8CFF', '#FFC8DD', '#7CC6FE', '#FFE3A3', '#B8E0B4'];
const INK = '#3D3A5C';

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let hair = 0, outfit = 0, happy = 0;
    const bursts = [];
    const controls = S.full ? [
      { type: 'button', label: 'Hair color', onClick: () => { hair = (hair + 1) % HAIR.length; } },
      { type: 'button', label: 'Outfit color', onClick: () => { outfit = (outfit + 1) % OUTFIT.length; } },
    ] : [];
    const r = rand(9);
    const floaters = Array.from({ length: 14 }, () => ({ x: r(), y: r(), z: .3 + r() * .7, k: Math.floor(r() * 3), c: ['#FFC8DD', '#9B8CFF', '#FFE3A3', '#B8E0B4'][Math.floor(r() * 4)] }));
    let geo = null;
    if (S.full) {
      S.on(canvas, 'pointerdown', e => {
        if (!geo) return;
        const p = S.local(e);
        if (Math.hypot(p.x - geo.x, p.y - geo.y) < geo.s * .5) {
          happy = 1;
          for (let i = 0; i < 14; i++) bursts.push({ x: geo.x, y: geo.y, a: Math.random() * TAU, v: .3 + Math.random() * .5, life: 1 });
        }
      });
    }
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px, py } = st;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#FFF5E1'); bg.addColorStop(1, '#FFC8DD');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        // dotted pattern
        ctx.fillStyle = 'rgba(155,140,255,.14)';
        const gs = Math.max(14, m * .06);
        for (let y = gs / 2; y < h; y += gs) for (let x = (Math.floor(y / gs) % 2) * gs / 2; x < w; x += gs) { ctx.beginPath(); ctx.arc(x, y, gs * .08, 0, TAU); ctx.fill(); }
        // floating pastel shapes (parallax in full)
        if (full) for (const f of floaters) {
          const x = f.x * w - px * f.z * m * .05, y = ((f.y - t * .02 * f.z) % 1 + 1) % 1 * h - py * f.z * m * .05;
          ctx.fillStyle = f.c; ctx.globalAlpha = .5 * f.z;
          const sz = m * .03 * f.z;
          if (f.k === 0) { ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill(); }
          else if (f.k === 1) sparkle(ctx, x, y, sz * 1.4, f.c);
          else { ctx.save(); ctx.translate(x, y); ctx.rotate(t * .5 * f.z); roundRect(ctx, -sz, -sz, sz * 2, sz * 2, sz * .4); ctx.fill(); ctx.restore(); }
          ctx.globalAlpha = 1;
        }

        happy = Math.max(0, happy - (dt || 0) * .9);
        const { cx, cy, s } = fit(st, full ? .95 : .92);
        const jump = happy > 0 ? Math.sin((1 - happy) * Math.PI) * s * .12 : 0;
        const x = cx + px * s * .02, y = cy + s * .02 - jump;
        geo = { x, y, s };
        const tilt = Math.sin(t * .9) * .08 + (full ? px * .06 : 0);
        const lw = s * .016;
        ctx.lineJoin = ctx.lineCap = 'round';
        // shadow
        ctx.fillStyle = 'rgba(61,58,92,.15)';
        ctx.beginPath(); ctx.ellipse(cx, cy + s * .5, s * .22 * (1 - jump / s), s * .035, 0, 0, TAU); ctx.fill();

        ctx.save(); ctx.translate(x, y);
        // legs + body
        ctx.fillStyle = '#FFE2CF'; ctx.strokeStyle = INK; ctx.lineWidth = lw;
        roundRect(ctx, -s * .1, s * .32, s * .08, s * .17, s * .04); ctx.fill(); ctx.stroke();
        roundRect(ctx, s * .02, s * .32, s * .08, s * .17, s * .04); ctx.fill(); ctx.stroke();
        ctx.fillStyle = OUTFIT[outfit];
        ctx.beginPath(); ctx.moveTo(-s * .13, s * .14); ctx.lineTo(s * .13, s * .14); ctx.lineTo(s * .18, s * .38); ctx.lineTo(-s * .18, s * .38); ctx.closePath(); ctx.fill(); ctx.stroke();
        // arms (wave when happy)
        const wave = happy > 0 ? Math.sin(t * 18) * .5 : Math.sin(t * 2) * .08;
        ctx.fillStyle = '#FFE2CF';
        ctx.save(); ctx.translate(-s * .14, s * .18); ctx.rotate(.5 + wave * .2); roundRect(ctx, -s * .035, 0, s * .07, s * .14, s * .035); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(s * .14, s * .18); ctx.rotate(-.5 - (happy > 0 ? 1.8 + wave : wave * .2)); roundRect(ctx, -s * .035, 0, s * .07, s * .14, s * .035); ctx.fill(); ctx.stroke(); ctx.restore();

        // head
        ctx.save(); ctx.translate(0, -s * .12); ctx.rotate(tilt);
        const hr = s * .31;
        ctx.fillStyle = HAIR[hair];
        ctx.beginPath(); ctx.ellipse(0, hr * .05, hr * 1.1, hr * 1.08, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE8D8';
        ctx.beginPath(); ctx.ellipse(0, hr * .1, hr * .95, hr * .88, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // bangs
        ctx.fillStyle = HAIR[hair];
        ctx.beginPath();
        ctx.moveTo(-hr * 1.02, hr * .1);
        ctx.quadraticCurveTo(-hr * 1.05, -hr * 1.05, 0, -hr * 1.02);
        ctx.quadraticCurveTo(hr * 1.05, -hr * 1.05, hr * 1.02, hr * .1);
        ctx.quadraticCurveTo(hr * .7, -hr * .2, hr * .45, -hr * .45);
        ctx.quadraticCurveTo(hr * .3, -hr * .1, hr * .05, -hr * .2);
        ctx.quadraticCurveTo(-hr * .2, -hr * .5, -hr * .35, -hr * .15);
        ctx.quadraticCurveTo(-hr * .7, -hr * .4, -hr * 1.02, hr * .1);
        ctx.fill(); ctx.stroke();
        // star clip
        sparkle(ctx, hr * .62, -hr * .62, hr * .14, '#FFE066');
        // eyes
        const blink = (t % 3.6) < .13 ? .12 : 1;
        const lx = clamp(full ? px : Math.sin(t * .7) * .5, -1, 1) * hr * .05, ly = clamp(full ? py : 0, -1, 1) * hr * .05;
        for (const ex of [-.36, .36]) {
          ctx.save(); ctx.translate(ex * hr, hr * .2); ctx.scale(1, blink);
          if (happy > .3) {
            ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.arc(0, hr * .05, hr * .13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          } else {
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, hr * .16, hr * .21, 0, 0, TAU); ctx.fill();
            const ir = ctx.createLinearGradient(0, -hr * .2, 0, hr * .2);
            ir.addColorStop(0, INK); ir.addColorStop(1, '#9B8CFF');
            ctx.fillStyle = ir; ctx.beginPath(); ctx.ellipse(lx, ly + hr * .03, hr * .12, hr * .16, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(lx - hr * .05, ly - hr * .07, hr * .055, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.arc(lx + hr * .05, ly + hr * .08, hr * .025, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
        // blush + mouth
        ctx.fillStyle = 'rgba(255,140,170,.5)';
        ctx.beginPath(); ctx.ellipse(-hr * .58, hr * .45, hr * .12, hr * .06, 0, 0, TAU); ctx.ellipse(hr * .58, hr * .45, hr * .12, hr * .06, 0, 0, TAU); ctx.fill();
        ctx.lineWidth = lw * .9;
        if (happy > .2) { ctx.fillStyle = '#E86A8F'; ctx.beginPath(); ctx.arc(0, hr * .45, hr * .09, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(-hr * .045, hr * .45, hr * .045, 0, Math.PI); ctx.arc(hr * .045, hr * .45, hr * .045, 0, Math.PI); ctx.stroke(); }
        ctx.restore();
        ctx.restore();

        // twinkling sparkle stickers
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU + .4;
          const k = Math.abs(Math.sin(t * 2 + i * 1.3));
          sparkle(ctx, cx + Math.cos(a) * s * .55, cy - s * .05 + Math.sin(a) * s * .5, s * .045 * k + 1, i % 2 ? '#FFFFFF' : '#9B8CFF');
        }
        // tap bursts
        for (const b of bursts) {
          b.life -= (dt || 0) * 1.2;
          const d = (1 - b.life) * s * .7 * b.v;
          if (b.life > 0) sparkle(ctx, b.x + Math.cos(b.a) * d, b.y + Math.sin(b.a) * d - s * .1, s * .04 * b.life, '#FFE066');
        }
        while (bursts.length && bursts[0].life <= 0) bursts.shift();
        if (full && !happy && t < 6) {
          ctx.fillStyle = 'rgba(61,58,92,.55)'; ctx.font = `500 ${Math.max(12, m * .022)}px -apple-system, Inter, sans-serif`; ctx.textAlign = 'center';
          ctx.fillText('tap me', cx, cy - s * .62);
        }
      },
    };
  });
}
