// Now Playing Visualizer
// Audio comes from the microphone (Spotify does not let web pages read its audio stream).
// Spotify connection is optional and only used for song info + album-art colours.

(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $('c');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- Settings ----------
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem('viz.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => localStorage.setItem('viz.' + k, JSON.stringify(v)),
    del: (k) => localStorage.removeItem('viz.' + k),
  };
  let gain = store.get('gain', 1.6);
  let showTrack = store.get('showTrack', true);
  $('gain').value = gain;
  $('showTrack').checked = showTrack;
  $('gain').oninput = (e) => { gain = +e.target.value; store.set('gain', gain); };
  $('showTrack').onchange = (e) => { showTrack = e.target.checked; store.set('showTrack', showTrack); updateTrackUI(); };

  // ---------- Colours ----------
  const DEFAULT_PALETTE = [[30, 215, 96], [123, 92, 255], [255, 79, 163]];
  let palette = DEFAULT_PALETTE.map((c) => c.slice());
  let targetPalette = DEFAULT_PALETTE.map((c) => c.slice());
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  function lerpPalette() {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) palette[i][j] += (targetPalette[i][j] - palette[i][j]) * 0.03;
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function paletteAt(t) { // t in 0..1 across the 3 colours
    t = Math.max(0, Math.min(1, t)) * 2;
    return t < 1 ? mix(palette[0], palette[1], t) : mix(palette[1], palette[2], t - 1);
  }

  function rgbToHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hslToRgb([h, s, l]) {
    const f = (n) => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)];
  }
  // Pull 3 vivid colours from an image, brightened so they glow on black.
  function paletteFromImage(img) {
    const s = 48, cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const c = cv.getContext('2d');
    c.drawImage(img, 0, 0, s, s);
    const data = c.getImageData(0, 0, s, s).data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 4) {
      const px = [data[i], data[i + 1], data[i + 2]];
      const [h, sat, l] = rgbToHsl(px);
      if (l < 0.08 || l > 0.95) continue;
      const key = Math.round(h * 18);
      const w = 0.2 + sat * sat * 2;
      const b = buckets.get(key) || { w: 0, h: 0, s: 0, l: 0 };
      b.w += w; b.h += h * w; b.s += sat * w; b.l += l * w;
      buckets.set(key, b);
    }
    let list = [...buckets.values()].map((b) => [b.h / b.w, b.s / b.w, b.l / b.w, b.w]).sort((a, b) => b[3] - a[3]);
    const picked = [];
    for (const c2 of list) {
      if (picked.every((p) => Math.min(Math.abs(p[0] - c2[0]), 1 - Math.abs(p[0] - c2[0])) > 0.07)) picked.push(c2);
      if (picked.length === 3) break;
    }
    if (!picked.length) return null;
    while (picked.length < 3) { const p = picked[picked.length - 1]; picked.push([(p[0] + 0.12) % 1, p[1], p[2]]); }
    return picked.map(([h, sat, l]) => hslToRgb([h, Math.max(0.55, sat), Math.min(0.68, Math.max(0.55, l))]));
  }

  // ---------- Audio ----------
  let analyser = null, freq = null, wave = null, demo = false, audioCtx = null;
  const BANDS = 64;
  const bands = new Float32Array(BANDS);
  let bass = 0, mid = 0, treble = 0, level = 0, beat = 0, bassAvg = 0, lastBeat = 0;

  async function startMic() {
    $('micError').classList.add('hidden');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.72;
      src.connect(analyser);
      freq = new Uint8Array(analyser.frequencyBinCount);
      wave = new Uint8Array(analyser.fftSize);
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      begin();
    } catch (err) {
      $('micError').textContent = 'Could not use the microphone (' + (err.name || err.message) +
        '). Allow microphone access for this site in your browser settings, or try demo mode.';
      $('micError').classList.remove('hidden');
    }
  }

  // Log-spaced bands, 40 Hz – 14 kHz.
  function readAudio(t) {
    if (analyser) {
      analyser.getByteFrequencyData(freq);
      analyser.getByteTimeDomainData(wave);
      const nyq = audioCtx.sampleRate / 2, n = freq.length;
      for (let i = 0; i < BANDS; i++) {
        const f0 = 40 * Math.pow(14000 / 40, i / BANDS), f1 = 40 * Math.pow(14000 / 40, (i + 1) / BANDS);
        let a = Math.floor(f0 / nyq * n), b = Math.max(a + 1, Math.floor(f1 / nyq * n));
        let sum = 0;
        for (let k = a; k < b; k++) sum += freq[k];
        let v = sum / (b - a) / 255;
        v *= 0.75 + i / BANDS * 0.9; // lift the highs a little
        v = Math.min(1, Math.max(0, (v - 0.12) * gain));
        bands[i] += (v - bands[i]) * (v > bands[i] ? 0.6 : 0.18);
      }
    } else { // demo: fake music at ~120 bpm
      const bpm = 120, ph = (t / 1000) * bpm / 60, kick = Math.pow(1 - (ph % 1), 6);
      const snare = Math.pow(1 - ((ph + 0.5) % 1), 10) * ((Math.floor(ph) % 2) ? 1 : 0.3);
      for (let i = 0; i < BANDS; i++) {
        const x = i / BANDS;
        let v = kick * Math.exp(-x * 9) * 1.1 + snare * Math.exp(-Math.pow((x - 0.55) * 4, 2)) * 0.7 +
          (0.25 + 0.2 * Math.sin(t / 700 + i * 0.4)) * (1 - x * 0.6) * (0.6 + 0.4 * Math.sin(t / 2300 + x * 7));
        v = Math.min(1, v * gain / 1.6);
        bands[i] += (v - bands[i]) * 0.4;
      }
      if (!wave) wave = new Uint8Array(1024);
      for (let i = 0; i < wave.length; i++)
        wave[i] = 128 + 60 * (kick + 0.3) * Math.sin(i / 14 + t / 90) * Math.sin(i / 90 + t / 400);
    }
    const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += bands[i]; return s / (b - a); };
    bass = avg(0, 10); mid = avg(10, 36); treble = avg(36, BANDS);
    level = bass * 0.5 + mid * 0.35 + treble * 0.15;
    // Beat: bass jumps clearly above its recent average.
    bassAvg += (bass - bassAvg) * 0.04;
    if (bass > bassAvg * 1.25 + 0.04 && t - lastBeat > 230) { beat = 1; lastBeat = t; onBeat(); }
    beat *= 0.9;
  }

  // ---------- Particles ----------
  const particles = [];
  function onBeat() {
    const n = 6 + Math.floor(bass * 14);
    for (let i = 0; i < n && particles.length < 400; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 4 * (0.5 + bass);
      particles.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: Math.random(), r: 1 + Math.random() * 2.5 });
    }
  }
  function drawParticles(fromRadius) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.life === 1 && fromRadius) { const a = Math.atan2(p.vy, p.vx); p.x += Math.cos(a) * fromRadius; p.y += Math.sin(a) * fromRadius; }
      p.x += p.vx * (1 + treble * 2); p.y += p.vy * (1 + treble * 2); p.life -= 0.012;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.fillStyle = rgb(paletteAt(p.c), p.life);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + p.life), 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- Styles ----------
  let rot = 0;
  const MODES = [
    { name: 'Halo', draw: drawHalo },
    { name: 'Skyline', draw: drawSkyline },
    { name: 'Waves', draw: drawWaves },
    { name: 'Tunnel', draw: drawTunnel },
  ];
  let mode = store.get('mode', 0) % MODES.length;
  $('modeName').textContent = MODES[mode].name;

  function fade(a) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); }
  function bgGlow() {
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, rgb(palette[1], 0.08 + bass * 0.18));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function drawHalo() {
    fade(0.28); bgGlow();
    const cx = W / 2, cy = H / 2, m = Math.min(W, H);
    const r = m * (0.16 + bass * 0.06 + beat * 0.03);
    rot += 0.002 + mid * 0.01;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const N = BANDS * 2;
    for (let i = 0; i < N; i++) {
      const bi = i < BANDS ? i : N - 1 - i; // mirror so it is symmetric
      const v = bands[bi];
      const a = rot + (i / N) * Math.PI * 2;
      const len = 4 + v * m * 0.28;
      const c = paletteAt(bi / BANDS);
      ctx.strokeStyle = rgb(c, 0.85);
      ctx.lineWidth = Math.max(2, (Math.PI * 2 * r / N) * 0.55);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a) * (r + len), cy + Math.sin(a) * (r + len));
      ctx.stroke();
    }
    // core
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.95);
    g.addColorStop(0, rgb(palette[0], 0.5 + beat * 0.5));
    g.addColorStop(1, rgb(palette[2], 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2); ctx.fill();
    drawParticles(r);
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawSkyline() {
    fade(0.35);
    const n = BANDS, gap = 3, bw = (W - gap * (n + 1)) / n, base = H * 0.62;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const v = bands[i], h = 4 + v * H * 0.5, x = gap + i * (bw + gap);
      const c = paletteAt(i / n);
      const g = ctx.createLinearGradient(0, base - h, 0, base);
      g.addColorStop(0, rgb(c, 1)); g.addColorStop(1, rgb(c, 0.25));
      ctx.fillStyle = g;
      ctx.fillRect(x, base - h, bw, h);
      ctx.fillStyle = rgb(c, 0.18); // reflection
      ctx.fillRect(x, base + 4, bw, h * 0.35);
    }
    ctx.fillStyle = rgb(palette[0], 0.15 + beat * 0.5);
    ctx.fillRect(0, base + 1, W, 2);
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawWaves() {
    fade(0.18);
    ctx.globalCompositeOperation = 'lighter';
    const lines = 5, len = wave.length;
    for (let l = 0; l < lines; l++) {
      const off = (l - (lines - 1) / 2) * (H * 0.07) * (1 + bass);
      ctx.strokeStyle = rgb(paletteAt(l / (lines - 1)), 0.6);
      ctx.lineWidth = 2 + beat * 3;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const i = Math.floor((x / W) * (len - 1) * 0.5 + l * 37) % len;
        const y = H / 2 + off + ((wave[i] - 128) / 128) * H * 0.3 * gain * (0.6 + l * 0.15);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  let tunnelZ = 0;
  function drawTunnel() {
    fade(0.3);
    const cx = W / 2, cy = H / 2, m = Math.max(W, H);
    tunnelZ += 0.006 + level * 0.03;
    rot += 0.003 + treble * 0.02;
    ctx.globalCompositeOperation = 'lighter';
    const rings = 14;
    for (let k = 0; k < rings; k++) {
      const z = ((k / rings) + tunnelZ) % 1, r = Math.pow(z, 2.2) * m * 0.75;
      const sides = 6, bi = Math.floor((1 - z) * (BANDS - 1));
      ctx.strokeStyle = rgb(paletteAt(z), Math.min(1, z * 1.6) * (0.4 + bands[bi]));
      ctx.lineWidth = 1 + z * 6 * (0.5 + bass + beat);
      ctx.beginPath();
      for (let s = 0; s <= sides; s++) {
        const a = rot * (k % 2 ? 1 : -1) + s / sides * Math.PI * 2;
        const rr = r * (1 + bands[(s * 9 + bi) % BANDS] * 0.25);
        s === 0 ? ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      ctx.stroke();
    }
    drawParticles(0);
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- Loop ----------
  let running = false;
  function frame(t) {
    readAudio(t);
    lerpPalette();
    MODES[mode].draw();
    tickProgress();
    requestAnimationFrame(frame);
  }

  async function begin() {
    $('start').classList.add('hidden');
    $('controls').classList.remove('hidden');
    poke();
    if (!running) { running = true; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); requestAnimationFrame(frame); }
    keepAwake();
  }

  // Keep the screen on while visualising.
  let wakeLock = null;
  async function keepAwake() {
    try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.onrelease = () => (wakeLock = null); } } catch {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && running) { keepAwake(); if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); }
  });

  // ---------- UI ----------
  let fadeTimer = null;
  function poke() {
    $('controls').classList.remove('faded');
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => $('controls').classList.add('faded'), 3000);
  }
  canvas.addEventListener('pointerdown', () => {
    if (!running) return;
    if ($('controls').classList.contains('faded')) poke(); else nextMode();
  });
  function nextMode() { mode = (mode + 1) % MODES.length; store.set('mode', mode); $('modeName').textContent = MODES[mode].name; particles.length = 0; poke(); }
  $('btnMode').onclick = nextMode;
  $('btnStart').onclick = startMic;
  $('btnDemo').onclick = () => { demo = true; begin(); };
  const fsEl = document.documentElement;
  if (!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen)) $('btnFull').classList.add('hidden');
  $('btnFull').onclick = () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl);
  };
  $('btnSettings').onclick = () => $('settings').classList.remove('hidden');
  $('btnClose').onclick = () => { $('settings').classList.add('hidden'); poke(); };
  window.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowRight') nextMode(); if (e.key === 'f') $('btnFull').click(); });

  // ---------- Spotify (optional, PKCE, no server needed) ----------
  const REDIRECT = location.origin + location.pathname;
  $('redirectUri').textContent = REDIRECT;
  $('clientId').value = store.get('clientId', '');
  const SCOPES = 'user-read-currently-playing user-read-playback-state';

  const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  async function connectSpotify() {
    const clientId = store.get('clientId', '');
    if (!clientId) { $('settings').classList.remove('hidden'); $('clientId').focus(); return; }
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    sessionStorage.setItem('viz.verifier', verifier);
    const p = new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: REDIRECT, scope: SCOPES,
      code_challenge_method: 'S256', code_challenge: challenge });
    location.href = 'https://accounts.spotify.com/authorize?' + p;
  }
  async function tokenRequest(params) {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: store.get('clientId', ''), ...params }),
    });
    if (!res.ok) throw new Error('token ' + res.status);
    const j = await res.json();
    store.set('token', { access: j.access_token, refresh: j.refresh_token || store.get('token', {}).refresh, exp: Date.now() + (j.expires_in - 60) * 1000 });
  }
  async function accessToken() {
    const tk = store.get('token', null);
    if (!tk) return null;
    if (Date.now() < tk.exp) return tk.access;
    try { await tokenRequest({ grant_type: 'refresh_token', refresh_token: tk.refresh }); return store.get('token').access; }
    catch { store.del('token'); setSpState(); return null; }
  }
  async function handleRedirect() {
    const q = new URLSearchParams(location.search);
    if (!q.has('code') && !q.has('error')) return;
    history.replaceState(null, '', REDIRECT);
    if (q.has('error')) { $('spState').textContent = 'Spotify connection cancelled.'; return; }
    try { await tokenRequest({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: REDIRECT, code_verifier: sessionStorage.getItem('viz.verifier') || '' }); }
    catch { $('spState').textContent = 'Spotify sign-in failed. Check the Client ID and Redirect URI in Settings.'; }
  }
  function setSpState() {
    const on = !!store.get('token', null);
    $('spState').textContent = on ? '✓ Spotify connected: song info and album colours are on' : 'Spotify not connected (optional: shows song, artist and album colours)';
    $('btnConnect').textContent = on ? 'Reconnect Spotify' : 'Connect Spotify';
  }

  let track = null, lastArt = '';
  async function pollSpotify() {
    const tok = await accessToken();
    if (tok) {
      try {
        const res = await fetch('https://api.spotify.com/v1/me/player/currently-playing?additional_types=episode', { headers: { Authorization: 'Bearer ' + tok } });
        if (res.status === 200) {
          const j = await res.json(), it = j.item;
          if (it) {
            track = {
              title: it.name,
              artist: it.artists ? it.artists.map((a) => a.name).join(', ') : (it.show ? it.show.name : ''),
              art: ((it.album || it).images || [])[0]?.url || '',
              progress: j.progress_ms, duration: it.duration_ms, playing: j.is_playing, at: performance.now(),
            };
          }
        } else if (res.status === 204) track = null;
        else if (res.status === 401) { store.del('token'); setSpState(); track = null; }
      } catch {}
    } else track = null;
    updateTrackUI();
    setTimeout(pollSpotify, document.visibilityState === 'visible' ? 4000 : 15000);
  }
  function updateTrackUI() {
    const show = showTrack && track;
    $('track').classList.toggle('hidden', !show);
    if (!track) { targetPalette = DEFAULT_PALETTE.map((c) => c.slice()); lastArt = ''; return; }
    $('title').textContent = track.title;
    $('artist').textContent = track.artist;
    if (track.art && track.art !== lastArt) {
      lastArt = track.art;
      $('art').src = track.art;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { try { const p = paletteFromImage(img); if (p) targetPalette = p; } catch {} };
      img.src = track.art;
    }
  }
  function tickProgress() {
    if (!track || !track.duration) return;
    const p = track.progress + (track.playing ? performance.now() - track.at : 0);
    $('progress').style.width = Math.min(100, (p / track.duration) * 100) + '%';
  }

  $('btnConnect').onclick = connectSpotify;
  $('btnSaveConnect').onclick = () => { store.set('clientId', $('clientId').value.trim()); connectSpotify(); };
  $('btnDisconnect').onclick = () => { store.del('token'); track = null; updateTrackUI(); setSpState(); };

  handleRedirect().then(() => { setSpState(); pollSpotify(); });
})();
