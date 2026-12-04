import { makePreview, roundRect, TAU } from './kit.js';

const ITEMS = ['mug', 'laptop', 'shoe'];
const pop = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);

function icon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = s * .08;
  ctx.lineJoin = ctx.lineCap = 'round';
  const dark = '#1B2A55';
  switch (kind) {
    case 'mug':
      ctx.fillStyle = '#F4F6FB'; roundRect(ctx, -s * .3, -s * .3, s * .48, s * .6, s * .08); ctx.fill();
      ctx.strokeStyle = '#F4F6FB'; ctx.beginPath(); ctx.arc(s * .2, 0, s * .14, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = '#E8A15B'; ctx.fillRect(-s * .3, -s * .12, s * .48, s * .1);
      break;
    case 'laptop':
      ctx.fillStyle = '#C9D3E8'; roundRect(ctx, -s * .38, -s * .32, s * .76, s * .48, s * .05); ctx.fill();
      ctx.fillStyle = '#FF4D6D'; ctx.fillRect(-s * .32, -s * .26, s * .64, s * .36);
      ctx.fillStyle = '#9AA6C2'; roundRect(ctx, -s * .46, s * .16, s * .92, s * .1, s * .04); ctx.fill();
      break;
    case 'phone':
      ctx.fillStyle = '#1B2A55'; roundRect(ctx, -s * .18, -s * .36, s * .36, s * .72, s * .08); ctx.fill();
      ctx.fillStyle = '#FFD34E'; roundRect(ctx, -s * .13, -s * .29, s * .26, s * .56, s * .04); ctx.fill();
      break;
    case 'dumbbell':
      ctx.fillStyle = dark;
      ctx.fillRect(-s * .3, -s * .04, s * .6, s * .08);
      roundRect(ctx, -s * .42, -s * .2, s * .14, s * .4, s * .04); ctx.fill();
      roundRect(ctx, s * .28, -s * .2, s * .14, s * .4, s * .04); ctx.fill();
      break;
    case 'bottle':
      ctx.fillStyle = '#7BDFF2'; roundRect(ctx, -s * .16, -s * .22, s * .32, s * .58, s * .08); ctx.fill();
      ctx.fillStyle = dark; ctx.fillRect(-s * .08, -s * .36, s * .16, s * .14);
      break;
    case 'shoe':
      ctx.fillStyle = '#FF6B6B';
      ctx.beginPath(); ctx.moveTo(-s * .4, s * .15); ctx.lineTo(-s * .38, -s * .15); ctx.quadraticCurveTo(-s * .1, -s * .2, 0, 0);
      ctx.quadraticCurveTo(s * .3, s * .02, s * .4, s * .15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F4F6FB'; ctx.fillRect(-s * .42, s * .13, s * .84, s * .08);
      break;
    case 'pad':
      ctx.fillStyle = dark; roundRect(ctx, -s * .4, -s * .2, s * .8, s * .4, s * .18); ctx.fill();
      ctx.fillStyle = '#FFD34E'; ctx.beginPath(); ctx.arc(s * .2, -s * .03, s * .06, 0, TAU); ctx.fill();
      ctx.fillStyle = '#F4F6FB'; ctx.fillRect(-s * .26, -s * .03, s * .16, s * .05); ctx.fillRect(-s * .205, -s * .09, s * .05, s * .16);
      break;
    case 'headset':
      ctx.strokeStyle = dark; ctx.beginPath(); ctx.arc(0, 0, s * .3, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#FF6B6B';
      roundRect(ctx, -s * .38, -s * .02, s * .16, s * .26, s * .05); ctx.fill();
      roundRect(ctx, s * .22, -s * .02, s * .16, s * .26, s * .05); ctx.fill();
      break;
    case 'snack':
      ctx.fillStyle = '#FFD34E';
      ctx.beginPath(); ctx.moveTo(-s * .3, -s * .32); ctx.lineTo(s * .3, -s * .32); ctx.lineTo(s * .24, s * .34); ctx.lineTo(-s * .24, s * .34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FF6B6B'; ctx.fillRect(-s * .26, -s * .08, s * .52, s * .14);
      break;
  }
  ctx.restore();
}

function figure(ctx, x, y, s, t) {
  // invented figure: round head, short body, outfit in yellow
  ctx.save();
  ctx.translate(x, y);
  const blink = (t % 3.2) < .12;
  const sway = Math.sin(t * 1.3) * .03;
  ctx.rotate(sway);
  ctx.fillStyle = '#1B2A55';
  roundRect(ctx, -s * .15, s * .18, s * .12, s * .3, s * .05); ctx.fill();
  roundRect(ctx, s * .03, s * .18, s * .12, s * .3, s * .05); ctx.fill();
  ctx.fillStyle = '#FFD166';
  roundRect(ctx, -s * .2, -s * .12, s * .4, s * .36, s * .1); ctx.fill();
  ctx.fillStyle = '#F2C9A0';
  roundRect(ctx, -s * .29, -s * .1, s * .1, s * .28, s * .05); ctx.fill();
  roundRect(ctx, s * .19, -s * .1, s * .1, s * .28, s * .05); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -s * .28, s * .17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A3A2A';
  ctx.beginPath(); ctx.arc(0, -s * .32, s * .175, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#1B2A55';
  if (blink) { ctx.fillRect(-s * .08, -s * .27, s * .05, s * .012); ctx.fillRect(s * .03, -s * .27, s * .05, s * .012); }
  else { ctx.beginPath(); ctx.arc(-s * .055, -s * .265, s * .022, 0, TAU); ctx.arc(s * .055, -s * .265, s * .022, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#1B2A55'; ctx.lineWidth = s * .015; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -s * .22, s * .045, .3, Math.PI - .3); ctx.stroke();
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let name = 'MINI ME';
    const controls = S.full ? [
      { type: 'text', label: 'Name', value: name, maxLength: 12, onChange: v => { name = v.toUpperCase(); } },
    ] : [];
    return {
      controls,
      draw(ctx, t, dt, { w, h, min: m, full }) {
        const bg = ctx.createRadialGradient(w / 2, h * .4, 0, w / 2, h * .4, Math.max(w, h) * .8);
        bg.addColorStop(0, '#4A1F2C'); bg.addColorStop(1, '#141012');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

        const ch = full ? Math.min(h * .66, w * 1.1) : m * .8;
        const cw = ch * .78;
        const cx = w / 2, cy = full ? h * .45 : h * .56;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(t * .7) * .035);
        ctx.translate(-cw / 2, -ch / 2);
        // card
        ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = ch * .06; ctx.shadowOffsetY = ch * .03;
        const card = ctx.createLinearGradient(0, 0, cw, ch);
        card.addColorStop(0, '#FF6F8A'); card.addColorStop(1, '#D62E52');
        ctx.fillStyle = card; roundRect(ctx, 0, 0, cw, ch, ch * .04); ctx.fill();
        ctx.shadowColor = 'transparent';
        // hang tab
        ctx.fillStyle = '#1B1B1B'; roundRect(ctx, cw * .42, ch * .025, cw * .16, ch * .03, ch * .015); ctx.fill();
        // header
        ctx.fillStyle = '#1B1B1B'; ctx.fillRect(0, ch * .08, cw, ch * .16);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFD166';
        let fs = ch * .085;
        ctx.font = `900 ${fs}px -apple-system, "SF Pro Display", Inter, sans-serif`;
        const tw = ctx.measureText(name || ' ').width;
        if (tw > cw * .86) { fs *= cw * .86 / tw; ctx.font = `900 ${fs}px -apple-system, "SF Pro Display", Inter, sans-serif`; }
        ctx.fillText(name, cw / 2, ch * .175);
        ctx.fillStyle = '#FFFFFF'; ctx.font = `700 ${ch * .032}px -apple-system, Inter, sans-serif`;
        ctx.fillText('ACTION  FIGURE', cw / 2, ch * .222);
        // bubble
        const bx = cw * .07, by = ch * .28, bw = cw * .56, bh = ch * .62;
        ctx.fillStyle = 'rgba(27,27,27,.28)'; roundRect(ctx, bx, by, bw, bh, cw * .06); ctx.fill();
        figure(ctx, bx + bw / 2, by + bh * .48, bh * .82, t);
        // accessory slots
        const items = ITEMS;
        const cyc = t % 6;
        const sx = cw * .68, sw = cw * .26, sh = bh / 3 - ch * .015;
        items.forEach((k, i) => {
          const sy = by + i * (sh + ch * .022);
          ctx.fillStyle = 'rgba(27,27,27,.28)'; roundRect(ctx, sx, sy, sw, sh, cw * .04); ctx.fill();
          const sc = pop((cyc - .5 - i * .55) / .45) * (1 - Math.min(1, Math.max(0, (cyc - 5.5) / .3)));
          if (sc > .01) {
            ctx.save(); ctx.translate(sx + sw / 2, sy + sh / 2); ctx.scale(sc, sc);
            icon(ctx, k, 0, 0, Math.min(sw, sh) * .8);
            ctx.restore();
          }
        });
        // plastic: outlines + moving sheen
        ctx.save();
        roundRect(ctx, bx, by, bw, bh, cw * .06);
        items.forEach((k, i) => { const sy = by + i * (sh + ch * .022); ctx.rect(sx, sy, sw, sh); });
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, 0, cw, ch);
        const p = (t % 3.4) / 3.4;
        const shx = -cw * .6 + p * cw * 2.2;
        const sheen = ctx.createLinearGradient(shx, 0, shx + cw * .35, ch * .2);
        sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(.5, 'rgba(255,255,255,.45)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen; ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, ch * .004);
        roundRect(ctx, bx, by, bw, bh, cw * .06); ctx.stroke();
        items.forEach((k, i) => { const sy = by + i * (sh + ch * .022); roundRect(ctx, sx, sy, sw, sh, cw * .04); ctx.stroke(); });
        // footer stripe
        ctx.fillStyle = '#FFD166'; ctx.fillRect(0, ch * .93, cw, ch * .045);
        ctx.fillStyle = '#1B1B1B'; ctx.font = `800 ${ch * .026}px -apple-system, Inter, sans-serif`;
        ctx.fillText('COLLECT YOUR WHOLE CREW', cw / 2, ch * .962);
        ctx.restore();
      },
    };
  });
}
