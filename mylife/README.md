# MyLife

MyLife is a suite of personal mapping products: small, private, browser-only apps that put the people
and places in your life on a 3D globe you can fly into.

Each product lives in its own folder (its "category") and shares one look: an electric neon-blue
sonar theme on a dark vector globe, with no servers and the data kept on your device.

| # | Product | Category folder | What it does | Status |
|---|---------|-----------------|--------------|--------|
| 01 | **Contact Sonar** | [`contactSonar/`](contactSonar/) | Your phone contacts on a globe, from orbit down to a sonar-style street view, with moods, terrain and a radar sweep | Live at the `contactsonar` repo's GitHub Pages site |
| 02 | **MyLife places** *(idea)* | — | Places you've lived, countries and states you've visited, all exportable | Planned, see [`planning/ROADMAP.md`](planning/ROADMAP.md) |

## Where things are

- [`contactSonar/`](contactSonar/): a snapshot of the Contact Sonar app, its build-story deck and its test harness.
  The live, deployed copy is the separate `jerridthomas-79/contactsonar` repository (GitHub Pages serves it).
- [`contactSonar/docs/HISTORY.md`](contactSonar/docs/HISTORY.md): every release and decision, from the first question onward.
- [`contactSonar/docs/TECH-NOTES.md`](contactSonar/docs/TECH-NOTES.md): how the app works inside, and the library bugs it works around.
- [`contactSonar/deck.html`](contactSonar/deck.html): the standalone presentation of how it was built.
- [`planning/REMINDERS.md`](planning/REMINDERS.md): open reminders and their schedule.
- [`planning/ROADMAP.md`](planning/ROADMAP.md): ideas for the suite and for Contact Sonar.
- [`CLAUDE.md`](CLAUDE.md): working memory for Claude sessions on this project.
- [`.claude/skills/pitch-presentation/`](.claude/skills/pitch-presentation/): the **Pitch Presentation** skill, which builds decks in the style of the Contact Sonar build story. It loads automatically in Claude Code sessions opened on this repo.

## Suite conventions

- **Private by default.** Data stays on the device, in browser storage. Only addresses go out for geocoding.
- **No build step.** Plain HTML, CSS and JavaScript, so any product can be hosted on GitHub Pages as-is.
- **Shared look.** Dark background, neon blue `#22b8ff` glow, the Chakra Petch and Inter fonts, and a purple → red temperature scale.
- **Exports.** Every product should let you take your data out in standard formats (vCard today; KML, GeoJSON and iCal are candidates).
