/* Find Your Flavor journey: question flow + scoring engine.
 * Questions, answers, weights and copy all come from journey.config.js. */
(function () {
  "use strict";
  const FYF = (window.FYF = window.FYF || {});
  const CFG = window.FYF_CONFIG;
  const J = CFG.journey;
  const esc = (s) => FYF.esc(s);

  /* =================== Scoring =================== */

  function fade(v, r) {
    const min = r.min != null ? r.min : -Infinity;
    const max = r.max != null ? r.max : Infinity;
    const dist = v < min ? min - v : v > max ? v - max : 0;
    if (dist === 0) return 1;
    return Math.max(0, 1 - dist / (r.soften || 5));
  }

  function lc(s) {
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  /* Score one product against a list of answer objects.
   * Returns { score, parts: Map(label -> points) }. Unlabelled points go under "". */
  function evaluate(p, answers) {
    const parts = new Map();
    let score = 0;
    const add = (pts, label) => {
      if (!pts) return;
      score += pts;
      const k = label || "";
      parts.set(k, (parts.get(k) || 0) + pts);
    };
    const notable = (t) => (p.terpenes[t] || 0) >= J.notableTerpene || p.dominant === t;

    answers.forEach((a) => {
      if (a.terpenes)
        Object.entries(a.terpenes).forEach(([t, w]) => {
          const v = p.terpenes[t] || 0;
          add((w * v) / (FYF.max[t] || 1), notable(t) ? `High in ${lc(t)}` : "");
        });
      if (a.dominant)
        Object.entries(a.dominant).forEach(([t, w]) => {
          if (p.dominant === t) add(w, `High in ${lc(t)}`);
        });
      if (a.totalTerps && p.total)
        add((a.totalTerps * p.total) / (FYF.max.total || 1), p.total >= 2 ? `Terpene-rich (${p.total.toFixed(1)}%)` : "");
      if (a.types && a.types[p.type] != null) {
        const w = a.types[p.type];
        add(w, w > 0 ? p.type : "");
      }
      if (a.thc && p.thc != null) {
        const f = fade(p.thc, a.thc);
        add(a.thc.weight * f, f === 1 && a.thc.label ? `${a.thc.label} (${p.thc.toFixed(0)}%)` : "");
      }
      if (a.price && p.price35 != null) {
        const f = fade(p.price35, a.price);
        add(a.price.weight * (2 * f - 1), f === 1 ? `${FYF.money(p.price35)} for 3.5g${p.sale && p.sale["3.5g"] != null ? " (sale)" : ""}` : "");
      }
      if (a.name) {
        try {
          if (new RegExp(a.name.pattern, "i").test(p.name)) add(a.name.weight, a.name.label || "");
        } catch (e) {
          /* bad pattern in config: ignore */
        }
      }
    });
    return { score, parts };
  }

  function whyLine(parts) {
    return [...parts.entries()]
      .filter(([k, v]) => k && v > 0.15)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([k]) => k)
      .join(" · ");
  }

  function rank(products, answers) {
    return products
      .map((p) => Object.assign({ p }, evaluate(p, answers)))
      .sort((a, b) => b.score - a.score || (b.p.total || 0) - (a.p.total || 0) || b.p.thc - a.p.thc);
  }

  function selectedAnswers(state) {
    const out = [];
    J.questions.forEach((q) => {
      (state[q.id] || []).forEach((id) => {
        const a = q.answers.find((x) => x.id === id);
        if (a) out.push(Object.assign({ _q: q.id }, a));
      });
    });
    return out;
  }

  /* Public: score one product against answer objects (used by the Flavor Map). */
  FYF.scoreProduct = (p, answers) => evaluate(p, answers);

  /* Public: compute results from { questionId: [answerIds] }. */
  FYF.computeResults = function (state) {
    const products = FYF.products;
    const chosen = selectedAnswers(state);
    const ranked = rank(products, chosen);
    const top = ranked.slice(0, J.topCount).map((r) => ({ p: r.p, why: whyLine(r.parts), score: r.score }));

    // flip side
    let flip = null;
    if (chosen.some((a) => a.flip)) {
      const counts = {};
      chosen.forEach((a) => a.group && (counts[a.group] = (counts[a.group] || 0) + 1));
      const groups = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
      const main = groups[0];
      const opposite = main === "relax" ? "energize" : main === "energize" ? "relax" : null;
      if (opposite && J.flipProfiles[opposite]) {
        const keep = chosen.filter((a) => J.flipKeeps.includes(a._q));
        const taken = new Set(top.map((t) => t.p.id));
        const r = rank(products, [J.flipProfiles[opposite]].concat(keep)).find((x) => !taken.has(x.p.id));
        if (r) flip = { p: r.p, why: whyLine(r.parts), group: opposite };
      }
    }

    // summary sentence
    const pick = (qid) => chosen.filter((a) => a._q === qid && a.summary);
    const feelA = pick("flavor")[0] || pick("goal")[0];
    const timeA = pick("time")[0];
    const summary = J.summary
      .replace("{feel}", `<strong>${esc(feelA ? feelA.summary : J.summaryFallbackFeel)}</strong>`)
      .replace("{time}", `<strong>${esc(timeA ? timeA.summary : J.summaryFallbackTime)}</strong>`);

    const notes = chosen.filter((a) => a.note).map((a) => a.note);

    // where to walk: the zone most of the picks share (shelves win ties)
    const tally = {};
    const prefShelves = chosen.filter((a) => a.shelf).map((a) => a.shelf);
    top.forEach((t, i) => {
      FYF.zonesOf(t.p).forEach((z) => {
        const shelfBonus = FYF.shelf(z) ? 0.5 : 0;
        const prefBonus = prefShelves.includes(z) ? 1.5 : 0;
        tally[z] = (tally[z] || 0) + (J.topCount - i) + shelfBonus + prefBonus;
      });
    });
    const walkTo = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0] || null;

    return { top, flip, summary, notes, walkTo };
  };

  /* =================== Question flow UI =================== */

  let state = {};
  let step = 0;
  let root, onDone, onExit;

  const STAFF_SVG = `<svg class="staff-avatar" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <circle cx="32" cy="22" r="11"/><path d="M12 60c0-13 9-21 20-21s20 8 20 21"/>
    <path d="M26 46l6 6 6-6"/><path d="M27 22h.01M37 22h.01" stroke-width="3" stroke-linecap="round"/>
    <path d="M28 27c2 2 6 2 8 0"/></svg>`;

  function render() {
    const q = J.questions[step];
    const sel = state[q.id] || [];
    const last = step === J.questions.length - 1;
    const atMax = q.multi && sel.length >= (q.max || 99);
    root.innerHTML = `
      <div class="journey-card">
        <div class="staff-row">
          ${STAFF_SVG}
          <div class="bubble" aria-live="polite">
            ${step === 0 ? `<p class="intro">${esc(J.intro)}</p>` : ""}
            <h2 id="jq" tabindex="-1">${esc(q.prompt)}</h2>
            ${q.sub ? `<p class="sub">${esc(q.sub)}</p>` : ""}
          </div>
        </div>
        <div class="chips" role="group" aria-labelledby="jq">
          ${q.answers
            .map((a) => {
              const on = sel.includes(a.id);
              return `<button type="button" class="chip${on ? " on" : ""}" data-a="${esc(a.id)}" aria-pressed="${on}">${esc(a.label)}</button>`;
            })
            .join("")}
        </div>
        ${q.multi ? `<p class="hint" aria-live="polite">${sel.length}/${q.max} picked${atMax ? " · tap another to swap" : ""}</p>` : ""}
        <div class="jnav">
          <button type="button" class="btn btn-ghost" data-nav="back">${step === 0 ? "Back to store" : "Back"}</button>
          <ol class="dots" aria-label="Question ${step + 1} of ${J.questions.length}">
            ${J.questions.map((_, i) => `<li class="${i < step ? "done" : i === step ? "now" : ""}"></li>`).join("")}
          </ol>
          <button type="button" class="btn btn-gold" data-nav="next" ${sel.length ? "" : "disabled"}>${last ? "See my flavor" : "Next"}</button>
        </div>
      </div>`;
    const h = root.querySelector("#jq");
    h && h.focus({ preventScroll: true });
  }

  function choose(id) {
    const q = J.questions[step];
    const a = q.answers.find((x) => x.id === id);
    let sel = (state[q.id] || []).slice();
    if (!q.multi) {
      state[q.id] = [id];
      render();
      setTimeout(next, 220);
      return;
    }
    if (sel.includes(id)) sel = sel.filter((x) => x !== id);
    else if (a.exclusive) sel = [id];
    else {
      sel = sel.filter((x) => !(q.answers.find((y) => y.id === x) || {}).exclusive);
      if (sel.length >= (q.max || 99)) sel.shift();
      sel.push(id);
    }
    state[q.id] = sel;
    render();
    const btn = root.querySelector(`[data-a="${CSS.escape(id)}"]`);
    btn && btn.focus();
  }

  function next() {
    const q = J.questions[step];
    if (!(state[q.id] || []).length) return;
    if (step < J.questions.length - 1) {
      step++;
      render();
    } else {
      onDone(FYF.computeResults(state), Object.assign({}, state));
    }
  }

  FYF.journey = {
    mount(el, handlers) {
      root = el;
      onDone = handlers.done;
      onExit = handlers.exit;
      root.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-a]");
        if (chip) return choose(chip.dataset.a);
        const nav = e.target.closest("[data-nav]");
        if (!nav) return;
        if (nav.dataset.nav === "next") next();
        else if (step === 0) onExit();
        else {
          step--;
          render();
        }
      });
    },
    start() {
      state = {};
      step = 0;
      render();
    },
  };
})();
