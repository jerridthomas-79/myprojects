# Pitch Presentation style guide

Use this when writing the slides, choosing a scene or adjusting the theme. The template already implements all of it;
this explains the choices so you can extend them without breaking the look.

## Contents
1. Look and feel
2. Layout
3. Slide vocabulary
4. Writing the story
5. Scenes and keyframes
6. Behaviors
7. Theming for another brand
8. Checklist

## 1. Look and feel

- **Minimal, dark, neon.** Pure black page with a faint radial navy glow toward the scene; a single electric accent
  (`--glow`, default `#22b8ff`) used for emphasis, glows and the active state. A second warm accent (`--gold`) is
  reserved for "suite"/"what's next" moments.
- **Type:** Chakra Petch (headings, kickers, labels, numbers; slightly technical) + Inter (body). Kickers and labels are
  uppercase with wide letter-spacing (.12–.16em). Headlines are sentence case, tight (line-height 1.08), with exactly one
  accented phrase in `<em>` that glows.
- **Light is information.** Glow (box/text shadow, canvas shadowBlur) marks what's current or done; dim, dashed or hollow marks
  what's in the future. Keep this rule everywhere: the scrubber, the dial and the 3D scene all use it.
- **Restraint:** one accent per headline, at most one quote per slide, 2–4 bullets, ≤ ~90 words a slide on desktop.

## 2. Layout

- Desktop: text column on the left (~42%, min 340px), 3D scene on the right, a slim control bar across the bottom.
- Phone (≤ 820px): scene on top (44% of the height), text below (scrolls inside its slide), the same bar at the bottom.
  The brand row hides and a small logo floats over the scene's top-left.
- The **dial** (a tilted ring of milestones) sits at the bottom of the scene, and the **scrubber** (dots on a line)
  sits in the bar. Both are drawn by the engine from each slide's `data-k` and `data-when`.

## 3. Slide vocabulary

| Pattern | Markup | Use for |
|---|---|---|
| Kicker | `<div class="when"><i></i>Dec 03 · 04:44 UTC <b>· The look</b></div>` | When it happened, and what kind of step it is |
| Suite badge | `<div class="suite"><span class="gradtext">MyLife</span><i></i><span>Suite</span><b>Product 01</b></div>` | Title slide of a product that belongs to a family |
| Title | `<h1>Contact <em>Sonar</em></h1>` | Slide 1 only |
| Headline | `<h2>Pins that <em>stay put</em>, beams that scale</h2>` | Every other slide; states the point, not the topic |
| Lead | `<p class="lead">` | One sentence that carries the slide if nothing else is read |
| Quote | `<blockquote>“…”<small>Who / when</small></blockquote>` | The real words that started a change. Very persuasive; use sparingly |
| Bullets | `<ul><li><b>Label:</b> detail</li></ul>` | 2–4 concrete facts |
| Chips | `.chips > .chip` (`.warn` orange, `.ok` green, `.gold`) | Tags, numbers, error lists, tech names |
| Cards | `.grid2 > .card > h3 + p` | Two to four side-by-side ideas (problem/answer, before/after, stack) |
| Stats | `.stat > div > b + span` | 2–4 big numbers |
| Inline code | `<span class="mono">` | Values, coordinates, file names |

## 4. Writing the story

The deck's signature is **a timeline from idea to details**: the first slide is the hook, the next is the moment the idea
appeared (quote the person), then one slide per meaningful step in order, then how it works, then what's next.

- Put **real timestamps** in `data-when` and the kicker when the story has them (git log, meeting notes, a
  conversation). Otherwise use phases ("Week 1", "Pilot", "Launch").
- Every headline should survive on its own: "Fly to a *best guess*, tap the building", not "Placement feature".
- Name problems honestly. A "saga" slide with `.chip.warn` items reads as credible, not weak.
- End with momentum: next steps, what's needed, or the ask (for an investor pitch, make the last slide the ask).
- `data-k` is the dial label: 1–2 words, unique, readable in caps ("Idea", "Moods", "Save", "Next").

**Pitch arcs that fit the template** (pick one, adapt freely):
- *Build story* (default): Start → Idea → Step… → Under the hood → Next.
- *Investor pitch:* Start → Problem → Insight → Product → Demo → Traction → Market → Model → Team → Ask.
- *Product launch:* Start → Why now → What's new (one slide per feature) → How it works → Availability → Next.
- *Project review:* Start → Goal → Milestones… → Results (stats) → Lessons → Next.

## 5. Scenes and keyframes

The engine eases every number in a slide's `data-scene` JSON, so the picture glides between slides instead of jumping.

- **Constellation** (default, built into the template): each slide is a star on a rising spiral around a wireframe core.
  It needs no data, so use it for any topic. Keys: `spin`, `zoom` (-1…1), `burst` (0…1). Set `data-accent="#hex"` on a
  slide to tint its node (for example, a mood or a warning color).
- **Globe** (`assets/scene-globe.html`): for anything with places. Edit the `GLOBE` block (center, outline, points with a
  label, sub-label, lon/lat and color, extra gold points). Keys: `show` (how many points), `beams`, `tags`, `rings`, `sweep`,
  `zoom` (-1 whole globe … 0 overview … 1 close-up), `focus` (point index), `extra`, `spin`, `mono`.
  Build the picture up slide by slide: show pins → beams → tags → zoom into the focus with rings → sweep → pull back with
  extra pins for "what's next".
- **Custom scene:** write a `Deck.start({keys, defaults, init, draw})` block. `draw(t, A, api)` gets eased values `A` and an
  api with `look(eye, target)`, `pr(point) → [x, y, depth]`, `poly(points)`, vector helpers, `GLOW`, `W`, `H`, `cur`, `N`,
  `calm` and `dialTop()`. See `references/example-contact-sonar.html` for a richer scene (temperature-colored pins, license
  plates turning into text tags, mood disks, terrain wobble, radar sweep), all driven per slide.
- Keep labels clear of the dial: skip any label whose y is below `api.dialTop()`.

## 6. Behaviors (all in the engine)

- Navigation: ← → keys, PageUp/PageDown, Home/End, swipe, clicking a scrubber dot or a dial node.
- **Play** (or space) advances at reading speed: max(7 s, words ÷ 3.4 s), about 200 words a minute. Reading progress
  shows as a ring around the current dial node and a thin line on the scrubber. It's timed by the real clock, so throttled
  frames don't stall it.
- The URL hash tracks the slide (`#5`), so a link can open on a slide.
- `prefers-reduced-motion` turns off drifting, pings and the sweep's rotation, and makes transitions instant.
- Standalone: one HTML file. Images are embedded as data URIs (`scripts/embed_image.py`). The only external request is Google
  Fonts, which falls back cleanly offline.

## 7. Theming for another brand

Change the tokens in `:root`. Keep `--glow-rgb` in sync with `--glow`, because the canvas reads it. Keep the background near
black: the glow language needs a dark ground. If a brand has no logo, use the text wordmark in the brand row and delete both
`<img>` tags. Swap the fonts only if the brand requires it, keeping a technical display face plus a neutral sans.

## 8. Checklist before handing over

- [ ] `<title>` is 2–4 words, and the canvas `aria-label` describes the picture.
- [ ] Every slide has a unique `data-k` and a `data-when`. Slide 1 is the hook; the last slide looks ahead or asks.
- [ ] No placeholder text left (search for "EDIT").
- [ ] `scripts/check_deck.js` reports no page errors and no desktop overflow, and the screenshots look right at both sizes.
- [ ] The file opens by double-click (no server needed).
