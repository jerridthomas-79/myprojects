import { makePreview, TAU, rand, roundRect, clamp } from './kit.js';

const ANIMALS = ['Dolphin', 'Cat', 'Owl'];

function animal(ctx, kind, x, y, s, t, look) {
  ctx.save(); ctx.translate(x, y);
  const type = Math.sin(t * 14) > 0;
  if (kind === 'Dolphin') {
    ctx.fillStyle = '#5B8FB0';
    ctx.beginPath(); ctx.ellipse(0, 0, s * .26, s * .34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#CFE3EE'; ctx.beginPath(); ctx.ellipse(s * .03, s * .08, s * .15, s * .24, 0, 0, TAU); ctx.fill();
    // head + snout
    ctx.fillStyle = '#5B8FB0';
    ctx.beginPath(); ctx.ellipse(0, -s * .36, s * .2, s * .17, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * .17 * look, -s * .32, s * .14, s * .06, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * .06, -s * .5); ctx.lineTo(-s * .16, -s * .62); ctx.lineTo(s * .04, -s * .5); ctx.fill();
    // flippers typing
    ctx.beginPath(); ctx.ellipse(-s * .2, s * .05 + (type ? 0 : s * .02), s * .14, s * .05, -.4, 0, TAU); ctx.ellipse(s * .22, s * .05 + (type ? s * .02 : 0), s * .14, s * .05, .4, 0, TAU); ctx.fill();
  } else if (kind === 'Cat') {
    ctx.fillStyle = '#F2A65A';
    ctx.beginPath(); ctx.ellipse(0, 0, s * .25, s * .32, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * .38, s * .19, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * .18, -s * .46); ctx.lineTo(-s * .14, -s * .64); ctx.lineTo(-s * .03, -s * .54); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * .18, -s * .46); ctx.lineTo(s * .14, -s * .64); ctx.lineTo(s * .03, -s * .54); ctx.fill();
    ctx.strokeStyle = '#C97A34'; ctx.lineWidth = s * .02;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-s * .2, -s * .05 + i * s * .1); ctx.lineTo(-s * .1, -s * .05 + i * s * .1); ctx.stroke(); }
    ctx.fillStyle = '#FFF1E0'; ctx.beginPath(); ctx.ellipse(0, s * .08, s * .12, s * .18, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#F2A65A';
    ctx.beginPath(); ctx.arc(-s * .17, s * .07 + (type ? 0 : s * .02), s * .06, 0, TAU); ctx.arc(s * .17, s * .07 + (type ? s * .02 : 0), s * .06, 0, TAU); ctx.fill();
  } else {
    ctx.fillStyle = '#8A6A4A';
    ctx.beginPath(); ctx.ellipse(0, -s * .1, s * .28, s * .42, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#D9C2A0'; ctx.beginPath(); ctx.ellipse(0, s * .05, s * .16, s * .22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6E5238';
    ctx.beginPath(); ctx.moveTo(-s * .2, -s * .45); ctx.lineTo(-s * .24, -s * .58); ctx.lineTo(-s * .08, -s * .5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * .2, -s * .45); ctx.lineTo(s * .24, -s * .58); ctx.lineTo(s * .08, -s * .5); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * .24, s * .02 + (type ? 0 : s * .02), s * .08, s * .2, .3, 0, TAU); ctx.ellipse(s * .24, s * .02 + (type ? s * .02 : 0), s * .08, s * .2, -.3, 0, TAU); ctx.fill();
  }
  // deadpan eyes (owl gets huge ones)
  const big = kind === 'Owl';
  const er = s * (big ? .085 : .035);
  const ey = kind === 'Owl' ? -s * .3 : -s * .4;
  const blink = (t % 4.1) < .12 ? .1 : 1;
  for (const ex of [-1, 1]) {
    ctx.fillStyle = big ? '#FFF6D6' : '#1B1B1B';
    ctx.beginPath(); ctx.ellipse(ex * s * (big ? .1 : .08) + look * s * .03, ey, er, er * blink, 0, 0, TAU); ctx.fill();
    if (big) { ctx.fillStyle = '#1B1B1B'; ctx.beginPath(); ctx.arc(ex * s * .1 + look * s * .05, ey, er * .45 * blink, 0, TAU); ctx.fill(); }
    // half-lidded: deadpan
    ctx.fillStyle = kind === 'Dolphin' ? '#5B8FB0' : kind === 'Cat' ? '#F2A65A' : '#8A6A4A';
    ctx.fillRect(ex * s * (big ? .1 : .08) + look * s * .03 - er * 1.1, ey - er * 1.1, er * 2.2, er * .9);
  }
  if (kind === 'Owl') { ctx.fillStyle = '#F2B134'; ctx.beginPath(); ctx.moveTo(-s * .03, -s * .22); ctx.lineTo(s * .03, -s * .22); ctx.lineTo(0, -s * .15); ctx.fill(); }
  // tie
  ctx.fillStyle = '#EF476F';
  ctx.beginPath(); ctx.moveTo(-s * .03, -s * .2); ctx.lineTo(s * .03, -s * .2); ctx.lineTo(s * .04, s * .05); ctx.lineTo(0, s * .1); ctx.lineTo(-s * .04, s * .05); ctx.fill();
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let kind = 'Dolphin', workload = .5;
    const controls = S.full ? [
      { type: 'toggle', label: 'Employee', options: ANIMALS, value: kind, onChange: v => { kind = v; } },
      { type: 'range', label: 'Workload', min: .1, max: 1, step: .01, value: workload, onChange: v => { workload = v; } },
    ] : [];
    const papers = [];
    let spawn = 0;
    const r = rand(17);
    return {
      controls,
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px } = st;
        dt = dt || 0;
        // office: walls + fluorescent panels with flicker
        ctx.fillStyle = '#DCE6EA'; ctx.fillRect(0, 0, w, h);
        const flick = Math.random() < .03 ? .6 : 1;
        for (let i = 0; i < 3; i++) {
          const x = w * (.1 + i * .3), y = h * .04;
          ctx.fillStyle = `rgba(240,255,250,${flick})`; ctx.fillRect(x, y, w * .2, h * .035);
          const g = ctx.createLinearGradient(0, y, 0, y + h * .3);
          g.addColorStop(0, `rgba(230,255,245,${.35 * flick})`); g.addColorStop(1, 'rgba(230,255,245,0)');
          ctx.fillStyle = g; ctx.fillRect(x - w * .05, y, w * .3, h * .3);
        }
        const U = full ? Math.min(w * .5, h * .62) : m * .9;
        const cx = w / 2 + px * U * .02, floorY = full ? h * .72 : h * .9;
        // cubicle partitions
        ctx.fillStyle = '#9FB4BE';
        ctx.fillRect(cx - U * .7, floorY - U * .62, U * 1.4, U * .38);
        ctx.fillStyle = '#8AA2AD'; ctx.fillRect(cx - U * .7, floorY - U * .64, U * 1.4, U * .03);
        ctx.fillStyle = 'rgba(255,255,255,.12)';
        for (let i = 0; i < 18; i++) ctx.fillRect(cx - U * .68 + i * U * .078, floorY - U * .6, U * .03, U * .34);
        // full-mode decor: clock + poster
        if (full) {
          const clX = cx - U * .5, clY = floorY - U * .85, cr = U * .07;
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(clX, clY, cr, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#1B1B1B'; ctx.lineWidth = 2; ctx.stroke();
          const sec = t % 60;
          ctx.beginPath(); ctx.moveTo(clX, clY); ctx.lineTo(clX + Math.sin(sec / 60 * TAU) * cr * .8, clY - Math.cos(sec / 60 * TAU) * cr * .8); ctx.stroke();
          ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(clX, clY); ctx.lineTo(clX + cr * .5, clY - cr * .1); ctx.stroke();
          ctx.fillStyle = '#F8F8F8'; ctx.fillRect(cx + U * .32, floorY - U * .95, U * .26, U * .3);
          ctx.fillStyle = '#06D6A0'; ctx.fillRect(cx + U * .32, floorY - U * .95, U * .26, U * .06);
          ctx.fillStyle = '#1B1B1B'; ctx.font = `700 ${U * .022}px -apple-system, Inter, sans-serif`; ctx.textAlign = 'center';
          ctx.fillText('EMPLOYEE OF', cx + U * .45, floorY - U * .86); ctx.fillText('THE MONTH', cx + U * .45, floorY - U * .83);
          ctx.fillStyle = '#118AB2'; ctx.beginPath(); ctx.arc(cx + U * .45, floorY - U * .74, U * .05, 0, TAU); ctx.fill();
        }
        // desk
        const deskY = floorY - U * .3;
        ctx.fillStyle = '#C8D3D8'; ctx.fillRect(cx - U * .62, deskY, U * 1.24, U * .04);
        ctx.fillStyle = '#AAB8BF'; ctx.fillRect(cx - U * .58, deskY + U * .04, U * .05, U * .26); ctx.fillRect(cx + U * .53, deskY + U * .04, U * .05, U * .26);
        // monitor with scrolling spreadsheet
        const mx = cx + U * .02, my = deskY - U * .3, mw = U * .32, mh = U * .22;
        ctx.fillStyle = '#1B1B1B'; ctx.fillRect(mx + mw * .45, deskY - U * .08, mw * .1, U * .08);
        roundRect(ctx, mx, my, mw, mh, 4); ctx.fill();
        ctx.fillStyle = '#F8F8F8'; ctx.fillRect(mx + 4, my + 4, mw - 8, mh - 8);
        ctx.save(); ctx.beginPath(); ctx.rect(mx + 4, my + 4, mw - 8, mh - 8); ctx.clip();
        const rowH = mh * .09, off = (t * rowH * 2 * (.5 + workload)) % rowH;
        for (let i = 0; i < 14; i++) {
          const y = my + 4 + i * rowH - off;
          ctx.fillStyle = i % 2 ? '#E8F4F0' : '#FFFFFF'; ctx.fillRect(mx + 4, y, mw - 8, rowH);
          ctx.fillStyle = '#118AB2'; ctx.fillRect(mx + 8, y + rowH * .3, mw * (.15 + ((i * 37) % 10) / 30), rowH * .35);
          ctx.fillStyle = '#06D6A0'; ctx.fillRect(mx + mw * .6, y + rowH * .3, mw * ((i * 13) % 10) / 40, rowH * .35);
        }
        ctx.restore();
        // keyboard
        ctx.fillStyle = '#3A3F44'; ctx.fillRect(cx - U * .2, deskY - U * .02, U * .22, U * .02);
        // printer
        const prX = cx + U * .38, prY = deskY - U * .12;
        ctx.fillStyle = '#E4E9EC'; roundRect(ctx, prX, prY, U * .2, U * .12, 4); ctx.fill();
        ctx.fillStyle = '#B7C2C8'; ctx.fillRect(prX + U * .02, prY + U * .02, U * .16, U * .015);
        ctx.fillStyle = Math.sin(t * 6) > 0 ? '#06D6A0' : '#0B7A5C'; ctx.beginPath(); ctx.arc(prX + U * .17, prY + U * .08, U * .008, 0, TAU); ctx.fill();
        // paper flying out of the printer
        spawn += dt * (full ? workload * 6 : 2.2);
        while (spawn > 1) {
          spawn -= 1;
          papers.push({ x: prX + U * .1, y: prY + U * .02, vx: (r() - .2) * U * .5, vy: -U * (.5 + r() * .5), rot: 0, vr: (r() - .5) * 8, life: 0 });
        }
        for (const p of papers) {
          p.life += dt; p.vy += U * 1.2 * dt; p.vx *= .99;
          p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(p.life * 6) * U * .002; p.rot += p.vr * dt;
          ctx.save(); ctx.translate(p.x, Math.min(p.y, floorY - U * .01)); ctx.rotate(p.y >= floorY - U * .01 ? 0 : p.rot);
          ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 1;
          ctx.fillRect(-U * .03, -U * .04, U * .06, U * .08); ctx.strokeRect(-U * .03, -U * .04, U * .06, U * .08);
          ctx.fillStyle = 'rgba(17,138,178,.5)'; ctx.fillRect(-U * .02, -U * .025, U * .04, U * .005); ctx.fillRect(-U * .02, -U * .012, U * .03, U * .005);
          ctx.restore();
        }
        while (papers.length > 60 || (papers.length && papers[0].life > 6)) papers.shift();
        // chair + employee
        ctx.fillStyle = '#2F3A40'; roundRect(ctx, cx - U * .28, deskY - U * .2, U * .22, U * .26, U * .03); ctx.fill();
        const look = Math.sin(t * .4) > .85 ? -1.2 : 0; // occasional deadpan look at camera
        animal(ctx, full ? kind : ANIMALS[Math.floor(t / 6) % 3], cx - U * .16, deskY - U * .05, U * .38, t, look);
        ctx.fillStyle = '#2F3A40'; ctx.fillRect(cx - U * .18, deskY + U * .04, U * .03, U * .2);
        // floor
        ctx.fillStyle = '#A9B5BA'; ctx.fillRect(0, floorY, w, h - floorY);
        ctx.fillStyle = 'rgba(0,0,0,.06)';
        for (let x = 0; x < w; x += U * .12) ctx.fillRect(x, floorY, 1, h - floorY);
        // fluorescent green cast
        ctx.fillStyle = 'rgba(6,214,160,.05)'; ctx.fillRect(0, 0, w, h);
        if (full) {
          ctx.fillStyle = 'rgba(27,27,27,.6)'; ctx.textAlign = 'left';
          ctx.font = `600 ${Math.max(11, m * .016)}px ui-monospace, Menlo, monospace`;
          ctx.fillText(`Q3 REPORT  ·  ${Math.floor(t * 40 * workload)} cells filled`, w * .04, h * .12 + 10);
        }
      },
    };
  });
}
