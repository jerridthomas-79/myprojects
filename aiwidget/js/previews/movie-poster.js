import { makePreview, TAU, smooth, drawGrain, rand } from './kit.js';

const GENRES = {
  'Rom-com': { sky: ['#1D1A2F', '#7A3A6A', '#F25C54', '#F7B267'], sun: '#FFE1A8', title: '#FFFFFF', tag: 'SHE CAME FOR COFFEE. SHE STAYED FOR EVERYTHING.' },
  Thriller: { sky: ['#05070D', '#13223A', '#2F4E6F', '#8FA6BF'], sun: '#DDE6F0', title: '#E8EEF5', tag: 'SOME DOORS SHOULD STAY CLOSED.' },
  'Sci-fi': { sky: ['#0A0221', '#3A0CA3', '#7209B7', '#4CC9F0'], sun: '#C8F6FF', title: '#E0FBFF', tag: 'THE FUTURE HAS A LONG MEMORY.' },
};
const FONT = '"Avenir Next Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif';

function condensed(ctx, text, x, y, size, weight, maxW, squeeze = .78) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  let wdt = ctx.measureText(text).width * squeeze;
  let sc = squeeze;
  if (wdt > maxW) { size *= maxW / wdt; ctx.font = `${weight} ${size}px ${FONT}`; wdt = maxW; }
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, 1); ctx.fillText(text, 0, 0); ctx.restore();
  return size;
}

function person(ctx, x, gy, H, dir) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(dir, 1);
  ctx.beginPath();
  ctx.arc(0, -H * .88, H * .075, 0, TAU);
  ctx.moveTo(-H * .09, -H * .78);
  ctx.quadraticCurveTo(-H * .12, -H * .4, -H * .07, 0);
  ctx.lineTo(H * .07, 0);
  ctx.quadraticCurveTo(H * .12, -H * .4, H * .11, -H * .76);
  ctx.quadraticCurveTo(0, -H * .82, -H * .09, -H * .78);
  ctx.fill();
  ctx.restore();
}

