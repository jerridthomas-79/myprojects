/* Aircombat asset manifest.
 *
 * Every picture in the game is listed here. Each entry has:
 *   key     the name the game uses
 *   file    the PNG the game loads from aircombat/assets/ (if missing, the game draws the stand-in below)
 *   w, h    size in game pixels. The game always draws the picture at this size, so a bigger
 *           image (4x is best) just looks sharper. Keep the same proportions.
 *   facing  which way the nose / front points in the picture
 *   prompt  what to ask an image generator for
 *   draw    the stand-in drawing used until a real PNG is supplied
 *
 * To make new art: see assets.html or ASSETS.md. Replace a PNG in assets/ with the same
 * file name and the game picks it up on next load.
 */
(function () {
'use strict';

const STYLE =
  'Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up ' +
  'set in modern Pacific airspace. Detailed late-1990s arcade sprite art, ' +
  'clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: ' +
  'no real national insignia, no text, no logos. Centered, filling the frame, on a fully ' +
  'transparent background (PNG with alpha), with no shadow and no border.';

// ---------- little drawing helpers for the stand-in art ----------
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

function poly(g, w, h, pts, fill, stroke) {
  g.beginPath();
  pts.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h));
  g.closePath(); g.fillStyle = fill; g.fill(); if (stroke !== false) g.stroke();
}
function ell(g, w, h, x, y, rx, ry, fill, stroke) {
  g.beginPath(); g.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, Math.PI * 2);
  g.fillStyle = fill; g.fill(); if (stroke !== false) g.stroke();
}
function prop(g, x, y, size) {
  g.save(); g.fillStyle = 'rgba(230,235,240,.55)'; g.beginPath();
  g.ellipse(x, y, size / 2, Math.max(1, size * 0.07), 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#333'; g.beginPath(); g.arc(x, y, Math.max(1, size * 0.08), 0, Math.PI * 2); g.fill(); g.restore();
}
function flipped(g, w, h, fn) { g.save(); g.translate(w, h); g.rotate(Math.PI); fn(); g.restore(); }

// Plane, nose up.
function plane(g, w, h, o) {
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(15,20,30,.85)'; g.lineWidth = Math.max(1, w * 0.022);
  const ws = o.span || 0.98, wy = o.wingY || 0.38, wd = o.wingDepth || 0.17;
  poly(g, w, h, [[0.5 - ws / 2, wy + 0.03], [0.42, wy - 0.02], [0.58, wy - 0.02], [0.5 + ws / 2, wy + 0.03],
    [0.5 + ws / 2 - 0.04, wy + wd], [0.5 - ws / 2 + 0.04, wy + wd]], o.wing);
  g.fillStyle = o.accent;
  g.fillRect((0.5 - ws / 2 + 0.03) * w, (wy + 0.035) * h, 0.08 * w, (wd - 0.05) * h);
  g.fillRect((0.5 + ws / 2 - 0.11) * w, (wy + 0.035) * h, 0.08 * w, (wd - 0.05) * h);
  poly(g, w, h, [[0.3, 0.86], [0.46, 0.79], [0.54, 0.79], [0.7, 0.86], [0.67, 0.95], [0.33, 0.95]], o.wing);
  (o.engines || []).forEach(ex => {
    ell(g, w, h, ex, wy + 0.04, 0.045, 0.11, o.body);
    prop(g, ex * w, (wy - 0.07) * h, 0.16 * w);
  });
  ell(g, w, h, 0.5, 0.5, o.fw || 0.1, 0.46, o.body);
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.beginPath(); g.ellipse(0.47 * w, 0.45 * h, (o.fw || 0.1) * 0.35 * w, 0.32 * h, 0, 0, Math.PI * 2); g.fill();
  if (o.mark) {
    [0.5 - ws * 0.3, 0.5 + ws * 0.3].forEach(mx => {
      ell(g, w, h, mx, wy + wd / 2 + 0.01, 0.055, 0.055 * w / h, '#f4f0e0', false);
      ell(g, w, h, mx, wy + wd / 2 + 0.01, 0.035, 0.035 * w / h, o.mark, false);
    });
  }
  ell(g, w, h, 0.5, o.canopyY || 0.3, (o.fw || 0.1) * 0.5, 0.08, o.canopy);
  if (!o.engines) prop(g, 0.5 * w, 0.05 * h, 0.34 * w);
}

// Ship, bow pointing down.
function hullPath(g, w, h) {
  g.beginPath();
  g.moveTo(0.5 * w, 0.995 * h);
  g.quadraticCurveTo(0.98 * w, 0.8 * h, 0.95 * w, 0.55 * h);
  g.lineTo(0.93 * w, 0.08 * h);
  g.quadraticCurveTo(0.9 * w, 0.005 * h, 0.5 * w, 0.005 * h);
  g.quadraticCurveTo(0.1 * w, 0.005 * h, 0.07 * w, 0.08 * h);
  g.lineTo(0.05 * w, 0.55 * h);
  g.quadraticCurveTo(0.02 * w, 0.8 * h, 0.5 * w, 0.995 * h);
  g.closePath();
}
function ship(g, w, h, o) {
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(15,20,30,.9)'; g.lineWidth = Math.max(1, w * 0.02);
  hullPath(g, w, h); g.fillStyle = o.hull; g.fill(); g.stroke();
  g.save(); g.translate(w / 2, h / 2); g.scale(0.82, 0.94); g.translate(-w / 2, -h / 2);
  hullPath(g, w, h); g.fillStyle = o.deck; g.fill(); g.restore();
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1;
  for (let y = 0.06; y < 0.9; y += 0.03) { g.beginPath(); g.moveTo(0.2 * w, y * h); g.lineTo(0.8 * w, y * h); g.stroke(); }
  g.strokeStyle = 'rgba(15,20,30,.9)'; g.lineWidth = Math.max(1, w * 0.015);
  (o.blocks || []).forEach(([x, y, bw, bh, c]) => {
    g.fillStyle = c || o.top; g.fillRect((x - bw / 2) * w, (y - bh / 2) * h, bw * w, bh * h);
    g.strokeRect((x - bw / 2) * w, (y - bh / 2) * h, bw * w, bh * h);
  });
  (o.mounts || []).forEach(([x, y]) => {
    g.beginPath(); g.arc(x * w, y * h, (o.mountR || 0.09) * w, 0, Math.PI * 2);
    g.fillStyle = '#3d444c'; g.fill(); g.stroke();
  });
}

function island(g, w, h, seed) {
  const r = rng(seed), N = 16, pts = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, k = 0.72 + r() * 0.28;
    pts.push([0.5 + Math.cos(a) * 0.5 * k, 0.5 + Math.sin(a) * 0.5 * k]);
  }
  const blob = (s, fill) => {
    g.save(); g.translate(w / 2, h / 2); g.scale(s, s); g.translate(-w / 2, -h / 2);
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      const p = pts[i % N], q = pts[(i + 1) % N];
      const mx = (p[0] + q[0]) / 2 * w, my = (p[1] + q[1]) / 2 * h;
      i ? g.quadraticCurveTo(p[0] * w, p[1] * h, mx, my) : g.moveTo(mx, my);
    }
    g.fillStyle = fill; g.fill(); g.restore();
  };
  blob(1, 'rgba(110,215,225,.55)');
  blob(0.86, '#e9d6a0');
  blob(0.7, '#4f9a4a');
  blob(0.5, '#3f8440');
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2, d = r() * 0.28;
    g.fillStyle = i % 3 ? '#2f6e33' : '#5cae55';
    g.beginPath(); g.arc((0.5 + Math.cos(a) * d) * w, (0.5 + Math.sin(a) * d) * h, (0.03 + r() * 0.03) * Math.min(w, h), 0, Math.PI * 2); g.fill();
  }
}

