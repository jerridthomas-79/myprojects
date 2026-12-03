# Contact Sonar: technical notes

Plain HTML/CSS/JS, no build step: `index.html`, `app.js`, `moods.js`, `logo.webp`/`logo.png`.
Scripts load as `moods.js?v=N` and `app.js?v=N`. **Bump `?v=` in `index.html` on every release** so phones skip stale caches.

## Map

- MapLibre GL JS **5.6.0** from unpkg, globe projection, OpenFreeMap vector tiles.
- Sources: `omt`, `pins`, `beams`, `sonar`, `guess`, plus `dem`/`dem-shade` (added lazily for terrain).
- Layer order (top of the custom stack):
  1. `guess`
  2. `sweep-trail`
  3. `sonar-disk` (fill-pattern, needs a `pat` property)
  4. `sweep-glow`, `sweep`
  5. `sonar`
  6. `pin-ping`
  7. `beam`, `beam-sel` (fill-extrusion, temperature color)
  8. `pin-glow`, `pin-dot` (symbol: the SDF `home` icon from `homeSDF()`, tinted per pin), `pin-label`, `pin-label-sel`, `pin-hit`
- Double-click zoom is disabled. A double tap means "street view".
- Minimum zoom: `fitMinZoom()` fits the lower 48 (`USB`) edge to edge, and it's recomputed on resize.
- Beam height: `beamPx(z)` is 0.3 × screen height below z8, 0.45H at z12 and 0.55H from z14.5, then limited by the camera height (see Street-view beacons). `beamH` is capped at 1.8e6 m.

## Name tags

DOM overlays (`#plates` holds `.tag` elements) are positioned every `render` with internal APIs:
`map.transform.locationToScreenPoint(ll, {getElevationForLngLatZoom: () => beamHeight + groundAt(ll)})` and `isLocationOccluded`.
Overlapping tags let the nearer contact win. A mood icon (`em`) sits left of the name for every contact except the selected one.

## Street-view beacons

From `BEACON_Z = 13.6` (full at ~14.5) each visible pin gets two DOM overlays in `#plates`: `.bcn` (a column rotated
from the ground point to the beam tip, about 14 m wide, with 6 diamonds animated up it) and `.cap` (a shield SVG with
the mood icon, or `CONTACT_ICON`, in `.ci`). The color comes from `beaconColor(p)`: the mood color, else the temperature
color. The extruded beams fade to ~0.15 opacity over 13.6–14.6. `beamH` is capped at `0.5 · cameraToCenterDistance ·
cos(pitch)` px above z11, so a tilted street view keeps the tip (and cap) on screen; it updates on zoom and pitch.
Around each cap, two `.neb` overlays (150 px, behind and in front; the front one is masked to a ring) hold three blurred
radial-gradient layers spinning at 6, 9 and 13 s in `--nc`, the complement of the beacon color (`complement()`: hue + 180°).
Tags sit at `z-index: 2` so the swirl never covers a name.

## Demo mode

- `enterDemo()` runs at startup when there are no saved pins, no update notice and no shared pin (`p=` in the hash), and again after Forget data.
  `DEMO` holds 14 contacts (city centre, state, avg °F, mood) plus one unlocated contact (`demo:x`). Ids are `demo:N`, and pins carry `demo: true`.
- While `demo` is true, `store.set` drops `pins`, `moods`, `hidden`, `disabled`, `temps` and `geo`, so nothing done in the demo persists.
- `exitDemo()` runs on import, before the vCard is merged. It clears the samples and reloads the real stores.
- UI: `#demo` (the gold pill `#demoBtn` plus `#demoTip`, whose Load contacts button clicks `#file`). The tip starts open and closes on any outside click.

## Data and storage

- Geocoding: Nominatim at 1 request per second. Only `place_rank >= 26` counts as exact; the loose guess for Place on map accepts any rank.
- Temperatures: Open-Meteo archive, daily means 2020–2024 in °F, coordinates rounded to 0.1°, batched up to 40 locations.
  Color stops run from 25°F (purple) to 76°F (red).
- localStorage keys start with `csonar.`: `pins`, `geo`, `temps`, `hidden`, `disabled`, `moods`, `v`.
- Export: vCard 3.0. Share links use the hash `v=lat,lon,z,pitch,bearing&p=&n=&m=&t=&s=`.

## Sonar, moods and sweep

- `drawSonar(t)` runs every frame for the selected contact. Without a mood: 3 expanding rings. With a mood: `MOODS.STYLE[mood]`
  disks textured by `MOODS.tile(mood, phase)` (a 1-second loop), updated via `map.updateImage`.
