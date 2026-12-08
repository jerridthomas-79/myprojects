# Contact Sonar: build history

Contact Sonar is MyLife product 01. It was built in one long conversation between Dec 2 and Dec 3, 2026 (times in UTC).
Quotes are the owner's own words.

## The idea, Dec 02 · 21:56

> "Is it possible to see a vector 3D visualization of a map of the US as seen from orbit with locations of any contacts
> in my phones list that have addresses, and plot those locations. Then letting me zoom in further and further all the
> way to the point where it's a street view in an echolocation style map with the address beacon pinning to the spot?
> Would be cool to have a dropdown with all the names that were plotted with a toggle to remove from the visualization"

First build: a MapLibre globe with OpenFreeMap vector tiles in a matrix-green sonar style. It imports an iPhone `.vcf`
export, geocodes the addresses with Nominatim and has a People dropdown with show/hide toggles. The repo was then made
public and GitHub Pages switched on.

## Releases

| When (UTC) | Commit | What changed | Prompted by |
|---|---|---|---|
| Dec 02 21:56 | `cd7656e` | Globe-to-street contact map | The opening request |
| Dec 03 04:24 | `aace54f` | Pins became map layers (they had drifted); beams scale with zoom; a sonar wave from the beam base; unlocated addresses left off the map | "Pins lose preciseness…" |
| Dec 03 04:26 | `fdadd3b` | Addresses typed into a contact's Notes count; contacts with no address get no pin | "…or what looks like an address in the Notes section" |
| Dec 03 04:44 | `5356a8a` | Neon-blue theme, pins colored by average annual temperature, license-plate name tags, single tap = approach and double tap = street view | "Swap the matrix green to electric neon blue…" |
| Dec 03 05:23 | `218efe1` | Moods (Party, Shy, Drinking, Nerd, Family) with vector icons, fun facts for ages 40–60, disable contacts, manual placement (lat/long, map links, garbage-proof parser), logo | Mood selector + placement requests |
| Dec 03 05:32 | `773077f` | The mood is shown as an animated 1-second "material" on the sonar disks (option 1), replacing 3D props | "Would it be easier to just animate the street view layer itself…" → "1" |
| Dec 03 05:47 | `d46a566` | Hamburger menu: vCard (.vcf) export for one or all, share link to the current view | "Not iCal, I meant whatever format iPhones need" |
| Dec 03 06:04 | `e3c4660` | Fixed saving pasted map links; Copy and Google Maps buttons under addresses | "the save button didn't save it" |
| Dec 03 06:05 | `43f3cd0` | Green check for verified, orange for hand-placed; saved contact moves up and flashes | "On save, accept the pin…" |
| Dec 03 06:11 | `3414c8d` | Enter location understands pasted Google share messages | "Save did not work" |
| Dec 03 06:14 | `e0e4411` | Guided Place on map: fly to a loose best guess, tap the exact building | "Do option 1" |
| Dec 03 06:34 | `e4b294d` | Plain first-name + state text from the Overview zoom inward | "Change the license plate to just text…" |
| Dec 03 06:38 | `edea958` | License plates removed entirely | "I want the license plate image and concept gone" |
| Dec 03 06:52 | `f082e85` | Brighter mood sonar at every zoom; zoom-out stops where the lower 48 touch the screen edges; mood icons beside other contacts' names | "Let's increase the opacity…" |
| Dec 03 07:19 | `e289678` | 3D terrain near street view, only with ≥ 35 m (~115 ft) of relief within ~1 km | "in order for the elevation effect to trigger, it must be a decent shift" |
| Dec 03 07:20 | `1b03939` | Radar/lidar sweep out to the outer ring with a fading trail | "add a Doppler type laser/lidar line…" |
| Dec 03 07:30 | `17f4435` | Standalone build-story deck with a 3D timeline | "create a standalone html file … presentation deck" |
| Dec 03 07:31 | `f2f5e69` | Deck marks Contact Sonar as MyLife product 01 | "ContactSonar is part of MyLife" |
| Dec 03 07:40 | — | Hamburger menu ends with a link to the presentation (opens in a new tab) | "Add a link to the presentation at the end of the hamburger menu" |
| Dec 03 ~08:00 | — | Street-view beacons in the style of a loot drop: a wide glowing column with rising diamonds and a shield cap showing the mood icon, all in the mood color; beams capped so the cap stays in view | "make the pins look more like this… cap should resemble… that mood icon" |
| Dec 03 ~08:30 | `779627b` | A nebula in the beacon's complementary color swirls around the cap (one layer behind, one in front); pin dots became line-art house icons | "a nebulous swirl around the beacon… a little home icon" → "only swirling around the entire Cap" |
| Dec 03 ~08:20 | `741c166` | Deck brought up to date: 25 slides, adding the deck itself, the narration Q&A, the Pitch Presentation skill, the Claude.ai plan Q&A (Apple vs Google sign-in), beacons and the cap swirl; the scene draws the beacon, swirl and house pins | "update the presentation to this point with all conversation… and any side bar q&a" |
| Dec 03 ~09:55 | `eb2e597` | Pasting a bare short share link (maps.app.goo.gl) and tapping Save now opens Place on map at the contact's area; any Save message scrolls into view | Phone screenshot: "When I click save, nothing happens" |
| Dec 03 ~16:00 | `fc575b9` | Deck: an "Open the app" button in the bottom bar (house icon only on phones), and the logo links back to the map | "Add link from presentation to go back to the main page" |
| Dec 03 ~17:00 | `0e511f3` | Hidden narration recorder: open `deck.html?record`, press Rec, talk and move the slides yourself; it saves one file with the audio and every slide-change time. `tools/narration.py` turns it into `narration.m4a` plus per-slide transcripts | "want to make when the presentation moves to the next slide for each myself" · "I don't want [others doing a voiceover]" |
| Dec 03 ~17:40 | `bb41f15` | The owner's own narration (8½ min, one take at 11:23 local) plays in the deck: slides switch on their cues, the spoken cue word "mark" is cut out (24 times), one early tap moved to the end of its sentence; mute, volume, speed (1×/1.25×/1.5×/0.75×) | The uploaded take |
| Dec 03 ~17:50 | `4f0c9f9` | Narration: cut the aside at the end of slide 23 ("No, that's all I got to say… or I meant mark"); talk now runs 8:18 | "Cut the aside at the end of slide 23" |
| Dec 03 ~18:10 | `e50b674` | Demo mode: 14 sample contacts across US cities (moods and temperatures built in, one unlocated to try placing), a gold "Demo mode" marker whose tip says to load contacts to exit; import clears it, Forget data brings it back; nothing is saved while in demo | "Let's plug in the demo mode feature" |

