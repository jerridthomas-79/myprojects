# Game Night Voter

A static page, hosted on GitHub Pages, listing the games we play. Everyone can give each game a 👍 (+1) or 👎 (−1), so the group can see what people want to play.

## Files
- `index.html`, `style.css`, `app.js`: the page
- `games.json`: the game list (`id`, `name`, `image`)
- `images/`: one picture per game (the current ones are placeholder art; drop in real photos with the same file names, or point `image` at a `.jpg`)
- `config.js`: Supabase URL and publishable key. If these are empty, votes are saved only on each device.
- `supabase/schema.sql`: table and functions for shared voting

## Adding a game
1. Put a picture in `images/` (a 4:3 shape looks best).
2. Add a line to `games.json` with a new unique `id`. Keep each `id` the same once it exists, because votes are stored against it.

## Voting rules
- One vote per game per device. Tap the same button again to take your vote back, or tap the other button to change it.
- Each device has its own random ID in localStorage. This is a light guard, not real security: clearing browser data or using another browser gives you a fresh vote.

## Shared votes (Supabase)
1. Run `supabase/schema.sql` in the project's SQL editor.
2. Put the project URL and publishable (anon) key in `config.js`. The key is meant to be public. The browser can only call the three voting functions, not edit the table directly.

## Publishing on GitHub Pages
Repo → Settings → Pages → Source: "Deploy from a branch" → choose the branch and `/ (root)`.

---

# Slide & Merge (`slide-merge/`)

A flick-and-merge game: swipe up to slide an item across a table; two of the same item merge into the next bigger one. Play at `/slide-merge/` on the Pages site.

- Two themes: Fruit (🫐 → 🍉) and Drinks (🧃 → 🍾), 11 sizes each
- Swipe to aim and flick (swipe speed sets power, swipe angle steers)
- Combos, score popups, merge ladder, best score, red danger line with game over
- Power-ups: Bomb, Upgrade, Shake, Swap (earn one every 1,500 points)
- Pause menu, sound and vibration toggles, auto-saved game with Continue
- Everything is in `slide-merge/game.js`; tune sizes, speeds and themes at the top of that file

---

# Now Playing Visualizer (`visualizer/`)

A full-screen music visualizer for whatever is playing on Spotify. Open `/visualizer/` on the Pages site.

- Listens through the microphone, so it reacts to the real music (Spotify does not let web pages read its audio).
- Four styles: Halo, Skyline, Waves, Tunnel. Tap the screen to switch.
- Sensitivity slider in Settings; keeps the screen awake while running.
- Optional Spotify connection (shared, see below) shows the song, artist, album art and progress, and takes its colours from the album art.

---

# Boombox (`boombox/`)

Your Spotify playlists as cassette cases stacked spine-out in a tape crate. Drag a case (hold, then drag, on a phone) or tap it to put it in the boombox, and it plays on your Spotify app.

- Keys: previous, play, next, stop (pause), eject. Knobs: volume and tuning (scrub through the song). Switches: shuffle and repeat.
- The tuner display shows the artist and song, and its needle follows the song's progress.
- Meter bridge: two glowing analog VU meters and a 10-band LED EQ (`boombox/meters.js`). Spotify doesn't let web pages hear its audio, so by default they move to a simulated beat that follows play and pause; Settings can switch them to the microphone for real levels.
- Uses the shared Spotify connection (see below). Playback control needs Spotify Premium and an open Spotify app (phone, computer or speaker).
- Try it without Spotify: open `/boombox/?demo` or tap "Just look around".
- All graphics are placeholders. `boombox/ASSETS.md` (and `boombox/assets/asset-map.json`) lists every graphic file with its repo path and rules; positions live in `boombox/layout.js`.

---

# Shared Spotify connection (`spotify/`)

Every page signs in to Spotify through `spotify/spotify.js`, so the Client ID and the sign-in are saved once (in the browser's localStorage) and work on all mygames pages, including in other tabs.

- `/spotify/` is the connection page: shows who is connected, holds the Client ID, and is the **only Redirect URI** to add in the Spotify dashboard: `https://<your-pages-site>/mygames/spotify/`.
- New pages: add `<script src="../spotify/spotify.js"></script>` and use `MyGamesSpotify.connected()`, `.login()`, `.api(method, path, body)` and `.onChange(fn)`. If a new page needs another Spotify permission, add it to `SCOPES` in `spotify/spotify.js` (people then reconnect once).

---

# Boffymania (`boffymania/`)

Top-down candy grab: Boffy the blue sloth roams the playroom floor grabbing candy bar minis before the level timer runs out, while an ever-growing army of toys gets in the way. Play at `/boffymania/` on the Pages site.

- **Controls:** drag anywhere for a floating joystick (or arrows / WASD). Boffy turns to face the way he walks.
- **Levels:** 45 seconds each. Grab the goal number of minis (20 on level 1, +3 per level) to move on; keep grabbing for points. Miss the goal and it's game over.
- **Candy + pickups:** minis (10 pts), golden minis (50 pts, vanish fast), bags (5 minis), alarm clocks (+5 sec), sneakers (run faster), hearts (+1 life). Quick grabs build a chain that multiplies points (x2 at 6, up to x5).
- **Toys (a new one most levels):** building bricks, race car, bouncy ball, marbles (slippery), army figure (shoots foam darts), barbarian figure (chases you), spinning top, wind-up teeth, tin robot, wooden blocks (solid walls), rubber dino (charges). Getting hit costs a heart and drops 2 minis you can grab back.
- **High scores** (top 10 with names) and **17 achievements** with badges, saved on the device.
- **🎨 Art** on the title screen previews every picture (new art / placeholder / missing) and plays each animation.
- Tuning values are in `CFG` and `levelCfg()` at the top of `boffymania/game.js`.

**Art:** every sprite is a separate placeholder PNG in `boffymania/assets/`. `boffymania/ASSETS.md` lists all 64 files with a ready-to-paste ChatGPT prompt each (toys are generic, with no brand names or logos). Save a new picture over the old file (same name; `.png`, `.webp` or `.jpg`) and reload. **`boffymania/CHATGPT_BRIEF.md`** is the step-by-step hand-off: one ChatGPT chat per batch, a setup message, a copy-ready prompt and file name for every picture, a must-have checklist, and which ones are still placeholders. `boffymania/tools/make_assets.py` holds the list and redraws only missing placeholders.
