/* The "Questions?" bulletin board: sticky notes pinned to cork, each opening a short info
 * sheet. Copy lives in FYF_CONFIG.board (js/journey.config.js); the cartoon drawings are here. */
(function () {
  "use strict";
  const FYF = (window.FYF = window.FYF || {});
  const CFG = window.FYF_CONFIG;
  const esc = (s) => FYF.esc(String(s));

  /* ---------- cartoon drawings (120×96, thick ink outlines, friendly faces) ---------- */
  const INK = "#23201f";
  const face = (x, y, gap) =>
    `<circle cx="${x - gap}" cy="${y}" r="2.8" fill="${INK}" stroke="none"/><circle cx="${x + gap}" cy="${y}" r="2.8" fill="${INK}" stroke="none"/>` +
    `<path d="M${x - 5} ${y + 6} q5 5 10 0" fill="none"/>` +
    `<circle cx="${x - gap - 5}" cy="${y + 5}" r="3" fill="#ff8fa3" stroke="none" opacity="0.55"/><circle cx="${x + gap + 5}" cy="${y + 5}" r="3" fill="#ff8fa3" stroke="none" opacity="0.55"/>`;
  const sparkle = (x, y, s) => `<path d="M${x} ${y - s} V${y + s} M${x - s} ${y} H${x + s}" fill="none" stroke-width="2.5"/>`;

  const ART = {
    newbie: () => `
      <path d="M60 52 V30" fill="none"/>
      <path d="M60 40 C47 38 38 27 41 15 C54 15 62 27 60 40Z" fill="#7cc96f"/>
      <path d="M60 34 C70 30 81 21 81 10 C68 10 60 21 60 34Z" fill="#a6df88"/>
      <path d="M37 58 H83 L77 88 H43 Z" fill="#f08a5d"/>
      <rect x="33" y="50" width="54" height="11" rx="5" fill="#f6a983"/>
      ${face(60, 70, 8)}
      ${sparkle(95, 22, 6)}${sparkle(24, 36, 4)}`,
    ailment: () => `
      <path d="M60 88 C30 68 15 51 21 34 C27 19 46 17 60 31 C74 17 93 19 99 34 C105 51 90 68 60 88Z" fill="#ff7b8a"/>
      <g transform="rotate(-28 60 44)">
        <rect x="32" y="36" width="56" height="17" rx="8.5" fill="#f7d9ae"/>
        <rect x="52" y="36" width="16" height="17" fill="#ecc28a"/>
        <circle cx="40" cy="44.5" r="1.4" fill="${INK}" stroke="none"/><circle cx="80" cy="44.5" r="1.4" fill="${INK}" stroke="none"/>
      </g>
      ${face(62, 64, 8)}
      ${sparkle(104, 18, 5)}`,
    vape: () => `
      <g transform="rotate(18 40 60)">
        <rect x="31" y="36" width="17" height="52" rx="7" fill="#7b86e8"/>
        <rect x="34" y="24" width="11" height="14" rx="3.5" fill="#c9cef7"/>
        <circle cx="39.5" cy="77" r="3.5" fill="#ffd166"/>
      </g>
      <path d="M60 52 c-11 0-12-15-1-16 c0-12 16-16 23-7 c6-9 24-6 23 7 c11 1 11 16 0 16 Z" fill="#eaf2ff"/>
      <circle cx="56" cy="62" r="4" fill="#eaf2ff"/><circle cx="50" cy="70" r="2.6" fill="#eaf2ff"/>
      ${face(82, 40, 7)}`,
    methods: () => `
      <path d="M26 84 C11 67 13 42 28 27 C42 42 44 67 26 84Z" fill="#7cc96f"/>
      <path d="M27 82 V40" fill="none"/>
      <circle cx="51" cy="44" r="6.5" fill="#ffb84d"/><circle cx="73" cy="44" r="6.5" fill="#ffb84d"/>
      <rect x="45" y="44" width="34" height="38" rx="13" fill="#ffb84d"/>
      ${face(62, 60, 6)}
      <ellipse cx="101" cy="21" rx="7" ry="6" fill="#5b6bd9"/>
      <path d="M101 26 V36" fill="none"/>
      <rect x="95" y="35" width="12" height="13" rx="3" fill="#5b6bd9"/>
      <rect x="89" y="46" width="24" height="38" rx="6" fill="#8fd3ff"/>
      <rect x="93" y="58" width="16" height="12" rx="2" fill="#ffffff"/>`,
    label: () => `
      <rect x="22" y="24" width="58" height="14" rx="5" fill="#b79cff"/>
      <rect x="26" y="36" width="50" height="50" rx="11" fill="#ffe8a3"/>
      <rect x="32" y="50" width="38" height="25" rx="4" fill="#ffffff"/>
      <path d="M37 58 H64 M37 66 H56" fill="none" stroke-width="3"/>
      <path d="M95 70 L110 85" fill="none" stroke-width="8"/>
      <circle cx="84" cy="57" r="19" fill="#dff4ff"/>
      <circle cx="78" cy="55" r="3" fill="${INK}" stroke="none"/><circle cx="91" cy="55" r="3" fill="${INK}" stroke="none"/>
      <path d="M79 63 q5 4 10 0" fill="none"/>
      ${sparkle(104, 26, 5)}`,
    safety: () => `
      <path d="M42 50 V37 a18 18 0 0 1 36 0 V50" fill="none" stroke-width="6"/>
      <rect x="30" y="48" width="60" height="40" rx="11" fill="#ffd166"/>
      ${face(60, 64, 9)}
      <path d="M100 30 l9 4 v8 c0 7-5 11-9 13 c-4-2-9-6-9-13 v-8 Z" fill="#7cc96f"/>
      <path d="M96 41 l3 3 l6 -6" fill="none" stroke-width="2.5"/>
      ${sparkle(20, 30, 5)}`,
  };
  const art = (name, cls) =>
    `<svg class="${cls || "note-art"}" viewBox="0 0 120 96" aria-hidden="true" focusable="false"><g fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${(ART[name] || ART.newbie)()}</g></svg>`;
  FYF.boardArt = art;

  /* ---------- the board ---------- */
  let host, sheet, opts = {}, lastNote = null, ailment = null;
  const B = () => CFG.board;
  const tilt = (i) => [-2.2, 1.6, -1.2, 2.4, -1.8, 1.1, -2.6, 1.9][i % 8];

  function render() {
    const b = B();
    host.innerHTML = `
      <div class="board-wrap">
        <header class="board-top">
          <button type="button" class="btn btn-ghost btn-sm" data-b="back">← Back to the store</button>
          <h1 id="board-title" tabindex="-1">${esc(b.title)}</h1>
          <p class="board-sub">${esc(b.sub)}</p>
        </header>
        <div class="cork">
          <ul class="board-notes">${b.notes
            .map(
              (n, i) => `<li style="--i:${i}">
                <button type="button" class="note" data-note="${esc(n.id)}" style="--nc: var(--z-${esc(n.color || "bright")}); --rot:${tilt(i)}deg">
                  <span class="pin" aria-hidden="true"></span>
                  ${art(n.art)}
                  <strong>${esc(n.title)}</strong>
                  <small>${esc(n.teaser)}</small>
                </button>
              </li>`
            )
            .join("")}</ul>
        </div>
        <p class="board-fine">${esc(b.fine)}</p>
      </div>
      <div class="note-sheet" hidden>
        <div class="ns-card" role="dialog" aria-modal="true" aria-labelledby="ns-title"></div>
      </div>`;
    sheet = host.querySelector(".note-sheet");
  }

  function sheetHtml(n) {
    const pts = (list) => `<ul class="ns-points">${list.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`;
    let body = "";
    if (n.ailments) {
      const a = n.ailments.find((x) => x.id === ailment);
      body =
        `<p class="ns-intro">${esc(n.intro || "")}</p>
         <div class="ns-chips" role="group" aria-label="Choose one">${n.ailments
           .map((x) => `<button type="button" class="chip" data-ail="${esc(x.id)}" aria-pressed="${x.id === ailment}">${esc(x.name)}</button>`)
           .join("")}</div>` +
        (a
          ? `<div class="ns-ail" aria-live="polite"><h3>${esc(a.name)}</h3>${pts(a.points)}
               <div class="ns-actions">
                 ${a.ring ? `<button type="button" class="btn btn-gold btn-sm" data-ring="${esc(a.ring)}">See matching flavors ✦</button>` : ""}
                 <button type="button" class="btn btn-ghost btn-sm" data-b="journey">Find Your Flavor</button>
               </div></div>`
          : "");
    } else {
      body = pts(n.points || []);
      if (n.link) body += `<div class="ns-actions"><button type="button" class="btn btn-gold btn-sm" data-zone="${esc(n.link.zone)}">${esc(n.link.label)}</button></div>`;
    }
    return `
      <button type="button" class="ns-close btn btn-icon" data-b="close" aria-label="Back to the board">✕</button>
      ${art(n.art, "ns-art")}
      <h2 id="ns-title" tabindex="-1">${esc(n.title)}</h2>
      ${body}
      <p class="ns-fine">${esc(B().fine)}</p>
      <button type="button" class="btn btn-ghost btn-sm ns-back" data-b="close">← Back to the board</button>`;
  }

  function openNote(id, fromBtn) {
    const n = B().notes.find((x) => x.id === id);
    if (!n) return;
    lastNote = fromBtn || lastNote;
    if (!sheet.hidden && sheet.dataset.note !== id) ailment = null;
    if (sheet.hidden) ailment = null;
    sheet.dataset.note = id;
    const card = sheet.querySelector(".ns-card");
    card.style.setProperty("--nc", `var(--z-${n.color || "bright"})`);
    card.innerHTML = sheetHtml(n);
    const show = () => {
      sheet.hidden = false;
      requestAnimationFrame(() => sheet.classList.add("open"));
      card.scrollTop = 0;
      card.querySelector("#ns-title").focus({ preventScroll: true });
    };
    if (fromBtn && !FYF.reduceMotion()) {
      fromBtn.classList.add("pulling"); // the note lifts off the cork first
      setTimeout(() => {
        fromBtn.classList.remove("pulling");
        show();
      }, 220);
    } else show();
  }
  function rerenderSheet() {
    const n = B().notes.find((x) => x.id === sheet.dataset.note);
    const card = sheet.querySelector(".ns-card");
    const keep = card.scrollTop;
    card.innerHTML = sheetHtml(n);
    card.scrollTop = keep;
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return false;
    sheet.classList.remove("open");
    sheet.hidden = true;
    if (lastNote && document.contains(lastNote)) lastNote.focus({ preventScroll: true });
    return true;
  }

  FYF.board = {
    mount(el, o) {
      host = el;
      opts = o || {};
      render();
      host.addEventListener("click", (e) => {
        if (e.target === sheet) return closeSheet(); // tap outside the card
        const t = e.target.closest("[data-note],[data-b],[data-ail],[data-ring],[data-zone]");
        if (!t) return;
        if (t.dataset.note) return openNote(t.dataset.note, t);
        if (t.dataset.ail) {
          ailment = ailment === t.dataset.ail ? null : t.dataset.ail;
          rerenderSheet();
          const c = sheet.querySelector(`[data-ail="${CSS.escape(t.dataset.ail)}"]`);
          if (c) c.focus({ preventScroll: true });
          const a = sheet.querySelector(".ns-ail");
          if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest", behavior: FYF.reduceMotion() ? "auto" : "smooth" });
          return;
        }
        if (t.dataset.ring) {
          closeSheet();
          return opts.onRing && opts.onRing(t.dataset.ring);
        }
        if (t.dataset.zone) {
          closeSheet();
          return opts.onZone && opts.onZone(t.dataset.zone);
        }
        const b = t.dataset.b;
        if (b === "close") closeSheet();
        else if (b === "back") opts.onBack && opts.onBack();
        else if (b === "journey") {
          closeSheet();
          opts.onJourney && opts.onJourney();
        }
      });
    },
    open() {
      closeSheet();
      const list = host.querySelector(".board-notes");
      list.classList.remove("arrive");
      void list.offsetWidth;
      list.classList.add("arrive"); // notes pin themselves on, one after another
      host.scrollTop = 0;
      host.querySelector("#board-title").focus({ preventScroll: true });
    },
    openNote: (id) => openNote(id),
    closeSheet,
    isSheetOpen: () => !!sheet && !sheet.hidden,
  };
})();
