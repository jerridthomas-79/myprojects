# Boffymania: art brief for ChatGPT

Hand this to ChatGPT to (re)make the game's pictures. 64 pictures in all: **14 done**, **50 still placeholders** (marked ⬜). Redo the done ones too if you like.

## How to use it

1. Work through the batches below, **one ChatGPT chat per batch** so each set stays consistent.
2. At the start of the chat, paste the batch's **setup message** (and attach the reference it mentions).
3. Then paste one picture's **prompt** at a time. Check the result against the batch's **must have** list;
   if it misses something, say what to fix ("make the background transparent", "point it up", "less margin").
4. Download it and save it with the **exact file name** shown, into the folder shown
   (`.png` preferred; `.webp` or `.jpg` with the same name also work).
5. Check it in the game: title screen → **🎨 Art** → **↻ Reload art**. The picture should say *new art*,
   and the Animations tab shows it moving at game size.

If you're handing this to Codex or another agent instead: the same rules apply; it must save each file over
the existing one in `boffymania/assets/…` without renaming anything, and must not edit `manifest.js`.

## Contents

- [Boffy, top-down gameplay frames](#boffy-top-down-gameplay-frames) — 7 pictures, 7 to do
- [Boffy, front-view poses for the title, cards and score bar](#boffy-front-view-poses-for-the-title-cards-and-score-bar) — 14 pictures, 0 to do
- [Candy bar minis and pickups](#candy-bar-minis-and-pickups) — 7 pictures, 7 to do
- [Toy obstacles](#toy-obstacles) — 14 pictures, 14 to do
- [Level floors (one per level, they take turns)](#level-floors-one-per-level-they-take-turns) — 3 pictures, 3 to do
- [Achievement badges](#achievement-badges) — 18 pictures, 18 to do
- [Title logo](#title-logo) — 1 picture, 1 to do

## Boffy, top-down gameplay frames

Folder: `boffymania/assets/boffy/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 512×512 PNG, fully transparent background; Seen from directly above; Boffy walks toward the TOP edge (his face peeks toward the top); Centered, whole body inside the canvas with about 6% margin on every side; Same size, position and proportions in every frame (they're shown one after another); Thick white sticker outline, no ground shadow, no text. Art style: Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. The character is a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile.
```

Reference: Attach your Boffy reference sheet (or a couple of the finished pictures in assets/boffy/, e.g. boffy_idle_01.png) so he looks the same as the screen art.

**Must have** (check every picture):

- 512×512 PNG, fully transparent background
- Seen from directly above; Boffy walks toward the TOP edge (his face peeks toward the top)
- Centered, whole body inside the canvas with about 6% margin on every side
- Same size, position and proportions in every frame (they're shown one after another)
- Thick white sticker outline, no ground shadow, no text

### ⬜ to do · `boffy_top_walk_01.png`

Top-down walk 1/4: left foot forward, right arm reaching forward. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Walk cycle frame 1 of 4: left foot stepping forward, right arm swinging forward, left arm back. Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ⬜ to do · `boffy_top_walk_02.png`

Top-down walk 2/4: feet together, arms at sides. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Walk cycle frame 2 of 4: both feet together mid-stride, arms close to the sides. Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ⬜ to do · `boffy_top_walk_03.png`

Top-down walk 3/4: right foot forward, left arm reaching forward. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Walk cycle frame 3 of 4: right foot stepping forward, left arm swinging forward, right arm back. Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ⬜ to do · `boffy_top_walk_04.png`

Top-down walk 4/4: feet together, arms at sides. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Walk cycle frame 4 of 4: both feet together mid-stride, arms close to the sides (slightly different from frame 2). Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ⬜ to do · `boffy_top_idle.png`

Top-down idle: standing, arms resting. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Standing still, long arms resting at the sides, feet together. Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ⬜ to do · `boffy_top_grab.png`

Top-down grab: both paws reaching forward. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Both long arms stretched forward toward the top of the canvas grabbing a candy, happy. Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ⬜ to do · `boffy_top_hurt.png`

Top-down hurt: dazed, arms flung out. Recommended size 512×512; shown 100 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Dazed after stepping on a toy, arms flung out to the sides, little swirly stars around his head. Show Boffy from directly above (top-down game view), walking toward the TOP of the canvas: we see the top of his fuzzy head with his face mask peeking toward the top edge, his shoulders, arms and feet. Centered, same size in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

## Boffy, front-view poses for the title, cards and score bar

Folder: `boffymania/assets/boffy/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 512×512 PNG (portraits 256×256), fully transparent background; Front view, facing the viewer; full body with feet touching the bottom of the canvas (about 4% margin); Centered left-to-right; same size and scale as the other frames of the same animation; Portraits: head and shoulders filling the square; Thick white sticker outline, no ground shadow, no text. Art style: Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. The character is a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile.
```

Reference: Attach your Boffy reference sheet so every pose matches.

**Must have** (check every picture):

- 512×512 PNG (portraits 256×256), fully transparent background
- Front view, facing the viewer; full body with feet touching the bottom of the canvas (about 4% margin)
- Centered left-to-right; same size and scale as the other frames of the same animation
- Portraits: head and shoulders filling the square
- Thick white sticker outline, no ground shadow, no text

### ✅ done · `boffy_idle_01.png`

Card idle 1/4 (level intro + pause cards). Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Standing relaxed, long arms hanging straight down beside the body, soft smile. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_idle_02.png`

Card idle 2/4 (level intro + pause cards). Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Same as idle 1 but breathing in: body very slightly taller, arms swaying a tiny bit outward. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_idle_03.png`

Card idle 3/4 (level intro + pause cards). Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Same as idle 1 with eyes gently closed in a slow blink. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_idle_04.png`

Card idle 4/4 (level intro + pause cards). Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Same as idle 1, breathing out, arms back to hanging. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_sad.png`

Time's up: sad (game over when the goal was missed). Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Standing sad with drooping shoulders, arms hanging, small frown, eyebrows tilted up. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_cheer_01.png`

Level clear 1/2: both arms up. Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Both arms thrown up in the air cheering, big open smile. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_cheer_02.png`

Level clear 2/2: little hop, arms up. Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Small happy hop with both feet off the ground, arms up in a V, eyes closed happily. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_cry_01.png`

Game over 1/2: crying. Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Crying with a couple of tears, paws near the face, frown. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_cry_02.png`

Game over 2/2: crying (tears lower). Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Same as crying frame 1 with the tears further down the cheeks, shoulders shaking slightly. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_wave_01.png`

Title wave 1/3. Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Waving hello with the right paw raised (frame 1 of 3: paw tilted left), big friendly smile. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_wave_02.png`

Title wave 2/3. Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Waving hello with the right paw raised (frame 2 of 3: paw straight up), big friendly smile. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_wave_03.png`

Title wave 3/3. Recommended size 512×512; shown 150 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Waving hello with the right paw raised (frame 3 of 3: paw tilted right), big friendly smile. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 512x512 px.
```

### ✅ done · `boffy_bust_happy.png`

Score bar portrait: happy. Recommended size 256×256; shown 56 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Head and shoulders portrait of Boffy, happy smile, square crop. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ✅ done · `boffy_bust_sad.png`

Score bar portrait: hurt/sad. Recommended size 256×256; shown 56 px tall in the 540×960 game.

```
Boffy: a friendly plush three-toed sloth with royal-blue fuzzy fur, long dangly arms with three small tan claws, short legs, a cream/beige face mask, dark brown eye patches, shiny black eyes, small dark nose and a little smile. Head and shoulders portrait of Boffy, sad frown, square crop. Show Boffy full body, facing the viewer, standing with feet touching the bottom center of the canvas (leave ~4% margin). Keep the same size and proportions in every frame so frames line up when animated. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

## Candy bar minis and pickups

Folder: `boffymania/assets/candy/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 256×256 PNG, fully transparent background; The object fills the canvas with only a small margin (about 5%) - the game sizes it by the whole picture; Seen from above (lying on the floor), centered; No logos, brand names or text on wrappers; Thick white sticker outline, no ground shadow. Art style: Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas.
```

Reference: No reference needed. Ask for one image at a time.

**Must have** (check every picture):

- 256×256 PNG, fully transparent background
- The object fills the canvas with only a small margin (about 5%) — the game sizes it by the whole picture
- Seen from above (lying on the floor), centered
- No logos, brand names or text on wrappers
- Thick white sticker outline, no ground shadow

### ⬜ to do · `mini.png`

Candy bar mini (the main thing to grab, 1 mini). Recommended size 256×256; shown 30 px tall in the 540×960 game.

```
A fun-size mini candy bar (crispy peanut-butter crunch bar) in a shiny bright yellow wrapper with orange and blue stripes and crimped silver ends, no logo or text, lying flat, seen from above. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `mini_gold.png`

Golden mini (rare, 50 points, disappears after a few seconds). Recommended size 256×256; shown 36 px tall in the 540×960 game.

```
The same fun-size mini candy bar but in a sparkling GOLD foil wrapper with little shine stars, no logo or text. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `mini_bag.png`

Bag of minis (counts as 5 minis). Recommended size 256×256; shown 56 px tall in the 540×960 game.

```
A small open party bag overflowing with several a fun-size mini candy bars in yellow wrappers. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `pickup_clock.png`

Alarm clock (+5 seconds). Recommended size 256×256; shown 46 px tall in the 540×960 game.

```
A cute red twin-bell alarm clock with a happy face dial. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `pickup_heart.png`

Heart (+1 life) and the life icon in the score bar. Recommended size 256×256; shown 44 px tall in the 540×960 game.

```
A glowing golden-outlined red heart power-up with a soft shine. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `pickup_sneaker.png`

Speedy sneaker (run faster for 6 seconds). Recommended size 256×256; shown 46 px tall in the 540×960 game.

```
A bright blue-and-white kids' sneaker with little speed lines and a lightning bolt on the side. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `icon_star.png`

Sparkle particle (effects). Recommended size 128×128; shown 24 px tall in the 540×960 game.

```
A small shiny yellow five-pointed star sparkle. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 128x128 px.
```

## Toy obstacles

Folder: `boffymania/assets/toys/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 384×384 PNG, fully transparent background; Seen from directly above; anything that moves (car, figures, robot, dino, dart, teeth) points its FRONT toward the TOP edge; The toy fills the canvas with only a small margin (about 5%); No logos, brand names or text (the wooden block's single letter A is the only exception); Thick white sticker outline, no ground shadow. Art style: Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas.
```

Reference: No reference needed. Ask for one image at a time. Keep every toy generic: no brand names, logos or real characters.

**Must have** (check every picture):

- 384×384 PNG, fully transparent background
- Seen from directly above; anything that moves (car, figures, robot, dino, dart, teeth) points its FRONT toward the TOP edge
- The toy fills the canvas with only a small margin (about 5%)
- No logos, brand names or text (the wooden block's single letter A is the only exception)
- Thick white sticker outline, no ground shadow

### ⬜ to do · `toy_brick_red.png`

Building brick: Ouch! Don't step on them.. Recommended size 384×384; shown 64 px tall in the 540×960 game.

```
A single red plastic toy building brick (2x4 studs), generic, no logo, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_brick_blue.png`

Building brick: Ouch! Don't step on them.. Recommended size 384×384; shown 38 px tall in the 540×960 game.

```
A single blue plastic toy building brick (2x2 studs), generic, no logo, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_brick_yellow.png`

Building brick: Ouch! Don't step on them.. Recommended size 384×384; shown 52 px tall in the 540×960 game.

```
A single yellow plastic toy building brick (2x3 studs), generic, no logo, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_racecar.png`

Race car: Zooms across the floor and bounces off the walls.. Recommended size 384×384; shown 74 px tall in the 540×960 game.

```
A small die-cast toy race car with flame decals, bright orange with black wheels, generic, no logo, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_ball.png`

Bouncy ball: Bounces all over the room.. Recommended size 384×384; shown 50 px tall in the 540×960 game.

```
A shiny rubber bouncy ball with a red and yellow star pattern, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_marbles.png`

Marbles: Slippery! Boffy slides when he steps on them.. Recommended size 384×384; shown 66 px tall in the 540×960 game.

```
A small scattered cluster of six colorful glass marbles with swirls, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_soldier.png`

Army figure: Stops and shoots foam darts at Boffy.. Recommended size 384×384; shown 70 px tall in the 540×960 game.

```
A 1980s-style toy army action figure in green camo with a helmet, holding a chunky toy dart blaster pointing forward, generic original character, no logo, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_dart.png`

Foam dart: Fired by the army figure.. Recommended size 384×384; shown 36 px tall in the 540×960 game.

```
A single orange foam toy dart with a blue rubber tip pointing up, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_barbarian.png`

Barbarian figure: Slowly marches after Boffy.. Recommended size 384×384; shown 78 px tall in the 540×960 game.

```
A 1980s-style muscular toy barbarian action figure with a blonde bob haircut, tan skin, fur loincloth, chest harness and a raised toy sword pointing forward, generic original character, no logo, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_top.png`

Spinning top: Wanders around wherever it likes.. Recommended size 384×384; shown 58 px tall in the 540×960 game.

```
A colorful wooden spinning top with rainbow spiral stripes, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_teeth.png`

Wind-up teeth: Hop, hop, chomp! Hops toward Boffy.. Recommended size 384×384; shown 52 px tall in the 540×960 game.

```
A pair of wind-up chattering toy teeth with big white teeth, pink gums, orange feet and a metal wind-up key, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_robot.png`

Tin robot: Marches around in squares.. Recommended size 384×384; shown 66 px tall in the 540×960 game.

```
A retro silver tin wind-up toy robot with a red antenna, round eyes and a dial on its chest, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_block.png`

Wooden block: Solid. Walk around it.. Recommended size 384×384; shown 70 px tall in the 540×960 game.

```
A chunky wooden alphabet toy block with a big colorful letter A on top, painted edges, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

### ⬜ to do · `toy_dino.png`

Rubber dino: Shakes, then charges!. Recommended size 384×384; shown 86 px tall in the 540×960 game.

```
A green rubber toy T-rex dinosaur with a big head and tiny arms, generic, seen from directly above. Seen from directly above (top-down view, like a top-down video game), pointing UP: the front of the object faces the top edge of the canvas. Centered on the canvas with a small margin. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 384x384 px.
```

## Level floors (one per level, they take turns)

Folder: `boffymania/assets/floors/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 1080×1920 PNG or JPG (9:16 portrait), OPAQUE - no transparency, no sticker outline; Top-down view filling the whole image, with a light baseboard frame about 1.5% wide around all four edges; Fairly plain and evenly lit so candy and toys stand out; no toys, furniture or people; The top ~13% sits under the score bar, so nothing important there. Art style: Cute bright cartoon style matching a plush-toy game, soft lighting.
```

Reference: No reference needed.

**Must have** (check every picture):

- 1080×1920 PNG or JPG (9:16 portrait), OPAQUE — no transparency, no sticker outline
- Top-down view filling the whole image, with a light baseboard frame about 1.5% wide around all four edges
- Fairly plain and evenly lit so candy and toys stand out; no toys, furniture or people
- The top ~13% sits under the score bar, so nothing important there

### ⬜ to do · `bg_floor_1.png`

Level floor (warm honey-colored wooden floorboards). Recommended size 1080×1920; shown 960 px tall in the 540×960 game.

```
Top-down view of a cozy kids' playroom floor for a mobile game, 9:16 portrait, warm honey-colored wooden floorboards with a soft baseboard frame around the edge of the room. Leave the floor fairly plain and evenly lit so toys and candy stand out. No toys, no furniture, no people. Opaque, fills the whole image, no sticker outline. Cute bright cartoon style matching a plush-toy game. Size 1080x1920 px.
```

### ⬜ to do · `bg_floor_2.png`

Level floor (a big round colorful kids' rug). Recommended size 1080×1920; shown 960 px tall in the 540×960 game.

```
Top-down view of a cozy kids' playroom floor for a mobile game, 9:16 portrait, a big round colorful kids' rug with rings of color on a light wooden floor, baseboard frame around the edge. Leave the floor fairly plain and evenly lit so toys and candy stand out. No toys, no furniture, no people. Opaque, fills the whole image, no sticker outline. Cute bright cartoon style matching a plush-toy game. Size 1080x1920 px.
```

### ⬜ to do · `bg_floor_3.png`

Level floor (interlocking foam play-mat tiles in bright primary colors (plain, no letters), baseboard frame around the edge). Recommended size 1080×1920; shown 960 px tall in the 540×960 game.

```
Top-down view of a cozy kids' playroom floor for a mobile game, 9:16 portrait, interlocking foam play-mat tiles in bright primary colors (plain, no letters), baseboard frame around the edge. Leave the floor fairly plain and evenly lit so toys and candy stand out. No toys, no furniture, no people. Opaque, fills the whole image, no sticker outline. Cute bright cartoon style matching a plush-toy game. Size 1080x1920 px.
```

## Achievement badges

Folder: `boffymania/assets/badges/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 256×256 PNG, fully transparent background; A round medal with a short red-and-blue ribbon on top, centered, filling most of the canvas; One big simple picture in the middle that still reads at small size; numbers only where the prompt asks; All badges the same shape, size and gold rim so they look like a set; Thick white sticker outline, no ground shadow. Art style: Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no logos, no shadow on the ground, centered on a square canvas.
```

Reference: No reference needed. Ask for them one at a time but say they're a matching set.

**Must have** (check every picture):

- 256×256 PNG, fully transparent background
- A round medal with a short red-and-blue ribbon on top, centered, filling most of the canvas
- One big simple picture in the middle that still reads at small size; numbers only where the prompt asks
- All badges the same shape, size and gold rim so they look like a set
- Thick white sticker outline, no ground shadow

### ⬜ to do · `badge_first_mini.png`

Badge: First Bite (grab your first mini). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(250, 190, 50)) showing a yellow-wrapped mini candy bar, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_minis50.png`

Badge: Sugar Rush (grab 50 minis in one game). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(245, 150, 50)) showing the number 50 and a candy bar, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_minis150.png`

Badge: Candy Hoarder (grab 150 minis in one game). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(225, 100, 40)) showing a pile of candy bars with the number 150, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_gold.png`

Badge: Gold Rush (grab a golden mini). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(240, 200, 60)) showing a golden candy bar, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_chain10.png`

Badge: Chomp Chain (build a 10-mini chain). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(90, 170, 240)) showing a chain link and x10, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_level3.png`

Badge: Toy Box Explorer (clear level 3). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(90, 190, 110)) showing an open toy box with the number 3, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_level5.png`

Badge: Playroom Pro (clear level 5). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(50, 150, 90)) showing a toy trophy with the number 5, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_level10.png`

Badge: Toy Box Champion (clear level 10). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(120, 70, 210)) showing a golden crown with the number 10, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_perfect.png`

Badge: Untouchable (clear a level without getting hit). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(120, 200, 200)) showing a little feather, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_speedy.png`

Badge: Speedy Sloth (reach a level's goal with 20+ seconds left). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(60, 120, 230)) showing a winged sneaker, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_score2000.png`

Badge: Rising Star (score 2,000 points). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(250, 200, 60)) showing a single gold star, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_score10000.png`

Badge: Superstar (score 10,000 points). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(250, 160, 40)) showing two gold stars and the text 10K, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_score25000.png`

Badge: Legend (score 25,000 points). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(230, 110, 30)) showing a golden crown and the text 25K, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_big_heart.png`

Badge: Big Heart (have 5 hearts at once). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(220, 50, 70)) showing a big glowing heart with a plus sign, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_bricks10.png`

Badge: Ouch Ouch Ouch (step on 10 building bricks in total). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(210, 60, 60)) showing a red toy brick with a little bandage, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_minis1000.png`

Badge: Mini Mountain (grab 1,000 minis in total). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(200, 140, 90)) showing a mountain of candy bars, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_games10.png`

Badge: Regular (play 10 games). Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round shiny achievement medal badge with a short red-and-blue ribbon on top, a colorful medal face (rgb(110, 130, 160)) showing a little play-room door sign with the number 10, gold rim, glossy. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

### ⬜ to do · `badge_locked.png`

Badge: not unlocked yet. Recommended size 256×256; shown 64 px tall in the 540×960 game.

```
A round grey achievement medal badge with a short grey ribbon, a big question mark in the middle, slightly faded. Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 256x256 px.
```

## Title logo

Folder: `boffymania/assets/ui/`

**Setup message** (paste once at the start of the chat):

```
I'm making art for a cute mobile game called Boffymania. I'll ask for one picture at a time. Every picture in this chat must follow these rules: 1024×384 PNG (8:3), fully transparent background; Reads exactly Boffymania - check the spelling; Chunky rounded white letters with a royal-blue outline on a blue ribbon banner; Thick white sticker outline around the whole logo. Art style: Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no logos, no shadow on the ground, centered on a square canvas.
```

Reference: No reference needed.

**Must have** (check every picture):

- 1024×384 PNG (8:3), fully transparent background
- Reads exactly Boffymania — check the spelling
- Chunky rounded white letters with a royal-blue outline on a blue ribbon banner
- Thick white sticker outline around the whole logo

### ⬜ to do · `logo.png`

Title logo 'Boffymania'. Recommended size 1024×384; shown 150 px tall in the 540×960 game.

```
Game title logo reading exactly 'Boffymania' in chunky rounded bubbly letters, white letters with royal-blue outline, on a blue ribbon banner, wide 8:3 shape. (This one DOES contain text.). Cute 3D plush-toy look, soft fuzzy felt texture, bright saturated colors, gentle studio lighting, thick white sticker outline around the whole shape, fully transparent background (PNG with alpha), no text, no logos, no shadow on the ground, centered on a square canvas. Size 1024x384 px.
```
