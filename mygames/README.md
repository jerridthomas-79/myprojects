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

A vertical scroller: Boffy the blue sloth strolls up the street and every kid on the sidewalk wants a **hug**, a **high five** or **candy**. Play at `/boffymania/` on the Pages site.

- Steer by dragging on the street (or ← →); tap Hug / Five / Candy (or 1 2 3) when a kid is close. The kid's speech bubble glows when Boffy is close enough.
- Right gift: points and a combo (x2 at 5 in a row, x3 at 10…). Wrong gift: combo lost, try again. Walking past a kid: lose a heart.
- Pick up candy bags (+3 candy) and the odd heart. Cones, puddles, banana peels and runaway skateboards cost a heart.
- The street speeds up over time.
- **High scores:** top 10 saved on the device. Make the list and you're asked for a name (it remembers the last one). View them from the title or game-over screen.
- **Achievements:** 17 badges for milestones (first hug/five/candy, 5/10/20 in a row, 25/50 kids in one walk, 1K/5K/10K points, no bumps to 1,000, 5 hearts, 2 minutes walking, 100 hugs and 50 candy bags in total, 10 games). A banner pops up when one unlocks; see them all under Badges. Names live in `tools/make_assets.py`, unlock rules in `RULES` in `game.js`.
- Tuning values are in `CFG` at the top of `boffymania/game.js`.

**Art:** every sprite is a separate placeholder PNG in `boffymania/assets/`. `boffymania/ASSETS.md` lists all 79 files (including one badge per achievement) with a ready-to-paste ChatGPT prompt each. Save a new picture over the old file (same name; `.png`, `.webp` or `.jpg`) and reload. The title screen's **🎨 Art** button previews every picture (new art / placeholder / missing) and plays each animation. `boffymania/tools/make_assets.py` holds the list and redraws only missing placeholders.
