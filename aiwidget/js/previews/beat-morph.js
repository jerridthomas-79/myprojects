import { makePreview, TAU, hsl } from './kit.js';

const BPM = 120, BEAT = 60 / BPM;
const COLS = ['#B5179E', '#7209B7', '#F72585', '#4CC9F0'];

// Tiny synth: kick on every beat, hats on off-beats, a bass line per bar.
function makeAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ac = new AC();
  const out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
  const noise = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const start = ac.currentTime + .1;
  let next = 0;
  const BASS = [55, 55, 65.4, 49];
  const kick = tm => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, tm); o.frequency.exponentialRampToValueAtTime(40, tm + .12);
    g.gain.setValueAtTime(.9, tm); g.gain.exponentialRampToValueAtTime(.001, tm + .3);
    o.connect(g).connect(out); o.start(tm); o.stop(tm + .32);
  };
  const hat = tm => {
    const s = ac.createBufferSource(); s.buffer = noise;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ac.createGain(); g.gain.setValueAtTime(.25, tm); g.gain.exponentialRampToValueAtTime(.001, tm + .05);
    s.connect(f).connect(g).connect(out); s.start(tm); s.stop(tm + .06);
  };
  const bass = (tm, hz) => {
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = hz;
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, tm); f.frequency.exponentialRampToValueAtTime(200, tm + .25);
    g.gain.setValueAtTime(.0001, tm); g.gain.exponentialRampToValueAtTime(.22, tm + .01); g.gain.exponentialRampToValueAtTime(.001, tm + .24);
    o.connect(f).connect(g).connect(out); o.start(tm); o.stop(tm + .26);
  };
  const timer = setInterval(() => {
    while (start + next * BEAT / 2 < ac.currentTime + .12) {
      const tm = start + next * BEAT / 2;
      if (next % 2 === 0) { kick(tm); bass(tm, BASS[Math.floor(next / 8) % 4]); } else hat(tm);
      next++;
    }
  }, 25);
  return {
    time: () => ac.currentTime - start,
    close() { clearInterval(timer); ac.close(); },
  };
}

export function create(canvas, opts) {
  return makePreview(canvas, opts, S => {
    let audio = null, drop = 0;
    const controls = S.full ? [
      { type: 'button', label: '🔇 Tap to unmute', onClick: () => {
        if (audio) { audio.close(); audio = null; return '🔇 Tap to unmute'; }
        audio = makeAudio();
        return audio ? '🔊 Mute' : 'No audio support';
      } },
    ] : [];
    if (S.full) S.on(canvas, 'pointerdown', () => { drop = 1; });
    const hist = new Array(48).fill(0);
    return {
      controls,
      destroy() { if (audio) audio.close(); audio = null; },
      draw(ctx, t, dt, st) {
        const { w, h, min: m, full, px, py } = st;
        const bt = audio ? Math.max(0, audio.time()) : t;
        const beatPos = bt / BEAT;
        const beat = Math.floor(beatPos), ph = beatPos - beat;
        const pulse = Math.exp(-ph * 6);
        const bar = Math.floor(beat / 4);
        const down = beat % 4 === 0 ? Math.exp(-ph * 4) : 0;
        drop = Math.max(0, drop - (dt || 0) * 1.5);
        const hue = 250 + (bar * 47 % 110) + Math.sin(bt * .5) * 8; // stays in the violet-magenta-blue range
        // strobing gradient background
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, hsl(hue, 70, 8 + down * 10 + drop * 15));
        bg.addColorStop(1, hsl(hue + 40, 80, 14 + pulse * 8 + drop * 20));
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        const cx = w / 2 + px * m * .04, cy = (full ? h * .45 : h * .55) + py * m * .03;
        const R = (full ? Math.min(w, h * .9) * .22 : m * .27) * (1 + pulse * .12 + drop * .25);
        // beat rings
        for (let k = 0; k < 4; k++) {
          const age = ph + k;
          const rr = R * (1 + age * .55);
          ctx.strokeStyle = hsl(hue + k * 30, 90, 65, Math.max(0, .5 - age * .13));
          ctx.lineWidth = Math.max(1, m * .006 * (1 - age * .2));
          ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
        }
        // morphing blob, layered glow
        const blob = (scale, alpha, col, rot) => {
          ctx.beginPath();
          for (let i = 0; i <= 90; i++) {
            const a = i / 90 * TAU;
            const n = Math.sin(a * 3 + bt * 1.7 + rot) * .12 + Math.sin(a * 5 - bt * 2.3) * .07 * (1 + pulse) + Math.sin(a * 2 + bt * .9) * .08 + Math.sin(a * 7 + bt * 3) * .03 * down;
            const r = R * scale * (1 + n);
            const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.closePath();
          ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
        };
        ctx.globalCompositeOperation = 'lighter';
        const c1 = COLS[bar % 4], c2 = COLS[(bar + 1) % 4], c3 = COLS[(bar + 2) % 4];
        blob(1.35, .18, c1, 0);
        blob(1.12, .35, c2, 1.5);
        const g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, 0, cx, cy, R * 1.1);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(.25, c3); g.addColorStop(1, c1);
        blob(1, .9, g, 3);
        ctx.globalCompositeOperation = 'source-over';
        // strobe flash
        if (down > .6 || drop > .5) { ctx.fillStyle = `rgba(255,255,255,${Math.max(down - .6, drop - .5) * .3})`; ctx.fillRect(0, 0, w, h); }
        // spectrum bars (full)
        if (full) {
          hist.shift(); hist.push(pulse * .7 + Math.random() * .3 * (.5 + pulse));
          const bw = w / hist.length, base = h * .74;
          hist.forEach((v, i) => {
            const bh = v * h * .12 * (0.4 + Math.sin(i / hist.length * Math.PI) * .6);
            ctx.fillStyle = hsl(hue + i * 4, 90, 60, .55);
            ctx.fillRect(i * bw + 1, base - bh, bw - 2, bh);
          });
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'left';
          ctx.font = `700 ${Math.max(12, m * .02)}px ui-monospace, Menlo, monospace`;
          ctx.fillText(`${BPM} BPM   BAR ${bar % 16 + 1}   BEAT ${beat % 4 + 1}/4`, w * .04, h * .12 + 10);
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = i === beat % 4 ? '#FFFFFF' : 'rgba(255,255,255,.25)';
            ctx.beginPath(); ctx.arc(w * .04 + 8 + i * 18, h * .12 + 30, 5, 0, TAU); ctx.fill();
          }
        }
      },
    };
  });
}
