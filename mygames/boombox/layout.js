// Boombox layout: where each graphic sits.
// All boombox coordinates are in the 1000 x 600 coordinate space of assets/boombox-body.svg.
// When the body graphic is redrawn, move the parts here so they line up with it.
// Cassette coordinates are in the 260 x 162 space of assets/cassette.svg.
window.LAYOUT = {
  body: { w: 1000, h: 600 },

  speakerLeft:  { x: 40,  y: 250, w: 270, h: 270 },
  speakerRight: { x: 690, y: 250, w: 270, h: 270 },

  // Radio tuner display. Artist / song text is drawn inside "text"; the needle moves along "scale".
  display: { x: 330, y: 105, w: 340, h: 120,
    text:  { x: 18, y: 12, w: 304, h: 62 },   // relative to the display
    scale: { x: 18, y: 82, w: 304, h: 26 } },  // relative to the display

  knobVolume: { x: 60,  y: 110, w: 100, h: 100, label: 'VOLUME' },
  knobTuning: { x: 840, y: 110, w: 100, h: 100, label: 'TUNING' },

  switchShuffle: { x: 195, y: 130, w: 90, h: 50, label: 'SHUFFLE' },
  switchRepeat:  { x: 715, y: 130, w: 90, h: 50, label: 'REPEAT' },

  // Cassette deck: the window graphic, and the spot a cassette sits in once inserted.
  deck:     { x: 345, y: 250, w: 310, h: 200 },
  deckTape: { x: 370, y: 268, w: 260, h: 162 },

  // Piano keys, left to right.
  keys: { x: 345, y: 462, w: 310, h: 80, gap: 6,
    order: ['prev', 'play', 'next', 'stop', 'eject'] },

  // Cassette shell (assets/cassette.svg, 260 x 162).
  cassette: { w: 260, h: 162,
    label: { x: 22, y: 14, w: 216, h: 62 },
    reelLeft:  { cx: 82,  cy: 108, r: 21 },
    reelRight: { cx: 178, cy: 108, r: 21 } },
};