function cloud(g, w, h, seed) {
  const r = rng(seed), puffs = [];
  for (let i = 0; i < 11; i++) puffs.push([0.2 + r() * 0.6, 0.35 + r() * 0.3, 0.12 + r() * 0.12]);
  g.fillStyle = 'rgba(190,205,225,.9)';
  puffs.forEach(([x, y, s]) => { g.beginPath(); g.arc(x * w, (y + 0.04) * h, s * w * 0.9, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = 'rgba(255,255,255,.95)';
  puffs.forEach(([x, y, s]) => { g.beginPath(); g.arc(x * w, y * h, s * w * 0.85, 0, Math.PI * 2); g.fill(); });
}

function badge(g, w, h, color, label) {
  const R = w / 2;
  g.beginPath(); g.arc(R, R, R * 0.94, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
  g.beginPath(); g.arc(R, R, R * 0.8, 0, Math.PI * 2); g.fillStyle = color; g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(R * 0.8, R * 0.65, R * 0.4, R * 0.25, -0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.font = `900 ${R * 1.05}px Arial Black, Arial, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = R * 0.12; g.strokeText(label, R, R * 1.06); g.fillText(label, R, R * 1.06);
}

// Turret spots on the bosses and gunboat (as fractions of the picture size).
// The game puts a rotating turret sprite on top of each spot, so new art should leave a
// round gun mount there.
const MOUNTS = {
  enemy_gunboat: [[0.5, 0.66]],
  boss_bomber: [[0.17, 0.44], [0.35, 0.4], [0.65, 0.4], [0.83, 0.44]],
  boss_battleship: [[0.5, 0.17], [0.5, 0.29], [0.25, 0.5], [0.75, 0.5], [0.5, 0.74], [0.5, 0.86]],
};
const CORES = { boss_bomber: [0.5, 0.55], boss_battleship: [0.5, 0.5] };

const ASSETS = [
  // ---------- player ----------
  { key: 'player', file: 'player.png', w: 48, h: 48, group: 'Player', facing: 'nose pointing UP',
    prompt: 'F-15 Eagle player jet in polished silver-blue with a cyan canopy, amber wingtips, swept wings and two visible engines and tail fins.',
    draw: (g, w, h) => plane(g, w, h, { body: '#a9c0d8', wing: '#87a2c0', accent: '#ffd23f', canopy: '#bfe8ff', mark: '#ffd23f' }) },

  // ---------- enemies ----------
  { key: 'enemy_fighter', file: 'enemy_fighter.png', w: 32, h: 32, group: 'Enemies', facing: 'nose pointing DOWN',
    prompt: 'Su-35-inspired Flanker in olive and slate camouflage with separated twin engines, a long pointed nose and amber wingtips.',
    draw: (g, w, h) => flipped(g, w, h, () => plane(g, w, h, { body: '#5f6f4a', wing: '#4c5a3b', accent: '#2c3326', canopy: '#2a3a4a', mark: '#ff8a2a' })) },
  { key: 'enemy_ace', file: 'enemy_ace.png', w: 32, h: 32, group: 'Enemies', facing: 'nose pointing DOWN',
    prompt: 'Su-57-inspired ace in scarlet and charcoal with bright silver trim, angular wings and two exposed engine exhausts.',
    draw: (g, w, h) => flipped(g, w, h, () => plane(g, w, h, { body: '#d23b3b', wing: '#b02a2a', accent: '#1d1d1d', canopy: '#2a3a4a', mark: '#ffe066' })) },
  { key: 'enemy_bomber', file: 'enemy_bomber.png', w: 64, h: 56, group: 'Enemies', facing: 'nose pointing DOWN',
    prompt: 'Su-34-inspired strike jet with a broad two-seat cockpit, jagged blue-gray panels, swept wings and twin engines.',
    draw: (g, w, h) => flipped(g, w, h, () => plane(g, w, h, { body: '#6d7562', wing: '#596150', accent: '#3a4034', canopy: '#9fc6e0', mark: '#ff8a2a', engines: [0.28, 0.72], fw: 0.09, wingY: 0.36, wingDepth: 0.2, canopyY: 0.14 })) },
  { key: 'enemy_gunboat', file: 'enemy_gunboat.png', w: 40, h: 72, group: 'Enemies', facing: 'bow (front) pointing DOWN',
    prompt: 'Fast modern patrol gunboat with a dark steel hull, enclosed angular bridge, navy windows and amber deck markings. Leave a round mount at (50%, 66%).',
    mounts: MOUNTS.enemy_gunboat,
    draw: (g, w, h) => ship(g, w, h, { hull: '#59616b', deck: '#9a8466', top: '#7b858f', blocks: [[0.5, 0.3, 0.46, 0.16], [0.5, 0.2, 0.2, 0.06, '#5b636c']], mounts: MOUNTS.enemy_gunboat, mountR: 0.2 }) },
  { key: 'turret', file: 'turret.png', w: 20, h: 20, group: 'Enemies', facing: 'gun barrel pointing UP',
    prompt: 'Small rotating turret with a centered armored base, one up-pointing barrel, bright metal bevels and an amber indicator.',
    draw: (g, w, h) => {
      g.strokeStyle = 'rgba(15,20,30,.9)'; g.lineWidth = Math.max(1, w * 0.06);
      g.fillStyle = '#2f353b'; g.fillRect(w * 0.42, 0, w * 0.16, h * 0.55); g.strokeRect(w * 0.42, 0, w * 0.16, h * 0.55);
      g.beginPath(); g.arc(w / 2, h * 0.6, w * 0.34, 0, Math.PI * 2); g.fillStyle = '#5a636c'; g.fill(); g.stroke();
      g.beginPath(); g.arc(w * 0.45, h * 0.55, w * 0.12, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill();
    } },

  // ---------- bosses ----------
  { key: 'boss_bomber', file: 'boss_bomber.png', w: 200, h: 140, group: 'Bosses', facing: 'nose pointing DOWN',
    prompt: 'A fictional modern heavy jet bomber with four engine pods, sweeping wings, steel-blue armor, amber markings and a bright core at (50%, 55%). Keep round turret mounts at (17%, 44%), (35%, 40%), (65%, 40%) and (83%, 44%).',
    mounts: MOUNTS.boss_bomber,
    draw: (g, w, h) => {
      flipped(g, w, h, () => plane(g, w, h, { body: '#5c6352', wing: '#4b5244', accent: '#30352c', canopy: '#9fc6e0', mark: '#ff8a2a', engines: [0.25, 0.4, 0.6, 0.75], fw: 0.07, span: 0.99, wingY: 0.38, wingDepth: 0.24, canopyY: 0.12 }));
      g.strokeStyle = 'rgba(15,20,30,.9)'; g.lineWidth = 2;
      MOUNTS.boss_bomber.forEach(([x, y]) => { g.beginPath(); g.arc(x * w, y * h, 11, 0, Math.PI * 2); g.fillStyle = '#3d444c'; g.fill(); g.stroke(); });
    } },
  { key: 'boss_battleship', file: 'boss_battleship.png', w: 140, h: 320, group: 'Bosses', facing: 'bow (front) pointing DOWN',
    prompt: 'A fictional modern missile cruiser with an angular gray hull, inset launch-cell details and a glowing bridge core at (50%, 50%). Keep six round turret mounts at (50%, 17%), (50%, 29%), (25%, 50%), (75%, 50%), (50%, 74%) and (50%, 86%).',
    mounts: MOUNTS.boss_battleship,
    draw: (g, w, h) => ship(g, w, h, { hull: '#58606a', deck: '#a08a6a', top: '#7d8791', mountR: 0.11, mounts: MOUNTS.boss_battleship,
      blocks: [[0.5, 0.5, 0.34, 0.14], [0.5, 0.5, 0.18, 0.07, '#c0392b'], [0.5, 0.39, 0.16, 0.05, '#4b535b'], [0.5, 0.62, 0.16, 0.05, '#4b535b']] }) },

  // ---------- shots ----------
  { key: 'bullet_player', file: 'bullet_player.png', w: 6, h: 16, group: 'Shots', facing: 'pointing UP',
    prompt: 'A glowing yellow-white tracer bullet, a short bright capsule shape with a soft warm glow, pointing up.',
    draw: (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, '#ffe680'); gr.addColorStop(1, 'rgba(255,160,40,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
    } },
  { key: 'bullet_beam', file: 'bullet_beam.png', w: 10, h: 28, group: 'Shots', facing: 'pointing UP',
    prompt: 'A piercing energy bolt: long cyan-white glowing streak with a bright white core, pointing up.',
    draw: (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#6ff'); gr.addColorStop(1, 'rgba(0,150,255,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.fillRect(w * 0.4, h * 0.05, w * 0.2, h * 0.6);
    } },
  { key: 'missile', file: 'missile.png', w: 8, h: 18, group: 'Shots', facing: 'pointing UP',
    prompt: 'A small homing rocket: slim gray body, red nose tip, tiny fins, orange flame at the back, pointing up.',
    draw: (g, w, h) => {
      g.fillStyle = '#ffa53a'; g.beginPath(); g.moveTo(w * 0.3, h * 0.75); g.lineTo(w / 2, h); g.lineTo(w * 0.7, h * 0.75); g.fill();
      g.fillStyle = '#c9ced4'; g.fillRect(w * 0.3, h * 0.18, w * 0.4, h * 0.6);
      g.fillStyle = '#e33'; g.beginPath(); g.moveTo(w * 0.3, h * 0.2); g.lineTo(w / 2, 0); g.lineTo(w * 0.7, h * 0.2); g.fill();
      g.fillStyle = '#8a9096'; g.fillRect(0, h * 0.62, w, h * 0.12);
    } },
  { key: 'bullet_enemy', file: 'bullet_enemy.png', w: 10, h: 10, group: 'Shots', facing: 'round, any',
    prompt: 'A round glowing enemy cannon shell: hot pink-orange orb with a white-hot center and soft glow.',
    draw: (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#ffd0e0'); gr.addColorStop(0.7, '#ff4f7a'); gr.addColorStop(1, 'rgba(255,60,90,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    } },

  // ---------- pickups ----------
  { key: 'pickup_spread', file: 'pickup_spread.png', w: 28, h: 28, group: 'Pickups', facing: 'round badge',
    prompt: 'Amber beveled octagonal badge with white arrows fanning out.',
    draw: (g, w, h) => badge(g, w, h, '#ff8a1f', 'S') },
  { key: 'pickup_rapid', file: 'pickup_rapid.png', w: 28, h: 28, group: 'Pickups', facing: 'round badge',
    prompt: 'Violet beveled octagonal badge with three white stacked chevrons.',
    draw: (g, w, h) => badge(g, w, h, '#8b4dff', 'R') },
  { key: 'pickup_beam', file: 'pickup_beam.png', w: 28, h: 28, group: 'Pickups', facing: 'round badge',
    prompt: 'Cyan beveled octagonal badge with a white lightning bolt.',
    draw: (g, w, h) => badge(g, w, h, '#14b8d4', 'B') },
  { key: 'pickup_homing', file: 'pickup_homing.png', w: 28, h: 28, group: 'Pickups', facing: 'round badge',
    prompt: 'Scarlet beveled octagonal badge with a white rocket in targeting brackets.',
    draw: (g, w, h) => badge(g, w, h, '#e0393e', 'H') },
  { key: 'pickup_energy', file: 'pickup_energy.png', w: 28, h: 28, group: 'Pickups', facing: 'round badge',
    prompt: 'Green beveled octagonal badge with a white battery and bolt.',
    draw: (g, w, h) => badge(g, w, h, '#22b35a', 'E') },
  { key: 'pickup_bonus', file: 'pickup_bonus.png', w: 28, h: 28, group: 'Pickups', facing: 'round badge',
    prompt: 'Gold beveled octagonal badge with a white star.',
    draw: (g, w, h) => badge(g, w, h, '#e0a800', '★') },

  // ---------- effects ----------
  { key: 'explosion', file: 'explosion.png', w: 64, h: 64, group: 'Effects', facing: 'round, any',
    prompt: 'A single cartoon explosion burst seen from above: bright yellow-white core, orange fire, dark gray smoke puffs at the edge. Round overall shape.',
    draw: (g, w, h) => {
      const r = rng(7);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2, d = w * 0.3;
        g.fillStyle = 'rgba(70,65,60,.75)'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, w * (0.1 + r() * 0.06), 0, Math.PI * 2); g.fill();
      }
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.4);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, '#ffe066'); gr.addColorStop(0.7, '#ff7a1a'); gr.addColorStop(1, 'rgba(200,40,0,.0)');
      g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2); g.fill();
    } },

  // ---------- background ----------
  { key: 'ocean_tile', file: 'ocean_tile.png', w: 128, h: 128, group: 'Background', facing: 'seamless tile',
    prompt: 'Seamless square deep navy-blue water texture with fine directional ripples. Fully opaque with a continuous wrap on all four edges.',
    draw: (g, w, h) => {
      g.fillStyle = '#1c5d9c'; g.fillRect(0, 0, w, h);
      const r = rng(3);
      for (let i = 0; i < 60; i++) {
        const x = r() * w, y = r() * h, l = 4 + r() * 9;
        g.strokeStyle = i % 3 ? 'rgba(120,180,235,.5)' : 'rgba(230,245,255,.6)'; g.lineWidth = 1.2;
        for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
          g.beginPath(); g.moveTo(x + ox - l / 2, y + oy); g.quadraticCurveTo(x + ox, y + oy - 2, x + ox + l / 2, y + oy); g.stroke();
        }
      }
    } },
  { key: 'island_1', file: 'island_1.png', w: 160, h: 120, group: 'Background', facing: 'any',
    prompt: 'A lush tropical island with two lobes, a central lagoon, turquoise reefs and a broken surf line.',
    draw: (g, w, h) => island(g, w, h, 11) },
  { key: 'island_2', file: 'island_2.png', w: 120, h: 160, group: 'Background', facing: 'any',
    prompt: 'A long narrow island with a jagged rock ridge, deep-green trees and thin pale beaches.',
    draw: (g, w, h) => island(g, w, h, 29) },
  { key: 'island_3', file: 'island_3.png', w: 200, h: 140, group: 'Background', facing: 'any',
    prompt: 'A wide tropical island with a small airstrip and a dock, deep forest and mountain ridges.',
    draw: (g, w, h) => island(g, w, h, 53) },
  { key: 'cloud_1', file: 'cloud_1.png', w: 160, h: 90, group: 'Background', facing: 'any',
    prompt: 'A fluffy white cumulus cloud seen from above, soft edges, light blue-gray shading underneath.',
    draw: (g, w, h) => cloud(g, w, h, 5) },
  { key: 'cloud_2', file: 'cloud_2.png', w: 120, h: 70, group: 'Background', facing: 'any',
    prompt: 'A small wispy white cloud seen from above, soft edges, light blue-gray shading.',
    draw: (g, w, h) => cloud(g, w, h, 17) },

  // ---------- title ----------
  { key: 'title_logo', file: 'title_logo.png', w: 300, h: 90, group: 'Title', facing: 'n/a',
    prompt: 'A wide metallic AIRCOMBAT wordmark in bold italic lettering over a dark navy instrument panel with bright cyan rules and amber corner accents. Render the text exactly as AIRCOMBAT.',
    draw: (g, w, h) => {
      g.save(); g.translate(w / 2, h * 0.55); g.transform(1, 0, -0.18, 1, 0, 0);
      g.font = `900 ${h * 0.55}px Arial Black, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.lineWidth = h * 0.12; g.strokeStyle = '#1a2440'; g.strokeText('AIRCOMBAT', 0, 0);
      g.lineWidth = h * 0.05; g.strokeStyle = '#ffd23f'; g.strokeText('AIRCOMBAT', 0, 0);
      const gr = g.createLinearGradient(0, -h * 0.3, 0, h * 0.3); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#a9c7e6'); gr.addColorStop(1, '#5b7fa8');
      g.fillStyle = gr; g.fillText('AIRCOMBAT', 0, 0); g.restore();
      g.save(); g.translate(w * 0.86, h * 0.14); g.rotate(0.5); g.translate(-12, -12);
      plane(g, 24, 24, { body: '#a9c0d8', wing: '#87a2c0', accent: '#ffd23f', canopy: '#bfe8ff' }); g.restore();
    } },
];

function makePlaceholder(a, scale) {
  const c = document.createElement('canvas');
  c.width = Math.round(a.w * scale); c.height = Math.round(a.h * scale);
  const g = c.getContext('2d'); g.scale(scale, scale); a.draw(g, a.w, a.h);
  return c;
}

function fullPrompt(a) {
  const big = `${a.w * 4}x${a.h * 4}`;
  let style = STYLE;
  if (a.key === 'ocean_tile') style = STYLE.replace(/Centered, filling the frame.*$/, 'Fills the whole square edge to edge.');
  if (a.key === 'title_logo') style = STYLE.replace('no text, no logos', 'lettering as specified below');
  return `${style}\n\nSubject: ${a.prompt}\n\nOrientation: ${a.facing}.\nImage size: ${big} pixels (aspect ratio ${a.w}:${a.h}).`;
}

window.AIRCOMBAT_ASSETS = { STYLE, ASSETS, MOUNTS, CORES, makePlaceholder, fullPrompt };
})();
