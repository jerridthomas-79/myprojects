import { makePreview, TAU, rand, makeCanvas, roundRect, clamp, smooth, lerp, easeInOut } from './kit.js';

function mascot(ctx, x, y, r, t, spin, squash) {
  ctx.save(); ctx.translate(x, y);
  const sx = Math.cos(spin);
  ctx.scale((Math.abs(sx) * .8 + .2) * (1 + squash * .25), 1 - squash * .25);
  // cape
  ctx.fillStyle = '#8338EC';
  ctx.beginPath(); ctx.moveTo(-r * .7, -r * .3); ctx.quadraticCurveTo(-r * 1.4, r * .4 + Math.sin(t * 6) * r * .15, -r * .9, r * .9); ctx.lineTo(r * .2, r * .3); ctx.fill();
  // feet
  ctx.fillStyle = '#FB5607';
  ctx.beginPath(); ctx.ellipse(-r * .35, r * .92, r * .25, r * .12, 0, 0, TAU); ctx.ellipse(r * .35, r * .92, r * .25, r * .12, 0, 0, TAU); ctx.fill();
  // body
  const g = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
  g.addColorStop(0, '#FFE08A'); g.addColorStop(1, '#F2A900');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  if (sx > -.2) {
    ctx.fillStyle = '#1B1B1B';
    const blink = (t % 2.7) < .1 ? .15 : 1;
    ctx.beginPath(); ctx.ellipse(-r * .3 * sx, -r * .1, r * .1, r * .14 * blink, 0, 0, TAU); ctx.ellipse(r * .3 * sx, -r * .1, r * .1, r * .14 * blink, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1B1B1B'; ctx.lineWidth = r * .08; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, r * .2, r * .2, .3, Math.PI - .3); ctx.stroke();
    // mask band
    ctx.fillStyle = 'rgba(131,56,236,.85)'; ctx.fillRect(-r * .62 * sx - r * .05, -r * .28, r * 1.3 * Math.abs(sx), r * .1);
  }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let blurK = 8, jumpV = 0, jumpY = 0;
    const bgBuf = makeCanvas(8, 8), bgCtx = bgBuf.getContext('2d');
    const controls = S.full ? [
      { type: 'range', label: 'Depth of field', min: 1, max: 14, step: 1, value: blurK, onChange: v => { blurK = v; } },
    ] : [];
    if (S.full) S.on(canvas, 'pointerdown', () => { if (jumpY >= -1) jumpV = -1; });
    const r = rand(13);
    const bokeh = Array.from({ length: 18 }, () => ({ x: r(), y: r() * .6, s: .03 + r() * .07, c: ['#FFBE0B', '#FB5607', '#F8F9FA', '#8338EC'][Math.floor(r() * 4)] }));
    const confetti = Array.from({ length: 24 }, () => ({ a: r() * TAU, v: .4 + r() * .6, c: ['#FFBE0B', '#FB5607', '#8338EC', '#F8F9FA'][Math.floor(r() * 4)] }));
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px, py } = st;
        dt = dt || 0;
        // physics for tap-jumps
        if (jumpV || jumpY < 0) { jumpV += dt * 3.2; jumpY += jumpV * dt * 60; if (jumpY > 0) { jumpY = 0; jumpV = 0; } }
        // ---- background, rendered small and scaled up = lens blur
        const k = full ? blurK : 7;
        const bw = Math.max(4, Math.round(w / k)), bh = Math.max(4, Math.round(h / k));
        if (bgBuf.width !== bw || bgBuf.height !== bh) { bgBuf.width = bw; bgBuf.height = bh; }
        const b = bgCtx;
        const bgr = b.createLinearGradient(0, 0, 0, bh);
        bgr.addColorStop(0, '#2A1B3D'); bgr.addColorStop(1, '#5A3A2A');
        b.fillStyle = bgr; b.fillRect(0, 0, bw, bh);
        for (const o of bokeh) {
          const x = (o.x - px * .03) * bw, y = (o.y - py * .02) * bh, rr = o.s * Math.min(bw, bh) * 1.4;
          const g = b.createRadialGradient(x, y, 0, x, y, rr);
          g.addColorStop(0, o.c); g.addColorStop(.6, o.c + 'AA'); g.addColorStop(1, o.c + '00');
          b.globalAlpha = .55 + .2 * Math.sin(t + o.x * 9); b.fillStyle = g; b.beginPath(); b.arc(x, y, rr, 0, TAU); b.fill();
        }
        b.globalAlpha = 1;
        // giant blurry desk props: a mug and a monitor edge
        b.fillStyle = '#1B1430'; b.fillRect(bw * .05, bh * .1, bw * .35, bh * .45);
        b.fillStyle = '#4CC9F0'; b.globalAlpha = .4; b.fillRect(bw * .07, bh * .13, bw * .31, bh * .38); b.globalAlpha = 1;
        b.fillStyle = '#F8F9FA'; b.fillRect(bw * .78, bh * .28, bw * .16, bh * .3);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bgBuf, 0, 0, w, h);

        // ---- in-focus plane: desk surface + vending machine + mascot
        const deskY = full ? h * .7 : h * .78;
        const dg = ctx.createLinearGradient(0, deskY, 0, h);
        dg.addColorStop(0, '#B07A4E'); dg.addColorStop(1, '#6E4A30');
        ctx.fillStyle = dg; ctx.fillRect(0, deskY, w, h - deskY);
        ctx.strokeStyle = 'rgba(60,35,20,.25)'; ctx.lineWidth = 1;
        for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, deskY + i * (h - deskY) / 6); ctx.lineTo(w, deskY + i * (h - deskY) / 6 + 4); ctx.stroke(); }

        const U = full ? Math.min(w * .32, h * .5) : m * .62;
        const vmW = U * .42, vmH = U * .78;
        const vmX = w / 2 + U * .18 + px * U * .02, vmY = deskY - vmH;
        // vending machine
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(vmX + vmW / 2, deskY, vmW * .6, U * .03, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FB5607'; roundRect(ctx, vmX, vmY, vmW, vmH, U * .03); ctx.fill();
        ctx.fillStyle = '#C94205'; ctx.fillRect(vmX + vmW * .82, vmY + vmH * .05, vmW * .12, vmH * .88);
        ctx.fillStyle = '#1D1030'; roundRect(ctx, vmX + vmW * .07, vmY + vmH * .07, vmW * .7, vmH * .62, U * .015); ctx.fill();
        const itemCols = ['#FFBE0B', '#4CC9F0', '#F72585', '#8338EC', '#06D6A0'];
        for (let rI = 0; rI < 4; rI++) for (let c = 0; c < 3; c++) {
          ctx.fillStyle = itemCols[(rI * 3 + c) % 5];
          roundRect(ctx, vmX + vmW * (.11 + c * .22), vmY + vmH * (.1 + rI * .145), vmW * .16, vmH * .1, 3); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(vmX + vmW * .1, vmY + vmH * .07); ctx.lineTo(vmX + vmW * .35, vmY + vmH * .07); ctx.lineTo(vmX + vmW * .15, vmY + vmH * .69); ctx.lineTo(vmX + vmW * .07, vmY + vmH * .69); ctx.fill();
        ctx.fillStyle = '#1B1B1B'; ctx.fillRect(vmX + vmW * .12, vmY + vmH * .78, vmW * .6, vmH * .12);
        ctx.fillStyle = `rgba(255,240,200,${.6 + .4 * Math.sin(t * 3)})`; ctx.fillRect(vmX + vmW * .83, vmY + vmH * .2, vmW * .1, vmH * .04);
        // crate step
        const crX = w / 2 - U * .22, crW = U * .2, crH = U * .16;
        ctx.fillStyle = '#C99A6A'; ctx.fillRect(crX, deskY - crH, crW, crH);
        ctx.strokeStyle = '#8A6040'; ctx.lineWidth = Math.max(1, U * .008); ctx.strokeRect(crX, deskY - crH, crW, crH);
        ctx.beginPath(); ctx.moveTo(crX, deskY - crH); ctx.lineTo(crX + crW, deskY); ctx.stroke();

        // choreography (7s): idle, hop to crate, hop to machine top, spin, hop down
        const L = 7, p = t % L;
        const rM = U * .07;
        const P0 = [w / 2 - U * .5, deskY - rM], P1 = [crX + crW / 2, deskY - crH - rM], P2 = [vmX + vmW * .45, vmY - rM];
        const hop = (a, bb, q, H) => [lerp(a[0], bb[0], q), lerp(a[1], bb[1], q) - Math.sin(q * Math.PI) * H];
        let pos, spin = 0, squash = 0, cele = 0;
        if (p < 1) { pos = P0; squash = Math.max(0, Math.sin(p * TAU * 2)) * .3; }
        else if (p < 1.6) pos = hop(P0, P1, easeInOut((p - 1) / .6), U * .18);
        else if (p < 1.9) { pos = P1; squash = Math.sin((p - 1.6) / .3 * Math.PI) * .35; }
        else if (p < 2.7) pos = hop(P1, P2, easeInOut((p - 1.9) / .8), U * .28);
        else if (p < 4.4) { pos = P2; const q = (p - 2.7) / 1.7; spin = smooth(q) * TAU * 2; cele = q; pos = [P2[0], P2[1] - Math.sin(q * Math.PI) * U * .06]; }
        else if (p < 5.4) pos = [P2[0], P2[1]];
        else if (p < 6.3) pos = hop(P2, P0, easeInOut((p - 5.4) / .9), U * .2);
        else pos = P0;
        // shadow
        const floorY = pos[0] > vmX - rM && pos[1] < vmY ? vmY : pos[0] > crX - rM && pos[0] < crX + crW + rM && pos[1] < deskY - crH ? deskY - crH : deskY;
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        ctx.beginPath(); ctx.ellipse(pos[0], floorY, rM * .9, rM * .22, 0, 0, TAU); ctx.fill();
        mascot(ctx, pos[0], pos[1] + jumpY * U * .02, rM, t, spin, squash);
        if (cele > 0 && cele < 1) for (const c of confetti) {
          const d = cele * U * .35 * c.v;
          ctx.fillStyle = c.c; ctx.globalAlpha = 1 - cele;
          ctx.fillRect(pos[0] + Math.cos(c.a) * d, pos[1] + Math.sin(c.a) * d + cele * cele * U * .2, rM * .18, rM * .3);
        }
        ctx.globalAlpha = 1;
        // foreground blur: near desk edge, drawn soft
        const fg = ctx.createLinearGradient(0, h * .92, 0, h);
        fg.addColorStop(0, 'rgba(60,35,20,0)'); fg.addColorStop(1, 'rgba(40,22,12,.75)');
        ctx.fillStyle = fg; ctx.fillRect(0, h * .9, w, h * .1);
        // macro vignette
        const vg = ctx.createRadialGradient(w / 2, h * .55, Math.min(w, h) * .3, w / 2, h / 2, Math.hypot(w, h) * .6);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        if (full) {
          ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.textAlign = 'left';
          ctx.font = `600 ${Math.max(11, m * .016)}px ui-monospace, Menlo, monospace`;
          ctx.fillText(`MACRO 100mm  f/${(1 + blurK * .2).toFixed(1)}  1:1`, w * .04, h * .12 + 10);
          if (t < 6) { ctx.textAlign = 'center'; ctx.fillText('tap to jump', w / 2, h * .12 + 10); }
        }
      },
    };
  });
}
