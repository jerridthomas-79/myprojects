# MyLife: memory for Claude

MyLife is the owner's suite of personal mapping products. Each product is a "category" folder.
**Contact Sonar** (`contactSonar/`) is product 01.

## Where the live code is

- The deployed Contact Sonar is the separate repo **`jerridthomas-79/contactsonar`** (public, GitHub Pages, pushed to `main`).
  `contactSonar/` here is a snapshot. After changing the live app, copy the changed files here too.
- Release checklist for Contact Sonar:
  1. Bump `?v=` on the script tags in `index.html`.
  2. Check in headless Chromium (see `contactSonar/test/`) and look at the screenshots.
  3. Commit and push the live repo.
  4. Update `contactSonar/docs/HISTORY.md` here.

## Read first

- `contactSonar/docs/HISTORY.md`: every release, the owner's requests and the decisions behind them.
- `contactSonar/docs/TECH-NOTES.md`: internals and MapLibre 5.6 workarounds (terrain, tiles). Don't remove them without re-testing.
- `planning/REMINDERS.md` and `planning/ROADMAP.md`: what is open.

## Working with the owner

- They iterate fast, from their phone, and test on the live Pages site. Tell them to reload when a change ships.
- When offering choices, number them. They often reply with just the number.
- They like reminders framed with two choices: **"Let's discuss now"** or **"Remind me tomorrow"**.
- Keep the look consistent: dark background, neon blue `#22b8ff`, Chakra Petch and Inter fonts, temperature colors from purple (cold) to red (hot).
- Contacts are personal data. Never put real contact details in commits, tests or requests to outside services.
  `contactSonar/test/sample-contacts.vcf` is fake.
- Every contact is assumed to be aged 40–60, which matters for fun-fact copy.

## Open items

- A reminder is scheduled for Dec 04 06:37 UTC covering MyLife, legends, demo mode and the deck narration to-do (`trig_018FmRiGd5DXhs6apUP87aRs`).
- Unconfirmed: whether Save works for pasted Google links, and whether the 115 ft terrain threshold feels right.
