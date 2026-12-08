// Shared Spotify sign-in for every page in mygames.
// One Client ID, one sign-in and one Redirect URI (the /spotify/ page) for all pages.
// Everything is kept in this browser's localStorage, which all mygames pages share.
//
// Use on a page:
//   <script src="../spotify/spotify.js"></script>
//   MyGamesSpotify.connected()            -> true / false
//   MyGamesSpotify.login()                -> goes to Spotify, then comes back to this page
//   MyGamesSpotify.api('GET', '/me')      -> { status, ok, data }
//   MyGamesSpotify.onChange(fn)           -> called when sign-in changes (also from other tabs)
(() => {
  const SCRIPT = document.currentScript ? document.currentScript.src : location.href;
  const BASE = new URL('./', SCRIPT).href;            // .../mygames/spotify/
  const REDIRECT = BASE;                              // the Redirect URI to add in the Spotify dashboard
  const ACCOUNT_PAGE = BASE;

  const KEY = {
    clientId: 'mygames.spotify.clientId',
    token: 'mygames.spotify.token',
    returnTo: 'mygames.spotify.returnTo',
    verifier: 'mygames.spotify.verifier',
  };
  // Every scope any mygames page needs, so one sign-in covers them all.
  const SCOPES = [
    'user-read-currently-playing', 'user-read-playback-state', 'user-modify-playback-state',
    'playlist-read-private', 'playlist-read-collaborative',
  ];

  const get = (k, d = null) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const del = (k) => localStorage.removeItem(k);

  // Bring over the Client ID and sign-in saved by older versions of the visualizer and boombox.
  (function migrate() {
    if (!get(KEY.clientId)) { const old = get('viz.clientId'); if (old) set(KEY.clientId, old); }
    if (!get(KEY.token)) {
      const boom = get('boom.token'); // boombox asked for every scope, so its sign-in still works everywhere
      if (boom && boom.refresh) set(KEY.token, { ...boom, scope: SCOPES.join(' ') });
    }
    ['viz.token', 'boom.token', 'viz.clientId'].forEach(del);
  })();

  const listeners = new Set();
  const changed = () => listeners.forEach((fn) => { try { fn(); } catch {} });
  window.addEventListener('storage', (e) => { if (e.key === KEY.token || e.key === KEY.clientId || e.key === null) changed(); });

  const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  async function tokenRequest(params) {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: get(KEY.clientId, ''), ...params }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error_description || j.error || 'token ' + res.status);
    const prev = get(KEY.token, {}) || {};
    set(KEY.token, {
      access: j.access_token, refresh: j.refresh_token || prev.refresh,
      exp: Date.now() + (j.expires_in - 60) * 1000, scope: j.scope || prev.scope || '',
    });
  }

  let refreshing = null;
  const api = {
    SCOPES, REDIRECT, ACCOUNT_PAGE,
    clientId: () => get(KEY.clientId, ''),
    setClientId(id) { set(KEY.clientId, (id || '').trim()); changed(); },
    connected: () => !!(get(KEY.token) && get(KEY.token).refresh),
    // True when the saved sign-in covers these scopes (pages can ask for a fresh sign-in if not).
    hasScopes: (list) => { const s = (get(KEY.token, {}) || {}).scope || ''; return list.every((x) => s.split(' ').includes(x)); },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    // Go to Spotify's sign-in, then come back to returnTo (this page by default).
    async login(returnTo = location.href) {
      if (!get(KEY.clientId)) { location.href = ACCOUNT_PAGE + '?return=' + encodeURIComponent(returnTo); return; }
      const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
      const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
      set(KEY.verifier, verifier);
      set(KEY.returnTo, returnTo);
      location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({
        client_id: get(KEY.clientId), response_type: 'code', redirect_uri: REDIRECT, scope: SCOPES.join(' '),
        code_challenge_method: 'S256', code_challenge: challenge,
      });
    },

    // Used by the /spotify/ page when Spotify sends the browser back. Returns where to go next.
    async finishLogin(query) {
      const q = new URLSearchParams(query);
      const returnTo = get(KEY.returnTo, null);
      del(KEY.returnTo);
      if (q.has('error')) throw new Error(q.get('error') === 'access_denied' ? 'You cancelled the Spotify sign-in.' : q.get('error'));
      await tokenRequest({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: REDIRECT, code_verifier: get(KEY.verifier, '') });
      del(KEY.verifier);
      changed();
      return returnTo;
    },

    disconnect() { del(KEY.token); changed(); },

    async accessToken() {
      const tk = get(KEY.token);
      if (!tk || !tk.refresh) return null;
      if (Date.now() < tk.exp) return tk.access;
      if (!refreshing) {
        refreshing = (async () => {
          const again = get(KEY.token); // another tab may have refreshed it already
          if (again && Date.now() < again.exp) return;
          try { await tokenRequest({ grant_type: 'refresh_token', refresh_token: again.refresh }); }
          catch { del(KEY.token); changed(); }
        })().finally(() => { refreshing = null; });
      }
      await refreshing;
      const now = get(KEY.token);
      return now ? now.access : null;
    },

    // Call the Spotify Web API. path is like '/me/player'. Returns { status, ok, data }.
    async api(method, path, body, retried) {
      const tok = await this.accessToken();
      if (!tok) return { status: 401, ok: false, data: null };
      const url = path.startsWith('http') ? path : 'https://api.spotify.com/v1' + path;
      const res = await fetch(url, {
        method, headers: { Authorization: 'Bearer ' + tok, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      let data = null;
      try { data = await res.json(); } catch {}
      if (res.status === 401 && !retried) { // access token rejected early: refresh once and retry
        const tk = get(KEY.token); if (tk) { set(KEY.token, { ...tk, exp: 0 }); return this.api(method, path, body, true); }
      }
      return { status: res.status, ok: res.ok, data };
    },
  };
  window.MyGamesSpotify = api;
})();
