# Reminders

## Scheduled

**When:** Dec 04, 2026 · 06:37 UTC. It's a one-time reminder that resumes the Claude Code session that built Contact Sonar.
**Scheduled task id:** `trig_018FmRiGd5DXhs6apUP87aRs`

Each topic comes with two choices: **Let's discuss now** or **Remind me tomorrow**.

1. **MyLife:** grow beyond contacts. Map places you've lived and countries and states you've visited, all with export functions.
2. **Legends:** the temperature legend today, plus a brainstorm of others: mood, time since you last saw someone, time zone,
   distance from home, and years lived or visit counts for MyLife.
3. **Demo mode:** generic sample contacts scattered around the map for first visits, cleared once you import your list.
   While it's on, show a clickable "Demo mode" marker whose tip says to load contacts to exit demo mode.
4. **To-do: deck narration.** Update Dec 03: the owner will record **their own voice** with the hidden recorder (`deck.html?record`) and upload the file to `contactSonar/audio/`. Then build playback from it (see TECH-NOTES). The original plan follows; its controls still apply.
   *Original (approved, option 1):* the deck reads itself aloud with the device's built-in voice (Web Speech API),
   free and offline. Play speaks each slide and advances when the voice finishes, and the timeline follows the speech.
   Bottom-bar controls: a mute/sound toggle, a **volume** slider and **speed** options (for example 0.75×, 1×, 1.25×, 1.5×).
   Voice quality depends on the device. Option 2, a recorded AI voice, would need a text-to-speech API key.

## Done

- "Remind me about pin mood selector": delivered and built (moods).
- "Remind me about export options": delivered and built (vCard export and share link).

## Waiting on the owner

- Answered Dec 03: Save did nothing for a bare `maps.app.goo.gl` link. Short links hide the location behind a redirect browsers can't follow, so Save now opens Place on map (`eb2e597`). Possible later: a US Census geocoder fallback for addresses Nominatim misses (untested: its host was blocked in the build sandbox).
- Does the **115 ft terrain threshold** feel right on a real hilly address?