function poster(ctx, x, y, pw, ph, t, cfg, px, py) {
  const g = GENRES[cfg.genre];
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, pw, ph); ctx.clip();
  ctx.translate(x, y);
  const sky = ctx.createLinearGradient(0, 0, 0, ph);
  g.sky.forEach((c, i) => sky.addColorStop(i / (g.sky.length - 1) * .8, c));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, pw, ph);
  // sun with glow (far layer)
  const sx = pw * .5 - px * pw * .02, sy = ph * .66 - py * ph * .01;
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, pw * .7);
  glow.addColorStop(0, g.sun); glow.addColorStop(.18, g.sun + '88'); glow.addColorStop(1, g.sun + '00');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, pw, ph);
  ctx.fillStyle = g.sun; ctx.beginPath(); ctx.arc(sx, sy, pw * .13, 0, TAU); ctx.fill();
  // far hills
  ctx.fillStyle = 'rgba(20,14,30,.55)';
  ctx.beginPath(); ctx.moveTo(0, ph);
  for (let i = 0; i <= 20; i++) ctx.lineTo(i / 20 * pw, ph * .72 + Math.sin(i * .9 + 1) * ph * .015 - px * pw * .01);
  ctx.lineTo(pw, ph); ctx.fill();
  // ground + silhouettes (near layer)
  const gy = ph * .78;
  ctx.fillStyle = '#100C18'; ctx.fillRect(0, gy, pw, ph - gy);
  ctx.fillStyle = '#100C18';
  const lean = Math.sin(t * .6) * .01;
  const near = px * pw * .035;
  person(ctx, pw * (.41 + lean) + near, gy + 1, ph * .32, 1);
  person(ctx, pw * (.59 - lean) + near, gy + 1, ph * .3, -1);
  // lens flare drifting across
  const fp = (t * .08) % 1;
  const fx = pw * (-.2 + fp * 1.4), fy = ph * (.2 + fp * .3);
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) {
    const k = i / 4;
    const lx = fx + (sx - fx) * k * 1.6, ly = fy + (sy - fy) * k * 1.6;
    ctx.fillStyle = `rgba(255,230,200,${.12 - i * .015})`;
    ctx.beginPath(); ctx.arc(lx, ly, pw * (.05 - i * .006 + (i % 2) * .03), 0, TAU); ctx.fill();
  }
  const fl = ctx.createRadialGradient(fx, fy, 0, fx, fy, pw * .2);
  fl.addColorStop(0, 'rgba(255,240,220,.55)'); fl.addColorStop(1, 'rgba(255,240,220,0)');
  ctx.fillStyle = fl; ctx.fillRect(0, 0, pw, ph);
  ctx.globalCompositeOperation = 'source-over';

  // tagline (top)
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.font = `600 ${pw * .028}px ${FONT}`;
  const tag = cfg.tagline || g.tag;
  ctx.save(); ctx.translate(pw / 2, ph * .16); ctx.scale(.9, 1); ctx.fillText(tag.toUpperCase().split('').join(' '), 0, 0); ctx.restore();
  // title fades up
  const cyc = cfg.titleT;
  const a = smooth((cyc - .4) / 1.2);
  ctx.globalAlpha = a;
  ctx.fillStyle = g.title;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = pw * .03;
  condensed(ctx, (cfg.title || 'LOVE, MAYBE').toUpperCase(), pw / 2 - px * pw * .012, ph * .34 + (1 - a) * ph * .04, pw * .2, 800, pw * .86);
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
  ctx.globalAlpha = a * .9;
  ctx.font = `500 ${pw * .024}px ${FONT}`;
  ctx.fillText('A  STORY  ABOUT  SECOND  CHANCES', pw / 2, ph * .395);
  ctx.globalAlpha = 1;
  // credits block
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  const cy0 = ph * .86;
  ctx.font = `500 ${pw * .018}px ${FONT}`;
  const lines = ['A NOBODY PICTURES PRODUCTION   IN ASSOCIATION WITH YOUR CAMERA ROLL',
    'STARRING YOU   AND SOMEONE SPECIAL   MUSIC BY THE CITY AT NIGHT',
    'EDITED BY AN ALGORITHM   PRODUCED BY GOOD LIGHTING   DIRECTED BY CHANCE'];
  lines.forEach((l, i) => { ctx.save(); ctx.translate(pw / 2, cy0 + i * pw * .026); ctx.scale(.72, 1); ctx.fillText(l, 0, 0); ctx.restore(); });
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.font = `700 ${pw * .032}px ${FONT}`;
  ctx.save(); ctx.translate(pw / 2, ph * .965); ctx.scale(.85, 1); ctx.fillText('ONLY IN THEATERS 02.14', 0, 0); ctx.restore();
  if (cfg.full) drawGrain(ctx, pw, ph, .07, 'overlay');
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    const cfg = { title: 'Love, Maybe', tagline: '', genre: 'Rom-com', titleT: 0, full: S.full };
    const controls = S.full ? [
      { type: 'text', label: 'Title', value: cfg.title, maxLength: 18, onChange: v => { cfg.title = v; } },
      { type: 'text', label: 'Tagline', value: '', maxLength: 48, onChange: v => { cfg.tagline = v; } },
      { type: 'toggle', label: 'Genre', options: Object.keys(GENRES), value: cfg.genre, onChange: v => { cfg.genre = v; cfg.titleT = 0; } },
    ] : [];
    const r = rand(3);
    const dust = Array.from({ length: 40 }, () => [r(), r(), r()]);
    return {
      controls,
      draw(ctx, t, dt, { w, h, min: m, full, px, py }) {
        cfg.titleT = full ? cfg.titleT + (dt || 0) : t % 7;
        if (!full) { poster(ctx, 0, 0, w, h, t, cfg, 0, 0); return; }
        // theater backdrop: dim spill of the poster colors
        const g = GENRES[cfg.genre];
        const bg = ctx.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.max(w, h) * .7);
        bg.addColorStop(0, g.sky[2] + '66'); bg.addColorStop(.5, g.sky[0]); bg.addColorStop(1, '#050408');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        for (const [x, y, z] of dust) {
          ctx.fillStyle = `rgba(255,240,220,${.05 + z * .12})`;
          ctx.beginPath(); ctx.arc(((x + t * .005 * z) % 1) * w, ((y - t * .01 * z) % 1 + 1) % 1 * h, 1 + z * 1.5, 0, TAU); ctx.fill();
        }
        const ph = Math.min(h * .72, w * .9 * 1.5), pw = ph / 1.5;
        const x = w / 2 - pw / 2, y = h * .44 - ph / 2 + 10;
        // tilt toward pointer (fake 3D)
        ctx.save();
        ctx.translate(w / 2, h * .44);
        ctx.transform(1, py * .02, -px * .02, 1, 0, 0);
        ctx.translate(-w / 2, -h * .44);
        ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
        ctx.fillStyle = '#000'; ctx.fillRect(x, y, pw, ph);
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        poster(ctx, x, y, pw, ph, t, cfg, px, py);
        // glossy sheen that follows the pointer
        const shx = x + pw * (.5 + px * .6);
        const sh = ctx.createLinearGradient(shx - pw * .4, y, shx + pw * .4, y + ph);
        sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.08)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sh; ctx.fillRect(x, y, pw, ph);
        ctx.restore();
      },
    };
  });
}
