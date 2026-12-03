---
name: pitch-presentation
description: Build a standalone, single-file HTML presentation in the "Pitch Presentation" style - a minimalist dark, neon-glow deck with a live 3D infographic beside the text that rebuilds itself slide by slide, a rotating timeline dial of milestones, a scrubber, swipe/keyboard navigation and a Play mode that advances at reading speed. Use this whenever the user asks for a pitch deck, presentation, slides, keynote, demo-day deck, investor pitch, product launch story, project retrospective or "a presentation of this conversation/project", especially when they mention timelines, a story from idea to details, a 3D or animated infographic, or the Contact Sonar / MyLife deck style - even if they don't say "Pitch Presentation" by name. Not for editable .pptx/Google Slides files unless they want this style too.
---

# Pitch Presentation

Turns a story into one self-contained HTML file: text on the left, and on the right a 3D vector scene that changes with
every slide. Underneath it, a dial of milestones turns as the story advances. It was first made for the Contact Sonar
build story (MyLife product 01). `references/example-contact-sonar.html` is that original, a good reference for tone and for a
richly customized scene.

## What's in the skill

- `assets/template.html`: the deck. Theme tokens, slide vocabulary, the engine (3D math, dial, scrubber, Play, navigation)
  and the default **constellation** scene, which works for any topic. Edit only the parts marked `EDIT`.
- `assets/scene-globe.html`: the **globe** scene for stories about places. It swaps in for the default scene.
- `references/style-guide.md`: the design rules, slide patterns, pitch arcs, scene keyframe keys, behaviors and a
  hand-over checklist. Read it before writing slides; it's short.
- `scripts/embed_image.py`: embeds a logo or image as a data URI so the deck stays one file.
- `scripts/check_deck.js`: screenshots every slide at desktop and phone size and reports page errors and overflowing text.

## Workflow

1. **Gather the story.** Pull the milestones from what's available: the conversation, git log (`git log --reverse
   --date=format:'%b %d %H:%M'`), notes, a README or the user's outline. You want, in order: the hook, the moment the idea
   appeared (ideally a real quote), each meaningful step with its time, how it works, and what's next or the ask.
   If the user gave a goal (investor pitch, launch, review), pick the matching arc in the style guide. Ask only if the
   audience or purpose is truly unclear; otherwise choose and say so.
2. **Choose the scene.** Places involved (cities, customers, travel, offices, maps)? Use the globe. Otherwise keep the
   constellation. If the subject has a strong visual of its own and there's time, write a custom scene (see the style guide).
   It's what made the original memorable, since the picture literally rebuilt the product slide by slide.
3. **Copy the template** to the output location (for example `deck.html` in the project, or the scratchpad). For the globe,
   replace the template's `SCENE` `<script>` block with the contents of `scene-globe.html` and fill in its `GLOBE` data.
4. **Write the slides** in the `SLIDES` block: one `<section class="slide" data-k="…" data-when="…" data-scene='{…}'>` each,
   using the vocabulary in the style guide. Aim for 8–20 slides and at most ~90 words each. Give each slide a
   `data-scene` keyframe so the picture builds as the story does.
5. **Brand it.** Set `<title>`, the brand row, the canvas `aria-label` and the theme tokens if the brand isn't the default
   neon blue. Embed the logo with `python3 scripts/embed_image.py deck.html logo.png`, or use the text wordmark and remove
   the `<img>` tags.
6. **Check it.** Run `node scripts/check_deck.js deck.html <shots-dir>` (needs Playwright with Chromium; in sessions where it
   isn't installed, open the file in a browser instead). Look at a few screenshots: the title, a zoomed or busy slide and the
   last slide, at both sizes. Fix any errors or desktop overflow. Then search the file for leftover `EDIT` placeholders.
7. **Hand it over.** Send the file. Mention the controls in one line (arrows or swipe, space to play) and offer the
   obvious next step: a different arc, narration, or publishing it next to the project.

## Things that make or break it

- **The story is a timeline.** Real times and real quotes make it feel alive. Invented ones make it feel like a template.
  Never make up quotes; paraphrase without quotation marks if you have no source.
- **One idea per slide, one glowing phrase per headline.** If a slide needs scrolling on desktop, split it.
- **The picture must change on every slide.** A keyframe that's identical to the previous slide wastes the main effect.
  Reveal something, move the camera or switch an effect on.
- **Keep it one file and offline-safe.** No external scripts, images or data: only Google Fonts, which fall back gracefully.
- **Don't touch the engine** unless a behavior needs to change. If you do, re-run the check script, since the dial,
  scrubber and Play all share its state.
