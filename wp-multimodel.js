/* Multi-model Researcher in the Bebop shell: the Immersive View reading page carrying the report text and the colour-per-model idea from the multi-model vision.
   The sample report is design content, not real Researcher output. No network beyond the local content file, no storage, no clipboard. */
WP.register("multimodel", (stage, { h, scene, toast, reducedMotion }) => {
  const IM = file => `assets/report/im/${file}`;
  const asset = (file, size = 20, cls) => h("img", { src: IM(file), alt: "", class: cls, width: size, height: size, draggable: "false" });
  const NS = "http://www.w3.org/2000/svg";
  const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
  const DOC_URL = "assets/multimodel/content.json";
  const FIGURE_URL = "assets/multimodel/fab.jpg";
  const PROVIDERS = { gpt: "Open AI", sonnet: "Anthropic", grok: "xAI" };
  const KICKERS = ["", "Where tension meets supply", "Building capacity at scale", "The quiet dependency", "What it means for the pipeline"];
  const CHAT_LIST = ["Lowest performing store", "RFP for new market strategy", "Follow-up tasks for meeting", "FY23 budget summary", "Weather on upcoming trip", "Quick help with excel formula", "Vendor email response"];

  /* The sample text carries dashes; the portfolio avoids them, so parentheses, colons and "to" stand in. */
  const clean = text => String(text)
    .replace(/\u2014([^\u2014]*?)\u2014/g, " ($1) ")
    .replace(/\u2014/g, ": ")
    .replace(/(\d)\s*\u2013\s*(\d)/g, "$1 to $2")
    .replace(/\u2013/g, ", ")
    .replace(/\u2022/g, "\u00B7")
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
  const line = d => `<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
  const GLYPHS = {
    expand: line('<path d="M12 3.5h4.5V8M16.5 3.5 11 9M8 16.5H3.5V12M3.5 16.5 9 11"/>'),
    more: '<path fill="currentColor" d="M6.25 10a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0m5 0a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0M15 11.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5"/>',
    chevron: line('<path d="m5.5 8 4.5 4.5L14.5 8"/>'),
    arrowLeft: line('<path d="M16 10H4m0 0 4.5-4.5M4 10l4.5 4.5"/>'),
    arrowRight: line('<path d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5"/>'),
    pages: line('<path d="M5.5 2.5h6l3.5 3.5v11a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-13.5a1 1 0 0 1 1-1z"/><path d="M11 2.8V6.5h3.7M7.5 10h5M7.5 13h5"/>'),
    word: line('<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="m6.2 7.6 1.3 5 1.6-4.4 1.6 4.4 1.3-5"/>'),
    ppt: line('<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="M8.3 14V6.8h2.2a2 2 0 0 1 0 4H8.3"/>'),
    pdf: line('<path d="M5.5 2.5h6l3.5 3.5v11a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-13.5a1 1 0 0 1 1-1z"/><path d="M7 14.2c1.2-1.3 2-3 2.3-5 .2 1.7 1.2 3 3 3.6M7 14.2c.9.2 3.4-.2 5.3-1"/>'),
    infographic: line('<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 14v-3M10 14V7M13 14v-5"/>'),
    audio: line('<path d="M4 12v-1.5a6 6 0 0 1 12 0V12M4 12h2v4H5a1 1 0 0 1-1-1zM16 12h-2v4h1a1 1 0 0 0 1-1z"/>'),
    download: line('<path d="M10 3v10m0 0 3.5-3.5M10 13 6.5 9.5M4 16.5h12"/>'),
    copilot: line('<rect x="3.5" y="5.5" width="8.5" height="9" rx="3.2" transform="rotate(-18 7.75 10)"/><rect x="8" y="5.5" width="8.5" height="9" rx="3.2" transform="rotate(18 12.25 10)"/>'),
    search: '<path fill="currentColor" d="M13.73 14.44a6.5 6.5 0 1 1 .7-.7l3.42 3.4a.5.5 0 0 1-.63.77l-.07-.06zm-.71-.71A5.5 5.5 0 0 0 15 9.5a5.5 5.5 0 1 0-1.98 4.23"/>',
    planet: '<path fill="currentColor" d="M10 3.5a6.5 6.5 0 0 0-6.47 7.15c-.5.06-.82.01-1-.06a8 8 0 0 1 .01-1.38c-.83.13-1.33.58-1.48.98a.8.8 0 0 0 .04.68c.12.22.38.47.89.66q.89.36 2.92-.15 2-.52 4.89-1.83a32 32 0 0 1 5.06-1.9c1.4-.36 2.6-.46 3.5-.12q1.01.38 1.42 1.11c.26.49.28 1.03.1 1.52-.35.9-1.33 1.57-2.6 1.65a7.5 7.5 0 0 1-13.82 1.86q.53-.04 1.08-.13a6.5 6.5 0 0 0 11.93-4.2q.74-.06 1 .07a8 8 0 0 1-.01 1.38c.83-.12 1.32-.57 1.48-.98a.8.8 0 0 0-.04-.69c-.12-.22-.38-.47-.88-.65q-.9-.36-2.92.15-2 .52-4.89 1.84a32 32 0 0 1-5.06 1.9c-1.4.35-2.6.44-3.51.1a2.6 2.6 0 0 1-1.42-1.1 1.8 1.8 0 0 1-.1-1.52c.35-.9 1.33-1.56 2.6-1.65a7.5 7.5 0 0 1 13.82-1.86 9 9 0 0 0-1.08.13A6.5 6.5 0 0 0 10 3.5"/>',
    newchat: '<path fill="currentColor" d="M10.5 4a.5.5 0 0 1 0 1H6a2 2 0 0 0-2 2v7c0 1.1.9 2 2 2h7a2 2 0 0 0 2-2V9.5a.5.5 0 1 1 1 0V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm5.65-.85a.5.5 0 1 1 .7.7l-7.79 7.8L8 12l.35-1.06z"/>',
    library: '<path fill="currentColor" d="M2 3.5C2 2.67 2.67 2 3.5 2h1C5.33 2 6 2.67 6 3.5v12.98c0 .83-.67 1.5-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5zM3.5 3a.5.5 0 0 0-.5.5v12.98c0 .28.22.5.5.5h1a.5.5 0 0 0 .5-.5V3.5a.5.5 0 0 0-.5-.5zm3.5.5C7 2.67 7.67 2 8.5 2h1c.83 0 1.5.67 1.5 1.5v12.98c0 .83-.67 1.5-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5zM8.5 3a.5.5 0 0 0-.5.5v12.98c0 .28.22.5.5.5h1a.5.5 0 0 0 .5-.5V3.5a.5.5 0 0 0-.5-.5zm7.22 3.16a1.5 1.5 0 0 0-1.87-1.1l-.75.2A1.5 1.5 0 0 0 12.04 7l2 9.8c.18.84 1.02 1.36 1.84 1.15l.99-.25c.79-.2 1.27-1 1.1-1.78zM14.12 6a.5.5 0 0 1 .62.37L17 16.14a.5.5 0 0 1-.37.6l-.98.25a.5.5 0 0 1-.61-.39l-2-9.8a.5.5 0 0 1 .35-.58z"/>',
    agents: '<path fill="currentColor" d="M9.5 2a.5.5 0 1 1 0 1H6.69q-.41.01-.64.35L2.11 9.6a.8.8 0 0 0 0 .8l3.87 6.13a1 1 0 0 0 .85.47h.02a1 1 0 0 0 .96-.74l3.4-12.78A2 2 0 0 1 13.16 2h.02a2 2 0 0 1 1.7.93l3.86 6.14c.36.57.36 1.3 0 1.86l-3.94 6.25c-.32.51-.88.82-1.48.82H10.5a.5.5 0 0 1 0-1h2.8q.42-.01.64-.35l3.94-6.25a.8.8 0 0 0 0-.8l-3.86-6.13a1 1 0 0 0-.85-.47h-.02a1 1 0 0 0-.97.74l-3.4 12.78A2 2 0 0 1 6.85 18h-.02a2 2 0 0 1-1.7-.93l-3.86-6.14a1.8 1.8 0 0 1 0-1.86L5.2 2.82C5.53 2.3 6.09 2 6.69 2z"/>',
    folder: '<path fill="currentColor" d="M4.5 3A2.5 2.5 0 0 0 2 5.5v9A2.5 2.5 0 0 0 4.5 17h11a2.5 2.5 0 0 0 2.5-2.5v-7A2.5 2.5 0 0 0 15.5 5H9.7L8.23 3.51A1.8 1.8 0 0 0 6.98 3zM3 5.5C3 4.67 3.67 4 4.5 4h2.48q.32 0 .53.22L8.8 5.5 7.44 6.85a.5.5 0 0 1-.35.15H3zM3 8h4.09c.4 0 .78-.16 1.06-.44L9.7 6h5.79c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5z"/>',
    chats: '<path fill="currentColor" d="M8.54 2a6.5 6.5 0 0 0-5.68 9.67l-.8 2.08a1 1 0 0 0 1.21 1.32l2.49-.7q1.27.62 2.78.63a6.5 6.5 0 1 0 0-13m-5.5 6.5a5.5 5.5 0 1 1 3 4.9l-.18-.09-2.86.8.97-2.53-.13-.21a5.5 5.5 0 0 1-.8-2.87M11.5 18a6.5 6.5 0 0 1-4.93-2.26 8 8 0 0 0 1.76.26 5.5 5.5 0 0 0 5.67.4l.18-.09 2.86.8-.97-2.53.13-.21a5.5 5.5 0 0 0-.16-5.98q-.02-.91-.24-1.76a6.5 6.5 0 0 1 1.38 8.04l.8 2.08a1 1 0 0 1-1.21 1.32l-2.49-.7q-1.28.61-2.78.63"/>',
    grid: '<path fill="currentColor" d="M4.25 14.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M4.25 8.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M4.25 3a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M10 3a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 10 3m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5"/>',
    wave: line('<path d="M4 8.500v3M7 6v8M10 3.500v13M13 6.500v7M16 8.500v3"/>'),
    chat: line('<path d="M4.500 4.500h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-3.500 2.500v-2.500h-1a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z"/>'),
    perspective: '<g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="10" cy="10" r="7"/></g><path fill="currentColor" d="M10 6.200a3.800 3.800 0 0 1 0 7.600z"/>'
  };
  const glyph = (name, size = 20, cls) => svgEl(GLYPHS[name], size, cls);

  /* Simple marks for the three models: a knot, a starburst and a slashed circle. */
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
  const canvas = scene(stage, { width: 1912, height: 1032, crop: { x: 630, y: 0, w: 880, h: 1032 } });
  canvas.classList.add("rp-scene", "mm-app");
  stage.append(live);
  const scaleOf = () => (canvas.getBoundingClientRect().width / 1912) || 1;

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
    let origin = null;

    const titleNodes = () => {
      const words = data.title.split(" ");
      return [`${words.slice(0, -2).join(" ")} `, h("em", { text: words.slice(-2).join(" ") })];
    };
    const authoredLabel = () => {
      const [before, count, after] = data.authored.label.split(/(\d+ models)/);
      return [before, h("b", { text: count }), after];
    };

    const focusables = [];
    const blocks = [];
    const tocSources = [];
    let sectionIndex = -1;
    let subCount = 0;

    const setFocusFromUi = key => applyFocus(focus === key ? null : key);
    const bindFocus = (el, key) => {
      focusables.push({ el, key });
      el.addEventListener("click", () => setFocusFromUi(key));
    };

    const labelButton = block => {
      const m = MODELS[block.model];
      const r = block.reviewedBy && MODELS[block.reviewedBy];
      const button = h("button", { class: "mm-label", type: "button", "aria-pressed": "false", title: `Focus ${m.name}`, "data-model": block.model },
        h("i", { class: "mm-dot", "aria-hidden": "true" }),
        h("span", { text: m.name }),
        r ? h("span", { class: "mm-rev" }, "\u00B7 reviewed by ", h("i", { class: "mm-dot", "data-model": r.key, "aria-hidden": "true" }), r.name) : null);
      bindFocus(button, block.model);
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
      bindFocus(button, block.model);
      return button;
    };

    let chartCount = 0;
    const renderBlock = block => {
      if (block.t === "h2") {
        sectionIndex += 1;
        const heading = h("h2", { class: "mm-h2", id: `mm-s${sectionIndex}`, text: clean(block.text) });
        tocSources.push({ el: heading, text: clean(block.text), sub: false, section: sectionIndex });
        if (sectionIndex === 0) return heading;
        return [
          h("div", { class: "mm-divider" }, h("span", { class: "mm-num", text: String(sectionIndex) }), h("span", { class: "mm-divider-line" }), h("span", { class: "mm-kicker", text: KICKERS[sectionIndex] || "" })),
          heading
        ];
      }
      if (block.t === "p") {
        const el = h("div", { class: "mm-block", "data-model": block.model },
          h("p", { class: "mm-p", text: clean(block.text) }),
          h("div", { class: "mm-meta" }, labelButton(block)));
        register(el, block);
        return el;
      }
      if (block.t === "image") {
        const el = h("figure", { class: "mm-block mm-figure", id: `mm-f${++subCount}`, "data-model": block.model },
          h("div", { class: "mm-figure-img" }, h("img", { src: FIGURE_URL, alt: "Advanced wafer fabrication in a semiconductor cleanroom", draggable: "false", width: 1400, height: 933 }), pill(block, "mm-gen--over")),
          h("figcaption", { class: "mm-caption", text: clean(block.caption) }));
        register(el, block);
        tocSources.push({ el, text: "Cleanroom figure", sub: true, section: sectionIndex });
        return el;
      }
      const uid = `mm-c${++chartCount}`;
      const title = clean(block.title);
      const body = h("div", { class: "mm-chart-svg" });
      body.innerHTML = block.kind === "bars" ? barChartMarkup({ ...block, title }, uid) : areaChartMarkup({ ...block, title }, uid);
      const legend = block.kind === "bars" ? null : h("ul", { class: "mm-legend", "aria-label": "Series" }, ...block.series.map((name, i) => h("li", {}, h("i", { style: { background: AREA_COLOURS[i] }, "aria-hidden": "true" }), name)));
      const el = h("figure", { class: "mm-block mm-chart", id: `mm-f${++subCount}`, "data-model": block.model },
        h("div", { class: "mm-chart-head" }, h("p", { class: "mm-chart-title", text: title }), pill(block, "mm-gen--inline")),
        body, legend,
        h("figcaption", { class: "mm-caption", text: clean(block.caption) }));
      register(el, block);
      tocSources.push({ el, text: title.split(",")[0], sub: true, section: sectionIndex });
      return el;
    };

    /* ---- Convert to: pill row used at the end of the chat reply and at the end of the report ---- */
    const CONVERT = [["Pages", "pages"], ["Word", "word"], ["PowerPoint", "ppt"], ["PDF", "pdf"], ["Infographic", "infographic"], ["Audio Overview", "audio"]];
    const convertRow = () => {
      const notYet = name => { if (stage.classList.contains("is-demo")) return; toast(stage, "Not part of this prototype"); live.textContent = `${name}: Not part of this prototype`; };
      const scroller = h("div", { class: "mm-convert-scroll" }, ...CONVERT.map(([name, icon]) => {
        const button = h("button", { class: "mm-pill", type: "button", "data-name": name }, glyph(icon, 20), name);
        button.addEventListener("click", () => notYet(name));
        return button;
      }));
      const step = dir => h("button", { class: "mm-step", type: "button", "aria-label": dir < 0 ? "Scroll formats left" : "Scroll formats right" }, glyph(dir < 0 ? "arrowLeft" : "arrowRight", 18));
      const left = step(-1);
      const right = step(1);
      const sync = () => {
        left.classList.toggle("is-off", scroller.scrollLeft <= 2);
        right.classList.toggle("is-off", scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2);
      };
      left.addEventListener("click", () => scroller.scrollBy({ left: -240, behavior: reducedMotion() ? "auto" : "smooth" }));
      right.addEventListener("click", () => scroller.scrollBy({ left: 240, behavior: reducedMotion() ? "auto" : "smooth" }));
      scroller.addEventListener("scroll", sync, { passive: true });
      later(sync, 60);
      later(sync, 600);
      return h("section", { class: "mm-convert", "aria-label": "Convert to" }, h("h3", { class: "mm-convert-title", text: "Convert to" }), h("div", { class: "mm-convert-row" }, left, scroller, right));
    };

    /* ---- Document header: title, authorship summary and the expandable model list ---- */
    const modelRows = [];
    const chips = h("span", { class: "mm-chips" }, ...data.models.map(m => {
      const chip = h("button", { class: "mm-chip", type: "button", "aria-pressed": "false", "aria-label": `${m.name}, ${m.share}%. Focus this model`, title: m.name, "data-model": m.key }, mark(m.key, 16));
      bindFocus(chip, m.key);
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
      bindFocus(row, m.key);
      modelRows.push({ el: row, key: m.key });
      return row;
    });
    const expandInner = h("div", { class: "mm-expand-inner" },
      h("p", { class: "mm-why" }, h("b", { text: whyHead }), " ", whyRest.join(" ")),
      h("div", { class: "mm-models" }, ...rowsEl));
    const expand = h("div", { class: "mm-expand", id: expandId }, expandInner);
    expandInner.inert = true;
    const setExpanded = on => {
      toggle.setAttribute("aria-expanded", String(on));
      expand.classList.toggle("is-open", on);
      expandInner.inert = !on;
      live.textContent = on ? "Model details expanded" : "Model details collapsed";
    };
    toggle.addEventListener("click", () => setExpanded(toggle.getAttribute("aria-expanded") !== "true"));

    const head = h("header", { class: "mm-head" },
      h("p", { class: "mm-eyebrow", text: "Researcher report" }),
      h("h1", { class: "mm-title" }, ...titleNodes()),
      h("p", { class: "mm-subtitle", text: data.subtitle }),
      h("div", { class: "mm-authored" }, h("div", { class: "mm-auth-row" }, chips, toggle), bar, expand));

    const docEnd = convertRow();
    docEnd.classList.add("mm-convert--doc");
    const reportDoc = h("article", { class: "mm-doc", "aria-label": data.title }, head, h("hr", { class: "mm-rule" }), ...data.blocks.map(renderBlock), docEnd);

    /* ---- Navigation: wide list in the chat, icon rail while reading ---- */
    const navRow = (t, rt, cls, icon, text, extra) => h("span", { class: `mm-nav-row ${cls || ""}`, style: `--t: ${t}px; --rt: ${rt ?? t}px` }, icon, text ? h("span", { class: "mm-nav-label", text }) : null, extra);
    const navItems = [
      navRow(12, 12, "mm-nav-mark", glyph("copilot", 24), null, h("span", { class: "mm-nav-grid" }, glyph("grid", 20))),
      navRow(49, 58, "", glyph("newchat", 20), "New Chat"),
      navRow(83, 94, "", glyph("search", 20), "Search"),
      navRow(117, 117, "mm-wide", glyph("library", 20), "Library"),
      navRow(151, 130, "", glyph("agents", 20), "Agents"),
      navRow(188, 188, "mm-wide mm-nav-sub", glyph("planet", 20), "Researcher"),
      navRow(228, 228, "mm-wide", glyph("folder", 20), "Projects"),
      navRow(268, 268, "mm-wide", glyph("chats", 20), "Chats"),
      ...CHAT_LIST.map((text, i) => navRow(310 + i * 38, 310 + i * 38, "mm-wide mm-nav-chat", null, text))
    ];
    const nav = h("div", { class: "mm-nav", "aria-hidden": "true" }, ...navItems,
      h("span", { class: "mm-nav-user" }, asset("nav-avatar.png", 28, "mm-avatar"), h("span", { class: "mm-nav-who" }, h("b", { text: "Andi Lane" }), "Premium")));

    /* ---- Chat ---- */
    const chatHead = h("div", { class: "mm-chat-head", "aria-hidden": "true" },
      h("span", { class: "mm-chat-title" }, glyph("planet", 20), h("b", { text: data.chatTitle }), h("span", { class: "mm-auto" }, "Auto", glyph("chevron", 14))),
      h("span", { class: "mm-float mm-chat-actions" }, asset("shield-check.svg", 20), glyph("chat", 20), glyph("more", 20)));

    const tip = h("span", { class: "mm-tip", text: "Expand view" });
    const card = h("button", { class: "mm-card", type: "button", "aria-label": `Expand view: ${data.title}` },
      h("span", { class: "mm-card-page", "aria-hidden": "true" },
        h("span", { class: "mm-pv-title" }, ...titleNodes()),
        h("span", { class: "mm-pv-rule" }),
        h("span", { class: "mm-pv-h", text: clean(data.blocks[0].text) }),
        h("span", { class: "mm-pv-p", text: clean(data.blocks.find(b => b.t === "p").text) })),
      h("span", { class: "mm-card-tools", "aria-hidden": "true" }, h("span", { class: "mm-tool" }, glyph("expand", 20), tip), h("span", { class: "mm-tool" }, glyph("more", 20))),
      h("span", { class: "mm-card-chip", "aria-hidden": "true" }, asset("planet.svg", 24), "Researcher report"));
    card.addEventListener("pointerenter", () => card.classList.add("is-hover"));
    card.addEventListener("pointerleave", () => card.classList.remove("is-hover"));

    const subcards = h("div", { class: "mm-subcards" }, ...data.models.map(m => {
      const sub = h("button", { class: "mm-subcard", type: "button", "data-model": m.key, "aria-label": `Open the ${m.name} report` },
        h("span", { class: "mm-sub-eyebrow", text: m.name }),
        h("span", { class: "mm-sub-title", text: `${m.role} view` }),
        h("span", { class: "mm-sub-note", text: m.note }),
        h("span", { class: "mm-sub-badge", "aria-hidden": "true" }, mark(m.key, 18)));
      sub.addEventListener("click", () => open(sub, m.key));
      return sub;
    }));

    const reasoning = clean(`${data.progress.title} \u00B7 ${data.progress.meta}`);
    const footer = h("div", { class: "mm-reply-foot", "aria-hidden": "true" },
      h("span", { class: "mm-foot-btns" }, ...["copy.svg", "like.svg", "dislike.svg", "more.svg"].map(file => h("span", { class: "mm-foot-btn" }, asset(file, 20)))),
      h("span", { class: "mm-foot-div" }),
      h("span", { class: "mm-sources" }, h("span", { class: "mm-sources-stack" }, asset("src-avatar.png", 22, "mm-src-avatar"), h("span", { class: "mm-src-chip" }, asset("src-word.svg", 14)), h("span", { class: "mm-src-chip" }, asset("src-excel.svg", 14))), "Sources"));

    const working = h("p", { class: "mm-working", role: "status" },
      h("span", { class: "mm-dots", "aria-hidden": "true" }, ...data.models.map(m => h("i", { "data-model": m.key }))),
      "Synthesizing research with three models");

    const reply = h("div", { class: "mm-reply" },
      h("p", { class: "mm-intro", text: "Here is the completed report, written with three models. Each model's own report sits below it." }),
      h("p", { class: "mm-reasoning", text: reasoning }),
      card, subcards, convertRow(), footer);

    const thread = h("div", { class: "mm-thread", role: "log", "aria-label": "Chat", tabindex: "0" },
      h("div", { class: "mm-col" }, h("div", { class: "mm-user" }, h("p", { class: "mm-user-bubble", text: data.prompt })), working, reply));
    const setDraft = on => {
      thread.classList.toggle("is-drafting", on);
      if (on) later(() => { if (thread.classList.contains("is-drafting")) { phase = "ready"; setDraft(false); } }, 7000);
    };

    const composer = h("div", { class: "mm-composer", "aria-hidden": "true" },
      h("div", { class: "mm-compose-row" },
        asset("add.svg", 24, "mm-plus"),
        h("span", { class: "mm-input" }, h("span", { class: "mm-placeholder", text: "Message Researcher" }), asset("mic.svg", 20)),
        h("span", { class: "mm-wave" }, glyph("wave", 20))),
      h("p", { class: "mm-disclaimer", text: "AI-generated content may be incorrect" }));

    const chat = h("div", { class: "mm-chat" }, chatHead, thread, composer);

    /* ---- Reading page: floating header pills, contents card and the report ---- */
    const statusChip = h("p", { class: "mm-status", role: "status", "aria-live": "polite", hidden: true });
    const showStatus = text => {
      statusChip.textContent = text;
      statusChip.hidden = false;
      live.textContent = text;
      later(() => { statusChip.hidden = true; }, 4200);
    };

    const iconBtn = (cls, label, ...kids) => h("button", { class: `mm-icon ${cls}`, type: "button", "aria-label": label }, ...kids);
    const back = iconBtn("mm-back", "Back to chat", glyph("arrowLeft", 20));

    const perspIcon = h("span", { class: "mm-persp-icon" }, glyph("perspective", 18));
    const perspText = h("span", { class: "mm-persp-text", text: "Report perspectives" });
    const perspBtn = h("button", { class: "mm-persp", type: "button", "aria-haspopup": "menu", "aria-expanded": "false" }, perspIcon, perspText, glyph("chevron", 16, "mm-persp-chev"));
    const menuItem = (key, name, sub, icon, share) => h("button", { class: "mm-menu-item", type: "button", role: "menuitemradio", "aria-checked": "false", tabindex: "-1", "data-key": key || "all" },
      h("span", { class: "mm-menu-ico", "data-model": key || null }, icon),
      h("span", { class: "mm-menu-text" },
        h("span", { class: "mm-menu-top" }, h("span", { class: "mm-menu-name", text: name }), key ? h("span", { class: "mm-menu-share", text: `${share}%` }) : null),
        h("span", { class: "mm-menu-sub", text: sub }),
        key ? h("span", { class: "mm-menu-meter", "data-model": key, "aria-hidden": "true" }, h("span", { style: { width: `${share}%` } })) : null),
      key ? h("span", { class: "mm-menu-now", text: "Reading now", hidden: true }) : null);
    const modelItems = [menuItem(null, "Report perspective", "Summary and consolidated report", glyph("perspective", 18)), ...data.models.map(m => menuItem(m.key, m.name, `${m.role} \u00b7 ${PROVIDERS[m.key]}`, mark(m.key, 18), m.share))];
    modelItems[0].setAttribute("aria-checked", "true");
    const modelMenu = h("div", { class: "mm-menu mm-menu--models", role: "menu", "aria-label": "Models", hidden: true }, h("p", { class: "mm-menu-head", text: "Models" }), ...modelItems);

    const hdrLeft = h("div", { class: "mm-float mm-hdr-left" }, back, glyph("planet", 20, "mm-hdr-glyph"), h("h2", { class: "mm-hdr-title", text: data.title }), h("div", { class: "mm-menu-wrap" }, perspBtn, modelMenu));

    const exportBtn = iconBtn("mm-export", "Export", asset("arrow-export.svg", 20));
    exportBtn.setAttribute("aria-haspopup", "menu");
    exportBtn.setAttribute("aria-expanded", "false");
    const menuStatus = h("p", { class: "mm-menu-status", role: "status", "aria-live": "polite" });
    const EXPORTS = [["word", "Word", "word"], ["pdf", "PDF", "pdf"], ["pptx", "Powerpoint", "ppt"], ["html", "Download HTML", "download"]];
    const exportItems = EXPORTS.map(([key, name, icon]) => h("button", { class: "mm-menu-item mm-menu-item--plain", type: "button", role: "menuitem", tabindex: "-1", "data-key": key }, h("span", { class: "mm-menu-ico" }, glyph(icon, 20)), h("span", { class: "mm-menu-name", text: name })));
    const exportMenu = h("div", { class: "mm-menu mm-menu--export", role: "menu", "aria-label": "Export", hidden: true }, ...exportItems, menuStatus);
    const sourcesBtn = h("button", { class: "mm-sources-btn", type: "button" }, "Sources");
    const shield = h("span", { class: "mm-icon mm-static", role: "img", "aria-label": "Protected content" }, asset("shield-check.svg", 20));
    const hdrRight = h("div", { class: "mm-float mm-hdr-right" }, shield, h("div", { class: "mm-menu-wrap" }, exportBtn, exportMenu), sourcesBtn);

    const scroll = h("div", { class: "mm-scroll", tabindex: "0", role: "region", "aria-label": "Report" }, h("div", { class: "mm-page" }, reportDoc));

    const focusText = h("span", { class: "mm-focus-text", role: "status" });
    const showAll = h("button", { class: "mm-focus-clear", type: "button" }, "Show all");
    const focusPill = h("div", { class: "mm-focus-pill", hidden: true }, focusText, showAll);
    showAll.addEventListener("click", () => applyFocus(null));

    /* ---- Contents card built from the report's own headings and figures ---- */
    const entries = tocSources.map((s, i) => ({ ...s, id: s.el.id || `mm-t${i}` }));
    const tocList = h("ul", { class: "mm-toc-list" });
    const linkEls = new Map();
    const jump = entry => {
      const s = scaleOf();
      const top = scroll.scrollTop + (entry.el.getBoundingClientRect().top - scroll.getBoundingClientRect().top) / s - 150;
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
      const link = h("button", { class: "mm-toc-link", type: "button", title: entry.text, "data-section": entry.sub ? null : String(entry.section) }, entry.text);
      link.addEventListener("click", () => { setActive(entry.id); jump(entry); });
      linkEls.set(entry.id, link);
      tocList.append(h("li", { class: `mm-toc-item${entry.sub ? " is-sub" : ""}` }, link));
    });
    const tocId = "mm-toc";
    const toc = h("nav", { class: "mm-toc", id: tocId, "aria-label": "Table of contents" }, tocList);
    const tocToggle = h("button", { class: "mm-toc-toggle", type: "button", "aria-expanded": "true", "aria-controls": tocId, "aria-label": "Hide table of contents" }, asset("text-bullet-list.svg", 20));
    tocToggle.addEventListener("click", () => {
      const on = toc.classList.contains("is-hidden");
      toc.classList.toggle("is-hidden", !on);
      toc.inert = !on;
      tocToggle.setAttribute("aria-expanded", String(on));
      tocToggle.setAttribute("aria-label", on ? "Hide table of contents" : "Show table of contents");
      live.textContent = on ? "Table of contents shown" : "Table of contents hidden";
    });

    const updateToc = () => {
      if (panel.hidden || !entries.length) return;
      const s = scaleOf();
      const threshold = scroll.getBoundingClientRect().top + 170 * s;
      let activeIdx = -1;
      for (let i = 0; i < entries.length; i++) {
        if (entries[i].el.getBoundingClientRect().top <= threshold) activeIdx = i; else break;
      }
      const atEnd = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 4 && scroll.scrollTop > 0;
      if (atEnd) activeIdx = entries.length - 1;
      setActive(entries[Math.max(0, activeIdx)].id);
    };
    scroll.addEventListener("scroll", updateToc, { passive: true });

    const note = h("p", { class: "mm-note", "aria-hidden": "true", text: "AI-generated content may be incorrect" });
    const inner = h("div", { class: "mm-panel-inner" }, scroll, h("div", { class: "mm-fade", "aria-hidden": "true" }), note, tocToggle, toc, hdrLeft, hdrRight, focusPill, statusChip);
    const panel = h("section", { class: "mm-panel", hidden: true, "aria-label": `${data.title}, report` }, inner);
    const main = h("div", { class: "mm-main" }, chat);
    const area = h("div", { class: "mm-area" }, nav, main, panel);
    canvas.append(area);
    thread.classList.toggle("is-drafting", phase === "draft");

    /* ---- Focus: one model at a time, shared by chips, rows, labels, pills and the header menu ---- */
    const paintDim = key => {
      reportDoc.classList.toggle("is-focusing", Boolean(key));
      for (const b of blocks) b.el.classList.toggle("is-dim", Boolean(key) && b.model !== key);
    };
    const applyFocus = key => {
      focus = key;
      reportDoc.classList.toggle("is-focusing", Boolean(focus));
      paintDim(focus);
      for (const f of focusables) f.el.setAttribute("aria-pressed", String(f.key === focus));
      for (const row of modelRows) row.el.classList.toggle("is-focus", row.key === focus);
      for (const item of modelItems) item.setAttribute("aria-checked", String(item.dataset.key === (focus || "all")));
      focusPill.hidden = !focus;
      focusText.textContent = focus ? `Showing ${MODELS[focus].name} only.` : "";
      perspIcon.replaceChildren(focus ? mark(focus, 18) : glyph("perspective", 18));
      perspIcon.dataset.model = focus || "";
      perspText.textContent = focus ? MODELS[focus].name : "Report perspectives";
      live.textContent = focus ? `Showing ${MODELS[focus].name} only` : "Showing all models";
    };

    /* ---- Menus ---- */
    const menus = [
      { button: perspBtn, menu: modelMenu, items: modelItems },
      { button: exportBtn, menu: exportMenu, items: exportItems }
    ];
    const closeMenus = (returnFocus, except) => {
      for (const m of menus) {
        if (m === except || m.menu.hidden) continue;
        m.menu.hidden = true;
        m.button.setAttribute("aria-expanded", "false");
        menuStatus.textContent = "";
        if (returnFocus) m.button.focus();
      }
    };
    const anyMenuOpen = () => menus.some(m => !m.menu.hidden);
    for (const m of menus) {
      m.button.addEventListener("click", () => {
        if (m.menu.hidden) {
          closeMenus(false, m);
          m.menu.hidden = false;
          m.button.setAttribute("aria-expanded", "true");
          (m.items.find(i => i.getAttribute("aria-checked") === "true") || m.items[0]).focus();
        } else closeMenus(true);
      });
      m.menu.addEventListener("keydown", event => {
        const index = m.items.indexOf(document.activeElement);
        const move = i => { event.preventDefault(); m.items[(i + m.items.length) % m.items.length].focus(); };
        if (event.key === "ArrowDown") move(index + 1);
        else if (event.key === "ArrowUp") move(index - 1);
        else if (event.key === "Home") move(0);
        else if (event.key === "End") move(m.items.length - 1);
        else if (event.key === "Tab") closeMenus(false);
      });
    }
    /* The menu reads the report: it tags the model writing the section in view, previews a model on hover or focus, and jumps by first letter. */
    const readingModel = () => {
      const top = scroll.getBoundingClientRect().top + 150;
      const hit = blocks.find(b => b.model && b.el.getBoundingClientRect().bottom > top);
      return hit ? hit.model : null;
    };
    const markReading = () => {
      const now = readingModel();
      for (const item of modelItems) { const tag = item.querySelector(".mm-menu-now"); if (tag) tag.hidden = item.dataset.key !== now; }
    };
    const preview = key => paintDim(key === "all" ? null : key);
    perspBtn.addEventListener("click", () => { if (!modelMenu.hidden) markReading(); });
    scroll.addEventListener("scroll", () => { if (!modelMenu.hidden) markReading(); }, { passive: true });
    for (const item of modelItems) {
      item.addEventListener("pointerenter", () => { if (!modelMenu.hidden) preview(item.dataset.key); });
      item.addEventListener("focus", () => { if (!modelMenu.hidden) preview(item.dataset.key); });
    }
    modelMenu.addEventListener("pointerleave", () => paintDim(focus));
    new MutationObserver(() => { if (modelMenu.hidden) paintDim(focus); }).observe(modelMenu, { attributes: true, attributeFilter: ["hidden"] });
    modelMenu.addEventListener("keydown", event => {
      if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;
      const hit = modelItems.find(i => i.querySelector(".mm-menu-name").textContent.toLowerCase().startsWith(event.key.toLowerCase()));
      if (hit) { event.preventDefault(); hit.focus(); }
    });
    modelItems.forEach(item => item.addEventListener("click", () => {
      const key = item.dataset.key === "all" ? null : item.dataset.key;
      applyFocus(key);
      closeMenus(true);
    }));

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
            if (family !== "Selawik" && family !== "RP Serif") continue;
            let text = rule.cssText;
            const match = text.match(/url\(["']?([^"')]+)["']?\)/);
            if (match) text = text.replace(match[0], `url("${await toDataUrl(new URL(match[1], href || location.href).href)}")`);
            rules.push(text);
          } else if (href.includes("piece-multimodel.css") && rule.type === CSSRule.STYLE_RULE) {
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
      clone.querySelector(".mm-convert")?.remove();
      clone.querySelectorAll("button").forEach(button => button.setAttribute("tabindex", "-1"));
      const css = await collectCss();
      const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(data.title)}</title>\n<style>\nbody{margin:0;background:#fff}\n.rp-scene{border-radius:0;padding:24px;overflow:visible}\n${css}\n</style>\n</head>\n<body>\n<main class="rp-scene">\n${clone.outerHTML}\n</main>\n</body>\n</html>\n`;
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const link = h("a", { href: url, download: "whole-home-backup-energy-systems.html" });
      document.body.append(link);
      link.click();
      link.remove();
      later(() => URL.revokeObjectURL(url), 4000);
    };
    exportItems.forEach((item, i) => item.addEventListener("click", async () => {
      const [key, name] = EXPORTS[i];
      if (key !== "html") {
        menuStatus.textContent = `${name}: Not part of this prototype`;
        return;
      }
      closeMenus(true);
      try {
        await downloadHtml();
        toast(stage, "Report downloaded as HTML");
        live.textContent = "Report downloaded as HTML";
      } catch {
        toast(stage, "Could not export the report");
      }
    }));
    sourcesBtn.addEventListener("click", () => showStatus("Sources: Not part of this prototype"));
    const onPointerDown = event => {
      if (opened && anyMenuOpen() && !event.target.closest(".mm-menu-wrap")) closeMenus(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("wp-teardown", () => document.removeEventListener("pointerdown", onPointerDown));

    /* ---- Open and close: FLIP from the card that was used ---- */
    const flipFrom = (from, s) => {
      const a = from.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      const sx = a.width / b.width;
      const sy = a.height / b.height;
      return { sx, sy, dx: (a.left - b.left) / s, dy: (a.top - b.top) / s, ok: b.width > 0 };
    };
    function open(from = card, key = null) {
      if (opened) return;
      opened = true;
      origin = from;
      const s = scaleOf();
      const rect = from.getBoundingClientRect();
      void rect;
      area.classList.add("is-reading");
      panel.hidden = false;
      scroll.scrollTop = 0;
      if (key) applyFocus(key);
      const f = flipFrom(from, s);
      if (!reducedMotion() && f.ok) {
        panel.animate([
          { transform: `translate(${f.dx}px, ${f.dy}px) scale(${f.sx}, ${f.sy})`, borderRadius: `${28 / f.sx}px / ${28 / f.sy}px` },
          { transform: "none", borderRadius: "0px" }
        ], { duration: 320, easing: EASE });
        inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 320, easing: "linear" });
      }
      updateToc();
      back.focus({ preventScroll: true });
      live.textContent = `${data.title} report opened`;
      requestAnimationFrame(updateToc);
    }

    const close = (animate = true) => {
      if (!opened) return;
      opened = false;
      closeMenus(false);
      const finish = () => {
        panel.hidden = true;
        area.classList.remove("is-reading");
        if (focus) applyFocus(null);
        if (animate) (origin || card).focus({ preventScroll: true });
      };
      if (animate && !reducedMotion()) {
        const f = flipFrom(origin || card, scaleOf());
        inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "linear", fill: "forwards" });
        const motion = panel.animate([
          { transform: "none", borderRadius: "0px" },
          { transform: `translate(${f.dx}px, ${f.dy}px) scale(${f.sx}, ${f.sy})`, borderRadius: `${28 / f.sx}px / ${28 / f.sy}px` }
        ], { duration: 280, easing: EASE, fill: "forwards" });
        motion.finished.then(() => { motion.cancel(); inner.getAnimations().forEach(a => a.cancel()); finish(); }, finish);
      } else finish();
      live.textContent = "Back to chat";
    };

    card.addEventListener("click", () => open(card));
    back.addEventListener("click", () => close());
    panel.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (anyMenuOpen()) closeMenus(true);
      else close();
    });
    const resizeObserver = new ResizeObserver(updateToc);
    resizeObserver.observe(scroll);
    stage.addEventListener("wp-teardown", () => resizeObserver.disconnect());

    return { open, close, setDraft, isOpen: () => opened };
  };

  canvas.append(h("p", { class: "mm-loading", text: "Loading the report" }));
  fetch(DOC_URL)
    .then(response => { if (!response.ok) throw new Error(response.statusText); return response.json(); })
    .then(data => {
      canvas.querySelector(".mm-loading")?.remove();
      app = buildApp(data);
    })
    .catch(error => {
      console.error(error);
      const note = canvas.querySelector(".mm-loading");
      if (note) note.textContent = "The sample report could not be loaded.";
    });
});

