# Aircombat – art asset list

Every picture used by the game. Make each one as a **PNG with alpha** (ocean tile is opaque) at the "Make it" size (4× the in-game size),
keep the same proportions and facing direction, and save it with the exact file name into `aircombat/assets/`.
The game draws every picture at its in-game size, so a bigger, sharper image simply looks better.

## How to use with ChatGPT

1. Upload this file and the current PNG of the asset you want (they are in the `assets/` folder of this zip).
2. Paste the prompt for that asset. Ask for one image at a time.
3. Check the background is transparent and the nose / front faces the listed direction.
4. Save it with the same file name and replace the old one in `aircombat/assets/`.

Tip: use the player sprite as the style reference first, then ask ChatGPT to keep "the same art style as the player plane" for the rest so everything matches.

## Shared style (already included in each prompt below)

> Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

## Summary

| File | Group | In game | Make it | Facing |
|---|---|---|---|---|
| `player.png` | Player | 48×48 | 192×192 | nose pointing UP |
| `enemy_fighter.png` | Enemies | 32×32 | 128×128 | nose pointing DOWN |
| `enemy_ace.png` | Enemies | 32×32 | 128×128 | nose pointing DOWN |
| `enemy_bomber.png` | Enemies | 64×56 | 256×224 | nose pointing DOWN |
| `enemy_gunboat.png` | Enemies | 40×72 | 160×288 | bow (front) pointing DOWN |
| `turret.png` | Enemies | 20×20 | 80×80 | gun barrel pointing UP |
| `boss_bomber.png` | Bosses | 200×140 | 800×560 | nose pointing DOWN |
| `boss_battleship.png` | Bosses | 140×320 | 560×1280 | bow (front) pointing DOWN |
| `bullet_player.png` | Shots | 6×16 | 24×64 | pointing UP |
| `bullet_beam.png` | Shots | 10×28 | 40×112 | pointing UP |
| `missile.png` | Shots | 8×18 | 32×72 | pointing UP |
| `bullet_enemy.png` | Shots | 10×10 | 40×40 | round, any |
| `pickup_spread.png` | Pickups | 28×28 | 112×112 | round badge |
| `pickup_rapid.png` | Pickups | 28×28 | 112×112 | round badge |
| `pickup_beam.png` | Pickups | 28×28 | 112×112 | round badge |
| `pickup_homing.png` | Pickups | 28×28 | 112×112 | round badge |
| `pickup_energy.png` | Pickups | 28×28 | 112×112 | round badge |
| `pickup_bonus.png` | Pickups | 28×28 | 112×112 | round badge |
| `explosion.png` | Effects | 64×64 | 256×256 | round, any |
| `ocean_tile.png` | Background | 128×128 | 512×512 | seamless tile |
| `island_1.png` | Background | 160×120 | 640×480 | any |
| `island_2.png` | Background | 120×160 | 480×640 | any |
| `island_3.png` | Background | 200×140 | 800×560 | any |
| `cloud_1.png` | Background | 160×90 | 640×360 | any |
| `cloud_2.png` | Background | 120×70 | 480×280 | any |
| `title_logo.png` | Title | 300×90 | 1200×360 | n/a |

## Player

### player.png

- In game: 48×48 px · Make it: **192×192 px**, transparent PNG
- Facing: nose pointing UP

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: F-15 Eagle player jet in polished silver-blue with a cyan canopy, amber wingtips, swept wings and two visible engines and tail fins.

Orientation: nose pointing UP.
Image size: 192x192 pixels (aspect ratio 48:48).
```

## Enemies

### enemy_fighter.png

- In game: 32×32 px · Make it: **128×128 px**, transparent PNG
- Facing: nose pointing DOWN

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Su-35-inspired Flanker in olive and slate camouflage with separated twin engines, a long pointed nose and amber wingtips.

Orientation: nose pointing DOWN.
Image size: 128x128 pixels (aspect ratio 32:32).
```

### enemy_ace.png

- In game: 32×32 px · Make it: **128×128 px**, transparent PNG
- Facing: nose pointing DOWN

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Su-57-inspired ace in scarlet and charcoal with bright silver trim, angular wings and two exposed engine exhausts.