- The mood sonar shows at every zoom. Its ring radius is capped at 450 km when zoomed out.
- `sweep()`: the line turns once every 3.2 s (`SWEEP_MS`), with a 75° trail made of 15 slices whose opacity falls off as `0.32·(1-i/15)^1.6`.
- Tapping the mood animation at zoom ≥ 16.5 (`MOOD_ZOOM`) shows a fun fact (`MOODS.FACTS`, written for ages 40–60).

## Terrain

- Terrarium tiles from `s3.amazonaws.com/elevation-tiles-prod`, free with no key, maxzoom 15.
- `reliefAt()` samples z13 tiles in a 1 km circle and takes highest minus lowest. Below sea level counts as 0, so a coast doesn't count the sea floor.
- Terrain switches on when relief ≥ `RELIEF_M = 35` m and zoom ≥ 12.5, and off below 11.5. Exaggeration is 1.4×.
- MapLibre 5.6 workarounds:
  1. Toggle terrain only once `!map.isMoving()`, because toggling it mid-flight crashes in `_updateElevation`.
  2. Switch to `mercator` while terrain is on, because the globe can't drape terrain. Close in, the two look identical.
  3. On `moveend`, call `map._finalizeElevation()` if `_elevationFreeze` is stuck, so the camera follows the ground.

## Other MapLibre workarounds

- `patchTiles()`: `OverscaledTileID.children()` returns one child for overscaled tiles. The patch repeats it four times.

## Testing

`test/` holds the headless-Chromium harness used for every release. Everything is stubbed: the app is served
from disk, Nominatim and Open-Meteo answer with canned data, vector tiles are aborted and elevation tiles come from
`make-dem-tiles.py` (hills) or `flat.png`. The scripts take a working directory as their only argument. It must hold
`sample-contacts.vcf` (as `test.vcf`), the unpacked `maplibre-gl` npm package under `ml/package`, and the DEM tiles.
They were written as throwaway checks, so expect to adjust paths before reuse.

## Deck narration

- **Recording:** `deck.html?record` shows a Rec button, hidden otherwise (`[hidden]{display:none!important}` beats the bar's button style).
  Rec starts at slide 1 and records the mic with `MediaRecorder` (`audio/mp4` on iPhone). Every `go()` while recording adds
  `{slide, t}` to the cues. Stop shows a preview. Save shares or downloads one `narration-YYYYMMDD-HHMM.json` holding
  `kind: "pitch-narration"`, the cues, slide keys, mime and the base64 audio. Nothing is uploaded, so another visitor can only record to their own device.
- **Processing:** `python3 contactSonar/tools/narration.py narration-….json OUT_DIR` writes `narration.m4a` (mono AAC, 64 kbps) and
  `narration.json` (cues plus each slide's transcript). Transcripts use faster-whisper `base.en`: the model files come from
  `huggingface.co/Systran/faster-whisper-base.en/resolve/main/{config.json,tokenizer.json,vocabulary.txt,model.bin}` into
  `/root/whisper-base.en`. Fetch them with curl, because the hub API rate-limits shared IPs. The audio is decoded with ffmpeg, which
  avoids faster-whisper's PyAV version pin.
- **Network:** the cloud environment **MyLife** allows `huggingface.co`, `cdn-lfs.huggingface.co`, `cas-bridge.xethub.hf.co` and `us.aws.cdn.hf.co` for the model download.
- **Takes:** raw recordings are kept in `contactSonar/audio/takes/`. The processed `narration.m4a`/`.json` (plus a `words.json` cache)
  are in `contactSonar/audio/` and are copied to the live repo's `narration/` folder. Rebuild with
  `python3 contactSonar/tools/narration.py contactSonar/audio/takes/narration-20261203-1123.json contactSonar/audio --cue-word mark --cut 400.5-408.6`
  (`--cut` removes the slide-23 aside; times are in the original take, see `words.json`). The owner says
  **"mark"** at slide changes. The tool snaps each tap to the nearest "mark" (-6…+3 s) and cuts it out. A tap with no "mark" that lands mid-sentence moves to the
  nearest pause. Loudness is normalised to -18 LUFS.
- **Playback:** the deck fetches `narration/narration.json` (then `audio/`). If it exists, the bar shows mute, volume (hidden on phones) and speed, and Play
  plays the voice. The frame loop advances when `currentTime` passes the slide's end, and manual navigation seeks the voice to that slide's start.
  Volume goes through a Web Audio gain node, because iPhone Safari ignores `audio.volume`. Settings persist in localStorage (`deck.vol/mute/spd`).
  A local copy with no narration folder keeps reading-speed Play. Seeking needs HTTP range requests (GitHub Pages has them).
