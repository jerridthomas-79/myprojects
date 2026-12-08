/* Screen routing: gate → landing → store → journey → results. */
(function () {
  "use strict";
  const FYF = window.FYF;
  const CFG = window.FYF_CONFIG;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = FYF.esc;

  /* ---------- storage (may be blocked) ---------- */
  const store = {
    get(k) {
      try {
        return sessionStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        sessionStorage.setItem(k, v);
      } catch (e) {
        /* storage blocked: the gate will simply ask again */
      }
    },
  };

  /* ---------- static copy from config ---------- */
  function fillCopy() {
    const brandHtml = CFG.brand.logo
      ? `<img src="${esc(CFG.brand.logo)}" alt="${esc(CFG.brand.name)} ${esc(CFG.brand.tagline)}">`
      : // TODO(logo): plain wordmark until the client's logo file is supplied.
        `<span class="wm-name">${esc(CFG.brand.name)}</span><span class="wm-dot" aria-hidden="true">·</span><span class="wm-tag">${esc(CFG.brand.tagline)}</span>`;
    document.querySelectorAll("[data-brand]").forEach((n) => (n.innerHTML = brandHtml));
    const g = CFG.ageGate;
    $("#gate-q").textContent = g.question;
    $("#gate-yes").textContent = g.yes;
    $("#gate-no").textContent = g.no;
    $("#gate-fine").textContent = g.finePrint;
    $("#hero-title").textContent = CFG.landing.title;
    $("#hero-body").textContent = CFG.landing.body;
    $("#btn-enter").textContent = CFG.landing.enter;
    $("#legal-text").textContent = CFG.footer;
  }

  /* ---------- age gate ---------- */
  function gate() {
    if (store.get("erf_age_ok") === "true") return reveal();
    $("#gate-yes").focus();
    $("#gate-yes").addEventListener("click", () => {
      store.set("erf_age_ok", "true");
      const gEl = $("#gate");
      gEl.classList.add("fade-out");
      setTimeout(() => gEl.remove(), FYF.reduceMotion() ? 0 : 350);
      reveal();
    });
    $("#gate-no").addEventListener("click", () => {
      $("#gate-ask").remove();
      const d = $("#gate-denied");
      d.textContent = CFG.ageGate.denied;
      d.hidden = false;
      d.setAttribute("tabindex", "-1");
      d.focus();
    });
  }

  /* ---------- boot after the gate ---------- */
  let ready = false;
  function reveal() {
    const gEl = $("#gate");
    if (store.get("erf_age_ok") === "true" && gEl && !gEl.classList.contains("fade-out")) gEl.remove();
    const app = $("#app");
    app.hidden = false;
    app.removeAttribute("aria-hidden");
    fetch("data/flower.json", { cache: "no-cache" })
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((data) => {
        FYF.prepare(data);
        ready = true;
        show("landing");
        FYF.store.buildFront($("#front"));
        $("#hero-title").setAttribute("tabindex", "-1");
        $("#hero-title").focus({ preventScroll: true });
      })
      .catch((err) => {
        const e = $("#load-error");
        e.textContent =
          "Sorry, the menu couldn't load. If you opened this file directly, serve the folder with a local web server (see README).";
        e.hidden = false;
        console.warn("Menu load failed:", err);
      });
  }

  /* ---------- screens ---------- */
  let current = null;
  function show(name) {
    ["landing", "store", "journey", "map", "board"].forEach((id) => ($("#" + id).hidden = id !== name));
    if (name === "map") {
      FYF.map.build($("#map"));
      FYF.map.start();
    } else if (FYF.map) FYF.map.stop();
    $("#btn-map").hidden = name === "map";
    current = name;
    $("#btn-zones").hidden = name !== "store";
    $("#btn-store").hidden = name === "store";
    $("#btn-find").hidden = name === "journey";
    closeZonesMenu();
    if (name === "landing") FYF.store.buildFront($("#front"));
    if (name === "store") {
      FYF.store.build($("#store-host"), openZone);
      const hint = $(".store-hint");
      const hide = () => hint.classList.add("gone");
      $("#store-host").addEventListener("pointerdown", hide, { once: true });
      setTimeout(hide, 6000);
    }
  }

  /* ---------- landing → store ---------- */
  /* the "whoosh" of automatic sliding doors, made on the fly with Web Audio (no sound file) */
  let actx = null;
  function doorWhoosh() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      if (actx.state === "suspended") actx.resume();
      const t = actx.currentTime, dur = 0.95, rate = actx.sampleRate;
      // air: filtered noise that sweeps up as the doors part, then settles
      const buf = actx.createBuffer(1, Math.floor(rate * dur), rate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = actx.createBufferSource();
      noise.buffer = buf;
      const bp = actx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(300, t);
      bp.frequency.exponentialRampToValueAtTime(1900, t + 0.38);
      bp.frequency.exponentialRampToValueAtTime(500, t + dur);
      const ng = actx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(0.28, t + 0.2);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      noise.connect(bp).connect(ng).connect(actx.destination);
      // motor: a soft low hum under it
      const hum = actx.createOscillator();
      hum.type = "sawtooth";
      hum.frequency.setValueAtTime(70, t);
      hum.frequency.linearRampToValueAtTime(95, t + 0.4);
      const lp = actx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 220;
      const hg = actx.createGain();
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.exponentialRampToValueAtTime(0.06, t + 0.1);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      hum.connect(lp).connect(hg).connect(actx.destination);
      noise.start(t);
      noise.stop(t + dur);
      hum.start(t);
      hum.stop(t + 0.75);
    } catch (e) {}
  }

  function enterStore(openCounter) {
    const land = $("#landing");
    if (land.classList.contains("entering")) return; // already on the way in
    doorWhoosh();
    const go = () => {
      land.classList.remove("entering", "zooming");
      show("store");
      FYF.store.fit(null, false);
      const st = $("#store");
      st.classList.add("arrive");
      setTimeout(() => st.classList.remove("arrive"), 700);
      if (openCounter) setTimeout(() => openZone("counter"), FYF.reduceMotion() ? 0 : 450);
      else FYF.store.focusZone("counter");
    };
    if (FYF.reduceMotion()) return go();
    land.classList.add("entering"); // doors swing
    setTimeout(() => land.classList.add("zooming"), 650); // camera moves in
    setTimeout(go, 1300);
  }

  /* ---------- panel ---------- */
  const panel = () => $("#panel");
  let panelReturn = null;
  let panelZone = null;

  function isMobile() {
    return window.matchMedia("(max-width: 760px)").matches;
  }
  FYF.store.defaultRegion = function () {
    if (panel().hidden) return { x: 0, y: 0, w: 1, h: 1 };
    if (isMobile()) return { x: 0, y: 0, w: 1, h: 0.36 };
    const host = $("#store-host").getBoundingClientRect();
    const pw = panel().getBoundingClientRect().width;
    return { x: 0, y: 0, w: Math.max(0.3, 1 - pw / (host.width || 1)), h: 1 };
  };

  function openPanel(html, zoneId, returnTo, opts_noFit) {
    const p = panel();
    const wasHidden = p.hidden;
    $("#panel-body").innerHTML = html;
    p.hidden = false;
    // on desktop, re-frame the store so the side panel doesn't cover it
    if (wasHidden && !isMobile() && !opts_noFit) FYF.store.fit(null, true);
    p.scrollTop = 0;
    $("#panel-body").scrollTop = 0;
    requestAnimationFrame(() => p.classList.add("open"));
    panelZone = zoneId || null;
    panelReturn = returnTo || document.activeElement;
    FYF.store.setActive(zoneId || null);
    const t = $("#panel-title");
    if (t) {
      t.setAttribute("tabindex", "-1");
      t.focus({ preventScroll: true });
    }
  }
  function closePanel() {
    const p = panel();
    if (p.hidden) return;
    p.classList.remove("open");
    FYF.store.setActive(null);
    FYF.store.clearWalk();
    setTimeout(() => (p.hidden = true), FYF.reduceMotion() ? 0 : 250);
    if (panelReturn && panelReturn.focus && document.contains(panelReturn)) panelReturn.focus({ preventScroll: true });
    panelZone = null;
  }

  function priceNote() {
    return `<p class="price-note">${esc(FYF.priceNote())}</p>`;
  }

  const SORTS = {
    best: null,
    price: (a, b) => (a.price35 ?? 1e9) - (b.price35 ?? 1e9),
    thc: (a, b) => b.thc - a.thc,
    terps: (a, b) => (b.total || 0) - (a.total || 0),
  };

  function productListHtml(id, list, sortKey) {
    const sorted = SORTS[sortKey] ? list.slice().sort(SORTS[sortKey]) : list;
    return sorted
      .map((p) => FYF.cardHtml(p))
      .join("");
  }

  function zonePanelHtml(id) {
    const shelf = FYF.shelf(id);
    const list = FYF.productsFor(id);
    let head, intro;
    if (shelf) {
      const rich = shelf.richAt
        ? " or with at least " +
          Object.entries(shelf.richAt)
            .map(([t, v]) => `${v}% ${t.toLowerCase()}`)
            .join(" / ")
        : "";
      head = `<p class="eyebrow">Flavor Wall</p><h2 id="panel-title">${FYF.iconSvg(shelf.icon, 26)} ${esc(shelf.name)}</h2>
        <p class="aroma">${esc(shelf.terpene)} · ${esc(shelf.aroma)}</p>`;
      intro = `<p>Flower whose lab-tested top terpene is ${esc(shelf.terpene.toLowerCase())}${esc(rich)}. Sorted by how much ${esc(
        shelf.dominant[0].toLowerCase()
      )} it has.</p>`;
    } else {
      const z = CFG.zones[id];
      head = `<h2 id="panel-title">${esc(z.title)}</h2>`;
      intro = `<p>${esc(z.body)}</p>`;
    }
    return `${head}${intro}
      <div class="list-tools">
        <span class="count">${list.length} product${list.length === 1 ? "" : "s"}</span>
        <label>Sort <select data-sort="${esc(id)}">
          <option value="best">${shelf ? "Most " + esc(shelf.dominant[0].toLowerCase()) : "Default"}</option>
          <option value="price">Price, low to high</option>
          <option value="thc">THC, high to low</option>
          <option value="terps">Total terpenes</option>
        </select></label>
      </div>
      ${priceNote()}
      <div class="cards" data-list="${esc(id)}">${list.length ? productListHtml(id, list) : '<p class="muted">Nothing here today. Ask our staff.</p>'}</div>`;
  }

  function labHtml() {
    const z = CFG.zones.lab;
    const cards = Object.entries(CFG.terpeneInfo)
      .map(
        ([t, i]) => `<article class="terp-card" style="--tc:${FYF.TERP_COLORS[t] || "#7A8A82"}">
          <h3><i aria-hidden="true"></i>${esc(t)}</h3>
          <p class="aroma">${esc(i.aroma)}</p>
          <p>${esc(i.note)}</p>
          <p class="muted small">Also found in ${esc(i.alsoIn)}.</p>
        </article>`
      )
      .join("");
    return `<h2 id="panel-title">${esc(z.title)}</h2><p>${esc(z.body)}</p>
      <div class="terp-cards">${cards}</div>
      <article class="why-card"><h3>${esc(CFG.whyTerpenes.title)}</h3><p>${esc(CFG.whyTerpenes.body)}</p></article>`;
  }

  function counterHtml() {
    const z = CFG.zones.counter;
    return `<h2 id="panel-title">${esc(z.title)}</h2>
      <p class="lead">${esc(z.body)}</p>
      <button type="button" class="btn btn-gold btn-lg wide" data-act="journey">${esc(z.cta)}</button>
      <p class="muted small">About a minute · 6 quick questions · nothing is saved or sent anywhere.</p>`;
  }

  function orderHtml() {
    const z = CFG.zones.order;
    return `<h2 id="panel-title">${esc(z.title)}</h2>
      <p class="lead">${esc(z.body)}</p>
      <a class="btn btn-gold btn-lg wide" href="${esc(CFG.brand.orderUrl)}" target="_blank" rel="noopener">${esc(z.cta)} ↗</a>
      <p class="muted small">${esc(CFG.brand.name)} · ${esc(CFG.brand.address)}, ${esc(CFG.brand.city)}</p>`;
  }

  /* ---------- the staff and the refreshment stand ---------- */
  function staffHtml(p) {
    const tip = p.tips && p.tips.length ? p.tips[Math.floor(Math.random() * p.tips.length)] : "";
    const btns = p.help
      .map((h) => {
        const attrs = h.act === "journey" ? 'data-act="journey"' : h.act === "orbits" ? 'data-act="orbits"' : h.note ? `data-act="note" data-id="${esc(h.note)}"` : `data-act="goto" data-id="${esc(h.zone)}"`;
        return `<li><button type="button" class="help-btn" ${attrs}>${esc(h.label)}<span aria-hidden="true">›</span></button></li>`;
      })
      .join("");
    return `<div class="staff-head">
        <div class="staff-avatar staff-avatar-${esc(p.id)}" aria-hidden="true">${esc(p.name.charAt(0))}</div>
        <div><p class="eyebrow">${esc(p.role)}</p><h2 id="panel-title">${esc(p.name)}</h2></div>
      </div>
      <p class="staff-hello">${esc(p.hello)}</p>
      <ul class="help-list">${btns}</ul>
      ${tip ? `<p class="staff-tip"><strong>Tip:</strong> ${esc(tip)}</p>` : ""}`;
  }
  function refreshHtml() {
    const z = CFG.zones.refresh;
    return `<h2 id="panel-title">${esc(z.title)}</h2><p class="lead">${esc(z.body)}</p>
      <ul class="refresh-tips">${(z.tips || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="muted small">General info, not medical advice. Ask our staff if you're unsure.</p>`;
  }
  function openNote(id) {
    openBoard(() => FYF.board.openNote(id));
  }

  /* ---------- Questions? bulletin board ---------- */
  function openBoard(then) {
    if (!ready) return;
    if (current !== "store") show("store");
    closePanelNow();
    FYF.store.zoomToZone("board"); // walk up to the board, then look at it
    setTimeout(() => {
      FYF.store.setActive(null);
      show("board");
      FYF.board.open();
      if (typeof then === "function") then();
    }, FYF.reduceMotion() ? 0 : 600);
  }
  function leaveBoard() {
    show("store");
    FYF.store.fit(null, true);
    FYF.store.focusZone("board");
  }

  // from a staff member's help menu: walk over to another part of the store, then open it
  function goTo(id) {
    closePanelNow();
    FYF.store.walk(id).then(() => openZone(id));
  }

  // the EXIT sign: step back out to the storefront
  function exitStore() {
    closePanelNow();
    FYF.store.clearWalk();
    FYF.store.setActive(null);
    show("landing");
    window.scrollTo(0, 0);
    $("#hero-title").focus({ preventScroll: true });
  }

  function openZone(id, fromEl) {
    if (!ready) return;
    if (id === "exit") return exitStore();
    if (id === "board") return openBoard();
    if (current !== "store") show("store");
    FYF.store.clearWalk();
    let html;
    const person = (CFG.staff || []).find((p) => p.id === id);
    if (person) html = staffHtml(person);
    else if (id === "refresh") html = refreshHtml();
    else if (id === "lab") html = labHtml();
    else if (id === "counter") html = counterHtml();
    else if (id === "order") html = orderHtml();
    else html = zonePanelHtml(id);
    openPanel(html, id, fromEl);
  }

  /* ---------- journey + results ---------- */
  let lastResult = null;

  function startJourney() {
    closePanel();
    show("journey");
    FYF.journey.start();
  }

  function resultsHtml(r) {
    const J = CFG.journey;
    const where = (p) => {
      const z = FYF.zonesOf(p);
      return z.length ? z.map(FYF.zoneName).join(" · ") : "Ask at the Consult Counter";
    };
    const picks = r.top.map((t, i) => FYF.cardHtml(t.p, { rank: i + 1, why: t.why, where: where(t.p) })).join("");
    const flip = r.flip
      ? `<section class="flip" aria-labelledby="flip-title">
          <h3 id="flip-title">${esc(J.flipTitle)}</h3>
          <p class="small">${esc(J.flipNote)}</p>
          ${FYF.cardHtml(r.flip.p, { why: r.flip.why, where: where(r.flip.p) })}
        </section>`
      : "";
    const notes = r.notes.map((n) => `<p class="note">${esc(n)}</p>`).join("");
    const walkName = r.walkTo && r.walkTo !== "counter" ? FYF.zoneName(r.walkTo) : null;
    return `<p class="eyebrow">Find Your Flavor</p>
      <h2 id="panel-title">${esc(J.resultsTitle)}</h2>
      <p class="lead">${r.summary}</p>
      ${walkName ? `<p class="walk-note">We walked you to the <strong>${esc(walkName)}</strong>. <button type="button" class="linkish" data-act="rewalk">Walk me again</button></p>` : ""}
      ${notes}
      <div class="result-actions">
        <button type="button" class="btn btn-gold" data-act="staff">Show this to our staff</button>
        <a class="btn btn-ghost" href="${esc(CFG.brand.orderUrl)}" target="_blank" rel="noopener">Order online ↗</a>
        <button type="button" class="btn btn-ghost" data-act="map">See them in orbit ✦</button>
        <button type="button" class="btn btn-ghost" data-act="restart">Start over</button>
      </div>
      ${priceNote()}
      <div class="cards">${picks}</div>
      ${flip}
      <p class="muted small">These are general suggestions based on lab-tested terpenes, type, THC and price, not medical advice. Effects vary from person to person.</p>`;
  }

  function showResults(r) {
    lastResult = r;
    show("store");
    closePanelNow();
    const html = resultsHtml(r);
    const mobile = isMobile();
    // desktop: open the panel first, then walk in the visible space beside it
    if (!mobile) openPanel(html, r.walkTo, $("#btn-find"), true);
    const region = mobile ? { x: 0, y: 0, w: 1, h: 0.36 } : null;
    FYF.store.walk(r.walkTo, mobile ? { x: 0, y: 0.04, w: 1, h: 0.9 } : region).then(() => {
      if (mobile) {
        openPanel(html, r.walkTo, $("#btn-find"), true);
        FYF.store.walk(r.walkTo, region);
      }
    });
  }
  function closePanelNow() {
    const p = panel();
    p.classList.remove("open");
    p.hidden = true;
    FYF.store.setActive(null);
    FYF.store.clearWalk();
  }

  function staffListHtml(r) {
    const row = (p, n) => {
      const sz = p.prices["3.5g"] != null ? "3.5g" : Object.keys(p.prices)[0];
      const sale = p.sale && p.sale[sz] != null ? p.sale[sz] : null;
      return `<li><span class="n">${n}</span><div><strong>${esc(p.name)}</strong>
        <span>${esc(p.brand)} · ${esc(p.type)} · THC ${FYF.pct(p.thc)}${p.dominant ? " · " + esc(p.dominant) : ""}</span>
        <span>${sz ? `${FYF.money(sale != null ? sale : p.prices[sz])} / ${sz}${sale != null ? " (sale)" : ""}` : ""}</span></div></li>`;
    };
    return `<div class="sl-inner">
      <h2 id="staff-title">My Find Your Flavor list</h2>
      <p>${r.summary}</p>
      <ol>${r.top.map((t, i) => row(t.p, i + 1)).join("")}</ol>
      ${r.flip ? `<h3>Flip-side pick</h3><ol class="flip-list">${row(r.flip.p, "★")}</ol>` : ""}
      <p class="sl-fine">${esc(FYF.priceNote())} ${esc(CFG.brand.name)} · ${esc(CFG.brand.address)}</p>
      <button type="button" class="btn btn-dark btn-lg" data-act="close-staff">Done</button>
    </div>`;
  }
  let staffReturn = null;
  function openStaff() {
    if (!lastResult) return;
    const s = $("#staff-list");
    s.innerHTML = staffListHtml(lastResult);
    s.hidden = false;
    staffReturn = document.activeElement;
    $("#staff-title").setAttribute("tabindex", "-1");
    $("#staff-title").focus();
  }
  function closeStaff() {
    $("#staff-list").hidden = true;
    staffReturn && staffReturn.focus && staffReturn.focus();
  }

  /* ---------- Flavor Map ---------- */
  function openMap(showPicks) {
    if (!ready) return;
    closePanelNow();
    show("map");
    if (showPicks) FYF.map.showPicks();
    const c = document.querySelector(".map-canvas");
    c && c.focus({ preventScroll: true });
  }
  FYF.map.onStore = (zone) => {
    show("store");
    FYF.store.fit(null, false);
    openZone(zone);
  };

  /* ---------- zones menu ---------- */
  function buildZonesMenu() {
    const m = $("#zones-menu");
    const items = FYF.zoneList().map((z) => {
      const s = FYF.shelf(z.id);
      const label = s ? `Flavor Wall: ${s.name} (${s.terpene})` : z.label;
      return `<li><button type="button" data-zone="${esc(z.id)}">${s ? FYF.iconSvg(s.icon, 16) : ""}${esc(label)}</button></li>`;
    });
    // counter first, then flavor wall, then the rest
    const order = ["counter", ...(CFG.staff || []).map((p) => p.id), "board", ...CFG.shelves.map((s) => s.id), "value", "shake", "sale", "lab", "order", "refresh", "exit"];
    const byId = {};
    FYF.zoneList().forEach((z, i) => (byId[z.id] = items[i]));
    const palette = $("#btn-theme svg").outerHTML;
    m.innerHTML = `<ul>${order.filter((id) => byId[id]).map((id) => byId[id]).join("")}<li class="zm-theme"><button type="button" data-open-theme>${palette}Change the look</button></li></ul>`;
  }
  function toggleZonesMenu() {
    const m = $("#zones-menu");
    const open = m.hidden;
    if (open) buildZonesMenu();
    m.hidden = !open;
    $("#btn-zones").setAttribute("aria-expanded", String(open));
    if (open) m.querySelector("button").focus();
  }
  function closeZonesMenu() {
    const m = $("#zones-menu");
    if (!m || m.hidden) return;
    m.hidden = true;
    $("#btn-zones").setAttribute("aria-expanded", "false");
  }

  /* ---------- themes ---------- */
  const currentTheme = () => document.documentElement.getAttribute("data-theme") || "classic";
  function buildThemeMenu() {
    const now = currentTheme();
    $("#theme-menu").innerHTML =
      `<p class="tm-title">Pick your vibe</p><ul>` +
      (CFG.themes || [])
        .map(
          (t) => `<li><button type="button" data-theme-id="${esc(t.id)}" aria-pressed="${t.id === now}">
            <span class="tm-swatch" aria-hidden="true">${t.swatch.map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</span>
            <span class="tm-text"><strong>${esc(t.name)}</strong><small>${esc(t.blurb)}</small></span>
          </button></li>`
        )
        .join("") +
      `</ul>`;
  }
  // the phone's browser bar takes the theme's background color
  function syncThemeColor() {
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (bg && meta) meta.setAttribute("content", bg);
  }
  function setTheme(id) {
    document.documentElement.setAttribute("data-theme", id);
    syncThemeColor();
    try {
      localStorage.setItem("erf_theme", id); // a display preference only, kept on this device
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("fyf-theme", { detail: id }));
  }
  function toggleThemeMenu() {
    const m = $("#theme-menu");
    const open = m.hidden;
    closeZonesMenu();
    if (open) buildThemeMenu();
    m.hidden = !open;
    $("#btn-theme").setAttribute("aria-expanded", String(open));
    if (open) (m.querySelector('[aria-pressed="true"]') || m.querySelector("button")).focus();
  }
  function closeThemeMenu() {
    const m = $("#theme-menu");
    if (!m || m.hidden) return;
    m.hidden = true;
    $("#btn-theme").setAttribute("aria-expanded", "false");
  }

  /* ---------- wiring ---------- */
  function wire() {
    $("#btn-enter").addEventListener("click", () => enterStore(true));
    $("#btn-store").addEventListener("click", () => {
      if (current === "landing") return enterStore(false); // through the doors
      closePanelNow();
      if (FYF.board.isSheetOpen()) FYF.board.closeSheet();
      show("store");
      FYF.store.fit(null, false);
      FYF.store.focusZone("counter");
    });
    $("#btn-home").addEventListener("click", () => {
      if (FYF.board.isSheetOpen()) FYF.board.closeSheet();
      if (!$("#staff-list").hidden) closeStaff();
      exitStore();
    });
    // the storefront's doors work too
    $("#front").addEventListener("click", (e) => {
      if (e.target.closest(".door-hit")) enterStore(true);
    });
    $("#front").addEventListener("keydown", (e) => {
      if (e.target.closest(".door-hit") && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        enterStore(true);
      }
    });
    $("#btn-find").addEventListener("click", startJourney);
    $("#btn-map").addEventListener("click", () => openMap(false));
    $("#btn-zones").addEventListener("click", () => {
      closeThemeMenu();
      toggleZonesMenu();
    });
    $("#btn-theme").addEventListener("click", toggleThemeMenu);
    $("#theme-menu").addEventListener("click", (e) => {
      const b = e.target.closest("[data-theme-id]");
      if (!b) return;
      setTheme(b.dataset.themeId);
      buildThemeMenu();
      $(`#theme-menu [data-theme-id="${CSS.escape(b.dataset.themeId)}"]`).focus();
    });
    $("#zones-menu").addEventListener("click", (e) => {
      if (e.target.closest("[data-open-theme]")) {
        closeZonesMenu();
        return toggleThemeMenu();
      }
      const b = e.target.closest("[data-zone]");
      if (!b) return;
      closeZonesMenu();
      openZone(b.dataset.zone, $("#btn-zones"));
    });
    $(".panel-close").addEventListener("click", closePanel);
    $(".cam").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cam]");
      if (!b) return;
      const a = b.dataset.cam;
      if (a === "fit") FYF.store.fit("all", true);
      else FYF.store.zoomBy(a === "in" ? 1.35 : 1 / 1.35);
    });
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-act]");
      if (!a) return;
      const act = a.dataset.act;
      if (act === "journey") startJourney();
      else if (act === "staff") openStaff();
      else if (act === "close-staff") closeStaff();
      else if (act === "restart") startJourney();
      else if (act === "map") openMap(true);
      else if (act === "rewalk" && lastResult) FYF.store.walk(lastResult.walkTo);
      else if (act === "orbits") openMap(false);
      else if (act === "note") openNote(a.dataset.id);
      else if (act === "goto") goTo(a.dataset.id);
    });
    document.addEventListener("change", (e) => {
      const s = e.target.closest("select[data-sort]");
      if (!s) return;
      const id = s.dataset.sort;
      const box = document.querySelector(`[data-list="${CSS.escape(id)}"]`);
      if (box) box.innerHTML = productListHtml(id, FYF.productsFor(id), s.value);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("#staff-list").hidden) return closeStaff();
      if (!$("#zones-menu").hidden) {
        closeZonesMenu();
        return $("#btn-zones").focus();
      }
      if (!$("#theme-menu").hidden) {
        closeThemeMenu();
        return $("#btn-theme").focus();
      }
      if (current === "board") {
        if (!FYF.board.closeSheet()) leaveBoard();
        return;
      }
      if (!panel().hidden) closePanel();
      else if (current === "map") FYF.map.reset();
    });
    document.addEventListener("pointerdown", (e) => {
      if (!e.target.closest("#zones-menu, #btn-zones")) closeZonesMenu();
      if (!e.target.closest("#theme-menu, #btn-theme, [data-open-theme]")) closeThemeMenu();
    });
    FYF.board.mount($("#board"), {
      onBack: leaveBoard,
      onZone: (z) => {
        show("store");
        openZone(z);
      },
      onRing: (ring) => {
        openMap(false);
        FYF.map.showRing(ring);
      },
      onJourney: startJourney,
    });
    FYF.journey.mount($("#journey"), {
      done: (result, state) => {
        FYF.map.setPicks(result, state.goal);
        showResults(result);
      },
      exit: () => {
        show("store");
        openZone("counter");
      },
    });
  }

  fillCopy();
  wire();
  syncThemeColor();
  gate();
})();
