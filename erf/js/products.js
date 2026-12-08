/* Product helpers: shelves, filters, formatting and product cards. */
(function () {
  "use strict";
  const FYF = (window.FYF = window.FYF || {});
  const CFG = window.FYF_CONFIG;

  const TERP_COLORS = {
    Myrcene: "#8FCB6B",
    Limonene: "#F2D04B",
    Linalool: "#B9A3F0",
    Pinene: "#4FC3B0",
    Terpinolene: "#F28CA0",
    Humulene: "#D9A066",
    Bisabolol: "#9FC5E8",
    Nerolidol: "#C9B79C",
  };
  const OTHER_COLOR = "#7A8A82";

  // 24×24 line icons for the Flavor Wall (stroke only).
  const ICONS = {
    leaf: "M4 20C4 10 10 4 20 4C20 14 14 20 4 20ZM4 20L14 10",
    citrus: "M12 4a8 8 0 1 0 0.01 0ZM12 6.5a5.5 5.5 0 1 0 0.01 0ZM12 12L12 6.5M12 12L16.8 9.3M12 12L16.8 14.7M12 12L12 17.5M12 12L7.2 14.7M12 12L7.2 9.3",
    lavender: "M12 22L12 5M12 6.5c-1.6-.4-2-2-.1-3 1.9 1 1.5 2.6.1 3ZM12 10.5c-2.4 0-3.2-1.6-2.4-2.7 1.4 0 2.4 1.2 2.4 2.7ZM12 10.5c2.4 0 3.2-1.6 2.4-2.7-1.4 0-2.4 1.2-2.4 2.7ZM12 14.5c-2.4 0-3.2-1.6-2.4-2.7 1.4 0 2.4 1.2 2.4 2.7ZM12 14.5c2.4 0 3.2-1.6 2.4-2.7-1.4 0-2.4 1.2-2.4 2.7Z",
    pine: "M12 22L12 3M12 6L8.5 9M12 6L15.5 9M12 10L7 14M12 10L17 14M12 14L5.5 19M12 14L18.5 19",
    spark: "M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z",
  };
  FYF.ICONS = ICONS;
  FYF.TERP_COLORS = TERP_COLORS;

  FYF.iconSvg = function (name, size) {
    const s = size || 20;
    return `<svg class="icon" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true" focusable="false"><path d="${ICONS[name] || ""}"/></svg>`;
  };

  const esc = (FYF.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  });

  /* ---------- data prep ---------- */
  FYF.prepare = function (data) {
    const products = (data.products || []).map((p, i) => {
      const terps = Object.entries(p.terpenes || {}).sort((a, b) => b[1] - a[1]);
      const total =
        p.totalTerpenes != null ? p.totalTerpenes : terps.length ? terps.reduce((s, t) => s + t[1], 0) : null;
      const reg35 = p.prices && p.prices["3.5g"] != null ? p.prices["3.5g"] : null;
      const sale35 = p.sale && p.sale["3.5g"] != null ? p.sale["3.5g"] : null;
      return Object.assign({}, p, {
        id: "p" + i,
        terps, // sorted [name, value]
        hasTerps: terps.length > 0,
        total,
        dominant: p.dominantTerpene || (terps[0] && terps[0][0]) || null,
        price35: sale35 != null ? sale35 : reg35, // what the customer pays today
      });
    });
    // menu maxima, used to normalise scores
    const max = { total: 0 };
    products.forEach((p) => {
      p.terps.forEach(([k, v]) => (max[k] = Math.max(max[k] || 0, v)));
      if (p.total) max.total = Math.max(max.total, p.total);
    });
    FYF.products = products;
    FYF.max = max;
    FYF.pulled = data.pulled;
    products.forEach((p) => (p.shelves = shelvesFor(p)));
    return products;
  };

  function shelvesFor(p) {
    if (!p.hasTerps) return [];
    const claimed = new Set();
    CFG.shelves.forEach((s) => s.dominant.forEach((d) => d !== "*other" && claimed.add(d)));
    const out = [];
    CFG.shelves.forEach((s) => {
      let on = s.dominant.includes(p.dominant) || (s.dominant.includes("*other") && !claimed.has(p.dominant));
      if (!on && s.richAt) {
        on = Object.entries(s.richAt).some(([t, min]) => (p.terpenes[t] || 0) >= min);
      }
      if (on) out.push(s.id);
    });
    return out;
  }

  FYF.shelf = (id) => CFG.shelves.find((s) => s.id === id);

  /* Zone membership. Returns products for a zone id, in a sensible default order. */
  FYF.productsFor = function (zone) {
    const P = FYF.products;
    const shelf = FYF.shelf(zone);
    if (shelf) {
      const lead = shelf.dominant.find((d) => d !== "*other");
      return P.filter((p) => p.shelves.includes(zone)).sort(
        (a, b) => (b.terpenes[lead] || 0) - (a.terpenes[lead] || 0) || b.total - a.total
      );
    }
    if (zone === "value")
      return P.filter((p) => p.prices["28g"] != null && p.prices["28g"] <= 100).sort(
        (a, b) => a.prices["28g"] - b.prices["28g"] || b.thc - a.thc
      );
    if (zone === "shake") return P.filter((p) => p.form === "Shake").sort(byPrice);
    if (zone === "sale") return P.filter((p) => p.sale).sort(byPrice);
    return [];
  };
  function byPrice(a, b) {
    return (a.price35 ?? 1e9) - (b.price35 ?? 1e9);
  }

  /* Which zones (other than the counter) a product can be found at. */
  FYF.zonesOf = function (p) {
    const z = p.shelves.slice();
    if (p.prices["28g"] != null && p.prices["28g"] <= 100) z.push("value");
    if (p.form === "Shake") z.push("shake");
    if (p.sale) z.push("sale");
    return z;
  };
  FYF.zoneName = function (id) {
    const s = FYF.shelf(id);
    if (s) return `${s.name} shelf`;
    return (CFG.zones[id] && CFG.zones[id].title) || id;
  };

  /* ---------- formatting ---------- */
  const money = (FYF.money = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2)));
  FYF.pct = (n, d) => (n == null ? "–" : n.toFixed(d == null ? 1 : d) + "%");

  FYF.priceNote = function () {
    let date = FYF.pulled || "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (m) {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      date = `${months[+m[2] - 1]} ${+m[3]}, ${m[1]}`;
    }
    return CFG.priceNote.replace("{date}", date);
  };

  function priceHtml(p) {
    let size = "3.5g";
    if (p.prices[size] == null) size = Object.keys(p.prices)[0];
    if (!size) return "";
    const reg = p.prices[size];
    const sale = p.sale && p.sale[size] != null ? p.sale[size] : null;
    const extra = [];
    if (p.prices["28g"] != null) extra.push(`28g ${money(p.prices["28g"])}`);
    return `<p class="price">${
      sale != null
        ? `<s aria-label="was ${money(reg)}">${money(reg)}</s> <strong>${money(sale)}</strong>`
        : `<strong>${money(reg)}</strong>`
    } <span class="size">/ ${size}</span>${sale != null ? ' <span class="tag tag-sale">Sale</span>' : ""}${
      extra.length ? ` <span class="size muted">· ${extra.join(" · ")}</span>` : ""
    }</p>`;
  }

  function terpBarHtml(p) {
    if (!p.hasTerps) return "";
    const top = p.terps.slice(0, 3);
    const total = Math.max(p.total || 0, top.reduce((s, t) => s + t[1], 0));
    const rest = Math.max(0, total - top.reduce((s, t) => s + t[1], 0));
    const segs = top
      .map(
        ([k, v]) =>
          `<span style="width:${((v / total) * 100).toFixed(1)}%;background:${TERP_COLORS[k] || OTHER_COLOR}"></span>`
      )
      .join("");
    const restSeg = rest > 0.005 ? `<span style="width:${((rest / total) * 100).toFixed(1)}%;background:${OTHER_COLOR}"></span>` : "";
    const label = top.map(([k, v]) => `${k} ${v.toFixed(2)}%`).join(", ");
    return `<div class="terpbar" role="img" aria-label="Top terpenes: ${esc(label)}">${segs}${restSeg}</div>
      <p class="terplegend">${top
        .map(([k, v]) => `<span><i style="background:${TERP_COLORS[k] || OTHER_COLOR}"></i>${esc(k)} ${v.toFixed(2)}</span>`)
        .join("")}</p>`;
  }

  /* Product card. opts: { why: string, where: string, rank: number } */
  FYF.cardHtml = function (p, opts) {
    opts = opts || {};
    const type = esc(p.type || "");
    return `<article class="card">
      <div class="card-head">
        <h3>${opts.rank ? `<span class="rank">${opts.rank}</span>` : ""}${esc(p.name)}</h3>
        <span class="pill pill-${type.toLowerCase()}">${type}</span>
      </div>
      <p class="brand">${esc(p.brand)}${p.form === "Shake" ? " · Shake" : ""}</p>
      <dl class="stats">
        <div><dt>THC</dt><dd>${FYF.pct(p.thc)}</dd></div>
        <div><dt>Terpenes</dt><dd>${p.hasTerps ? FYF.pct(p.total, 2) : "–"}</dd></div>
        ${p.dominant ? `<div><dt>Top terpene</dt><dd>${esc(p.dominant)}</dd></div>` : ""}
      </dl>
      ${p.hasTerps ? terpBarHtml(p) : `<p class="tag tag-muted">${esc(CFG.journey.noTerpTag)}</p>`}
      ${priceHtml(p)}
      ${opts.why ? `<p class="why"><span aria-hidden="true">✓</span> ${esc(opts.why)}</p>` : ""}
      ${opts.where ? `<p class="where">Find it: ${esc(opts.where)}</p>` : ""}
    </article>`;
  };
})();
