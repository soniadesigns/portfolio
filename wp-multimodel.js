/* Multi-model Researcher: the Immersive View reading environment carrying the report text and the colour-per-model idea from the multi-model vision.
   The sample report is design content, not real Researcher output. No network beyond the local content file, no storage, no clipboard. */
WP.register("multimodel", (stage, { h, scene, toast, reducedMotion }) => {
  const IM = file => `assets/report/im/${file}`;
  const img = (file, cls, size = 20) => h("img", { src: IM(file), alt: "", class: cls, width: size, height: size, draggable: "false" });
  const NS = "http://www.w3.org/2000/svg";
  const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
  const DOC_URL = "assets/multimodel/content.json";
  const FIGURE_URL = "assets/multimodel/fab.jpg";

  /* The sample text carries dashes; the portfolio avoids them, so parentheses, colons and "to" stand in. */
  const clean = text => String(text)
    .replace(/\u2014([^\u2014]*?)\u2014/g, " ($1) ")
    .replace(/\u2014/g, ": ")
    .replace(/(\d)\s*\u2013\s*(\d)/g, "$1 to $2")
    .replace(/\u2013/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:])/g, "$1");

  const svgEl = (markup, size, cls) => {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "0 0 20 20");
    el.setAttribute("width", size);
    el.setAttribute("height", size);
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    if (cls) el.setAttribute("class", cls);
    el.innerHTML = markup;
    return el;
  };
  const GLYPHS = {
    maximize: '<path fill="currentColor" d="M15.5 4c.28 0 .5.22.5.5v6a.5.5 0 0 1-1 0V5.7L5.7 15h4.8a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5v-6a.5.5 0 0 1 1 0v4.8L14.3 5H9.5a.5.5 0 0 1 0-1z"/>',
    more: '<path fill="currentColor" d="M6.25 10a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0m5 0a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0M15 11.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5"/>',
    chevron: '<path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="m5.5 8 4.5 4.5L14.5 8"/>',
    check: '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8"/>',
    swap: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v6M7.5 5.5 10 3l2.5 2.5M10 17v-6M7.5 14.5 10 17l2.5-2.5"/></g>',
    pages: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 2.5h6l3.5 3.5v11a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-13.5a1 1 0 0 1 1-1z"/><path d="M11 2.8V6.5h3.7M7.5 10h5M7.5 13h5"/></g>',
    audio: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8v4M7 5.5v9M10.5 3.5v13M14 6.5v7M17 8.5v3"/></g>',
    infographic: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 14v-3M10 14V7M13 14v-5"/></g>'
  };
  const glyph = (name, size = 20, cls) => svgEl(GLYPHS[name], size, cls);

  /* Simple marks for the three models: a rosette, a starburst and a slashed circle. */
  const MODEL_MARKS = {
    gpt: '<g fill="none" stroke="currentColor" stroke-width="1.3"><rect x="6.6" y="2.4" width="6.8" height="15.2" rx="3.4"/><rect x="6.6" y="2.4" width="6.8" height="15.2" rx="3.4" transform="rotate(60 10 10)"/><rect x="6.6" y="2.4" width="6.8" height="15.2" rx="3.4" transform="rotate(120 10 10)"/></g>',
    sonnet: `<g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M10 3.4v3.6" transform="rotate(${i * 30} 10 10)"/>`).join("")}</g>`,
    grok: '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="6.6"/><path d="M4.4 15.6 15.6 4.4"/></g>'
  };
  const mark = (key, size = 16) => svgEl(MODEL_MARKS[key], size, "mm-mark");

  /* ---------- Chart geometry (rebuilt from the original recharts output) ---------- */
  const X0 = 48;
  const X1 = 740;
  const BASE = 246;
  const monotone = pts => {
    const n = pts.length;
    const sign = v => (v < 0 ? -1 : 1);
    const slope3 = (a, b, c) => {
      const h0 = b[0] - a[0];
      const h1 = c[0] - b[0];
      const s0 = (b[1] - a[1]) / h0;
      const s1 = (c[1] - b[1]) / h1;
      const p = (s0 * h1 + s1 * h0) / (h0 + h1);
      return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
    };
    const slope2 = (a, b, t) => { const dx = b[0] - a[0]; return dx ? (3 * (b[1] - a[1]) / dx - t) / 2 : t; };
    const t = new Array(n);
    for (let i = 1; i < n - 1; i++) t[i] = slope3(pts[i - 1], pts[i], pts[i + 1]);
    t[0] = slope2(pts[0], pts[1], t[1]);
    t[n - 1] = slope2(pts[n - 2], pts[n - 1], t[n - 2]);
    const f = v => Number(v.toFixed(3));
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const dx = (pts[i + 1][0] - pts[i][0]) / 3;
      d += `C${f(pts[i][0] + dx)},${f(pts[i][1] + dx * t[i])},${f(pts[i + 1][0] - dx)},${f(pts[i + 1][1] - dx * t[i + 1])},${f(pts[i + 1][0])},${f(pts[i + 1][1])}`;
    }
    return d;
  };
  const AREA_TOPS = [
    [134.68, 139.52, 141.94, 146.78, 151.62, 156.46, 161.3],
    [91.12, 95.96, 100.8, 105.64, 112.9, 117.74, 125],
    [52.4, 52.4, 54.82, 57.24, 62.08, 64.5, 69.34],
    [28.2, 28.2, 28.2, 28.2, 30.62, 33.04, 35.46],
    [13.68, 16.1, 16.1, 16.1, 16.1, 16.1, 16.1],
    [4, 4, 4, 4, 4, 4, 4]
  ];
  const AREA_COLOURS = ["#0f6cbd", "#8764b8", "#424242", "#464feb", "#616161", "#9e9e9e"];
  const BAR_COLOUR = "#0f6cbd";
  const esc = text => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  const areaChartMarkup = (chart, uid) => {
    const xs = chart.years.map((_, i) => X0 + (i * (X1 - X0)) / (chart.years.length - 1));
    const tops = AREA_TOPS.map(row => row.map((y, i) => [xs[i], y]));
    const defs = chart.series.map((_, i) => `<linearGradient id="${uid}-g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${AREA_COLOURS[i]}" stop-opacity="0.55"/><stop offset="100%" stop-color="${AREA_COLOURS[i]}" stop-opacity="0.08"/></linearGradient>`).join("");
    const grid = [246, 185.5, 125, 64.5, 4].map((y, i) => `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" stroke="#e6e6e6" stroke-width="1"/><text x="36" y="${y}" dy="0.355em" text-anchor="end" font-size="12" fill="#616161">${i * 25}%</text>`).join("");
    const ticks = chart.years.map((year, i) => `<text x="${Math.min(xs[i], 736)}" y="262" dy="0.71em" text-anchor="middle" font-size="12" fill="#616161">${year}</text>`).join("");
    const areas = chart.series.map((_, i) => {
      const top = monotone(tops[i]);
      const below = i === 0 ? null : [...tops[i - 1]].reverse();
      const close = below
        ? `L${xs[xs.length - 1]},${below[0][1]}${monotone(below).replace(/^M[^C]*/, "")}Z`
        : `L${X1},${BASE}L${X0},${BASE}Z`;
      return `<path d="${top}${close}" fill="url(#${uid}-g${i})"/><path d="${top}" fill="none" stroke="${AREA_COLOURS[i]}" stroke-width="1.5"/>`;
    }).join("");
    return `<svg viewBox="0 0 752 280" width="100%" role="img" aria-labelledby="${uid}-t" focusable="false"><title id="${uid}-t">${esc(chart.title)}. Stacked area chart of ${chart.series.join(", ")} share of capacity, ${chart.years[0]} to ${chart.years[chart.years.length - 1]}.</title><defs>${defs}</defs>${grid}${ticks}${areas}</svg>`;
  };

  const barChartMarkup = (chart, uid) => {
    const x0 = 114;
    const w = 606;
    const grid = [0, 25, 50, 75, 100].map(v => `<line x1="${x0 + (w * v) / 100}" x2="${x0 + (w * v) / 100}" y1="4" y2="246" stroke="#e6e6e6"/><text x="${x0 + (w * v) / 100}" y="254" dy="0.71em" text-anchor="middle" font-size="12" fill="#616161">${v}%</text>`).join("");
    const bars = chart.series.map(([name, value], i) => {
      const y = 8.84 + i * 48.4;
      const bw = (w * value) / 100;
      const r = Math.min(6, bw);
      const opacity = i === 0 ? 1 : 0.43;
      return `<text x="106" y="${y + 19}" dy="0.355em" text-anchor="end" font-size="12" fill="#242424">${esc(name)}</text><path d="M${x0},${y}H${x0 + bw - r}a${r},${r},0,0,1,${r},${r}V${y + 38 - r}a${r},${r},0,0,1,-${r},${r}H${x0}Z" fill="${BAR_COLOUR}" fill-opacity="${opacity}"/>${i === 0 ? `<text x="${x0 + bw - 10}" y="${y + 19}" dy="0.355em" text-anchor="end" font-size="12" font-weight="600" fill="#fff">${value}%</text>` : `<text x="${x0 + bw + 8}" y="${y + 19}" dy="0.355em" font-size="12" font-weight="600" fill="#242424">${value}%</text>`}`;
    }).join("");
    return `<svg viewBox="0 0 752 280" width="100%" role="img" aria-labelledby="${uid}-t" focusable="false"><title id="${uid}-t">${esc(chart.title)}. Bar chart: ${chart.series.map(([n, v]) => `${n} ${v}%`).join(", ")}.</title>${grid}${bars}</svg>`;
  };

  /* ---------- Stage scaffolding ---------- */
  const live = h("p", { class: "rp-status", role: "status", "aria-live": "polite" });
  const canvasI = scene(stage, { width: 1912, height: 1032, crop: { x: 620, y: 0, w: 800, h: 1032 } });
  canvasI.classList.add("rp-scene", "rp-i-app", "mm-app");
  stage.append(live);
  const scaleOf = () => (canvasI.getBoundingClientRect().width / 1912) || 1;

  let phase = "ready";
  let app = null;
  stage.addEventListener("mm-draft", () => { phase = "draft"; app?.setDraft(true); });
  stage.addEventListener("mm-show", () => { phase = "ready"; app?.setDraft(false); });

  /* ---------- Report ---------- */
  const buildApp = data => {
    const MODELS = Object.fromEntries(data.models.map(m => [m.key, m]));
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    stage.addEventListener("wp-teardown", () => { timers.forEach(clearTimeout); timers.clear(); });
    let opened = false;
    let focus = null;

    /* ---- Markup shared by the document and the card preview ---- */
    const authoredLabel = () => {
      const [before, count, after] = data.authored.label.split(/(\d+ models)/);
      return [before, h("b", { text: count }), after];
    };

    const modelLabelText = block => {
      const m = MODELS[block.model];
      const r = block.reviewedBy && MODELS[block.reviewedBy];
      return r ? `${m.name} \u00B7 reviewed by ${r.name}` : m.name;
    };

    const focusables = [];
    const blocks = [];

    const labelButton = block => {
      const m = MODELS[block.model];
      const r = block.reviewedBy && MODELS[block.reviewedBy];
      const button = h("button", { class: "mm-label", type: "button", "aria-pressed": "false", title: `Focus ${m.name}`, "data-model": block.model },
        h("i", { class: "mm-dot", "aria-hidden": "true" }),
        h("span", { text: m.name }),
        r ? h("span", { class: "mm-rev" }, "\u00B7 reviewed by ", h("i", { class: "mm-dot", "data-model": r.key, "aria-hidden": "true" }), r.name) : null);
      focusables.push({ el: button, key: block.model });
      button.addEventListener("click", () => setFocus(block.model));
      return button;
    };

    const register = (el, block) => {
      el.addEventListener("pointerenter", () => el.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => el.classList.remove("is-hover"));
      blocks.push({ el, model: block.model });
    };

    const pill = (block, cls = "") => {
      const m = MODELS[block.model];
      const button = h("button", { class: `mm-gen ${cls}`, type: "button", "aria-pressed": "false", title: `Focus ${m.name}`, "data-model": block.model },
        h("i", { class: "mm-dot", "aria-hidden": "true" }), `Generated by ${m.name}`);
      focusables.push({ el: button, key: block.model });
      button.addEventListener("click", () => setFocus(block.model));
      return button;
    };

    let chartCount = 0;
    const renderBlock = block => {
      if (block.t === "h2") return h("h2", { class: "mm-h2", text: clean(block.text) });
      if (block.t === "p") {
        const el = h("div", { class: "mm-block", "data-model": block.model },
          h("p", { class: "mm-p", text: clean(block.text) }),
          h("div", { class: "mm-meta" }, labelButton(block)));
        register(el, block);
        return el;
      }
      if (block.t === "image") {
        const el = h("figure", { class: "mm-block mm-figure", "data-model": block.model },
          h("div", { class: "mm-figure-img" }, h("img", { src: FIGURE_URL, alt: "Advanced wafer fabrication in a semiconductor cleanroom", draggable: "false", width: 1400, height: 933 }), pill(block, "mm-gen--over")),
          h("figcaption", { class: "mm-caption", text: clean(block.caption) }));
        register(el, block);
        return el;
      }
      const uid = `mm-c${++chartCount}`;
      const body = h("div", { class: "mm-chart-svg" });
      body.innerHTML = block.kind === "bars" ? barChartMarkup({ ...block, title: clean(block.title) }, uid) : areaChartMarkup({ ...block, title: clean(block.title) }, uid);
      const legend = block.kind === "bars" ? null : h("ul", { class: "mm-legend", "aria-label": "Series" }, ...block.series.map((name, i) => h("li", {}, h("i", { style: { background: AREA_COLOURS[i] }, "aria-hidden": "true" }), name)));
      const el = h("figure", { class: "mm-block mm-chart", "data-model": block.model },
        h("div", { class: "mm-chart-head" }, h("p", { class: "mm-chart-title", text: clean(block.title) }), pill(block, "mm-gen--inline")),
        body, legend,
        h("figcaption", { class: "mm-caption", text: clean(block.caption) }));
      register(el, block);
      return el;
    };

    const setFocus = key => {
      focus = key === focus ? null : key;
      reportDoc.classList.toggle("is-focusing", Boolean(focus));
      for (const b of blocks) b.el.classList.toggle("is-dim", Boolean(focus) && b.model !== focus);
      for (const f of focusables) f.el.setAttribute("aria-pressed", String(f.key === focus));
      for (const row of modelRows) row.el.classList.toggle("is-focus", row.key === focus);
      focusPill.hidden = !focus;
      focusText.textContent = focus ? `Showing ${MODELS[focus].name} only.` : "";
      live.textContent = focus ? `Showing ${MODELS[focus].name} only` : "Showing all models";
    };

    /* ---- Header: title, authorship summary and the expandable model list ---- */
    const modelRows = [];
    const chips = h("span", { class: "mm-chips" }, ...data.models.map(m => {
      const chip = h("button", { class: "mm-chip", type: "button", "aria-pressed": "false", "aria-label": `${m.name}, ${m.share}%. Focus this model`, title: m.name, "data-model": m.key }, mark(m.key, 16));
      focusables.push({ el: chip, key: m.key });
      chip.addEventListener("click", () => setFocus(m.key));
      return chip;
    }));
    const expandId = "mm-expand";
    const toggle = h("button", { class: "mm-toggle", type: "button", "aria-expanded": "false", "aria-controls": expandId }, h("span", { class: "mm-toggle-text" }, ...authoredLabel()), glyph("chevron", 20, "mm-chev"));
    const bar = h("div", { class: "mm-bar", role: "img", "aria-label": `Share of the report: ${data.models.map(m => `${m.name} ${m.share}%`).join(", ")}` },
      ...data.models.map(m => h("span", { "data-model": m.key, style: { flexGrow: String(m.share) } })));
    const [whyHead, ...whyRest] = data.authored.why.split(/(?<=\?)\s/);
    const rowsEl = data.models.map(m => {
      const row = h("button", { class: "mm-model", type: "button", "aria-pressed": "false", "data-model": m.key },
        h("span", { class: "mm-model-top" }, h("span", { class: "mm-model-mark" }, mark(m.key, 18)), h("span", { class: "mm-model-name", text: m.name }), h("span", { class: "mm-model-role", text: m.role }), h("span", { class: "mm-model-share", text: `${m.share}%` })),
        h("span", { class: "mm-model-line", "aria-hidden": "true" }, h("span", { style: { width: `${m.share}%` } })),
        h("span", { class: "mm-model-note", text: m.note }));
      focusables.push({ el: row, key: m.key });
      modelRows.push({ el: row, key: m.key });
      row.addEventListener("click", () => setFocus(m.key));
      return row;
    });
    const expandInner = h("div", { class: "mm-expand-inner" },
      h("p", { class: "mm-why" }, h("b", { text: whyHead }), " ", whyRest.join(" ")),
      h("div", { class: "mm-models" }, ...rowsEl));
    const expand = h("div", { class: "mm-expand", id: expandId }, expandInner);
    expandInner.inert = true;
    const setExpanded = open => {
      toggle.setAttribute("aria-expanded", String(open));
      expand.classList.toggle("is-open", open);
      expandInner.inert = !open;
      live.textContent = open ? "Model details expanded" : "Model details collapsed";
    };
    toggle.addEventListener("click", () => setExpanded(toggle.getAttribute("aria-expanded") !== "true"));

    const head = h("header", { class: "mm-head" },
      h("h1", { class: "mm-title", text: data.title }),
      h("p", { class: "mm-subtitle", text: data.subtitle }),
      h("div", { class: "mm-authored" }, h("div", { class: "mm-auth-row" }, chips, toggle), bar, expand));

    const createLabels = { Word: img("word.svg", "", 20), PowerPoint: img("powerpoint.svg", "", 20), PDF: img("pdf.svg", "", 20), Pages: glyph("pages"), "Audio Overview": glyph("audio"), Infographic: glyph("infographic") };
    const create = h("section", { class: "mm-create", "aria-label": "Create new" },
      h("h2", { class: "mm-create-title", text: "Create new" }),
      h("div", { class: "mm-create-row" }, ...data.createNew.map(name => {
        const button = h("button", { class: "mm-create-btn", type: "button" }, createLabels[name], name);
        button.addEventListener("click", () => { toast(stage, "Not part of this prototype"); live.textContent = `${name}: Not part of this prototype`; });
        return button;
      })));

    const reportDoc = h("article", { class: "mm-doc", "aria-label": data.title }, head, ...data.blocks.map(renderBlock), create);

    /* ---- Card preview: a static, scaled-down first page of the same report ---- */
    const previewParagraphs = data.blocks.filter(b => b.t === "p").slice(0, 2);
    const previewDoc = h("div", { class: "mm-doc mm-doc--preview", "aria-hidden": "true" },
      h("div", { class: "mm-title", text: data.title }),
      h("div", { class: "mm-subtitle", text: data.subtitle }),
      h("div", { class: "mm-authored" },
        h("div", { class: "mm-auth-row" }, h("span", { class: "mm-chips" }, ...data.models.map(m => h("span", { class: "mm-chip", "data-model": m.key }, mark(m.key, 16)))), h("span", { class: "mm-toggle" }, h("span", { class: "mm-toggle-text" }, ...authoredLabel()), glyph("chevron", 20, "mm-chev"))),
        h("div", { class: "mm-bar" }, ...data.models.map(m => h("span", { "data-model": m.key, style: { flexGrow: String(m.share) } })))),
      h("div", { class: "mm-h2", text: clean(data.blocks[0].text) }),
      ...previewParagraphs.map(b => h("div", { class: "mm-p mm-p--preview", text: clean(b.text) })));

    /* ---- Navigation, chat header, footer and composer: visual only, as in Immersive View ---- */
    const row = (top, cls, ...kids) => h("span", { class: `rp-i-nav-row ${cls || ""}`, style: { top: `${top - 16}px` } }, ...kids);
    const label = text => h("span", { class: "rp-i-nav-label", text });
    const agent = (top, file, text, selected) => row(top, `rp-i-nav-agent${selected ? " is-selected" : ""}`, img(file, "rp-i-nav-ico"), label(text));
    const nav = h("div", { class: "rp-i-nav", "aria-hidden": "true" },
      row(30, "rp-i-nav-head", img("nav-m365.svg", "rp-i-nav-ico"), h("span", { class: "rp-i-nav-label rp-i-strong", text: "Microsoft 365" }), img("nav-sidebar.svg", "rp-i-nav-side")),
      row(78, "", img("nav-search.svg", "rp-i-nav-ico"), label("Search")),
      row(118, "", img("nav-chat.svg", "rp-i-nav-ico"), label("Chat")),
      row(158, "rp-i-nav-group", h("span", { class: "rp-i-nav-label rp-i-strong", text: "Agents" }), img("nav-chevron.svg", "rp-i-nav-chev is-up", 20)),
      h("span", { class: "rp-i-nav-accent" }),
      agent(196, "nav-researcher.svg", "Researcher", true),
      row(234, "rp-i-nav-link", label("All agents")),
      row(272, "rp-i-nav-link", label("Create agents")),
      row(316, "rp-i-nav-group", h("span", { class: "rp-i-nav-label rp-i-strong", text: "Chats" }), img("nav-chevron.svg", "rp-i-nav-chev", 20)),
      row(356, "rp-i-nav-group", h("span", { class: "rp-i-nav-label rp-i-strong", text: "Pages" }), img("nav-chevron.svg", "rp-i-nav-chev", 20)),
      row(412, "", img("nav-notebooks.svg", "rp-i-nav-ico"), label("Notebooks")),
      row(452, "", img("nav-create.svg", "rp-i-nav-ico"), label("Create")),
      row(492, "", img("nav-apps.svg", "rp-i-nav-ico"), label("Apps")),
      row(1002, "rp-i-nav-user", h("span", { class: "rp-i-nav-avatar" }, img("nav-avatar.png", "", 24), img("nav-presence.svg", "rp-i-nav-presence", 8)), label("Erika Fuller"), img("nav-more.svg", "rp-i-nav-side")));

    const crumb = h("span", { class: "rp-i-crumb" },
      h("span", { class: "rp-i-crumb-btn is-strong" }, img("planet.svg", "", 20), "Researcher"),
      img("chevron-right-12.svg", "rp-i-crumb-sep", 12),
      h("span", { class: "rp-i-crumb-btn" }, data.chatTitle));
    const mainHeader = h("div", { class: "rp-i-main-head", "aria-hidden": "true" }, crumb,
      h("span", { class: "rp-i-main-actions" },
        h("span", { class: "rp-i-compose" }, img("compose.svg", "", 20)),
        h("span", { class: "rp-i-plain-btn" }, img("shield-task.svg", "", 20)),
        h("span", { class: "rp-i-plain-btn" }, img("more.svg", "", 20))));

    /* ---- Chat: prompt, progress card and the report card ---- */
    const tip = text => h("span", { class: "rp-i-tip", text });
    const card = h("button", { class: "rp-i-card", type: "button", "aria-label": `Open report: ${data.title}` },
      h("span", { class: "rp-i-card-actions", "aria-hidden": "true" },
        h("span", { class: "rp-i-card-btn" }, glyph("maximize", 20), tip("Expand")),
        h("span", { class: "rp-i-card-btn" }, glyph("more", 20), tip("More actions"))),
      h("span", { class: "rp-i-card-preview", "aria-hidden": "true" }, h("span", { class: "rp-i-card-scaler" }, previewDoc)));

    const progress = h("div", { class: "mm-progress", role: "group", "aria-label": data.progress.title },
      h("span", { class: "mm-progress-check", "aria-hidden": "true" }, glyph("check", 22)),
      h("span", { class: "mm-progress-text" }, h("span", { class: "mm-progress-title", text: data.progress.title }), h("span", { class: "mm-progress-meta", text: data.progress.meta })),
      h("span", { class: "mm-progress-swap", "aria-hidden": "true" }, glyph("swap", 20)));

    const working = h("p", { class: "mm-working", role: "status" },
      h("span", { class: "mm-dots", "aria-hidden": "true" }, ...data.models.map(m => h("i", { "data-model": m.key }))),
      "Synthesizing research with three models");

    const footer = h("div", { class: "rp-i-msg-footer", "aria-hidden": "true" },
      h("span", { class: "rp-i-foot-btns" }, ...["copy.svg", "like.svg", "dislike.svg", "refresh.svg", "more.svg"].map(file => h("span", { class: "rp-i-foot-btn" }, img(file, "", 20)))),
      h("span", { class: "rp-i-foot-div" }),
      h("span", { class: "rp-i-sources" },
        h("span", { class: "rp-i-sources-stack" }, img("src-avatar.png", "rp-i-src-avatar", 20), h("span", { class: "rp-i-src-chip" }, img("src-word.svg", "", 16)), h("span", { class: "rp-i-src-chip" }, img("src-excel.svg", "", 16))),
        "Sources"));

    const thread = h("div", { class: "rp-i-thread mm-thread", role: "log", "aria-label": "Chat" },
      h("p", { class: "mm-today", text: "Today" }),
      h("div", { class: "mm-user" }, h("p", { class: "mm-user-bubble", text: data.prompt })),
      h("p", { class: "mm-agent" }, h("span", { "aria-hidden": "true" }, img("planet-outline.svg", "", 20)), "Researcher"),
      working, progress, card, footer);
    const setDraft = on => {
      thread.classList.toggle("is-drafting", on);
      if (on) { later(() => { if (thread.classList.contains("is-drafting")) { phase = "ready"; setDraft(false); } }, 7000); }
    };

    const composer = h("div", { class: "rp-i-composer", "aria-hidden": "true" },
      h("div", { class: "rp-i-input" },
        h("div", { class: "rp-i-input-inner" },
          h("div", { class: "rp-i-input-text" }, h("span", { class: "mm-placeholder", text: "Message Researcher" })),
          h("div", { class: "rp-i-input-controls" }, h("span", { class: "rp-i-input-btn" }, img("add.svg", "", 24)), h("span", { class: "rp-i-spacer" }), h("span", { class: "rp-i-input-btn" }, img("pen-sparkle.svg", "", 24)), h("span", { class: "rp-i-input-btn" }, img("mic.svg", "", 24)), h("span", { class: "rp-i-send" }, img("arrow-right.svg", "", 24))))),
      h("p", { class: "rp-i-disclaimer", text: "AI-generated content may be incorrect" }));

    const chat = h("div", { class: "rp-i-chat mm-chat" }, mainHeader, thread, composer);

    /* ---- Reading panel ---- */
    const statusChip = h("p", { class: "rp-i-chip-status", role: "status", "aria-live": "polite", hidden: true });
    const showStatus = text => {
      statusChip.textContent = text;
      statusChip.hidden = false;
      live.textContent = text;
      later(() => { statusChip.hidden = true; }, 4200);
    };

    const back = h("button", { class: "rp-i-back", type: "button", "aria-label": "Back to chat" }, img("arrow-left.svg", "", 20));
    const shield = h("span", { class: "rp-i-iconbtn rp-i-static", role: "img", "aria-label": "Protected content" }, img("shield-check.svg", "", 20));
    const shareBtn = h("button", { class: "rp-i-iconbtn", type: "button", "aria-label": "Share" }, img("share.svg", "", 20));
    const exportBtn = h("button", { class: "rp-i-iconbtn", type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": "Export" }, img("arrow-export.svg", "", 20));
    const moreBtn = h("button", { class: "rp-i-iconbtn", type: "button", "aria-label": "More actions" }, img("more.svg", "", 20));
    const sourcesBtn = h("button", { class: "rp-i-sources-btn", type: "button" }, "Sources");
    const menuStatus = h("p", { class: "rp-i-menu-status", role: "status", "aria-live": "polite" });
    const EXPORTS = [
      { key: "word", label: "Word", file: "word.svg" },
      { key: "pdf", label: "PDF", file: "pdf.svg" },
      { key: "pptx", label: "Powerpoint", file: "powerpoint.svg" },
      { key: "html", label: "Download HTML", file: "arrow-export.svg" }
    ];
    const menuItems = EXPORTS.map(item => h("button", { class: "rp-i-menu-item", type: "button", role: "menuitem", tabindex: "-1", "data-key": item.key }, img(item.file, "", 20), h("span", { text: item.label })));
    const menu = h("div", { class: "rp-i-menu", role: "menu", "aria-label": "Export", hidden: true }, ...menuItems, menuStatus);

    const header = h("div", { class: "rp-i-header" },
      h("div", { class: "rp-i-header-left" }, back, h("span", { class: "rp-i-header-icon", "aria-hidden": "true" }, img("planet-outline.svg", "", 20)), h("h2", { class: "rp-i-header-title mm-header-title", text: data.title })),
      h("div", { class: "rp-i-header-actions" }, shield, shareBtn, h("div", { class: "rp-i-export-wrap" }, exportBtn, menu), moreBtn, sourcesBtn));

    const scroll = h("div", { class: "rp-i-scroll", tabindex: "0", role: "region", "aria-label": "Report" });
    const reportCol = h("div", { class: "rp-i-report" }, reportDoc);

    const focusText = h("span", { class: "mm-focus-text", role: "status" });
    const showAll = h("button", { class: "mm-focus-clear", type: "button" }, "Show all");
    const focusPill = h("div", { class: "mm-focus-pill", hidden: true }, focusText, showAll);
    showAll.addEventListener("click", () => setFocus(focus));

    /* ---- Table of contents from the report's own headings ---- */
    const headings = [...reportDoc.querySelectorAll(".mm-h2")];
    const entries = headings.map((el, i) => {
      el.id = `mm-h${i}`;
      return { id: el.id, el, text: el.textContent.replace(/\s+/g, " ").trim() };
    });
    const tocHead = h("button", { class: "rp-i-toc-head", type: "button", "aria-expanded": "true", "aria-label": "Collapse table of contents" }, img("text-bullet-list.svg", "rp-i-toc-ico", 20), h("span", { class: "rp-i-toc-head-text", text: "Table of Contents" }));
    const stripe = h("span", { class: "rp-i-toc-progress", "aria-hidden": "true" });
    const tocList = h("ul", { class: "rp-i-toc-list" }, stripe);
    const linkEls = new Map();
    const jump = entry => {
      const s = scaleOf();
      const top = scroll.scrollTop + (entry.el.getBoundingClientRect().top - scroll.getBoundingClientRect().top) / s - 24;
      scroll.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() ? "auto" : "smooth" });
    };
    let activeId = null;
    const setActive = id => {
      if (activeId === id) return;
      activeId = id;
      for (const [key, link] of linkEls) {
        link.classList.toggle("is-active", key === id);
        if (key === id) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
      }
    };
    entries.forEach(entry => {
      const link = h("button", { class: "rp-i-toc-link", type: "button", title: entry.text }, h("span", { class: "rp-i-toc-link-text", text: entry.text }));
      link.addEventListener("click", () => { setActive(entry.id); jump(entry); });
      linkEls.set(entry.id, link);
      tocList.append(h("li", { class: "rp-i-toc-item rp-i-toc-l2" }, link));
    });
    const toc = h("nav", { class: "rp-i-toc", "aria-label": "Table of contents" }, tocHead, tocList);
    tocHead.addEventListener("click", () => {
      const collapsed = !toc.classList.contains("is-collapsed");
      toc.classList.toggle("is-collapsed", collapsed);
      tocHead.setAttribute("aria-expanded", String(!collapsed));
      tocHead.setAttribute("aria-label", collapsed ? "Expand table of contents" : "Collapse table of contents");
      tocHead.querySelector(".rp-i-toc-head-text").hidden = collapsed;
      for (const [id, link] of linkEls) {
        const entry = entries.find(e => e.id === id);
        if (collapsed) link.setAttribute("aria-label", `Jump to ${entry.text}`); else link.removeAttribute("aria-label");
      }
      live.textContent = collapsed ? "Table of contents collapsed" : "Table of contents expanded";
    });

    const updateToc = () => {
      if (panel.hidden || !entries.length) return;
      const s = scaleOf();
      const threshold = scroll.getBoundingClientRect().top + 80 * s;
      const tops = entries.map(e => e.el.getBoundingClientRect().top);
      let activeIdx = -1;
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= threshold) activeIdx = i; else break;
      }
      const atEnd = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 4 && scroll.scrollTop > 0;
      if (atEnd) activeIdx = entries.length - 1;
      setActive(entries[Math.max(0, activeIdx)].id);
      const items = tocList.querySelectorAll("li");
      let px = 0;
      if (activeIdx >= 0 && activeIdx < tops.length - 1) {
        const item = items[activeIdx];
        const span = Math.max(1, tops[activeIdx + 1] - tops[activeIdx]);
        const frac = Math.min(1, Math.max(0, (threshold - tops[activeIdx]) / span));
        px = item.offsetTop + frac * item.offsetHeight;
      } else if (activeIdx >= 0) {
        const item = items[Math.min(activeIdx, items.length - 1)];
        px = item.offsetTop + (atEnd ? item.offsetHeight : 0);
      }
      stripe.style.height = `${px}px`;
    };
    scroll.addEventListener("scroll", updateToc, { passive: true });

    scroll.append(h("div", { class: "rp-i-toc-rail" }, toc), reportCol);
    const footerNote = h("p", { class: "rp-i-reading-note", "aria-hidden": "true", text: "AI-generated content may be incorrect" });
    const inner = h("div", { class: "rp-i-panel-inner" }, header, statusChip, focusPill, scroll, footerNote);
    const panel = h("section", { class: "rp-i-panel", hidden: true, "aria-label": `${data.title}, report` }, inner);
    const main = h("div", { class: "rp-i-main" }, chat);
    const area = h("div", { class: "rp-i-area" }, nav, main, panel);
    canvasI.append(area);
    thread.classList.toggle("is-drafting", phase === "draft");

    /* ---- Export menu ---- */
    const closeMenu = returnFocus => {
      if (menu.hidden) return;
      menu.hidden = true;
      exportBtn.setAttribute("aria-expanded", "false");
      menuStatus.textContent = "";
      if (returnFocus) exportBtn.focus();
    };
    exportBtn.addEventListener("click", () => {
      if (menu.hidden) {
        menu.hidden = false;
        exportBtn.setAttribute("aria-expanded", "true");
        menuItems[0].focus();
      } else closeMenu(true);
    });
    menu.addEventListener("keydown", event => {
      const index = menuItems.indexOf(document.activeElement);
      const move = i => { event.preventDefault(); menuItems[(i + menuItems.length) % menuItems.length].focus(); };
      if (event.key === "ArrowDown") move(index + 1);
      else if (event.key === "ArrowUp") move(index - 1);
      else if (event.key === "Home") move(0);
      else if (event.key === "End") move(menuItems.length - 1);
      else if (event.key === "Tab") closeMenu(false);
    });

    const toDataUrl = async url => {
      const blob = await (await fetch(url)).blob();
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    };
    const collectCss = async () => {
      const rules = [];
      for (const sheet of document.styleSheets) {
        let list;
        try { list = sheet.cssRules; } catch { continue; }
        const href = sheet.href || "";
        for (const rule of list) {
          if (rule.type === CSSRule.FONT_FACE_RULE) {
            const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "").trim();
            if (family !== "Selawik") continue;
            let text = rule.cssText;
            const match = text.match(/url\(["']?([^"')]+)["']?\)/);
            if (match) text = text.replace(match[0], `url("${await toDataUrl(new URL(match[1], href || location.href).href)}")`);
            rules.push(text);
          } else if (href.includes("piece-multimodel.css") && /\.mm-(doc|title|subtitle|authored|auth-row|chips|chip|toggle|chev|bar|expand|why|models|model|block|p|h2|meta|label|dot|rev|figure|gen|caption|chart|legend|create)|\[data-model/.test(rule.cssText) && !/\.mm-(chat|thread|app|progress|working|focus)/.test(rule.cssText)) {
            rules.push(rule.cssText);
          } else if (href.includes("piece-report.css") && /^\.rp-scene\b/.test(rule.cssText)) {
            rules.push(rule.cssText);
          }
        }
      }
      return rules.join("\n");
    };
    const downloadHtml = async () => {
      const clone = reportDoc.cloneNode(true);
      for (const image of clone.querySelectorAll("img")) image.setAttribute("src", await toDataUrl(new URL(image.getAttribute("src"), location.href).href));
      clone.querySelectorAll(".is-dim, .is-hover, .is-focus").forEach(el => el.classList.remove("is-dim", "is-hover", "is-focus"));
      clone.classList.remove("is-focusing");
      clone.querySelector(".mm-expand")?.classList.add("is-open");
      clone.querySelectorAll("[inert]").forEach(el => el.removeAttribute("inert"));
      clone.querySelectorAll("button").forEach(button => button.setAttribute("tabindex", "-1"));
      const css = await collectCss();
      const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(data.title)}</title>\n<style>\nbody{margin:0;background:#fff}\n.rp-scene{border-radius:0;padding:24px}\n${css}\n</style>\n</head>\n<body>\n<main class="rp-scene">\n${clone.outerHTML}\n</main>\n</body>\n</html>\n`;
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const link = h("a", { href: url, download: "whole-home-backup-energy-systems.html" });
      document.body.append(link);
      link.click();
      link.remove();
      later(() => URL.revokeObjectURL(url), 4000);
    };
    menuItems.forEach((item, i) => item.addEventListener("click", async () => {
      const spec = EXPORTS[i];
      if (spec.key !== "html") {
        menuStatus.textContent = `${spec.label}: Not part of this prototype`;
        return;
      }
      closeMenu(true);
      try {
        await downloadHtml();
        toast(stage, "Report downloaded as HTML");
        live.textContent = "Report downloaded as HTML";
      } catch {
        toast(stage, "Could not export the report");
      }
    }));
    shareBtn.addEventListener("click", () => showStatus("Share: Not part of this prototype"));
    moreBtn.addEventListener("click", () => showStatus("More actions: Not part of this prototype"));
    sourcesBtn.addEventListener("click", () => showStatus("Sources: Not part of this prototype"));
    const onPointerDown = event => {
      if (opened && !menu.hidden && !event.target.closest(".rp-i-export-wrap")) closeMenu(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("wp-teardown", () => document.removeEventListener("pointerdown", onPointerDown));

    /* ---- Open and close: FLIP from the card's own rect ---- */
    const open = () => {
      if (opened) return;
      opened = true;
      const s = scaleOf();
      const cardRect = card.getBoundingClientRect();
      area.classList.add("is-reading");
      chat.classList.add("is-side");
      panel.hidden = false;
      scroll.scrollTop = 0;
      const panelRect = panel.getBoundingClientRect();
      if (!reducedMotion() && panelRect.width) {
        const sx = cardRect.width / panelRect.width;
        const sy = cardRect.height / panelRect.height;
        const dx = (cardRect.left - panelRect.left) / s;
        const dy = (cardRect.top - panelRect.top) / s;
        panel.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: `${24 / sx}px / ${24 / sy}px` },
          { transform: "none", borderRadius: "0px" }
        ], { duration: 300, easing: EASE });
        inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 300, easing: "linear" });
      }
      updateToc();
      back.focus({ preventScroll: true });
      live.textContent = `${data.title} report opened`;
      requestAnimationFrame(updateToc);
    };

    const close = (animate = true) => {
      if (!opened) return;
      opened = false;
      closeMenu();
      const finish = () => {
        panel.hidden = true;
        area.classList.remove("is-reading");
        chat.classList.remove("is-side");
        if (animate) card.focus({ preventScroll: true });
      };
      if (animate && !reducedMotion()) {
        const s = scaleOf();
        const panelRect = panel.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const sx = cardRect.width / panelRect.width;
        const sy = cardRect.height / panelRect.height;
        const dx = (cardRect.left - panelRect.left) / s;
        const dy = (cardRect.top - panelRect.top) / s;
        inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "linear", fill: "forwards" });
        const motion = panel.animate([
          { transform: "none", borderRadius: "0px" },
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: `${24 / sx}px / ${24 / sy}px` }
        ], { duration: 260, easing: EASE, fill: "forwards" });
        motion.finished.then(() => { motion.cancel(); inner.getAnimations().forEach(a => a.cancel()); finish(); }, finish);
      } else finish();
      live.textContent = "Back to chat";
    };

    card.addEventListener("click", open);
    back.addEventListener("click", () => close());
    panel.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (!menu.hidden) closeMenu(true);
      else close();
    });
    const resizeObserver = new ResizeObserver(updateToc);
    resizeObserver.observe(scroll);
    stage.addEventListener("wp-teardown", () => resizeObserver.disconnect());

    return { open, close, setDraft, isOpen: () => opened };
  };

  canvasI.append(h("p", { class: "mm-loading", text: "Loading the report" }));
  fetch(DOC_URL)
    .then(response => { if (!response.ok) throw new Error(response.statusText); return response.json(); })
    .then(data => {
      canvasI.querySelector(".mm-loading")?.remove();
      app = buildApp(data);
    })
    .catch(error => {
      console.error(error);
      canvasI.querySelector(".mm-loading").textContent = "The sample report could not be loaded.";
    });
});