Orientation: nose pointing DOWN.
Image size: 128x128 pixels (aspect ratio 32:32).
```

### enemy_bomber.png

- In game: 64×56 px · Make it: **256×224 px**, transparent PNG
- Facing: nose pointing DOWN

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Su-34-inspired strike jet with a broad two-seat cockpit, jagged blue-gray panels, swept wings and twin engines.

Orientation: nose pointing DOWN.
Image size: 256x224 pixels (aspect ratio 64:56).
```

### enemy_gunboat.png

- In game: 40×72 px · Make it: **160×288 px**, transparent PNG
- Facing: bow (front) pointing DOWN
- Turret mounts (x, y as fractions of width/height): (0.5, 0.66)

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Fast modern patrol gunboat with a dark steel hull, enclosed angular bridge, navy windows and amber deck markings. Leave a round mount at (50%, 66%).

Orientation: bow (front) pointing DOWN.
Image size: 160x288 pixels (aspect ratio 40:72).
```

### turret.png

- In game: 20×20 px · Make it: **80×80 px**, transparent PNG
- Facing: gun barrel pointing UP

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Small rotating turret with a centered armored base, one up-pointing barrel, bright metal bevels and an amber indicator.

Orientation: gun barrel pointing UP.
Image size: 80x80 pixels (aspect ratio 20:20).
```

## Bosses

### boss_bomber.png

- In game: 200×140 px · Make it: **800×560 px**, transparent PNG
- Facing: nose pointing DOWN
- Turret mounts (x, y as fractions of width/height): (0.17, 0.44), (0.35, 0.4), (0.65, 0.4), (0.83, 0.44)

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A fictional modern heavy jet bomber with four engine pods, sweeping wings, steel-blue armor, amber markings and a bright core at (50%, 55%). Keep round turret mounts at (17%, 44%), (35%, 40%), (65%, 40%) and (83%, 44%).

Orientation: nose pointing DOWN.
Image size: 800x560 pixels (aspect ratio 200:140).
```

### boss_battleship.png

- In game: 140×320 px · Make it: **560×1280 px**, transparent PNG
- Facing: bow (front) pointing DOWN
- Turret mounts (x, y as fractions of width/height): (0.5, 0.17), (0.5, 0.29), (0.25, 0.5), (0.75, 0.5), (0.5, 0.74), (0.5, 0.86)

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A fictional modern missile cruiser with an angular gray hull, inset launch-cell details and a glowing bridge core at (50%, 50%). Keep six round turret mounts at (50%, 17%), (50%, 29%), (25%, 50%), (75%, 50%), (50%, 74%) and (50%, 86%).

Orientation: bow (front) pointing DOWN.
Image size: 560x1280 pixels (aspect ratio 140:320).
```

## Shots

### bullet_player.png

- In game: 6×16 px · Make it: **24×64 px**, transparent PNG
- Facing: pointing UP

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A glowing yellow-white tracer bullet, a short bright capsule shape with a soft warm glow, pointing up.

Orientation: pointing UP.
Image size: 24x64 pixels (aspect ratio 6:16).
```

### bullet_beam.png

- In game: 10×28 px · Make it: **40×112 px**, transparent PNG
- Facing: pointing UP

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A piercing energy bolt: long cyan-white glowing streak with a bright white core, pointing up.

Orientation: pointing UP.
Image size: 40x112 pixels (aspect ratio 10:28).
```

### missile.png

- In game: 8×18 px · Make it: **32×72 px**, transparent PNG
- Facing: pointing UP

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A small homing rocket: slim gray body, red nose tip, tiny fins, orange flame at the back, pointing up.

Orientation: pointing UP.
Image size: 32x72 pixels (aspect ratio 8:18).
```

### bullet_enemy.png

- In game: 10×10 px · Make it: **40×40 px**, transparent PNG
- Facing: round, any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A round glowing enemy cannon shell: hot pink-orange orb with a white-hot center and soft glow.

Orientation: round, any.
Image size: 40x40 pixels (aspect ratio 10:10).
```

## Pickups

### pickup_spread.png

- In game: 28×28 px · Make it: **112×112 px**, transparent PNG
- Facing: round badge

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Amber beveled octagonal badge with white arrows fanning out.

Orientation: round badge.
Image size: 112x112 pixels (aspect ratio 28:28).
```

### pickup_rapid.png

- In game: 28×28 px · Make it: **112×112 px**, transparent PNG
- Facing: round badge

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Violet beveled octagonal badge with three white stacked chevrons.

Orientation: round badge.
Image size: 112x112 pixels (aspect ratio 28:28).
```

