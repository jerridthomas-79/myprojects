// Boombox layout: where each graphic sits.
// All boombox coordinates are in the 1000 x 700 coordinate space of assets/boombox-body.svg.
// When the body graphic is redrawn, move the parts here so they line up with it.
// Cassette coordinates are in the 260 x 162 space of assets/cassette.svg.
window.LAYOUT = {
  body: { w: 1000, h: 700 },

  speakerLeft:  { x: 40,  y: 350, w: 270, h: 270 },
  speakerRight: { x: 690, y: 350, w: 270, h: 270 },

  // Radio tuner display. Artist / song text is drawn inside "text"; the needle moves along "scale".
  display: { x: 330, y: 105, w: 340, h: 120,
    text:  { x: 18, y: 12, w: 304, h: 62 },   // relative to the display
    scale: { x: 18, y: 82, w: 304, h: 26 } },  // relative to the display

  knobVolume: { x: 60,  y: 110, w: 100, h: 100, label: 'VOLUME' },
  knobTuning: { x: 840, y: 110, w: 100, h: 100, label: 'TUNING' },

  switchShuffle: { x: 195, y: 130, w: 90, h: 50, label: 'SHUFFLE' },
  switchRepeat:  { x: 715, y: 130, w: 90, h: 50, label: 'REPEAT' },

  // Meter bridge (glowing strip under the controls): two analog VU meters with a 10-band LED EQ between them.
  // VU: the needle turns around a pivot below the face (outside the meter, so it is clipped), from minDeg (silence) to maxDeg (loud).
  vuLeft:  { x: 58,  y: 250, w: 200, h: 84, label: 'L',
    needle: { x: 98, y: 10, w: 4, h: 100 }, minDeg: -48, maxDeg: 48 },   // needle relative to the meter; pivot = its bottom centre
  vuRight: { x: 742, y: 250, w: 200, h: 84, label: 'R',
    needle: { x: 98, y: 10, w: 4, h: 100 }, minDeg: -48, maxDeg: 48 },
  eq: { x: 300, y: 250, w: 400, h: 84,
    bars: { x: 22, y: 8, w: 356, h: 58, count: 10 },   // relative to the EQ panel; bars are spread evenly across w
    barW: 26, peakH: 4 },

  // Cassette deck: the window graphic, and the spot a cassette sits in once inserted.
  deck:     { x: 345, y: 350, w: 310, h: 200 },
  deckTape: { x: 370, y: 368, w: 260, h: 162 },

  // Piano keys, left to right.
  keys: { x: 345, y: 562, w: 310, h: 80, gap: 6,
    order: ['prev', 'play', 'next', 'stop', 'eject'] },

  // Cassette shell (assets/cassette.svg, 260 x 162).
  cassette: { w: 260, h: 162,
    label: { x: 22, y: 14, w: 216, h: 62 },
    reelLeft:  { cx: 82,  cy: 108, r: 21 },
    reelRight: { cx: 178, cy: 108, r: 21 } },

  // Cassette case seen from the spine (assets/case-spine.svg, 650 x 100), as stacked in the library crate.
  // The coloured J-card strip, the playlist name and the small cover are drawn by the page, then the clear case on top.
  spine: { w: 650, h: 100,
    card:  { x: 22, y: 8, w: 606, h: 84 },   // coloured J-card paper behind the plastic
    text:  { x: 40, y: 14, w: 484, h: 72 },  // playlist name
    cover: { x: 536, y: 16, w: 68, h: 68 } }, // playlist cover thumbnail
};

// J-card looks for spines. Each playlist gets one of these (picked from its ID, so it stays the same).
// bg = paper colour, fg = text colour, band = optional stripe colour, font = CSS font, italic / upper = text style.
window.SPINE_STYLES = [
  { bg: '#f2efe6', fg: '#c8102e', band: '#c8102e', font: '"Arial Black", Impact, sans-serif', upper: true },
  { bg: '#1c1c22', fg: '#f4f1ea', font: 'Georgia, "Times New Roman", serif', upper: true },
  { bg: '#f4d21f', fg: '#111111', font: 'Impact, "Arial Black", sans-serif', upper: true },
  { bg: '#6a2c91', fg: '#f6e7ff', font: '"Snell Roundhand", "Brush Script MT", cursive', italic: true },
  { bg: '#e2502b', fg: '#fff4e0', font: '"Avenir Next Condensed", "Arial Narrow", sans-serif', upper: true },
  { bg: '#dfe9d0', fg: '#22402a', band: '#3a7d44', font: '"Courier New", monospace', upper: true },
  { bg: '#1f4fa8', fg: '#ffffff', font: '"Arial Black", Impact, sans-serif', upper: true },
  { bg: '#ffffff', fg: '#222222', band: '#e2502b', font: '"Futura", "Century Gothic", sans-serif', upper: true },
  { bg: '#9fd3e6', fg: '#14324a', font: '"Marker Felt", "Comic Sans MS", cursive' },
  { bg: '#2a2a2a', fg: '#f4d21f', band: '#f4d21f', font: 'Impact, "Arial Black", sans-serif', upper: true },
  { bg: '#e9a8c4', fg: '#3a0f24', font: '"Didot", "Bodoni 72", Georgia, serif', italic: true },
  { bg: '#3d6b4f', fg: '#f6e7b4', font: '"Rockwell", "American Typewriter", Georgia, serif', upper: true },
];

