# Find Your Flavor · East River Farms

A static, mobile-first "virtual store" for East River Farms Medical Dispensary (Sioux Falls, SD).
Visitors pass a 21+ age check, see a wireframe storefront, step inside an isometric line-art store,
and either browse the zones or answer six questions at the Consult Counter. The page then walks
them (a gold dotted path) to the shelf with options that fit, and shows their top picks.

Plain HTML, CSS and JavaScript. No build step, no framework, no tracking, no cookies, no outside
requests (system fonts only). The one external link is the client's real order page.

## Files

```
index.html             age gate + app shell
css/style.css          all styling (palette at the top)
js/journey.config.js   ALL editable copy, questions, answers, weights, shelves
js/products.js         shelf rules, product cards, formatting
js/store.js            SVG store + storefront drawing, zones, pan/zoom, walk path
js/journey.js          question flow + scoring engine
js/flavormap.js        the 3D Flavor Orbits (canvas)
js/app.js              screen routing: gate → landing → store → journey → results
data/flower.json       menu snapshot (135 products, pulled 2026-12-03)
assets/                put the client's logo here
```

## Questions? bulletin board

A cork board by the store entrance with a softly pulsing "?". Tapping it walks up to the board and opens it full screen: sticky notes (I'm new here, Help for what ails me, Vaporizers 101, Ways to take it, Reading the label, Safety & storage), each with a cartoon drawing, that lift when you hover or tap and open a short info sheet. "Help for what ails me" lets people pick an ailment and jump to the matching Flavor Orbit.

- All the wording is in `board` in `js/journey.config.js` (draft: please review, ideally with your medical lead). Keep each point to a line or two.
- The drawings are in `js/board.js`; a note's `art` picks one and `color` picks which store-section color its paper uses.
- It's also in the Zones menu as "Questions? Bulletin Board".

## Themes

Visitors pick a look from the **Theme** button (palette icon) in the top bar; their phone remembers it (a display preference saved on the device, nothing sent anywhere).

- The colors for each theme live in `css/themes.css` (Classic is the `:root` block in `css/style.css`).
- The names, blurbs and menu swatches are in `themes` in `js/journey.config.js`.
- **The default** for first-time visitors is `data-theme` on `<html>` in `index.html` (currently **market**).
- Preview any theme with `?theme=name`, e.g. `https://jerridthomas-79.github.io/erf/?theme=dusk`.
- Each store section has its own color (`--z-mellow`, `--z-counter`, …), and the Flavor Orbits always stay a night sky.

## Flavor Orbits

A second way to explore the menu, drawn in 3D on a canvas. A glowing wireframe core sits inside six
tilted orbit rings, one per effect (Focus, Uplifted, Ease stress, Body ease, Wind down, Appetite).
Every flower on the menu is a bead circling its ring, trailing the colour of its top terpene.

- Drag to spin, pinch or scroll to zoom. Zooming in homes in on the bead nearest your finger or
  cursor; the orbits slow to a stop and its card opens with flavor notes written from the lab data.
- Tap a ring (or its chip at the bottom) to swing it face-on with every flower on it labelled.
- Surf the orbit: on a flower card, swipe left or right (on the card or the sky behind it), tap ‹ ›, or press ← → to step through the other flowers on the same ring. The dots and "Swipe to surf the orbit" at the top of the card show where you are; the card gives a small nudge the first time it opens.
- The reset button (⟲), "Zoom out", or Escape returns to the full view.
- After Find Your Flavor, "See them in orbit" lights up just your picks (★ My picks).

How flowers are placed: each one is scored with the weights of the matching answer to the
journey's first question, then compared within each effect. With `balance: true` (in
`flavorMap` in the config) every ring gets an even share: the best fits are placed first, and a
flower whose favourite ring is already full goes to its next-best ring, with its favourite shown
on its card as "also fits". Set `balance: false` to let every flower sit on its single best fit.

## Try it locally

The page loads `data/flower.json` with `fetch`, so open it through a local web server, not by
double-clicking the file:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

The age gate uses `sessionStorage`, so it asks again in each new tab or browser session.

## Updating the menu

Replace `data/flower.json` with a fresh export in the same shape:

```json
{ "source": "...", "pulled": "2026-12-03", "products": [
  { "name": "Butter Cheese", "brand": "Dakota Natural Growers", "type": "Hybrid", "form": "Flower",
    "thc": 22.37, "cbd": null, "totalTerpenes": 2.64, "dominantTerpene": "Myrcene",
    "terpenes": {"Myrcene":1.91,"Pinene":0.44,"Limonene":0.18,"Linalool":0.07,"Humulene":0.04},
    "lineage": null, "prices": {"1g":10,"3.5g":30,"7g":50,"14g":90,"28g":170},
    "sale": {"3.5g":24,"28g":136} } ] }
```

- `type` is `Indica`, `Sativa` or `Hybrid`. `form` is `Flower` or `Shake`.
- Leave `terpenes` as `{}` and `totalTerpenes` / `dominantTerpene` as `null` when the lab didn't list
  them. Those products still show up and get scored on type, THC and price, with a
  "terpene data not listed" tag.
