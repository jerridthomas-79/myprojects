# AiWidget

**Live:** https://jerridthomas-79.github.io/aiwidget/

20 trending AI social-media visual formats, simulated live as stacked 3D boxes. Click or tap a box to open a full-screen version with more detail and controls.

Everything is plain HTML, CSS and vanilla JS (ES modules): no build step, no frameworks, no CDN files, no AI calls and no images. Every preview is drawn procedurally on a canvas.

## Files
```
index.html
css/themes.css         color & design schemes (tokens)
css/style.css          layout, 3D boxes, full-screen panel
js/main.js             boot, layout, interactions
js/stack.js            3D box creation + stacking layout
js/fullscreen.js       expand/collapse, browse, pause, speed, save
js/themes.js           theme registry + picker
js/loop.js             one shared requestAnimationFrame loop
js/previews/index.js   registry: id -> preview module
js/previews/kit.js     shared drawing helpers + makePreview()
js/previews/*.js       one module per widget
data/widgets.json      the dataset
assets/logo.png        header logo (transparent, cut from the logo artwork)
assets/favicon-64.png  favicon
assets/icon-180.png    home-screen icon
```

## Preview modules
Each module exports `create(canvas, { mode })`, where `mode` is `"box"` or `"full"`, and returns `{ start(), stop(), resize() }` (plus `frame()`, `destroy()`, `setSpeed()` and `controls`).
Box previews run at about 30fps; full previews at 60fps. Off-screen boxes pause, and all boxes pause while a widget is open full screen.

## Full-screen tools
- ← / → (or swipe sideways) to browse widgets, Space to pause, S to save the frame as a PNG, Esc (or swipe down) to close
- Speed: 0.5×, 1×, 2×
- Each widget adds its own controls (sliders, toggles, text, buttons, dragging, tapping)

## Themes
The page defaults to **Graphite**, a subtle dark theme. The picker in the header switches between Graphite, Midnight, Ink, Dusk and Paper, and the choice is saved per device.
To add a theme, copy a block in `css/themes.css`, give it a new `data-theme` name, and add it to `js/themes.js`. Box sides are tinted from each widget's accent with `color-mix()`, using the theme's `--face-base`, `--tint-top` and `--tint-side`.

## Accessibility & performance
- Every box is a `<button>` with an `aria-label`; Tab moves between boxes, Enter opens, Esc closes, focus returns to the box.
- `prefers-reduced-motion`: no bobbing, previews show a still frame, full screen starts paused with a play button.
- One shared `requestAnimationFrame` loop; off-screen boxes pause; all boxes pause while a widget is open; canvas pixel ratio capped at 2. If drawing runs long, box previews slow down automatically.

## Run locally
Any static server works, e.g. `python3 -m http.server` in the repo root, then open http://localhost:8000.

## Deploy
GitHub Pages → Settings → Pages → Deploy from a branch → `main` / `(root)`.