## Decisions worth remembering

- **Moods:** option 1 (animate the sonar disks) beat 3D props and a separate 3D layer.
- **Export:** vCard 3.0, the format the iPhone Contacts app imports. iCal was a misunderstanding.
- **Placing pins:** option 1, a guided Place on map (no API key). Option 2, Google geocoding with an API key, is parked for later.
- **Labels:** plates were tried, then dropped for plain text: white first name, state in the pin's temperature color.
- **Zoom-out limit:** the contiguous US just fills the screen. Alaska and Hawaii contacts need a pan at that zoom.
- **Terrain threshold:** 35 m (~115 ft) of relief within ~1 km. The owner should confirm it feels right on real hilly addresses.

## Bugs found and fixed along the way

- Pins drifted: `.pin{position:relative}` overrode MapLibre's marker positioning. Pins became map layers.
- "9 Lot Ln" became "9": the apartment-unit stripper was too greedy.
- A MapLibre 5.6 crash (`_updateRetainedTiles` reading `key`) while a GeoJSON source was re-tiled at street zoom, fixed by patching `OverscaledTileID.children`.
- Saving Google links failed five ways (the fifth: a bare short link's explanation appeared below the fold, so Save looked dead): short links carry no location, the box cut text at 600 characters, drafts were wiped on refresh, and share text never reached the address step.
- A hidden menu item still showed because a global `button{display:…}` overrode `[hidden]`.
- Terrain: MapLibre 5.6 crashes when terrain is toggled mid-flight, can't drape terrain on the globe, and leaves the camera's ground-following frozen after animations. All three are worked around (see TECH-NOTES).
