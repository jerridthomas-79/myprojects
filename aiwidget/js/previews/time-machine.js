import { makePreview, TAU, lerp, smooth, clamp, roundRect, mix } from './kit.js';

const STAGES = [5, 16, 32, 50, 68, 85];
const NAMES = { 5: 'child', 16: 'teen', 32: 'adult', 50: 'midlife', 68: 'elder', 85: 'elder' };

// age in years -> face parameters
function params(age) {
  const k = clamp((age - 5) / 80, 0, 1);
  return {
    headW: lerp(1.08, .92, smooth(k * 2.2)),
    headH: lerp(.96, 1.08, smooth(k * 2)),
    eye: lerp(1.35, .85, smooth(k * 1.6)),
    hair: age < 45 ? '#3E2C22' : mix('#3E2C22', '#E8E8E4', smooth((age - 42) / 35)),
    hairVol: lerp(1, .55, smooth((age - 55) / 30)),
    wrinkle: smooth((age - 40) / 35),
    glasses: smooth((age - 52) / 6),
    jaw: smooth((age - 10) / 18),
    brows: lerp(.6, 1, smooth(k * 3)),
  };
}

function face(ctx, x, y, s, age, blink = 1) {
  const P = params(age);
  const hw = s * .3 * P.headW, hh = s * .36 * P.headH;
  ctx.save(); ctx.translate(x, y);
  // shoulders
  ctx.fillStyle = '#2E4032';
  ctx.beginPath(); ctx.ellipse(0, s * .5, s * .38, s * .2, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#E9C7A8'; ctx.fillRect(-s * .06, hh * .7, s * .12, s * .12);
  // back hair
  ctx.fillStyle = P.hair;
  ctx.beginPath(); ctx.ellipse(0, -hh * .1, hw * 1.12, hh * (0.95 + .1 * P.hairVol), 0, Math.PI * .95, Math.PI * 2.05); ctx.fill();
  // head
  ctx.fillStyle = '#EFCFB2';
  ctx.beginPath();
  ctx.moveTo(-hw, -hh * .2);
  ctx.bezierCurveTo(-hw, hh * (.6 + P.jaw * .1), -hw * .45, hh, 0, hh);
  ctx.bezierCurveTo(hw * .45, hh, hw, hh * (.6 + P.jaw * .1), hw, -hh * .2);
  ctx.bezierCurveTo(hw, -hh * 1.05, -hw, -hh * 1.05, -hw, -hh * .2);
  ctx.fill();
  // ears
  ctx.beginPath(); ctx.ellipse(-hw, hh * .05, s * .04, s * .07, 0, 0, TAU); ctx.ellipse(hw, hh * .05, s * .04, s * .07, 0, 0, TAU); ctx.fill();
  // fringe (thins with age)
  ctx.fillStyle = P.hair;
  ctx.globalAlpha = .4 + .6 * P.hairVol;
  ctx.beginPath(); ctx.ellipse(0, -hh * .72, hw * 1.02, hh * .38 * P.hairVol, 0, Math.PI, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-hw * .35, -hh * .66, hw * .7, hh * .22 * P.hairVol, .2, 0, Math.PI); ctx.fill();
  ctx.globalAlpha = 1;
  // eyes
  const er = s * .028 * P.eye;
  for (const ex of [-1, 1]) {
    ctx.save(); ctx.translate(ex * hw * .4, hh * .02); ctx.scale(1, blink);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, er * 1.6, er * 1.15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2E4032'; ctx.beginPath(); ctx.arc(0, 0, er, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-er * .3, -er * .3, er * .3, 0, TAU); ctx.fill();
    ctx.restore();
    // brows
    ctx.strokeStyle = P.hair; ctx.lineWidth = s * .012 * P.brows; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex * hw * .25, -hh * .16); ctx.quadraticCurveTo(ex * hw * .4, -hh * .22, ex * hw * .56, -hh * .15); ctx.stroke();
  }
  // nose + mouth
  ctx.strokeStyle = 'rgba(120,70,50,.6)'; ctx.lineWidth = s * .008;
  ctx.beginPath(); ctx.moveTo(0, hh * .12); ctx.lineTo(-s * .015, hh * .32); ctx.lineTo(s * .01, hh * .34); ctx.stroke();
  ctx.strokeStyle = '#A0524A'; ctx.lineWidth = s * .012;
  ctx.beginPath(); ctx.arc(0, hh * .42, s * .05, .25, Math.PI - .25); ctx.stroke();
  // wrinkles
  if (P.wrinkle > 0) {
    ctx.strokeStyle = `rgba(140,90,70,${.5 * P.wrinkle})`; ctx.lineWidth = s * .006;
    for (const ex of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(ex * hw * .66, hh * -.02); ctx.lineTo(ex * hw * .78, -hh * .06); ctx.moveTo(ex * hw * .66, hh * .06); ctx.lineTo(ex * hw * .78, hh * .1); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex * hw * .3, hh * .38, s * .06, ex > 0 ? -1 : Math.PI - .6, ex > 0 ? .6 : Math.PI + 1); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-hw * .3, -hh * .45); ctx.quadraticCurveTo(0, -hh * .5, hw * .3, -hh * .45); ctx.stroke();
  }
  // glasses
  if (P.glasses > 0) {
    ctx.globalAlpha = P.glasses;
    ctx.strokeStyle = '#2E4032'; ctx.lineWidth = s * .01;
    for (const ex of [-1, 1]) { roundRect(ctx, ex * hw * .4 - s * .065, -s * .04, s * .13, s * .08, s * .02); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-hw * .4 + s * .065, 0); ctx.lineTo(hw * .4 - s * .065, 0); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let manual = null;
    const controls = S.full ? [
      { type: 'range', label: 'Age', min: 5, max: 85, step: 1, value: 5, onChange: v => { manual = v; } },
    ] : [];
    return {
      controls,
      draw(ctx, t, dt, { w, h, min: m, full, px }) {
        ctx.fillStyle = '#EAF4EA'; ctx.fillRect(0, 0, w, h);
        // auto age: ping-pong 5 -> 85 -> 5, pausing on each stage
        const cyc = (t % 12) / 12;
        const tri = cyc < .5 ? cyc * 2 : 2 - cyc * 2;
        const raw = 5 + tri * 80;
        const near = STAGES.reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a);
        const auto = lerp(raw, near, .55);
        const age = manual ?? auto;
        const blink = (t % 3.3) < .12 ? .15 : 1;
        if (!full) {
          const s = m * .66;
          face(ctx, w / 2, h * .5, s, age, blink);
          // age counter
          ctx.fillStyle = '#2E4032'; ctx.textAlign = 'center';
          ctx.font = `700 ${m * .1}px -apple-system, Inter, sans-serif`;
          ctx.fillText(`${Math.round(age)}`, w / 2, h * .93);
          // stage dots
          STAGES.forEach((a, i) => {
            ctx.fillStyle = Math.abs(a - age) < 6 ? '#7BD389' : 'rgba(46,64,50,.2)';
            ctx.beginPath(); ctx.arc(w / 2 + (i - 2.5) * m * .05, h * .79, m * .012, 0, TAU); ctx.fill();
          });
          return;
        }
        // full: big morph left, labelled grid right (stacked on narrow screens)
        const wide = w > h * 1.1;
        const bigS = wide ? Math.min(w * .32, h * .46) : Math.min(w * .62, h * .3);
        const bx = wide ? w * .3 : w / 2, by = wide ? h * .38 : h * .27;
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, bx - bigS * .62, by - bigS * .62, bigS * 1.24, bigS * 1.24 + bigS * .22, bigS * .06); ctx.fill();
        ctx.save(); roundRect(ctx, bx - bigS * .62, by - bigS * .62, bigS * 1.24, bigS * 1.24, bigS * .06); ctx.clip();
        ctx.fillStyle = '#D5E8D5'; ctx.fillRect(bx - bigS, by - bigS, bigS * 2, bigS * 2);
        face(ctx, bx + px * bigS * .02, by + bigS * .08, bigS, age, blink);
        ctx.restore();
        ctx.fillStyle = '#2E4032'; ctx.textAlign = 'center';
        ctx.font = `700 ${bigS * .11}px -apple-system, Inter, sans-serif`;
        ctx.fillText(`Age ${Math.round(age)}`, bx, by + bigS * .76);
        // grid of stages
        const cols = 3, rows = 2;
        const gx0 = wide ? w * .54 : w * .06, gy0 = wide ? h * .12 : h * .5;
        const gw = wide ? w * .4 : w * .88, gh = wide ? h * .56 : h * .26;
        const cw = gw / cols, ch = gh / rows;
        STAGES.forEach((a, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const x = gx0 + c * cw, y = gy0 + r * ch;
          const on = Math.abs(a - age) < 7;
          ctx.fillStyle = on ? '#FFFFFF' : 'rgba(255,255,255,.55)';
          roundRect(ctx, x + 6, y + 6, cw - 12, ch - 12, 10); ctx.fill();
          if (on) { ctx.strokeStyle = '#7BD389'; ctx.lineWidth = 3; ctx.stroke(); }
          const fs = Math.min(cw, ch) * .7;
          ctx.save(); roundRect(ctx, x + 6, y + 6, cw - 12, ch - 12, 10); ctx.clip();
          face(ctx, x + cw / 2, y + ch * .48, fs, a, 1);
          ctx.restore();
          ctx.fillStyle = '#2E4032'; ctx.font = `600 ${Math.max(11, fs * .09)}px -apple-system, Inter, sans-serif`;
          ctx.textAlign = 'left';
          ctx.fillText(`${a}`, x + 14, y + 6 + Math.max(16, fs * .12));
          ctx.fillStyle = '#A3B18A'; ctx.textAlign = 'right';
          ctx.fillText(NAMES[a], x + cw - 14, y + 6 + Math.max(16, fs * .12));
        });
      },
    };
  });
}