WP.registerDemo("multimodel", async d => {
  const enter = el => el?.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
  const leave = el => el?.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
  const scrollTo = async (scroller, target, offset = 140, ms = 1400) => {
    const sc = d.el(scroller);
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
  await d.wait(1300);
  await d.say("The report lands as a preview card");
  await scrollTo(".mm-thread", ".mm-card", 220, 900);
  await hover(d.el(".mm-card"), 1500);
  await scrollTo(".mm-thread", ".mm-subcards", 330, 1100);
  await d.wait(900);
  await d.say("Expand view opens the report");
  await scrollTo(".mm-thread", ".mm-card", 220, 900);
  await d.click(".mm-card");
  await d.wait(1500);
  await d.say("The contents card follows the reading");
  await scrollTo(".mm-scroll", d.el("#mm-s1"), 160, 1700);
  await d.wait(900);
  await scrollTo(".mm-scroll", d.el("#mm-s2"), 160, 1500);
  await d.wait(700);
  await d.scroll(".mm-scroll", 0, 1200);
  await d.say("Authored by 3 models, each with a colour");
  for (const key of ["gpt", "sonnet", "grok"]) {
    await d.move(`.mm-head .mm-chip[data-model="${key}"]`, 450);
    await d.wait(300);
  }
  await d.click(".mm-head .mm-toggle");
  await d.wait(1600);
  await d.say("Hover a paragraph to see its model");
  await scrollTo(".mm-scroll", blockAt(0), 190, 1300);
  await hover(blockAt(0).querySelector(".mm-p"), 1400, blockAt(0));
  await hover(blockAt(2).querySelector(".mm-p"), 1300, blockAt(2));
  await d.say("Pick a perspective from the header");
  await d.click(".mm-persp");
  await d.wait(1100);
  await d.move('.mm-menu-item[data-key="sonnet"]', 500);
  await d.wait(500);
  await d.click('.mm-menu-item[data-key="gpt"]');
  await d.wait(900);
  await d.say("Focus one model to dim the rest");
  await scrollTo(".mm-scroll", blockAt(3), 200, 1500);
  await d.wait(1500);
  await d.click(".mm-focus-clear");
  await d.wait(500);
  await d.click(blockAt(4).querySelector(".mm-label"));
  await d.wait(1500);
  await d.click(".mm-focus-clear");
  await d.wait(500);
  await d.say("Charts carry the model that made them");
  await scrollTo(".mm-scroll", ".mm-chart", 160, 1700);
  await hover(d.el(".mm-chart .mm-gen"), 1400, d.el(".mm-chart"));
  await d.say("Convert the report from the end of the chat");
  await d.click(".mm-back");
  await d.wait(900);
  await scrollTo(".mm-thread", ".mm-reply-foot", 520, 1200);
  await d.wait(500);
  await d.click('.mm-thread .mm-pill[data-name="PDF"]');
  await d.wait(1200);
});
