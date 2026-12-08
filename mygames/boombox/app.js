// Boombox: Spotify playlists as cassette tapes. Drop a tape in the deck to play it on your Spotify app.
// Graphics live in assets/ (see ASSETS.md); their positions live in layout.js.
(() => {
  const L = window.LAYOUT;
  const A = (name) => 'assets/' + name;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const img = (src, cls, parent) => { const i = el('img', cls, parent); i.src = src; i.alt = ''; i.draggable = false; return i; };
  const pct = (r, W, H) => ({ left: (r.x / W * 100) + '%', top: (r.y / H * 100) + '%', width: (r.w / W * 100) + '%', height: (r.h / H * 100) + '%' });
  const place = (e, r, W = L.body.w, H = L.body.h) => Object.assign(e.style, pct(r, W, H));
  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
    del: (k) => localStorage.removeItem(k),
  };

  let toastTimer;
  function toast(msg, ms = 4000) {
    $('toast').textContent = msg; $('toast').classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.add('hidden'), ms);
  }

  // =====================================================================
  // Build the boombox from layout.js
  // =====================================================================
  const bb = $('boombox');
  img(A('boombox-body.svg'), 'fill', bb).style.cssText = 'position:absolute;inset:0';

  for (const side of ['Left', 'Right']) {
    const s = el('div', 'speaker ' + side.toLowerCase(), bb); place(s, L['speaker' + side]); img(A('speaker.svg'), '', s);
  }

  const disp = el('div', 'display', bb); place(disp, L.display);
  img(A('tuner-display.svg'), 'fill', disp);
  const lcd = el('div', 'lcd', disp); place(lcd, L.display.text, L.display.w, L.display.h);
  const line1 = el('div', 'line l1', lcd), line2 = el('div', 'line l2', lcd);
  el('span', '', line1); el('span', '', line2);
  const scale = el('div', 'scale', disp); scale.style.position = 'absolute'; place(scale, L.display.scale, L.display.w, L.display.h);
  const needle = el('div', 'needle', scale); img(A('tuner-needle.svg'), '', needle); needle.style.left = '0%';

  function makeKnob(key, file) {
    const r = L[key], k = el('div', 'knob', bb); place(k, r);
    const i = img(A(file), '', k);
    const lab = el('div', 'ctl-label', bb); place(lab, { x: r.x - 20, y: r.y + r.h + 6, w: r.w + 40, h: 16 }); lab.textContent = r.label;
    return { el: k, img: i, set(v) { i.style.transform = `rotate(${-135 + v * 270}deg)`; } };
  }
  const knobVol = makeKnob('knobVolume', 'knob-volume.svg');
  const knobTune = makeKnob('knobTuning', 'knob-tuning.svg');

  function makeSwitch(key) {
    const r = L[key], b = el('button', 'switch', bb); place(b, r); b.setAttribute('aria-label', r.label);
    const i = img(A('toggle-off.svg'), '', b);
    const lab = el('div', 'ctl-label', bb); place(lab, { x: r.x - 10, y: r.y + r.h + 4, w: r.w + 20, h: 16 }); lab.textContent = r.label;
    return { el: b, set(on) { i.src = A(on ? 'toggle-on.svg' : 'toggle-off.svg'); b.setAttribute('aria-pressed', on); } };
  }
  const swShuffle = makeSwitch('switchShuffle');
  const swRepeat = makeSwitch('switchRepeat');

  const deck = el('div', 'deck', bb); place(deck, L.deck);
  img(A('deck-window.svg'), 'fill', deck);
  const slot = el('div', 'deck-slot', deck);
  place(slot, { x: L.deckTape.x - L.deck.x, y: L.deckTape.y - L.deck.y, w: L.deckTape.w, h: L.deckTape.h }, L.deck.w, L.deck.h);
  img(A('deck-glass.svg'), 'glass', deck);

  const keysBox = el('div', 'keys', bb); place(keysBox, L.keys); keysBox.style.gap = (L.keys.gap / L.keys.w * 100) + '%';
  const keyNames = { prev: 'Previous song', play: 'Play', next: 'Next song', stop: 'Pause', eject: 'Eject' };
  const keys = {};
  for (const k of L.keys.order) {
    const b = el('button', 'key', keysBox); b.setAttribute('aria-label', keyNames[k]);
    img(A('key.svg'), 'base', b); img(A('icon-' + k + '.svg'), 'icon', b);
    keys[k] = b;
  }

  // =====================================================================
  // Cassettes
  // =====================================================================
  const C = L.cassette;
  function makeTape(pl) {
    const t = el('div', 'tape');
    img(A('cassette.svg'), 'shell', t);
    const lab = el('div', 'label', t); place(lab, C.label, C.w, C.h);
    const cover = img(pl.image || A('cover-placeholder.svg'), '', lab);
    cover.onerror = () => { cover.src = A('cover-placeholder.svg'); };
    el('div', 'name', lab).textContent = pl.name;
    for (const r of [C.reelLeft, C.reelRight]) {
      const re = img(A('reel.svg'), 'reel', t); place(re, { x: r.cx - r.r, y: r.cy - r.r, w: r.r * 2, h: r.r * 2 }, C.w, C.h);
    }
    t.dataset.uri = pl.uri;
    return t;
  }

  // Spine-out cassette case for the library crate.
  const SP = L.spine;
  function styleFor(pl) {
    let h = 0; for (const ch of pl.uri) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return window.SPINE_STYLES[h % window.SPINE_STYLES.length];
  }
  function makeSpine(pl) {
    const st = styleFor(pl);
    const s = el('div', 'spine');
    s.title = pl.name + (pl.count !== '' ? ' (' + pl.count + ' songs)' : '');
    const card = el('div', 'card', s); place(card, SP.card, SP.w, SP.h);
    card.style.background = st.band ? `linear-gradient(90deg, ${st.bg} 0 82%, ${st.band} 82% 84%, ${st.bg} 84%)` : st.bg;
    const tx = el('div', 'sp-text', s); place(tx, SP.text, SP.w, SP.h);
    Object.assign(tx.style, { color: st.fg, fontFamily: st.font, fontStyle: st.italic ? 'italic' : 'normal', textTransform: st.upper ? 'uppercase' : 'none' });
    el('span', '', tx).textContent = pl.name;
    const cv = img(pl.image || A('cover-placeholder.svg'), 'sp-cover', s); place(cv, SP.cover, SP.w, SP.h);
    cv.onerror = () => { cv.src = A('cover-placeholder.svg'); };
    img(A('case-spine.svg'), 'sp-case', s);
    return s;
  }

  // =====================================================================
  // Backends: Spotify and a demo
  // =====================================================================
  const REDIRECT = location.origin + location.pathname;
  const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private playlist-read-collaborative';
  const CLIENT_KEY = 'viz.clientId'; // shared with the visualizer page
  const TOKEN_KEY = 'boom.token';
  const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const spotify = {
    async login() {
      const clientId = store.get(CLIENT_KEY, '');
      if (!clientId) { openSettings(); return; }
      const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
      const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
      sessionStorage.setItem('boom.verifier', verifier);
      location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: clientId, response_type: 'code',
        redirect_uri: REDIRECT, scope: SCOPES, code_challenge_method: 'S256', code_challenge: challenge });
    },
    async token(params) {
      const res = await fetch('https://accounts.spotify.com/api/token', { method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ client_id: store.get(CLIENT_KEY, ''), ...params }) });
      if (!res.ok) throw new Error('token ' + res.status);
      const j = await res.json();
      store.set(TOKEN_KEY, { access: j.access_token, refresh: j.refresh_token || store.get(TOKEN_KEY, {}).refresh, exp: Date.now() + (j.expires_in - 60) * 1000 });
    },
    async handleRedirect() {
      const q = new URLSearchParams(location.search);
      if (!q.has('code') && !q.has('error')) return;
      history.replaceState(null, '', REDIRECT);
      if (q.has('error')) { toast('Spotify connection cancelled.'); return; }
      try { await this.token({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: REDIRECT, code_verifier: sessionStorage.getItem('boom.verifier') || '' }); }
      catch { toast('Spotify sign-in failed. Check the Client ID and the Redirect URI in Settings.', 7000); }
    },
    connected: () => !!store.get(TOKEN_KEY, null),
    async access() {
      const tk = store.get(TOKEN_KEY, null);
      if (!tk) return null;
      if (Date.now() < tk.exp) return tk.access;
      try { await this.token({ grant_type: 'refresh_token', refresh_token: tk.refresh }); return store.get(TOKEN_KEY).access; }
      catch { store.del(TOKEN_KEY); return null; }
    },
    async api(method, path, body) {
      const tok = await this.access();
      if (!tok) return { status: 401 };
      const res = await fetch('https://api.spotify.com/v1' + path, { method,
        headers: { Authorization: 'Bearer ' + tok, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined });
      let data = null;
      try { data = await res.json(); } catch {}
      if (res.status === 401) store.del(TOKEN_KEY);
      return { status: res.status, ok: res.ok, data };
    },
    explain(r) {
      const reason = r.data?.error?.reason || r.data?.error?.message || '';
      if (r.status === 403 && /PREMIUM/i.test(reason)) return 'Spotify only allows remote control with a Premium account.';
      if (r.status === 403 && /VOLUME/i.test(reason)) return 'Spotify does not allow volume control on this device (phones usually use their own volume buttons).';
      if (r.status === 404) return 'No Spotify device found. Open Spotify on your phone, play anything for a second, then try again.';
      if (r.status === 401) return 'Spotify sign-in expired. Tap Connect again.';
      return 'Spotify said no (' + r.status + (reason ? ': ' + reason : '') + ').';
    },
    // Run a player command; if no device is active, wake one up and retry.
    async cmd(method, path, body) {
      let r = await this.api(method, path, body);
      if (r.status === 404) {
        const id = await this.pickDevice();
        if (!id) { toast(this.explain(r), 6000); return false; }
        r = await this.api(method, path + (path.includes('?') ? '&' : '?') + 'device_id=' + id, body);
      }
      if (!r.ok && r.status !== 202) { toast(this.explain(r), 6000); return false; }
      return true;
    },
    async pickDevice() {
      const r = await this.api('GET', '/me/player/devices');
      const list = r.data?.devices || [];
      const d = list.find((x) => x.is_active) || list.find((x) => x.type === 'Smartphone') || list[0];
      return d ? d.id : null;
    },
    async playlists() {
      const out = [];
      let url = '/me/playlists?limit=50';
      while (url && out.length < 500) {
        const r = await this.api('GET', url);
        if (!r.ok) break;
        for (const p of r.data.items || []) {
          if (!p) continue;
          out.push({ name: p.name, uri: p.uri, image: p.images?.[0]?.url || '', count: (p.tracks || p.items)?.total ?? '' });
        }
        url = r.data.next ? r.data.next.replace('https://api.spotify.com/v1', '') : null;
      }
      return out;
    },
    async me() { const r = await this.api('GET', '/me'); return r.ok ? r.data : null; },
    async state() {
      const r = await this.api('GET', '/me/player?additional_types=episode');
      if (r.status !== 200 || !r.data) return null;
      const j = r.data, it = j.item;
      return {
        playing: j.is_playing, progress: j.progress_ms || 0, volume: j.device?.volume_percent ?? null,
        shuffle: j.shuffle_state, repeat: j.repeat_state !== 'off', contextUri: j.context?.uri || null, device: j.device?.name || '',
        track: it ? { title: it.name, artist: it.artists ? it.artists.map((a) => a.name).join(', ') : (it.show?.name || ''),
          album: it.album?.name || '', image: (it.album || it).images?.[0]?.url || '', duration: it.duration_ms } : null,
      };
    },
    play: (pl) => spotify.cmd('PUT', '/me/player/play', { context_uri: pl.uri }),
    resume: () => spotify.cmd('PUT', '/me/player/play'),
    pause: () => spotify.cmd('PUT', '/me/player/pause'),
    next: () => spotify.cmd('POST', '/me/player/next'),
    prev: () => spotify.cmd('POST', '/me/player/previous'),
    volume: (v) => spotify.cmd('PUT', '/me/player/volume?volume_percent=' + Math.round(v)),
    seek: (ms) => spotify.cmd('PUT', '/me/player/seek?position_ms=' + Math.round(ms)),
    shuffle: (on) => spotify.cmd('PUT', '/me/player/shuffle?state=' + on),
    repeat: (on) => spotify.cmd('PUT', '/me/player/repeat?state=' + (on ? 'context' : 'off')),
  };

  // Demo: made-up tapes and a pretend player, so the page can be tried without Spotify.
  const demo = (() => {
    const names = ['Summer Cruise', 'Late Night Drive', 'Gym Bangers', 'Sunday Morning', 'Old School Hip Hop', '80s Mixtape',
      'Chill Beats', 'Road Trip', 'Party Starters', 'Rainy Day Jazz', 'Throwbacks', 'Focus Flow'];
    const pls = names.map((n, i) => ({ name: n, uri: 'demo:' + i, image: '', count: 12 + i * 3 }));
    let s = { playing: false, progress: 0, volume: 60, shuffle: false, repeat: false, contextUri: null, device: 'Demo', track: null, idx: 0, at: 0 };
    const track = (pl, i) => ({ title: 'Track ' + (i + 1) + ' from ' + pl.name, artist: 'Demo Artist ' + ((i % 4) + 1), album: pl.name, image: '', duration: 150000 + i * 7000 });
    const now = () => { if (s.playing) { s.progress += Date.now() - s.at; } s.at = Date.now(); if (s.track && s.progress > s.track.duration) step(1); };
    const step = (d) => { const pl = pls.find((p) => p.uri === s.contextUri); if (!pl) return; s.idx = Math.max(0, s.idx + d); s.track = track(pl, s.idx); s.progress = 0; };
    return {
      connected: () => true,
      playlists: async () => pls,
      me: async () => ({ display_name: 'Demo' }),
      state: async () => { now(); return { ...s }; },
      play: async (pl) => { now(); s.contextUri = pl.uri; s.idx = 0; s.track = track(pl, 0); s.progress = 0; s.playing = true; return true; },
      resume: async () => { now(); if (s.track) s.playing = true; return true; },
      pause: async () => { now(); s.playing = false; return true; },
      next: async () => { now(); step(1); return true; },
      prev: async () => { now(); if (s.progress > 3000) s.progress = 0; else step(-1); return true; },
      volume: async (v) => { s.volume = v; return true; },
      seek: async (ms) => { now(); s.progress = ms; return true; },
      shuffle: async (on) => { s.shuffle = on; return true; },
      repeat: async (on) => { s.repeat = on; return true; },
    };
  })();

  let backend = null;

  // =====================================================================
  // State + rendering
  // =====================================================================
  let playlists = [];
  let player = null, playerAt = 0;
  let deckTape = null;      // playlist currently in the deck
  let ejectedUri = null;    // don't auto-insert a tape the user just ejected
  let busyKnob = null;      // knob being turned (ignore incoming state for it)

  function renderShelf() {
    const shelf = $('shelf');
    shelf.textContent = '';
    $('count').textContent = playlists.length ? '(' + playlists.length + ')' : '';
    for (const pl of playlists) {
      const t = makeSpine(pl); shelf.appendChild(t);
      if (deckTape && deckTape.uri === pl.uri) t.classList.add('empty');
      bindDrag(t, pl);
    }
  }

  function renderDeck(anim) {
    slot.textContent = '';
    if (deckTape) {
      const t = makeTape(deckTape); t.style.width = '100%'; t.style.cursor = 'default';
      if (anim) t.classList.add('inserting');
      slot.appendChild(t);
    }
    [...$('shelf').children].forEach((s, i) => s.classList.toggle('empty', !!deckTape && playlists[i]?.uri === deckTape.uri));
  }

  function setLine(line, text) {
    const span = line.firstChild;
    if (span.textContent === text) return;
    span.textContent = text;
    line.classList.remove('scroll');
    requestAnimationFrame(() => {
      const over = span.scrollWidth - line.clientWidth;
      if (over > 2) {
        line.style.setProperty('--dist', -(span.scrollWidth) + 'px');
        line.style.setProperty('--dur', Math.max(6, span.scrollWidth / 30) + 's');
        line.classList.add('scroll');
      }
    });
  }

  function progressNow() {
    if (!player) return 0;
    return player.progress + (player.playing ? Date.now() - playerAt : 0);
  }

  function renderPlayer() {
    bb.classList.toggle('playing', !!(player && player.playing && deckTape));
    keys.play.classList.toggle('latched', !!(player && player.playing));
    if (!backend) { setLine(line1, 'NO SIGNAL'); setLine(line2, 'CONNECT SPOTIFY'); needle.style.left = '0%'; return; }
    if (busyKnob === 'tune' && player?.track) {
      setLine(line1, 'TUNING');
      setLine(line2, fmt(tuneValue * player.track.duration) + ' / ' + fmt(player.track.duration));
      needle.style.left = (tuneValue * 100) + '%';
      return;
    }
    if (player && player.track && deckTape) {
      setLine(line1, player.track.artist || player.device);
      setLine(line2, player.track.title);
      const f = Math.min(1, progressNow() / (player.track.duration || 1));
      needle.style.left = (f * 100) + '%';
      if (busyKnob !== 'tune') knobTune.set(f);
    } else {
      setLine(line1, deckTape ? 'PRESS PLAY' : 'NO TAPE');
      setLine(line2, deckTape ? deckTape.name : 'PULL A TAPE FROM THE LIBRARY');
      needle.style.left = '0%';
    }
    if (player && player.volume != null && busyKnob !== 'vol') knobVol.set(player.volume / 100);
    swShuffle.set(!!player?.shuffle);
    swRepeat.set(!!player?.repeat);
  }

  let pollTimer;
  async function poll() {
    clearTimeout(pollTimer);
    if (backend) {
      const s = await backend.state().catch(() => null);
      player = s; playerAt = Date.now();
      // Keep the deck in step with what Spotify is playing.
      if (s && s.contextUri && s.contextUri !== ejectedUri) {
        const pl = playlists.find((p) => p.uri === s.contextUri);
        if (pl && (!deckTape || deckTape.uri !== pl.uri)) { deckTape = pl; renderDeck(true); }
        if (!pl && s.track && (!deckTape || deckTape.uri !== s.contextUri) && s.playing) {
          deckTape = { name: s.track.album || 'Mystery tape', uri: s.contextUri, image: s.track.image }; renderDeck(true);
        }
      }
      if (backend === spotify && !spotify.connected()) setBackend(null);
    }
    renderPlayer();
    pollTimer = setTimeout(poll, document.visibilityState === 'visible' ? 3000 : 15000);
  }
  const pollSoon = () => { clearTimeout(pollTimer); pollTimer = setTimeout(poll, 600); };
  setInterval(() => { if (player?.playing && !busyKnob) renderPlayer(); }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') poll(); });

  // =====================================================================
  // Actions
  // =====================================================================
  async function insert(pl) {
    ejectedUri = null;
    deckTape = pl; renderDeck(true);
    if (await backend.play(pl)) { player = { ...(player || {}), playing: true }; renderPlayer(); }
    pollSoon();
  }

  function eject() {
    if (!deckTape) return;
    const t = slot.firstChild;
    ejectedUri = deckTape.uri;
    if (player?.playing) backend.pause().then(pollSoon);
    const done = () => { deckTape = null; renderDeck(); renderPlayer(); };
    if (t) { t.classList.add('ejecting'); setTimeout(done, 420); } else done();
  }

  async function press(k) {
    if (!backend) { $('welcome').classList.remove('hidden'); return; }
    if (k === 'eject') return eject();
    if (k === 'play') {
      if (!deckTape) { toast('Put a tape in first: drag one from the library into the deck.'); return; }
      if (player?.contextUri === deckTape.uri && player?.track) await backend.resume(); else await backend.play(deckTape);
    }
    if (k === 'stop') await backend.pause();
    if (k === 'next') await backend.next();
    if (k === 'prev') await backend.prev();
    pollSoon();
  }
  for (const k in keys) keys[k].onclick = () => press(k);

  swShuffle.el.onclick = async () => { if (!backend) return; const on = !player?.shuffle; swShuffle.set(on); if (player) player.shuffle = on; await backend.shuffle(on); pollSoon(); };
  swRepeat.el.onclick = async () => { if (!backend) return; const on = !player?.repeat; swRepeat.set(on); if (player) player.repeat = on; await backend.repeat(on); pollSoon(); };

  // Knobs: drag up/right to turn clockwise, down/left to turn back. Mouse wheel works too.
  let volValue = 0.6, tuneValue = 0;
  function bindKnob(knob, name, onTurn, onRelease) {
    let last = null;
    const k = knob.el;
    k.addEventListener('pointerdown', (e) => {
      if (!backend) return;
      k.setPointerCapture(e.pointerId); last = { x: e.clientX, y: e.clientY }; busyKnob = name;
      if (name === 'tune') tuneValue = player?.track ? progressNow() / player.track.duration : 0;
      if (name === 'vol') volValue = player?.volume != null ? player.volume / 100 : volValue;
    });
    k.addEventListener('pointermove', (e) => {
      if (!last) return;
      const d = ((e.clientX - last.x) - (e.clientY - last.y)) / 160;
      last = { x: e.clientX, y: e.clientY };
      onTurn(d);
    });
    const end = () => { if (!last) return; last = null; onRelease(); setTimeout(() => { busyKnob = null; }, 1200); };
    k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
    k.addEventListener('wheel', (e) => { if (!backend) return; e.preventDefault(); busyKnob = name;
      if (name === 'tune') tuneValue = player?.track ? progressNow() / player.track.duration : 0;
      onTurn(-e.deltaY / 800); clearTimeout(k._w); k._w = setTimeout(() => { onRelease(); setTimeout(() => { busyKnob = null; }, 1200); }, 400); }, { passive: false });
  }
  bindKnob(knobVol, 'vol', (d) => { volValue = Math.min(1, Math.max(0, volValue + d)); knobVol.set(volValue); },
    async () => { if (player) player.volume = Math.round(volValue * 100); await backend.volume(volValue * 100); pollSoon(); });
  bindKnob(knobTune, 'tune', (d) => { if (!player?.track) return; tuneValue = Math.min(1, Math.max(0, tuneValue + d * 0.5)); knobTune.set(tuneValue); renderPlayer(); },
    async () => { if (!player?.track) return; const ms = tuneValue * player.track.duration; player.progress = ms; playerAt = Date.now(); await backend.seek(ms); pollSoon(); });

  // =====================================================================
  // Drag a tape from the shelf into the deck (tap also works)
  // =====================================================================
  let drag = null;
  document.addEventListener('touchmove', (e) => { if (drag && drag.active) e.preventDefault(); }, { passive: false });

  function bindDrag(t, pl) {
    t.addEventListener('pointerdown', (e) => {
      if (!backend || drag) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      drag = { t, pl, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, active: false, id: e.pointerId };
      t.classList.add('lifted');
      // Touch: hold briefly to pick up (so the shelf can still scroll). Mouse: pick up on first move.
      if (e.pointerType !== 'mouse') drag.timer = setTimeout(() => startDrag(), 220);
    });
  }
  function startDrag() {
    if (!drag || drag.active) return;
    drag.active = true;
    const r = tapeRectFrom(drag.t);
    const f = makeTape(drag.pl); f.classList.add('floating');
    Object.assign(f.style, { width: r.width + 'px', left: (drag.x - r.width / 2) + 'px', top: (drag.y - r.height / 2) + 'px' });
    drag.f = f; drag.dx = r.width / 2; drag.dy = r.height / 2;
    document.body.appendChild(f);
    drag.t.classList.add('empty');
    if (navigator.vibrate) navigator.vibrate(15);
  }
  const overDeck = (x, y) => { const r = deck.getBoundingClientRect(), m = 30; return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX; drag.y = e.clientY;
    const moved = Math.hypot(drag.x - drag.x0, drag.y - drag.y0);
    if (!drag.active) {
      if (moved > 10) { if (e.pointerType === 'mouse') startDrag(); else { cancelDrag(); return; } } else return;
    }
    drag.f.style.left = (drag.x - drag.dx) + 'px'; drag.f.style.top = (drag.y - drag.dy) + 'px';
    deck.classList.toggle('over', overDeck(drag.x, drag.y));
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    clearTimeout(d.timer);
    deck.classList.remove('over');
    if (!d.active) { d.t.classList.remove('lifted'); drag = null; flyIn(d.t, d.pl); return; } // a tap
    if (overDeck(d.x, d.y)) {
      flyTo(d.f, slot.getBoundingClientRect(), () => { d.f.remove(); d.t.classList.remove('lifted'); insert(d.pl); });
    } else { // back into its case
      d.f.classList.add('shrink');
      flyTo(d.f, tapeRectFrom(d.t, 0.3), () => { d.f.remove(); d.t.classList.remove('lifted', 'empty'); });
    }
    drag = null;
  });
  window.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id && !drag.active) cancelDrag(); });
  function cancelDrag() { clearTimeout(drag.timer); drag.t.classList.remove('lifted'); if (drag.f) { drag.f.remove(); drag.t.classList.remove('empty'); } drag = null; }
  // A cassette-sized rectangle centred on a spine (the tape "comes out" of its case).
  function tapeRectFrom(spine, scale = 1) {
    const r = spine.getBoundingClientRect();
    const w = Math.min(200, Math.max(130, r.width * 0.8)) * scale, h = w * L.cassette.h / L.cassette.w;
    return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h };
  }

  function flyTo(f, rect, done) {
    f.classList.add('fly');
    Object.assign(f.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px' });
    setTimeout(done, 260);
  }
  // Tap on a tape: it flies from the shelf into the deck.
  function flyIn(t, pl) {
    const r = tapeRectFrom(t, 0.6);
    const f = makeTape(pl); f.classList.add('floating');
    Object.assign(f.style, { width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' });
    document.body.appendChild(f);
    t.classList.add('empty');
    bb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    requestAnimationFrame(() => requestAnimationFrame(() => flyTo(f, slot.getBoundingClientRect(), () => { f.remove(); insert(pl); })));
  }

  // =====================================================================
  // Connecting, settings
  // =====================================================================
  async function setBackend(b) {
    backend = b;
    $('welcome').classList.add('hidden');
    const acc = $('account');
    acc.textContent = '';
    if (!b) {
      playlists = []; deckTape = null; player = null; renderShelf(); renderDeck(); renderPlayer();
      const c = el('button', 'pill', acc); c.textContent = 'Connect Spotify'; c.onclick = () => spotify.login();
      return;
    }
    const me = await b.me().catch(() => null);
    el('span', '', acc).textContent = b === demo ? 'Demo tapes' : (me?.display_name ? '♪ ' + me.display_name : 'Connected');
    if (b === demo) { const c = el('button', 'pill', acc); c.textContent = 'Connect Spotify'; c.onclick = () => spotify.login(); }
    playlists = await b.playlists().catch(() => []);
    if (b === spotify && !playlists.length) toast('No playlists found on this Spotify account.');
    renderShelf(); renderDeck();
    poll();
  }

  function openSettings() {
    $('redirectUri').textContent = REDIRECT;
    $('clientId').value = store.get(CLIENT_KEY, '');
    $('settings').classList.remove('hidden');
  }
  $('btnSettings').onclick = openSettings;
  $('btnClose').onclick = () => $('settings').classList.add('hidden');
  $('btnSaveConnect').onclick = () => { store.set(CLIENT_KEY, $('clientId').value.trim()); spotify.login(); };
  $('btnDisconnect').onclick = () => { store.del(TOKEN_KEY); $('settings').classList.add('hidden'); setBackend(null); };
  $('btnConnect').onclick = () => spotify.login();
  $('btnDemo').onclick = () => setBackend(demo);

  (async () => {
    await spotify.handleRedirect();
    if (spotify.connected()) setBackend(spotify);
    else if (new URLSearchParams(location.search).has('demo')) setBackend(demo);
    else { await setBackend(null); $('welcome').classList.remove('hidden'); }
  })();
})();