- `sale` is `null` or the sale prices by size. Sale prices are what the journey uses for budget.
- `pulled` drives the "Menu prices as of …" note.
- Medical prices only.

## Where things show up

| Zone | Rule |
|---|---|
| Flavor Wall: Mellow / Bright / Calm / Clear / Spark | top terpene, or "rich in" a terpene (see `shelves` in the config) |
| Value Shelf | 28g price ≤ $100 |
| Shake Bin | `form == "Shake"` |
| On Sale Rack | has a `sale` price |

Note: no product in this snapshot has linalool as its top terpene, so the Calm shelf uses its
"rich in" rule (0.25%+ linalool). A product can sit on two shelves.

## Editing the journey (Phase 2)

Everything lives in `js/journey.config.js`: question wording, answers, the weight each answer adds,
the summary sentence, the "flip side" wording, the age and gate text, the footer, and the Lab Board
cards. The comment at the top of that file explains each weight type. You don't need to touch
`journey.js` to change questions or scoring.

- Add or remove a question: add/remove an entry in `journey.questions`. `multi: true, max: 2`
  makes it pick-up-to-2.
- The "flip side" pick shows only when an answer has `flip: true` (question 4, "Yes"). It uses the
  opposite of the customer's goal group (`relax` / `energize`) from `flipProfiles`.
- An answer with `note` shows that note on the results (used for "start low, go slow").

## Logo

`assets/logo.jpg` is the client's logo (white on black). The page blends it with
`mix-blend-mode: screen`, so the black drops away on the dark green. It shows on the age gate, the
header and the storefront sign. An SVG version would be sharper: save it in `assets/` and point
`brand.logo` in the config at it. Set `brand.logo` to `null` to fall back to a text wordmark.

## Deploy (GitHub Pages)

1. Repo → Settings → Pages → Source: "Deploy from a branch" → `main`, folder `/ (root)`.
2. GitHub Pages on a private repo needs a paid GitHub plan. On a free plan, make the repo public
   first (Settings → General → Danger Zone → Change visibility).
3. Test the live URL on an iPhone: age gate, store pan/zoom, the journey, and the results walk.

### Linking or embedding from eastriverfarms.com

Link:

```html
<a href="https://jerridthomas-79.github.io/erf/">Find Your Flavor</a>
```

Embed:

```html
<iframe src="https://jerridthomas-79.github.io/erf/" title="Find Your Flavor"
  style="width:100%;height:85vh;border:0;border-radius:12px" loading="lazy"></iframe>
```

## Compliance notes

- No product "cures" or "treats" anything; copy says "people often choose…", "ask our staff".
- The compliance footer is on every screen after the gate.
- The menu's generic "effects" scores are left out (they're the same for every product of a type).
- The ADHD "flip side" pick is worded as what some people report, not a medical claim.
- **Owner to review all copy before launch.**

## Open questions for the owner

1. An SVG of the logo, and brand colors?
2. Age gate: 21+ as requested, or 18+ with a medical card? (`ageGate.minAge` + wording in the config)
3. Final journey questions and wording (Phase 2).
4. Staff names or photos at the Consult Counter, or keep the generic figures?
5. Add other categories later (vapes, edibles, concentrates)?

## The shop changes with the theme

Each theme also reshapes the store and the storefront (see `SHOP` in `js/store.js`):

| Theme | Room | Floor | Extras | Storefront |
|---|---|---|---|---|
| Market | box | planks | bunting, rug | striped awnings, chalkboard A-frame |
| Prairie | long, with a back window | tiles | plants | false front, sun, clouds, sunflowers |
| Dusk | rounded corners | dots | string lights, rug | moon, stars, lit windows, string lights |
| Pop | rounded corners | checker | bunting, balloons | wavy awnings, spinning OPEN! burst, balloons |
| Calm | rounded corners | planks | hanging plants | wood slats, hanging plants |
| Neon | box | tiles | neon tubes, lava lamp | brick, glowing sign, flickering OPEN sign, street lamp |
| Classic | the original | dots | none | the original |

- **Staff:** the two people behind the Consult Counter can be tapped. Each has their own help menu (config `staff`: PLACEHOLDER names Riley and Sam).
- **Top bar:** round icon buttons (store, store sections, Flavor Orbits, change the look, Find Your Flavor). Hovering, or tabbing with the keyboard, shows a small label. The logo goes back home to the storefront.
- **Store view:** the store opens close-up on the Consult Counter (`homeBox` in `js/store.js`). The ⤢ button shows the whole room.
- **Front doors:** tap the storefront doors (or press Step Inside) and they slide apart with an automatic-door "whoosh". The sound is made in the browser with Web Audio (`doorWhoosh` in `js/app.js`), so there is no audio file. A phone on silent mode won't play it.
- **EXIT sign:** a glowing sign by the entrance takes you back out to the storefront. "Exit to the front door" is also in the Zones menu.
- **Refreshment Stand:** config `zones.refresh` (placeholder copy; delete the block to remove the stand).
- **Easter eggs:** tap the 4:20 clock, the shop cat napping on the counter, the potted plant, and (in Neon) the lava lamp. The lines are in config `eggs`.
- All animation stops under "reduce motion". The neon OPEN sign blinks at most twice every 3.4 seconds.
