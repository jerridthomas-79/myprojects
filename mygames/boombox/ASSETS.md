# Boombox asset map

Every graphic on the Boombox page (`/boombox/`) is a **temporary placeholder**. This file lists all of them so they can be redrawn.

- **Repo:** [`jerridthomas-79/mygames`](https://github.com/jerridthomas-79/mygames), branch `main`
- **Graphics folder:** `boombox/assets/` (machine-readable copy of this list: [`boombox/assets/asset-map.json`](assets/asset-map.json))
- **Where things sit:** `boombox/layout.js`. All positions and sizes live there, not inside the art.

## How to replace a graphic

1. Keep the **same file name** and drop the new file into `boombox/assets/`. The page picks it up with no code change.
2. Keep the **same canvas size (viewBox)** where you can. If you change it or move parts, update the matching numbers in `layout.js`.
3. SVG is preferred. PNG or WebP also work: change the file extension where it is referenced (search for the file name in `app.js`, `style.css` and `index.html`, and update `asset-map.json`). Use a transparent background and 2x or 3x resolution for raster art.
4. Each file's "Rules" column below lists anything the page does to it (rotate, pulse, swap), so the new art must allow for that.

## Coordinate spaces

- **Boombox:** 1000 x 700, set by `boombox-body.svg`. `layout.js` places the speakers, display, knobs, switches, meters, deck and keys in this space.
- **Cassette:** 260 x 162, set by `cassette.svg`. `layout.js` → `cassette` places the label and the two reels.
- **Case spine:** 650 x 100, set by `case-spine.svg`. `layout.js` → `spine` places the J-card, the name and the cover thumbnail.

## Graphics files (31)

| # | Graphic | Repo location | Size (viewBox) | Used for | Rules |
|---|---|---|---|---|---|
| 1 | Page background | [`boombox/assets/bg-wall.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/bg-wall.svg) | 120 x 120 | Brick wall tile behind everything. | Must tile seamlessly. |
| 2 | Boombox body | [`boombox/assets/boombox-body.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/boombox-body.svg) | 1000 x 700 | Shell, handle, antenna, top control strip, meter bridge (dark glass strip with blue light spill), grilles, panels, branding. Every other boombox part sits on top of it. | Defines the 1000 x 700 coordinate space used by layout.js. If the proportions change, update LAYOUT.body and the aspect-ratio in style.css (.boombox). |
| 3 | Speaker cone | [`boombox/assets/speaker.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/speaker.svg) | 270 x 270 | Used twice (left and right). | Pulses (scales 98.5% to 103.5%) while playing. Keep it centred with some margin so the pulse doesn't clip. |
| 4 | Radio tuner display | [`boombox/assets/tuner-display.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/tuner-display.svg) | 340 x 120 | Display window. Artist and song text and the needle are drawn on top by the page. | Leave the text area (layout.js display.text) and the scale area (display.scale) clear. The scale ticks are part of the art. |
| 5 | Tuner needle | [`boombox/assets/tuner-needle.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/tuner-needle.svg) | 10 x 30 | Slides along the scale as the song plays (left = start, right = end). | Its centre line is the pointer. It is stretched to the scale area's height. |
| 6 | VU meter face | [`boombox/assets/meter-vu-face.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/meter-vu-face.svg) | 200 x 84 | Backlit analog level meter, used twice (L and R) on the meter bridge. | The scale must match the needle's swing: pivot at (100, 110), below the face; -48° = silence (left end), +48° = loud (right end). The page brightens it slightly with the level (glow). |
| 7 | VU meter needle | [`boombox/assets/meter-vu-needle.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/meter-vu-needle.svg) | 4 x 100 | Needle for both VU meters. | Rotates around its BOTTOM CENTRE; points straight up at 0°. Moves every frame. |
| 8 | VU meter glass | [`boombox/assets/meter-vu-glass.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/meter-vu-glass.svg) | 200 x 84 | Bezel and glass drawn over the VU face and needle; also hides the needle pivot. | Middle must stay see-through. |
| 9 | EQ window | [`boombox/assets/eq-panel.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/eq-panel.svg) | 400 x 84 | Dark window behind the 10 LED EQ bands, with frequency labels. | Bars sit in layout.js eq.bars (x 22-378, y 8-66); keep that area clear and the 10 labels centred under the bars. |
| 10 | EQ band (unlit) | [`boombox/assets/eq-bar-off.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/eq-bar-off.svg) | 26 x 58 | One EQ band with all 12 LED segments off; 10 copies. | Must line up exactly with eq-bar-on.svg. |
| 11 | EQ band (lit, glowing) | [`boombox/assets/eq-bar-on.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/eq-bar-on.svg) | 26 x 58 | One EQ band with all 12 segments lit (blue, amber, red top). | Revealed from the bottom up, one segment at a time (12 equal segments), so keep 12 evenly spaced segments or change SEGS in meters.js. Glow is baked in. |
| 12 | EQ peak marker | [`boombox/assets/eq-peak.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/eq-peak.svg) | 26 x 4 | Small glowing bar that holds at each band's recent peak, then falls. | Height from layout.js eq.peakH; sits on top of the highest lit segment. |
| 13 | Volume knob | [`boombox/assets/knob-volume.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/knob-volume.svg) | 100 x 100 | Sets Spotify volume. | Rotated by the page around its centre from -135° to +135°. The pointer mark must point straight up at 0°. |
| 14 | Tuning knob | [`boombox/assets/knob-tuning.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/knob-tuning.svg) | 100 x 100 | Scrubs through the song (seek). | Same rotation rules as the volume knob. |
| 15 | Slide switch: off | [`boombox/assets/toggle-off.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/toggle-off.svg) | 90 x 50 | Shuffle and repeat switches when off. | Must line up exactly with toggle-on.svg (they are swapped). |
| 16 | Slide switch: on | [`boombox/assets/toggle-on.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/toggle-on.svg) | 90 x 50 | Shuffle and repeat switches when on. | Same size and position as toggle-off.svg. |
| 17 | Cassette deck (back) | [`boombox/assets/deck-window.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/deck-window.svg) | 310 x 200 | Empty deck drawn behind the inserted tape. Also the drop target for dragged tapes. | The tape sits at layout.js deckTape, so leave that area as the visible hole. |
| 18 | Cassette deck door (front) | [`boombox/assets/deck-glass.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/deck-glass.svg) | 310 x 200 | Frame and glass drawn over the inserted tape. | The middle must be transparent or see-through so the tape label shows. |
| 19 | Cassette shell | [`boombox/assets/cassette.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/cassette.svg) | 260 x 162 | The tape itself: comes out of its case when dragged, and sits in the deck. | Defines the 260 x 162 space for layout.js cassette. The playlist label (cover + name) is overlaid at cassette.label, and the reels at reelLeft / reelRight. |
| 20 | Cassette case (spine view) | [`boombox/assets/case-spine.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/case-spine.svg) | 650 x 100 | Clear plastic case seen edge-on; one per playlist, stacked in the library crate like a real tape collection. | Drawn ON TOP of the coloured J-card, playlist name and cover, so the middle must stay see-through. Defines the 650 x 100 space for layout.js spine (card, text and cover areas). Slides right when picked up and dims while its tape is in the deck. |
| 21 | Tape crate rim | [`boombox/assets/crate-frame.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/crate-frame.svg) | 120 x 120 | Orange plastic crate around the tape library. | 9-slice border: 30px corners stay fixed and the edges stretch. The centre is not drawn. |
| 22 | Crate inside | [`boombox/assets/crate-floor.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/crate-floor.svg) | 60 x 60 | Inside of the crate, seen in the gaps between cases. | Must tile seamlessly. |
| 23 | Tape reel | [`boombox/assets/reel.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/reel.svg) | 42 x 42 | Two per cassette, spin while playing. | Rotates around its centre, so keep it round and centred. |
| 24 | Piano key | [`boombox/assets/key.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/key.svg) | 56 x 80 | Shared base for all 5 transport keys. | Shifts down 6% when pressed. Play stays pressed while music plays. |
| 25 | Key icon: previous | [`boombox/assets/icon-prev.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/icon-prev.svg) | 24 x 24 | Previous song (rewind). | Drawn on the key at 42% width, centred a little above the middle. |
| 26 | Key icon: play | [`boombox/assets/icon-play.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/icon-play.svg) | 24 x 24 | Play / resume. | – |
| 27 | Key icon: next | [`boombox/assets/icon-next.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/icon-next.svg) | 24 x 24 | Next song (fast-forward). | – |
| 28 | Key icon: stop | [`boombox/assets/icon-stop.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/icon-stop.svg) | 24 x 24 | Pause. | – |
| 29 | Key icon: eject | [`boombox/assets/icon-eject.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/icon-eject.svg) | 24 x 24 | Eject the tape (pauses music). | – |
| 30 | Missing cover | [`boombox/assets/cover-placeholder.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/cover-placeholder.svg) | 64 x 64 | Shown on a tape label or case spine when a playlist has no cover image (and on demo tapes). | Square. |
| 31 | App icon | [`boombox/assets/icon.svg`](https://github.com/jerridthomas-79/mygames/blob/main/boombox/assets/icon.svg) | 64 x 64 | Browser tab and home-screen icon. | iOS home screens prefer a 180 x 180 PNG; a polished version could add one. |

## Visuals that are not image files

These are drawn with page code or text. A designer may want to restyle them, but they are not image files:

| Visual | Where | Notes |
|---|---|---|
| LCD text (artist / song) and glow | `style.css` → `.lcd` | Courier New, green with glow; scrolls when the text is too long |
| Case spine J-card colours, stripes and fonts | `layout.js` → `SPINE_STYLES` | 12 looks; each playlist always gets the same one. Fonts are system fonts. |
| Handwritten tape label text | `style.css` → `.tape .label .name` | Marker Felt on iPhone, otherwise a cursive fallback. A custom font could be added. |
| Control labels (VOLUME, SHUFFLE, ...) | `style.css` → `.ctl-label` | Text from `layout.js` |
| Header, panels, buttons, toast | `style.css` | Plain page styling |
| Meter motion: needle swing, LED levels, peak hold, face glow | `meters.js` | Driven by a simulated beat or the microphone; not art |
| Effects: speaker pulse, reel spin, case pull-out, tape eject / insert, deck glow while dragging | `style.css` (keyframes `thump`, `spin`, `eject`, `insert`; `.deck.over`) | Motion, not art |
| Playlist covers | Spotify | Real images from Spotify; not ours to replace |

## Related page

The visualizer (`/visualizer/`) has no image files: its effects are drawn live in `visualizer/app.js`.
