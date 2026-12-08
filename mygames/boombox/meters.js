// Meter bridge: two analog VU meters and a 10-band LED EQ.
// Spotify does not let web pages read its audio, so the meters have two sources:
//   'sim' (default): a made-up beat that follows the song's play / pause and position, so it looks alive.
//   'mic': real levels from the microphone (works when the music plays out loud nearby).
window.createMeters = function createMeters({ root, L, A, place, img, el, getPlayback }) {
  const BANDS = L.eq.bars.count;
  const SEGS = 12; // LED segments per band in eq-bar-on.svg

  // ---------- Build ----------
  function makeVU(r) {
    const m = el('div', 'vu', root); place(m, r);
    const face = img(A('meter-vu-face.svg'), 'vu-face', m);
    const n = el('div', 'vu-needle', m); place(n, r.needle, r.w, r.h); img(A('meter-vu-needle.svg'), '', n);
    img(A('meter-vu-glass.svg'), 'vu-glass', m);
    el('span', 'vu-label', m).textContent = r.label;
    return { r, face, n, value: 0 };
  }
  const vuL = makeVU(L.vuLeft), vuR = makeVU(L.vuRight);

  const eq = el('div', 'eq', root); place(eq, L.eq);
  img(A('eq-panel.svg'), 'eq-panel', eq);
  const area = el('div', 'eq-bars', eq); place(area, L.eq.bars, L.eq.w, L.eq.h);
  const bands = [];
  const slot = L.eq.bars.w / BANDS;
  for (let i = 0; i < BANDS; i++) {
    const b = el('div', 'eq-band', area);
    place(b, { x: slot * i + (slot - L.eq.barW) / 2, y: 0, w: L.eq.barW, h: L.eq.bars.h }, L.eq.bars.w, L.eq.bars.h);
    img(A('eq-bar-off.svg'), '', b);
    const on = img(A('eq-bar-on.svg'), 'on', b);
    const peak = img(A('eq-peak.svg'), 'peak', b);
    peak.style.height = (L.eq.peakH / L.eq.bars.h * 100) + '%';
    bands.push({ on, peak, v: 0, pk: 0, hold: 0, shownV: -1, shownP: -1 });
  }

  // ---------- Simulated source ----------
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  let simSeed = '', bpm = 110, ph = [];
  function reseed(seed) {
    simSeed = seed; const h = hash(seed);
    bpm = 84 + (h % 46);
    ph = Array.from({ length: BANDS * 3 + 2 }, (_, i) => ((h >>> (i % 24)) % 628) / 100 + i * 1.7);
  }
  reseed('x');
  const wobble = (i, t, f) => 0.5 + 0.25 * Math.sin(t * f + ph[i]) + 0.25 * Math.sin(t * f * 2.7 + ph[i + BANDS]);
  function simulate(pb, out) {
    if (pb.seed !== simSeed) reseed(pb.seed);
    if (!pb.playing) { out.l = out.r = 0; out.b.fill(0); return; }
    const ms = pb.ms, t = ms / 1000;
    const beat = ms / 60000 * bpm, p = beat % 1;
    const kick = Math.exp(-p * 7);
    const snare = (Math.floor(beat) % 2 === 1) ? Math.exp(-p * 9) : 0;
    const hat = Math.exp(-((beat * 2) % 1) * 12);
    const section = 0.72 + 0.28 * Math.sin(t / 11 + ph[0]) * Math.sin(t / 4.3 + ph[1]);
    for (let i = 0; i < BANDS; i++) {
      const x = i / (BANDS - 1);
      let v = 0.45 * wobble(i, t, 1.3 + i * 0.37);
      v += kick * Math.max(0, 0.95 - x * 2.2);
      v += snare * 0.55 * Math.exp(-Math.pow((x - 0.5) * 3, 2));
      v += hat * 0.45 * Math.max(0, x * 1.4 - 0.5);
      v *= section * (1 - x * 0.18) * 1.75;
      out.b[i] = Math.min(1, v);
    }
    const base = 0.55 + 0.38 * kick + 0.14 * snare;
    out.l = Math.min(1, 1.3 * base * section * (0.92 + 0.08 * wobble(BANDS * 2, t, 3.1)));
    out.r = Math.min(1, 1.3 * base * section * (0.92 + 0.08 * wobble(BANDS * 2 + 1, t, 2.9)));
  }

  // ---------- Microphone source ----------
  let mic = null; // { ctx, an, freq, wave, stream }
  async function startMic() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.6;
    ctx.createMediaStreamSource(stream).connect(an);
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
    mic = { ctx, an, stream, freq: new Uint8Array(an.frequencyBinCount), wave: new Uint8Array(an.fftSize) };
  }
  function stopMic() {
    if (!mic) return;
    mic.stream.getTracks().forEach((t) => t.stop());
    mic.ctx.close().catch(() => {});
    mic = null;
  }
  const CENTRES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  function listen(out) {
    const { an, freq, wave, ctx } = mic;
    an.getByteFrequencyData(freq); an.getByteTimeDomainData(wave);
    const hzPerBin = ctx.sampleRate / 2 / freq.length;
    for (let i = 0; i < BANDS; i++) {
      const lo = CENTRES[i] / 1.41, hi = CENTRES[i] * 1.41;
      let a = Math.max(1, Math.floor(lo / hzPerBin)), b = Math.min(freq.length, Math.max(a + 1, Math.ceil(hi / hzPerBin)));
      let s = 0; for (let k = a; k < b; k++) s = Math.max(s, freq[k]);
      out.b[i] = Math.min(1, Math.max(0, (s / 255 - 0.25) * 1.5));
    }
    let rms = 0; for (let k = 0; k < wave.length; k++) { const d = (wave[k] - 128) / 128; rms += d * d; }
    rms = Math.sqrt(rms / wave.length);
    out.l = Math.min(1, rms * 4.5); out.r = Math.min(1, rms * 4.3 + 0.01);
  }
  document.addEventListener('pointerdown', () => { if (mic && mic.ctx.state === 'suspended') mic.ctx.resume(); });

  // ---------- Animate ----------
  const target = { l: 0, r: 0, b: new Float32Array(BANDS) };
  let last = performance.now();
  function setNeedle(vu, v) {
    const r = vu.r, deg = r.minDeg + (r.maxDeg - r.minDeg) * v;
    vu.n.style.transform = `rotate(${deg.toFixed(2)}deg)`;
  }
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (api.source === 'mic' && mic) listen(target); else simulate(getPlayback(), target);

    // VU ballistics: about 300 ms to settle, like a real VU meter.
    const k = 1 - Math.exp(-dt / 0.09);
    for (const [vu, v] of [[vuL, target.l], [vuR, target.r]]) { vu.value += (v - vu.value) * k; setNeedle(vu, vu.value); }
    const glow = 0.88 + 0.2 * Math.max(vuL.value, vuR.value);
    vuL.face.style.filter = vuR.face.style.filter = `brightness(${glow.toFixed(3)})`;

    // EQ: jump up fast, fall back slowly; peak markers hold, then drop.
    for (let i = 0; i < BANDS; i++) {
      const b = bands[i], v = target.b[i];
      b.v = v > b.v ? b.v + (v - b.v) * 0.7 : Math.max(v, b.v - dt * 1.6);
      if (b.v >= b.pk) { b.pk = b.v; b.hold = 0.7; } else if ((b.hold -= dt) <= 0) b.pk = Math.max(b.v, b.pk - dt * 0.7);
      const lit = Math.ceil(b.v * SEGS - 0.15), pk = Math.ceil(b.pk * SEGS - 0.15);
      if (lit !== b.shownV) { b.shownV = lit; b.on.style.clipPath = `inset(${(100 - lit / SEGS * 100).toFixed(2)}% 0 0 0)`; }
      if (pk !== b.shownP) {
        b.shownP = pk;
        b.peak.style.bottom = (pk / SEGS * 100) + '%';
        b.peak.style.opacity = pk > 0 && pk > lit ? 1 : 0;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const api = {
    source: 'sim',
    // Returns true when the source is now active; throws if the microphone could not be used.
    async setSource(s) {
      if (s === 'mic') { if (!mic) await startMic(); api.source = 'mic'; }
      else { stopMic(); api.source = 'sim'; }
      return true;
    },
  };
  return api;
};