WP.registerDemo("multimodel", async d => {
  const enter = el => el?.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
  const leave = el => el?.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
  const scrollTo = async (target, offset = 90, ms = 1400) => {
    const sc = d.el(".rp-i-scroll");
    const el = typeof target === "string" ? d.el(target) : target;
    const s = sc.getBoundingClientRect().width / sc.offsetWidth || 1;
    const top = sc.scrollTop + (el.getBoundingClientRect().top - sc.getBoundingClientRect().top) / s - offset;
    await d.scroll(sc, Math.max(0, top), ms);
  };
  const hover = async (el, ms = 1300, zone = el) => {
    await d.move(el, 700);
    enter(zone);
    try { await d.wait(ms); } finally { leave(zone); }
  };
  const blockAt = n => d.stage.querySelectorAll(".mm-block")[n];

  d.stage.dispatchEvent(new CustomEvent("mm-draft"));
  await d.say("Researcher drafts the report with three models", 600);
  await d.wait(2400);
  d.stage.dispatchEvent(new CustomEvent("mm-show"));
  await d.wait(1200);
  await d.say("Open the report beside the chat");
  await d.click(".rp-i-card");
  await d.wait(1300);
  await d.say("Authored by 3 models, each with a colour");
  for (const key of ["gpt", "sonnet", "grok"]) {
    await d.move(`.mm-head .mm-chip[data-model="${key}"]`, 450);
    await d.wait(350);
  }
  await d.wait(400);
  await d.say("Expand to see who did what");
  await d.click(".mm-head .mm-toggle");
  await d.wait(1500);
  await d.move(".mm-model:nth-of-type(2)", 600);
  await d.wait(900);
  await d.say("Hover a paragraph to see its model");
  await scrollTo(blockAt(0), 150, 1300);
  await hover(blockAt(0).querySelector(".mm-p"), 1400, blockAt(0));
  await hover(blockAt(2).querySelector(".mm-p"), 1300, blockAt(2));
  await d.say("Focus one model to dim the rest");
  await d.click(blockAt(0).querySelector(".mm-label"));
  await d.wait(1500);
  await scrollTo(blockAt(3), 200, 1500);
  await d.wait(1400);
  await d.click(".mm-focus-clear");
  await d.wait(900);
  await d.say("Some paragraphs are reviewed by a second model");
  await scrollTo(blockAt(2), 160, 1300);
  await hover(blockAt(2).querySelector(".mm-label"), 1800, blockAt(2));
  await d.say("Charts carry the model that made them");
  await scrollTo(".mm-chart", 120, 1700);
  await hover(d.el(".mm-chart .mm-gen"), 1400, d.el(".mm-chart"));
  await d.say("Jump to a section from the table of contents");
  await d.click(".rp-i-toc-item:nth-of-type(4) .rp-i-toc-link");
  await d.wait(1600);
  await d.say("Select any model to focus it, select it again to show all", 600);
  await d.move(".mm-head .mm-chip", 700);
});