### pickup_beam.png

- In game: 28×28 px · Make it: **112×112 px**, transparent PNG
- Facing: round badge

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Cyan beveled octagonal badge with a white lightning bolt.

Orientation: round badge.
Image size: 112x112 pixels (aspect ratio 28:28).
```

### pickup_homing.png

- In game: 28×28 px · Make it: **112×112 px**, transparent PNG
- Facing: round badge

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Scarlet beveled octagonal badge with a white rocket in targeting brackets.

Orientation: round badge.
Image size: 112x112 pixels (aspect ratio 28:28).
```

### pickup_energy.png

- In game: 28×28 px · Make it: **112×112 px**, transparent PNG
- Facing: round badge

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Green beveled octagonal badge with a white battery and bolt.

Orientation: round badge.
Image size: 112x112 pixels (aspect ratio 28:28).
```

### pickup_bonus.png

- In game: 28×28 px · Make it: **112×112 px**, transparent PNG
- Facing: round badge

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: Gold beveled octagonal badge with a white star.

Orientation: round badge.
Image size: 112x112 pixels (aspect ratio 28:28).
```

## Effects

### explosion.png

- In game: 64×64 px · Make it: **256×256 px**, transparent PNG
- Facing: round, any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A single cartoon explosion burst seen from above: bright yellow-white core, orange fire, dark gray smoke puffs at the edge. Round overall shape.

Orientation: round, any.
Image size: 256x256 pixels (aspect ratio 64:64).
```

## Background

### ocean_tile.png

- In game: 128×128 px · Make it: **512×512 px**, opaque PNG
- Facing: seamless tile

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Fills the whole square edge to edge.

Subject: Seamless square deep navy-blue water texture with fine directional ripples. Fully opaque with a continuous wrap on all four edges.

Orientation: seamless tile.
Image size: 512x512 pixels (aspect ratio 128:128).
```

### island_1.png

- In game: 160×120 px · Make it: **640×480 px**, transparent PNG
- Facing: any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A lush tropical island with two lobes, a central lagoon, turquoise reefs and a broken surf line.

Orientation: any.
Image size: 640x480 pixels (aspect ratio 160:120).
```

### island_2.png

- In game: 120×160 px · Make it: **480×640 px**, transparent PNG
- Facing: any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A long narrow island with a jagged rock ridge, deep-green trees and thin pale beaches.

Orientation: any.
Image size: 480x640 pixels (aspect ratio 120:160).
```

### island_3.png

- In game: 200×140 px · Make it: **800×560 px**, transparent PNG
- Facing: any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A wide tropical island with a small airstrip and a dock, deep forest and mountain ridges.

Orientation: any.
Image size: 800x560 pixels (aspect ratio 200:140).
```

### cloud_1.png

- In game: 160×90 px · Make it: **640×360 px**, transparent PNG
- Facing: any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A fluffy white cumulus cloud seen from above, soft edges, light blue-gray shading underneath.

Orientation: any.
Image size: 640x360 pixels (aspect ratio 160:90).
```

### cloud_2.png

- In game: 120×70 px · Make it: **480×280 px**, transparent PNG
- Facing: any

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, no text, no logos. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A small wispy white cloud seen from above, soft edges, light blue-gray shading.

Orientation: any.
Image size: 480x280 pixels (aspect ratio 120:70).
```

## Title

### title_logo.png

- In game: 300×90 px · Make it: **1200×360 px**, transparent PNG
- Facing: n/a

Prompt:

```
Top-down view (camera looking straight down), for a vertical-scrolling 2D arcade shoot-em-up set in modern Pacific airspace. Detailed late-1990s arcade sprite art, clean dark outline, soft top-left lighting, saturated colors. Use fictional liveries: no real national insignia, lettering as specified below. Centered, filling the frame, on a fully transparent background (PNG with alpha), with no shadow and no border.

Subject: A wide metallic AIRCOMBAT wordmark in bold italic lettering over a dark navy instrument panel with bright cyan rules and amber corner accents. Render the text exactly as AIRCOMBAT.

Orientation: n/a.
Image size: 1200x360 pixels (aspect ratio 300:90).
```
