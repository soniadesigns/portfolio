/* Image generation: image generation in chat and the side by side editor, as designed before and after. Images are processed in the browser, nothing is sent anywhere. */
WP.register("bebop", (stage, { h, scene, toast, reducedMotion, clamp }) => {
  const A = file => `assets/bebop/${file}`;
  const ico = (file, size = 14.222) => h("img", { class: "bb-i", src: A(file), alt: "", width: size, height: size, draggable: "false" });
  const deco = (cls, ...kids) => h("span", { class: cls, "aria-hidden": "true" }, ...kids);

  const PROMPT = "Generate an illustration of a house with a pool and flamingo";
  const REPLY = "Sure! Here’s an illustration in a 3D style of a house with a pool and flamingo. Would you like to see it in another illustration style?";
  const FILE_TITLE = "3D style of house with pool and flamingo";
  const BEFORE_TITLE = "A hyper realistic image of contemporary house with a pool and flamingo";
  const SOURCE = A("d4c09.jpg");
  const CARD_IMAGE = A("fb658.jpg");
  const WORK_W = 1536;
  const WORK_H = 864;

  const STYLES_AFTER = [
    ["Photorealistic", "photorealistic"], ["Anime", "anime"], ["Flat design", "flat-design"],
    ["Isometric 3D", "isometric-3d"], ["Whimsical 3D", "whimsical-3d-b"], ["Cinematic", "cinematic"]
  ];
  const STYLES_BEFORE = [
    ["Photorealistic", "photorealistic"], ["Anime", "anime"], ["Flat Design", "flat-design"], ["Isometric 3D", "isometric-3d"], ["Whimsical 3D", "whimsical-3d"],
    ["Cinematic", "cinematic"], ["Geometric 3D", "geometric-3d"], ["Surrealism", "surrealism"], ["Modern brutalism", "modern-brutalism"], ["Doodle", "doodle"],
    ["Cyberpunk", "cyberpunk"], ["Watercolor", "watercolor"], ["Retro Print", "retro-print"], ["Sketch", "sketch"], ["Neon Art", "neon-art"],
    ["Scribble Sketch", "scribble-sketch"], ["Pixel Art", "pixel-art"], ["Oil Painting", "oil-painting"], ["Diorama", "diorama"], ["3D Pixel", "3d-pixel"]
  ];

  const canvas = scene(stage, { width: 1440, height: 900, crop: { x: 340, y: 176, w: 760, h: 679 } });
  canvas.classList.add("bb-scene");

  const state = { layout: "after", view: "tools", generating: false, style: null, typed: "" };
  const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });
  const say = text => { live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); };

  /* ---------- Image operations (pure canvas work) ---------- */
  const makeCanvas = (w, hh) => { const c = document.createElement("canvas"); c.width = w; c.height = hh; return c; };
  const ctxOf = c => c.getContext("2d", { willReadFrequently: true });
  const copyCanvas = src => { const c = makeCanvas(src.width, src.height); ctxOf(c).drawImage(src, 0, 0); return c; };
  const loadImage = src => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });
  const luma = (r, g, b) => (r * 54 + g * 183 + b * 19) >> 8;

  const enhanceOp = (src, amount, rect) => {
    const out = copyCanvas(src);
    const ctx = ctxOf(out);
    const r = rect || { x: 0, y: 0, w: src.width, h: src.height };
    const img = ctx.getImageData(r.x, r.y, r.w, r.h);
    const d = img.data;
    const o = new Uint8ClampedArray(d);
    const hist = new Uint32Array(256);
    let count = 0;
    for (let i = 0; i < o.length; i += 4) if (o[i + 3] > 8) { hist[luma(o[i], o[i + 1], o[i + 2])] += 1; count += 1; }
    let lo = 0;
    let hi = 255;
    let acc = 0;
    for (let v = 0; v < 256; v += 1) { acc += hist[v]; if (acc >= count * 0.005) { lo = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v -= 1) { acc += hist[v]; if (acc >= count * 0.005) { hi = v; break; } }
    const gain = clamp(255 / Math.max(48, hi - lo), 1, 1.5);
    const sharpen = 0.25;
    const w = r.w;
    const hh = r.h;
    const v = [0, 0, 0];
    for (let y = 0; y < hh; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        if (o[i + 3] === 0) continue;
        const up = (Math.max(0, y - 1) * w + x) * 4;
        const dn = (Math.min(hh - 1, y + 1) * w + x) * 4;
        const lf = (y * w + Math.max(0, x - 1)) * 4;
        const rt = (y * w + Math.min(w - 1, x + 1)) * 4;
        for (let c = 0; c < 3; c += 1) {
          const sharp = o[i + c] + sharpen * (4 * o[i + c] - o[up + c] - o[dn + c] - o[lf + c] - o[rt + c]);
          v[c] = (sharp - lo) * gain;
        }
        const l = luma(v[0], v[1], v[2]);
        for (let c = 0; c < 3; c += 1) {
          const full = clamp(l + (v[c] - l) * 1.3, 0, 255);
          d[i + c] = o[i + c] + (full - o[i + c]) * amount;
        }
      }
    }
    ctx.putImageData(img, r.x, r.y);
    return out;
  };

  const cropOp = (src, r) => {
    const out = makeCanvas(r.w, r.h);
    ctxOf(out).drawImage(src, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
    return out;
  };

  /* Region growing from the top edge: neighbouring pixels must be close to each other and to the average sky colour. */
  const skyMask = (raw, w, hh, tol) => {
    // Decisions use a lightly blurred copy so film grain does not stop the region growing.
    const d = new Float32Array(w * hh * 4);
    const tmp = new Float32Array(w * hh * 4);
    for (let y = 0; y < hh; y += 1) {
      for (let x = 0; x < w; x += 1) {
        for (let c = 0; c < 3; c += 1) {
          let sum = 0;
          for (let k = -2; k <= 2; k += 1) sum += raw[(y * w + clamp(x + k, 0, w - 1)) * 4 + c];
          tmp[(y * w + x) * 4 + c] = sum / 5;
        }
      }
    }
    for (let y = 0; y < hh; y += 1) {
      for (let x = 0; x < w; x += 1) {
        for (let c = 0; c < 3; c += 1) {
          let sum = 0;
          for (let k = -2; k <= 2; k += 1) sum += tmp[(clamp(y + k, 0, hh - 1) * w + x) * 4 + c];
          d[(y * w + x) * 4 + c] = sum / 5;
        }
      }
    }
    const step = Math.max(2, Math.round(tol * 0.15));
    const seed = [0, 0, 0];
    let n = 0;
    for (let y = 0; y < Math.min(4, hh); y += 1) for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4; seed[0] += d[i]; seed[1] += d[i + 1]; seed[2] += d[i + 2]; n += 1; }
    for (let c = 0; c < 3; c += 1) seed[c] /= n;
    const mask = new Uint8Array(w * hh);
    const stack = new Int32Array(w * hh);
    let top = 0;
    for (let x = 0; x < w; x += 1) { mask[x] = 1; stack[top] = x; top += 1; }
    const fits = (i, j) => {
      const p = i * 4;
      const q = j * 4;
      return Math.max(Math.abs(d[p] - d[q]), Math.abs(d[p + 1] - d[q + 1]), Math.abs(d[p + 2] - d[q + 2])) <= step
        && Math.max(Math.abs(d[p] - seed[0]), Math.abs(d[p + 1] - seed[1]), Math.abs(d[p + 2] - seed[2])) <= tol;
    };
    while (top) {
      top -= 1;
      const j = stack[top];
      const x = j % w;
      const y = (j - x) / w;
      const next = [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < hh - 1 ? j + w : -1];
      for (const i of next) {
        if (i < 0 || mask[i]) continue;
        if (fits(i, j)) { mask[i] = 1; stack[top] = i; top += 1; }
      }
    }
    // Grow by a pixel and soften so the cut-out has no coloured fringe.
    const grown = new Float32Array(w * hh);
    for (let y = 0; y < hh; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        grown[i] = mask[i] || (x > 0 && mask[i - 1]) || (x < w - 1 && mask[i + 1]) || (y > 0 && mask[i - w]) || (y < hh - 1 && mask[i + w]) ? 1 : 0;
      }
    }
    const soft = new Float32Array(w * hh);
    for (let y = 0; y < hh; y += 1) {
      for (let x = 0; x < w; x += 1) {
        let sum = 0;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx >= 0 && xx < w && yy >= 0 && yy < hh) { sum += grown[yy * w + xx]; cnt += 1; }
          }
        }
        soft[y * w + x] = sum / cnt;
      }
    }
    return soft;
  };

  const backgroundOp = (src, fill, tol) => {
    const w = src.width;
    const hh = src.height;
    const d = ctxOf(src).getImageData(0, 0, w, hh).data;
    const mask = skyMask(d, w, hh, tol);
    const out = makeCanvas(w, hh);
    const ctx = ctxOf(out);
    let layer = null;
    if (fill.kind !== "transparent") {
      if (fill.kind === "gradient") {
        const g = ctx.createLinearGradient(0, 0, 0, hh * 0.62);
        g.addColorStop(0, fill.stops[0]);
        g.addColorStop(1, fill.stops[1]);
        ctx.fillStyle = g;
      } else ctx.fillStyle = fill.color;
      ctx.fillRect(0, 0, w, hh);
      layer = ctx.getImageData(0, 0, w, hh).data;
    }
    const res = ctx.createImageData(w, hh);
    const r = res.data;
    for (let k = 0; k < w * hh; k += 1) {
      const i = k * 4;
      const m = mask[k];
      if (layer) {
        for (let c = 0; c < 3; c += 1) r[i + c] = d[i + c] * (1 - m) + layer[i + c] * m;
        r[i + 3] = 255;
      } else {
        r[i] = d[i]; r[i + 1] = d[i + 1]; r[i + 2] = d[i + 2];
        r[i + 3] = 255 * (1 - m);
      }
    }
    ctx.putImageData(res, 0, 0);
    return out;
  };

  const FONT = '"Segoe UI", "Selawik", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
  const textOp = (src, t) => {
    const out = copyCanvas(src);
    const ctx = ctxOf(out);
    ctx.font = `${t.bold ? 700 : 400} ${t.size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color === "#ffffff" ? "rgba(0,0,0,.35)" : "rgba(255,255,255,.35)";
    ctx.shadowBlur = t.size * 0.12;
    const lines = t.text.split("\n");
    lines.forEach((line, i) => ctx.fillText(line, t.x * src.width, t.y * src.height + (i - (lines.length - 1) / 2) * t.size * 1.2));
    return out;
  };
  const textBounds = t => {
    const ctx = ctxOf(makeCanvas(1, 1));
    ctx.font = `${t.bold ? 700 : 400} ${t.size}px ${FONT}`;
    const lines = t.text.split("\n");
    return { w: Math.max(t.size, ...lines.map(l => ctx.measureText(l).width)), h: lines.length * t.size * 1.2 };
  };

  const brandOp = (src, b) => {
    const out = copyCanvas(src);
    const ctx = ctxOf(out);
    const w = src.width;
    const hh = src.height;
    if (b.shade) {
      const g = ctx.createLinearGradient(0, hh * 0.5, 0, hh);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,0.34)");
      ctx.fillStyle = g;
      ctx.fillRect(0, hh * 0.5, w, hh * 0.5);
    }
    const title = w * 0.058;
    const sub = w * 0.02;
    const left = w * 0.037;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,.28)";
    ctx.shadowBlur = title * 0.15;
    let y = hh - hh * 0.06 - (b.subtitle ? sub * 1.9 : 0);
    ctx.font = `700 ${title}px ${FONT}`;
    const titleLines = b.title.split("\n").filter(Boolean);
    y -= (titleLines.length - 1) * title * 1.1;
    titleLines.forEach((line, i) => ctx.fillText(line, left, y + i * title * 1.1));
    if (b.subtitle) {
      ctx.font = `700 ${sub}px ${FONT}`;
      ctx.fillText(b.subtitle, left, hh - hh * 0.06);
    }
    return out;
  };

  /* ---------- Document: history, preview and export ---------- */
  const doc = {
    ready: false, hist: [], idx: 0, preview: null, subs: new Set(),
    get cur() { return this.hist[this.idx]?.canvas || null; },
    get canUndo() { return this.idx > 0; },
    get canRedo() { return this.idx < this.hist.length - 1; },
    get edited() { return this.idx > 0; },
    emit() { this.subs.forEach(fn => fn()); },
    push(c, label) {
      this.hist.length = this.idx + 1;
      this.hist.push({ canvas: c, label });
      if (this.hist.length > 24) this.hist.splice(1, 1);
      this.idx = this.hist.length - 1;
      this.preview = null;
      this.emit();
    },
    undo() {
      if (!this.canUndo) return null;
      const label = this.hist[this.idx].label;
      this.idx -= 1;
      this.preview = null;
      return label;
    },
    redo() {
      if (!this.canRedo) return null;
      this.idx += 1;
      this.preview = null;
      return this.hist[this.idx].label;
    }
  };

  const blobOf = c => new Promise(resolve => c.toBlob(resolve, "image/png"));
  const exportCanvas = async () => {
    if (doc.edited || !doc.ready) return doc.cur;
    const img = await loadImage(CARD_IMAGE);
    const c = makeCanvas(img.naturalWidth, img.naturalHeight);
    ctxOf(c).drawImage(img, 0, 0);
    return c;
  };
  const inDemo = () => stage.classList.contains("is-demo");
  const download = async () => {
    if (inDemo()) { toast(stage, "Image downloaded"); return; }
    const c = await exportCanvas();
    if (!c) return;
    const blob = await blobOf(c);
    const url = URL.createObjectURL(blob);
    const link = h("a", { href: url, download: `${FILE_TITLE}.png` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(stage, "Image downloaded");
  };
  const copyImage = async () => {
    if (inDemo()) { toast(stage, "Image copied"); return; }
    try {
      const c = await exportCanvas();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blobOf(c) })]);
      toast(stage, "Image copied");
    } catch {
      toast(stage, "Copy isn’t available in this browser. Use Download instead.");
    }
  };

  const base = makeCanvas(WORK_W, WORK_H);
  loadImage(SOURCE).then(img => {
    const top = Math.round((img.naturalHeight - WORK_H) / 2);
    ctxOf(base).drawImage(img, 0, top, WORK_W, WORK_H, 0, 0, WORK_W, WORK_H);
    doc.hist = [{ canvas: base, label: "Original" }];
    doc.idx = 0;
    doc.ready = true;
    doc.emit();
  });

  /* ---------- Shared chrome ---------- */
  const eyebrow = h("p", { class: "bb-eyebrow", text: "Image gen in chat" });
  const titleText = h("span", { class: "bb-title-text" });
  const title = h("h3", { class: "bb-title" }, titleText);
  const badge = h("button", { class: "bb-badge", type: "button" });
  const windows = h("div", { class: "bb-windows" });
  canvas.append(eyebrow, title, badge, windows, live);

  const TITLES = {
    tools: ["Designer tool menu", "Designer tools in "],
    card: ["Image gen in chat", "Image card in "],
    editor: ["Image gen in chat", "SxS editor in "]
  };

  /* ---------- After windows ---------- */
  const navAfter = (icons, onCompose) => h("nav", { class: "bb-a-nav", "aria-label": "Copilot" },
    deco("bb-a-nav__head", deco("bb-a-btn", ico(icons.logo))),
    h("div", { class: "bb-a-nav__sec" },
      h("button", { class: "bb-a-btn bb-a-btn--item", type: "button", "aria-label": "New chat", onclick: onCompose }, ico(icons.compose)),
      deco("bb-a-btn bb-a-btn--item", ico(icons.search)),
      deco("bb-a-btn bb-a-btn--item", ico(icons.agents)),
      icons.pin ? deco("bb-a-btn bb-a-btn--item", ico(icons.pin)) : null),
    h("div", { class: "bb-a-nav__fill" }),
    deco("bb-a-me", h("img", { class: "bb-a-me__img", src: A("c3a9d.png"), alt: "", width: 17.067, height: 17.067, draggable: "false" })));

  const headerAfter = shield => deco("bb-a-head",
    deco("bb-a-model", h("span", { text: "GPT-5" }), ico("ed6c8.svg", 8.533)),
    deco("bb-a-head__right", deco("bb-a-ib", ico("5cbbe.svg")), deco("bb-a-ib", ico(shield)), deco("bb-a-ib", ico("ca5f3.svg"))));

  const pickStyle = label => {
    state.style = state.style === label ? null : label;
    document.dispatchEvent(new CustomEvent("bb-style"));
    say(state.style ? `${state.style} style selected` : "Style cleared");
  };

  const submitPrompt = text => {
    state.typed = text.trim() || PROMPT;
    startGenerate();
  };

  const toolsAfter = () => {
    const input = h("input", { class: "bb-a-in", type: "text", placeholder: "Ask Designer", "aria-label": "Ask Designer", autocomplete: "off", spellcheck: "false" });
    const send = h("button", { class: "bb-a-send", type: "button", "aria-label": "Generate image" }, ico("37eb3.svg"));
    send.addEventListener("click", () => submitPrompt(input.value));
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submitPrompt(input.value); } });
    const grid = h("div", { class: "bb-a-styles", id: "bb-style-row", role: "group", "aria-label": "Style" });
    const refresh = () => {
      grid.textContent = "";
      STYLES_AFTER.forEach(([label, slug]) => grid.append(h("button", { class: "bb-style", type: "button", "aria-pressed": String(state.style === label), onclick: () => pickStyle(label) },
        h("span", { class: "bb-style__img" }, h("img", { src: A(`style-${slug}.jpg`), alt: "", width: 74, height: 74, draggable: "false" })),
        h("span", { class: "bb-style__label", text: label }))));
    };
    refresh();
    document.addEventListener("bb-style", refresh);
    stage.addEventListener("wp-teardown", () => document.removeEventListener("bb-style", refresh));
    const styleTab = h("button", { class: "bb-a-tab bb-a-tab--on", type: "button", "aria-expanded": "true", "aria-controls": "bb-style-row", text: "Style" });
    styleTab.addEventListener("click", () => {
      const open = grid.hidden;
      grid.hidden = !open;
      styleTab.setAttribute("aria-expanded", String(open));
      styleTab.classList.toggle("bb-a-tab--on", open);
    });
    const soft = text => h("span", { class: "bb-a-tab bb-a-tab--soft", "aria-disabled": "true", text });
    const win = h("section", { class: "bb-win bb-win--a bb-win--tools", "aria-label": "Designer tools, After layout" },
      navAfter({ logo: "283d1.svg", compose: "3ee3f.svg", search: "3cbf4.svg", agents: "2bbbd.svg", pin: "02561.svg" }, () => goView("tools")),
      h("div", { class: "bb-a-main" },
        headerAfter("dff85.svg"),
        h("p", { class: "bb-a-hi" }, h("span", { class: "bb-a-hi__a", text: "Hi," }), h("span", { class: "bb-a-hi__b", text: " how can I help?" })),
        h("div", { class: "bb-a-compose" },
          h("div", { class: "bb-a-inrow" },
            deco("bb-a-ib bb-a-ib--plus", ico("b2b8f.svg")),
            h("div", { class: "bb-a-field" }, input, deco("bb-a-ib bb-a-ib--mic", ico("5b140.svg"))),
            send),
          h("div", { class: "bb-a-tabs" },
            deco("bb-a-tab bb-a-tab--designer", ico("1e5a2.svg"), h("span", { text: "Designer" })),
            deco("bb-a-tab", h("span", { text: "Type: Image" })),
            soft("Size"),
            styleTab,
            soft("Brand"),
            soft("Color"),
            deco("bb-a-pager", ico("4b90e.svg"), ico("9128d.svg"))),
          grid)));
    win.focusFirst = () => input.focus({ preventScroll: true });
    return win;
  };

  const cardAfter = () => {
    const user = h("p", { class: "bb-a-prompt", text: PROMPT });
    const preview = h("img", { class: "bb-a-preview", src: CARD_IMAGE, alt: "Generated illustration: a 3D style house with a pool and flamingo, titled Contoso Summer Offsite", width: 298.667, height: 224, draggable: "false" });
    const edit = h("button", { class: "bb-cardbtn", type: "button", "aria-label": "Edit image", onclick: () => goView("editor") }, ico("0dc0e.svg"));
    const art = h("div", { class: "bb-a-art" }, preview, h("div", { class: "bb-skel", "aria-hidden": "true" }),
      h("div", { class: "bb-a-art__btns" }, edit,
        h("button", { class: "bb-cardbtn", type: "button", "aria-label": "Download image", onclick: download }, ico("0a5b0.svg")),
        h("button", { class: "bb-cardbtn", type: "button", "aria-label": "Copy image", onclick: copyImage }, ico("541c0.svg"))));
    const reply = h("div", { class: "bb-reply" }, h("p", { class: "bb-a-para", text: REPLY }), art,
      deco("bb-a-foot", deco("bb-a-fb", ico("ce6a3.svg")), deco("bb-a-fb", ico("38404.svg")), deco("bb-a-div")));
    const cursor = deco("bb-cursor bb-a-cursor", h("img", { src: A("7f3fa.svg"), alt: "", draggable: "false" }));
    const win = h("section", { class: "bb-win bb-win--a bb-win--card", "aria-label": "Image card, After layout" },
      navAfter({ logo: "283d1.svg", compose: "3ee3f.svg", search: "3cbf4.svg", agents: "2bbbd.svg" }, () => goView("tools")),
      h("div", { class: "bb-a-main" },
        headerAfter("af81d.svg"),
        h("div", { class: "bb-a-msg" }, h("div", { class: "bb-a-userrow" }, user), reply),
        deco("bb-a-input",
          deco("bb-a-inrow bb-a-inrow--static",
            deco("bb-a-ib bb-a-ib--plus", ico("6154b.svg")),
            deco("bb-a-field", h("span", { class: "bb-a-ph", text: "Ask Designer" }), deco("bb-a-ib bb-a-ib--mic", ico("f70eb.svg"))),
            deco("bb-a-send bb-a-send--voice", ico("9c5e4.svg"))),
          deco("bb-a-tabs",
            deco("bb-a-tab bb-a-tab--designer", ico("1e5a2.svg"), h("span", { text: "Designer" })),
            deco("bb-a-tab", h("span", { text: "Type: Image" })), deco("bb-a-tab", h("span", { text: "Size" })), deco("bb-a-tab", h("span", { text: "Style" })),
            deco("bb-a-tab", h("span", { text: "Brand" })), deco("bb-a-tab", h("span", { text: "Color" }))),
          h("span", { class: "bb-a-disc", text: "AI-generated content may be incorrect" })),
        cursor));
    win.setPrompt = text => { user.textContent = text; };
    win.setGenerating = on => win.classList.toggle("is-generating", on);
    win.setPreview = src => { preview.src = src; };
    win.focusFirst = () => edit.focus({ preventScroll: true });
    return win;
  };

  /* ---------- Editor (shared state and operations) ---------- */
  const ed = {
    tool: null, zoom: null, sel: null,
    enh: { amount: 0.7 },
    crop: { ratio: "free", rect: null },
    bg: { fill: "transparent", tol: 40 },
    text: { text: "Contoso Summer Offsite", size: 96, color: "#ffffff", bold: true, x: 0.5, y: 0.5 },
    brand: { title: "Contoso Summer Offsite", subtitle: "June 2-3, 2026", shade: true }
  };
  const TOOL_LABEL = { enhance: "Enhance", crop: "Crop", background: "Background", select: "Select area", text: "Text", brand: "Brand" };
  const FILLS = [
    ["transparent", "Transparent", { kind: "transparent" }],
    ["white", "White", { kind: "color", color: "#ffffff" }],
    ["sand", "Sand", { kind: "color", color: "#f3e3c8" }],
    ["teal", "Teal", { kind: "color", color: "#2f7d86" }],
    ["clear", "Clear day", { kind: "gradient", stops: ["#7fc2ef", "#e6f5ff"] }],
    ["golden", "Golden hour", { kind: "gradient", stops: ["#f59d6e", "#ffe2a8"] }],
    ["night", "Night", { kind: "gradient", stops: ["#1b2150", "#5b5fa8"] }]
  ];
  const fillOf = key => FILLS.find(f => f[0] === key)[2];
  const RATIOS = { free: null, "1:1": 1, "4:3": 4 / 3, "3:2": 3 / 2, "16:9": 16 / 9 };
  let raf = 0;

  const clampRect = (r, ratio) => {
    const W = doc.cur.width;
    const H = doc.cur.height;
    let { x, y, w, h: hh } = r;
    w = clamp(w, 24, W);
    hh = clamp(hh, 24, H);
    if (ratio) { if (w / hh > ratio) w = hh * ratio; else hh = w / ratio; }
    x = clamp(x, 0, W - w);
    y = clamp(y, 0, H - hh);
    return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) };
  };
  const ratioRect = ratio => {
    const W = doc.cur.width;
    const H = doc.cur.height;
    let w = W * 0.8;
    let hh = H * 0.8;
    if (ratio) { if (w / hh > ratio) w = hh * ratio; else hh = w / ratio; }
    return clampRect({ x: (W - w) / 2, y: (H - hh) / 2, w, h: hh }, ratio);
  };

  const computePreview = () => {
    raf = 0;
    if (!doc.ready || !ed.tool) return;
    const cur = doc.cur;
    if (ed.tool === "enhance") doc.preview = enhanceOp(cur, ed.enh.amount, ed.sel);
    else if (ed.tool === "background") doc.preview = backgroundOp(cur, fillOf(ed.bg.fill), ed.bg.tol);
    else if (ed.tool === "text" && ed.text.text.trim()) doc.preview = textOp(cur, ed.text);
    else if (ed.tool === "brand") doc.preview = brandOp(cur, ed.brand);
    else doc.preview = null;
    doc.emit();
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(computePreview); };

  const closeTool = () => { ed.tool = null; doc.preview = null; doc.emit(); };
  const openTool = name => {
    if (!doc.ready) return;
    if (ed.tool === name) { closeTool(); return; }
    ed.tool = name;
    doc.preview = null;
    if (name === "crop") ed.crop.rect = ratioRect(RATIOS[ed.crop.ratio]);
    if (name === "text") { ed.text.x = 0.5; ed.text.y = 0.5; ed.text.size = Math.round(doc.cur.width * 0.06); }
    if (name === "enhance" || name === "background" || name === "text" || name === "brand") computePreview(); else doc.emit();
    say(`${TOOL_LABEL[name]} tool`);
  };
  const applyTool = () => {
    const tool = ed.tool;
    if (tool === "crop") {
      const r = ed.crop.rect;
      ed.tool = null;
      ed.sel = null;
      ed.zoom = null;
      doc.push(cropOp(doc.cur, r), "Crop");
    } else if (doc.preview && tool !== "select") {
      const result = doc.preview;
      ed.tool = null;
      doc.push(result, TOOL_LABEL[tool]);
    } else closeTool();
    say(`${TOOL_LABEL[tool]} applied`);
  };
  const resetView = () => { ed.tool = null; ed.sel = null; ed.zoom = null; doc.emit(); };
  const undo = () => { const l = doc.undo(); if (l) { resetView(); say(`Undid ${l}`); } };
  const redo = () => { const l = doc.redo(); if (l) { resetView(); say(`Redid ${l}`); } };
  const revert = () => {
    if (!doc.edited) return;
    ed.tool = null; ed.sel = null; ed.zoom = null;
    doc.push(copyCanvas(doc.hist[0].canvas), "Revert to original");
    say("Reverted to the original image");
  };

  /* ---------- Editor view (one per layout, sharing the state above) ---------- */
  const Editor = layout => {
    const after = layout === "after";
    const fitW = after ? 603.022 : 651.378;
    const fitH = after ? 339.2 : 366.222;
    const zFit = after ? 76 : 80;
    const page = h("div", { class: "bb-page" });
    const art = h("canvas", { class: "bb-art", role: "img", "aria-label": "Image being edited" });
    const overlay = h("div", { class: "bb-ovl" });
    page.append(art, overlay);
    const vp = h("div", { class: "bb-vp", tabindex: "0", "aria-label": "Image canvas. Scroll to pan when zoomed in. Plus and minus change the zoom." }, page);
    const ctxbar = h("div", { class: "bb-ctx", role: "group", hidden: true });
    const toolBtns = new Map();
    const toolbar = h("div", { class: "bb-tb", role: "toolbar", "aria-label": "Image tools" });
    const toolIcons = after
      ? { enhance: "ac381.svg", crop: "dea4f.svg", background: "a29bd.svg", select: "dba0a.svg", text: "5def6.svg", brand: "a1bef.svg" }
      : { enhance: "8fa2b.svg", crop: "26ed4.svg", background: "38e50.svg", select: "cdd5b.svg", text: "7c7b5.svg", brand: "bcd4c.svg" };
    for (const key of Object.keys(TOOL_LABEL)) {
      const b = h("button", { class: "bb-tbtn", type: "button", "aria-pressed": "false", "data-tool": key, onclick: () => openTool(key) }, ico(toolIcons[key], after ? 15.023 : 14.222), h("span", { text: TOOL_LABEL[key] }));
      toolBtns.set(key, b);
      toolbar.append(b);
    }
    const undoBtn = h("button", { class: "bb-hbtn", type: "button", "aria-label": "Undo", onclick: undo }, ico(after ? "c05ba.svg" : "b9015.svg", after ? 14.222 : 14.595));
    const redoBtn = h("button", { class: "bb-hbtn", type: "button", "aria-label": "Redo", onclick: redo }, ico(after ? "77f52.svg" : "199a4.svg", after ? 14.222 : 14.595));

    const menus = [];
    const closeMenus = except => {
      for (const [btn, menu] of menus) if (menu !== except && !menu.hidden) { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    };
    const menuItem = (label, fn) => h("button", { class: "bb-mi", type: "button", role: "menuitem", text: label, onclick: () => { closeMenus(); fn(); } });
    const moreMenu = h("div", { class: "bb-menu bb-menu--more", role: "menu", "aria-label": "More actions", hidden: true },
      menuItem("Copy image", copyImage), menuItem("Download as PNG", download), menuItem("Revert to original", revert));
    const moreBtn = h("button", { class: "bb-hbtn", type: "button", "aria-label": "More actions", "aria-haspopup": "menu", "aria-expanded": "false" }, ico(after ? "7bb3d.svg" : "102b5.svg"));
    const zoomLabel = h("span", { class: "bb-zl" });
    const zoomMenu = h("div", { class: "bb-menu bb-menu--zoom", role: "menu", "aria-label": "Zoom", hidden: true });
    const zoomBtn = h("button", { class: "bb-zoom", type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": "Zoom level" }, zoomLabel, ico(after ? "342a1.svg" : "0ea6d.svg", after ? 8.533 : 8.757));
    menus.push([moreBtn, moreMenu], [zoomBtn, zoomMenu]);
    for (const [btn, menu] of menus) {
      btn.addEventListener("click", () => {
        const open = menu.hidden;
        closeMenus(menu);
        menu.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        if (open) menu.querySelector("button")?.focus({ preventScroll: true });
      });
      menu.addEventListener("keydown", e => {
        const items = [...menu.querySelectorAll("button")];
        const i = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        else if (e.key === "Escape" || e.key === "Tab") {
          if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); btn.focus(); }
          menu.hidden = true;
          btn.setAttribute("aria-expanded", "false");
        }
      });
    }
    for (const [label, value] of [["Fit", null], ["50%", 50], ["75%", 75], ["100%", 100], ["125%", 125], ["150%", 150], ["200%", 200]]) {
      zoomMenu.append(h("button", { class: "bb-mi", type: "button", role: "menuitem", text: label, onclick: () => { closeMenus(); ed.zoom = value; doc.emit(); zoomBtn.focus({ preventScroll: true }); } }));
    }

    const origFit = Math.min(fitW / WORK_W, fitH / WORK_H);
    const fitScale = () => { const c = doc.cur || base; return Math.min(fitW / c.width, fitH / c.height); };
    const zoomPct = () => (ed.zoom === null ? Math.round(zFit * fitScale() / origFit) : ed.zoom);
    const scaleNow = () => origFit * zoomPct() / zFit;

    const drawArt = () => {
      const src = doc.preview || doc.cur;
      if (!src) return;
      if (art.width !== src.width || art.height !== src.height) { art.width = src.width; art.height = src.height; }
      const g = art.getContext("2d");
      g.clearRect(0, 0, art.width, art.height);
      g.drawImage(src, 0, 0);
      const s = scaleNow();
      page.style.width = `${src.width * s}px`;
      page.style.height = `${src.height * s}px`;
    };

    /* the contextual bar: options for the active tool */
    const actions = () => [
      h("button", { class: "bb-cbtn bb-cbtn--primary", type: "button", text: "Apply", onclick: applyTool }),
      h("button", { class: "bb-cbtn", type: "button", text: "Cancel", onclick: closeTool })
    ];
    const field = (label, control) => h("label", { class: "bb-field" }, h("span", { text: label }), control);
    const slider = (label, min, max, value, onInput) => {
      const input = h("input", { class: "bb-range", type: "range", min, max, step: 1, value });
      input.addEventListener("input", () => onInput(Number(input.value)));
      return field(label, input);
    };
    const chip = (label, pressed, onclick) => h("button", { class: "bb-chip", type: "button", "aria-pressed": String(pressed), onclick }, label);

    const buildBar = () => {
      ctxbar.textContent = "";
      ctxbar.hidden = !ed.tool;
      if (!ed.tool) return;
      ctxbar.setAttribute("aria-label", `${TOOL_LABEL[ed.tool]} options`);
      const t = ed.tool;
      const parts = [];
      if (t === "enhance") {
        parts.push(slider("Strength", 0, 100, Math.round(ed.enh.amount * 100), v => { ed.enh.amount = v / 100; schedule(); }),
          h("span", { class: "bb-note", text: ed.sel ? "Selected area only" : "Whole image" }), ...actions());
      } else if (t === "crop") {
        const group = h("div", { class: "bb-chips", role: "group", "aria-label": "Aspect ratio" });
        for (const key of Object.keys(RATIOS)) {
          group.append(chip(key === "free" ? "Free" : key, ed.crop.ratio === key, () => {
            ed.crop.ratio = key;
            if (key !== "free") ed.crop.rect = ratioRect(RATIOS[key]);
            buildBar();
            doc.emit();
          }));
        }
        parts.push(group, ...actions());
      } else if (t === "background") {
        const group = h("div", { class: "bb-chips", role: "group", "aria-label": "Replace the sky with" });
        for (const [key, label] of FILLS) group.append(chip(label, ed.bg.fill === key, () => { ed.bg.fill = key; buildBar(); schedule(); }));
        parts.push(group, slider("Tolerance", 15, 70, ed.bg.tol, v => { ed.bg.tol = v; schedule(); }), ...actions());
      } else if (t === "select") {
        parts.push(h("span", { class: "bb-note", text: ed.sel ? "Enhance now works on the selected area" : "Drag on the image to select an area" }),
          h("button", { class: "bb-cbtn", type: "button", text: "Clear selection", disabled: !ed.sel, onclick: () => { ed.sel = null; buildBar(); doc.emit(); } }),
          h("button", { class: "bb-cbtn bb-cbtn--primary", type: "button", text: "Done", onclick: closeTool }));
      } else if (t === "text") {
        const input = h("input", { class: "bb-text", type: "text", value: ed.text.text, "aria-label": "Text", maxlength: 60 });
        input.addEventListener("input", () => { ed.text.text = input.value; schedule(); });
        const colours = h("div", { class: "bb-chips", role: "group", "aria-label": "Text colour" });
        for (const [label, value] of [["White", "#ffffff"], ["Black", "#242424"], ["Indigo", "#464feb"], ["Coral", "#e0644a"]]) {
          colours.append(h("button", { class: "bb-sw", type: "button", "aria-label": label, "aria-pressed": String(ed.text.color === value), style: { background: value }, onclick: () => { ed.text.color = value; buildBar(); schedule(); } }));
        }
        const bold = chip("Bold", ed.text.bold, () => { ed.text.bold = !ed.text.bold; bold.setAttribute("aria-pressed", String(ed.text.bold)); schedule(); });
        parts.push(field("Text", input), slider("Size", 20, 240, ed.text.size, v => { ed.text.size = v; schedule(); }), colours, bold, ...actions());
      } else if (t === "brand") {
        const titleIn = h("input", { class: "bb-text", type: "text", value: ed.brand.title, "aria-label": "Title", maxlength: 40 });
        const dateIn = h("input", { class: "bb-text bb-text--sm", type: "text", value: ed.brand.subtitle, "aria-label": "Date", maxlength: 30 });
        titleIn.addEventListener("input", () => { ed.brand.title = titleIn.value; schedule(); });
        dateIn.addEventListener("input", () => { ed.brand.subtitle = dateIn.value; schedule(); });
        const shade = chip("Shade", ed.brand.shade, () => { ed.brand.shade = !ed.brand.shade; shade.setAttribute("aria-pressed", String(ed.brand.shade)); schedule(); });
        parts.push(field("Title", titleIn), field("Date", dateIn), shade, ...actions());
      }
      ctxbar.append(...parts);
    };

    /* overlays: crop box, selection and text handle */
    const ratioOf = () => (ed.tool === "crop" ? RATIOS[ed.crop.ratio] : null);
    const pct = (r, W, H) => ({ left: `${r.x / W * 100}%`, top: `${r.y / H * 100}%`, width: `${r.w / W * 100}%`, height: `${r.h / H * 100}%` });
    const toImage = (e, rect) => ({ x: (e.clientX - rect.left) / rect.width * doc.cur.width, y: (e.clientY - rect.top) / rect.height * doc.cur.height });
    const track = (el, e, onMove, onEnd) => {
      try { el.setPointerCapture(e.pointerId); } catch { /* scripted pointers have no active pointer to capture */ }
      const end = () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", end);
        el.removeEventListener("pointercancel", end);
        onEnd?.();
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    };
    const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

    const dragRect = (el, mode) => {
      el.addEventListener("pointerdown", e => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const box = page.getBoundingClientRect();
        const start = toImage(e, box);
        const r0 = { ...ed.crop.rect };
        const ratio = ratioOf();
        track(el, e, ev => {
          const p = toImage(ev, box);
          const dx = p.x - start.x;
          const dy = p.y - start.y;
          const r = { ...r0 };
          if (mode === "move") { r.x += dx; r.y += dy; }
          else {
            if (mode.includes("w")) { r.x += dx; r.w -= dx; }
            if (mode.includes("e")) r.w += dx;
            if (mode.includes("n")) { r.y += dy; r.h -= dy; }
            if (mode.includes("s")) r.h += dy;
            if (ratio) {
              if (mode.includes("w") || mode.includes("e")) r.h = r.w / ratio; else r.w = r.h * ratio;
              if (mode.includes("n")) r.y = r0.y + r0.h - r.h;
              if (mode.includes("w")) r.x = r0.x + r0.w - r.w;
            }
          }
          ed.crop.rect = clampRect(r, ratio);
          refreshCrop();
        });
      });
    };
    const cropLabel = r => `Crop box, ${r.w} by ${r.h} pixels. Arrow keys move it, shift with arrow keys resizes it.`;
    const refreshCrop = () => {
      const box = overlay.querySelector(".bb-crop");
      const cur = doc.cur;
      if (!box || !cur) return;
      Object.assign(box.style, pct(ed.crop.rect, cur.width, cur.height));
      box.setAttribute("aria-label", cropLabel(ed.crop.rect));
    };

    const buildOverlay = () => {
      overlay.textContent = "";
      const cur = doc.cur;
      if (!cur) return;
      const W = cur.width;
      const H = cur.height;
      page.classList.toggle("is-select", ed.tool === "select");
      if (ed.tool === "crop" && ed.crop.rect) {
        const box = h("div", { class: "bb-crop", tabindex: "0", role: "group", "aria-label": cropLabel(ed.crop.rect), style: pct(ed.crop.rect, W, H) }, h("span", { class: "bb-crop__grid", "aria-hidden": "true" }));
        for (const dir of ["nw", "n", "ne", "e", "se", "s", "sw", "w"]) {
          const hd = h("span", { class: `bb-hd bb-hd--${dir}`, "aria-hidden": "true" });
          dragRect(hd, dir);
          box.append(hd);
        }
        dragRect(box, "move");
        box.addEventListener("keydown", e => {
          const a = ARROWS[e.key];
          if (!a) return;
          e.preventDefault();
          const ratio = ratioOf();
          const stepPx = e.shiftKey ? 16 : 8;
          const rr = { ...ed.crop.rect };
          if (e.shiftKey) { rr.w += a[0] * stepPx; rr.h += a[1] * stepPx; if (ratio) rr.h = rr.w / ratio; } else { rr.x += a[0] * stepPx; rr.y += a[1] * stepPx; }
          ed.crop.rect = clampRect(rr, ratio);
          refreshCrop();
        });
        overlay.append(box);
      }
      if (ed.sel) overlay.append(h("div", { class: "bb-sel", "aria-hidden": "true", style: pct(ed.sel, W, H) }));
      if (ed.tool === "text" && ed.text.text.trim()) {
        const tb = textBounds(ed.text);
        const handle = h("div", { class: "bb-texth", tabindex: "0", role: "group", "aria-label": "Text position. Arrow keys move it.", style: { left: `${ed.text.x * 100}%`, top: `${ed.text.y * 100}%`, width: `${tb.w / W * 100}%`, height: `${tb.h / H * 100}%` } });
        const place = () => { handle.style.left = `${ed.text.x * 100}%`; handle.style.top = `${ed.text.y * 100}%`; schedule(); };
        handle.addEventListener("pointerdown", e => {
          if (e.button !== 0) return;
          e.preventDefault();
          const box = page.getBoundingClientRect();
          const grab = toImage(e, box);
          const o = { x: ed.text.x, y: ed.text.y };
          track(handle, e, ev => {
            const p = toImage(ev, box);
            ed.text.x = clamp(o.x + (p.x - grab.x) / W, 0.02, 0.98);
            ed.text.y = clamp(o.y + (p.y - grab.y) / H, 0.02, 0.98);
            place();
          });
        });
        handle.addEventListener("keydown", e => {
          const a = ARROWS[e.key];
          if (!a) return;
          e.preventDefault();
          const stepFrac = e.shiftKey ? 0.05 : 0.01;
          ed.text.x = clamp(ed.text.x + a[0] * stepFrac, 0.02, 0.98);
          ed.text.y = clamp(ed.text.y + a[1] * stepFrac, 0.02, 0.98);
          place();
        });
        overlay.append(handle);
      }
    };

    /* marquee selection */
    page.addEventListener("pointerdown", e => {
      if (ed.tool !== "select" || e.button !== 0 || !doc.cur) return;
      e.preventDefault();
      const box = page.getBoundingClientRect();
      const a = toImage(e, box);
      track(page, e, ev => {
        const p = toImage(ev, box);
        const x = clamp(Math.min(a.x, p.x), 0, doc.cur.width);
        const y = clamp(Math.min(a.y, p.y), 0, doc.cur.height);
        const w = clamp(Math.abs(p.x - a.x), 0, doc.cur.width - x);
        const hh = clamp(Math.abs(p.y - a.y), 0, doc.cur.height - y);
        ed.sel = w > 8 && hh > 8 ? { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) } : null;
        buildOverlay();
      }, buildBar);
    });

    /* zoom: plus and minus, or pinch and ctrl + wheel */
    const stepZoom = dir => {
      const list = [25, 50, 75, 100, 125, 150, 200, 300];
      const now = zoomPct();
      const next = dir > 0 ? list.find(v => v > now + 0.5) : [...list].reverse().find(v => v < now - 0.5);
      if (next) { ed.zoom = next; doc.emit(); }
    };
    vp.addEventListener("keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "+" || e.key === "=") { e.preventDefault(); stepZoom(1); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); stepZoom(-1); }
      else if (e.key === "0") { e.preventDefault(); ed.zoom = null; doc.emit(); }
    });
    vp.addEventListener("wheel", e => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      stepZoom(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });

    let el;
    let lastTool = "";
    let lastSig = "";
    const render = () => {
      if (!el || el.hidden) return;
      undoBtn.disabled = !doc.canUndo;
      redoBtn.disabled = !doc.canRedo;
      const active = document.activeElement;
      if (active instanceof HTMLButtonElement && active.disabled && el.contains(active)) vp.focus({ preventScroll: true });
      for (const [key, b] of toolBtns) { b.setAttribute("aria-pressed", String(ed.tool === key)); b.disabled = !doc.ready; }
      zoomLabel.textContent = `${zoomPct()}%`;
      if (lastTool !== (ed.tool || "")) { lastTool = ed.tool || ""; buildBar(); }
      drawArt();
      const sig = `${ed.tool}|${doc.idx}|${doc.hist.length}|${ed.sel ? 1 : 0}|${ed.crop.ratio}`;
      if (sig !== lastSig || ed.tool === "text") { lastSig = sig; buildOverlay(); }
      vp.classList.toggle("is-zoomed", page.offsetWidth > fitW + 1 || page.offsetHeight > fitH + 1);
    };
    doc.subs.add(render);

    const closeEditor = () => { if (ed.tool) closeTool(); goView("card"); };
    if (after) {
      el = h("section", { class: "bb-win bb-win--a bb-win--editor", "aria-label": "Side by side editor, After layout", hidden: true },
        navAfter({ logo: "283d1.svg", compose: "372b3.svg", search: "625b7.svg", agents: "46ff0.svg" }, () => goView("tools")),
        h("div", { class: "bb-a-chat" },
          h("div", { class: "bb-a-chat__msg" },
            h("div", { class: "bb-a-userrow bb-a-userrow--sxs" }, h("p", { class: "bb-a-prompt bb-a-prompt--sxs", text: PROMPT })),
            h("p", { class: "bb-a-para bb-a-para--sxs", text: REPLY }),
            h("button", { class: "bb-chiclet", type: "button", "aria-label": `${FILE_TITLE}. Go to the image canvas`, onclick: () => vp.focus({ preventScroll: true }) }, ico("c29aa.svg"), h("span", { text: FILE_TITLE })),
            deco("bb-a-acts", ...["908c5.svg", "0d290.svg", "6d259.svg", "9c43f.svg"].map(f => deco("bb-a-ib bb-a-ib--sm", ico(f, 14.521))), deco("bb-a-split", ico("f4e83.svg", 14.521), ico("1597f.svg", 8.712)), deco("bb-a-ib bb-a-ib--sm", ico("b3d95.svg", 14.521)))),
          deco("bb-a-input bb-a-input--sxs",
            deco("bb-a-inrow bb-a-inrow--sxs",
              deco("bb-a-ib bb-a-ib--plus", ico("4aab8.svg")),
              deco("bb-a-field bb-a-field--sxs", h("span", { class: "bb-a-ph", text: "Ask Copilot" }), deco("bb-a-ib bb-a-ib--mic", ico("13308.svg", 11.378))),
              deco("bb-a-send bb-a-send--voice", ico("d0b0b.svg"))),
            h("span", { class: "bb-a-disc", text: "AI-generated content may be incorrect" }))),
        h("div", { class: "bb-a-edit" },
          h("div", { class: "bb-a-edit__head" },
            deco("bb-a-title", ico("4d8dd.svg"), h("span", { text: FILE_TITLE })),
            h("div", { class: "bb-a-edit__right" }, undoBtn, redoBtn,
              h("button", { class: "bb-dl", type: "button", onclick: download, text: "Download" }),
              h("div", { class: "bb-pop" }, moreBtn, moreMenu),
              h("button", { class: "bb-hbtn", type: "button", "aria-label": "Close editor", onclick: closeEditor }, ico("85a48.svg")))),
          h("div", { class: "bb-a-edit__body" }, toolbar, vp, ctxbar),
          h("div", { class: "bb-a-edit__foot" }, h("div", { class: "bb-pop bb-pop--zoom" }, zoomBtn, zoomMenu))));
    } else {
      el = h("section", { class: "bb-win bb-win--b bb-win--editor", "aria-label": "Side by side editor, Before layout", hidden: true },
        h("div", { class: "bb-b-chat" },
          h("div", { class: "bb-b-head", "aria-hidden": "true" },
            deco("bb-b-ib", ico("af81d.svg")),
            deco("bb-b-toggle", h("span", { class: "bb-b-seg bb-b-seg--on", text: "Work" }), h("span", { class: "bb-b-seg bb-b-seg--off", text: "Web" })),
            deco("bb-b-head__right", deco("bb-b-new", ico("c39ea.svg")), deco("bb-b-ib", ico("ca5f3.svg")))),
          h("div", { class: "bb-b-chat__body" },
            h("p", { class: "bb-b-prompt", text: PROMPT }),
            deco("bb-b-who", ico("fb57b.svg", 17.067), h("span", { text: "Copilot" })),
            h("p", { class: "bb-b-reply", text: REPLY }),
            h("button", { class: "bb-b-thumb", type: "button", "aria-label": "Generated image. Go to the image canvas", onclick: () => vp.focus({ preventScroll: true }) }, h("img", { class: "bb-b-thumb__img", src: SOURCE, alt: "", draggable: "false" })),
            deco("bb-b-acts", ...["d3cad.svg", "03f65.svg", "dca88.svg", "2fc80.svg", "e781b.svg", "ee26d.svg"].map(f => deco("bb-b-act", ico(f))))),
          deco("bb-b-foot",
            deco("bb-b-in", h("span", { class: "bb-b-ph", text: "Message Copilot" }),
              deco("bb-b-in__row", deco("bb-b-in__l", deco("bb-b-ib", ico("86ade.svg")), deco("bb-b-pill", ico("73f86.svg"), h("span", { text: "Tools" })), deco("bb-b-pill", ico("9b57a.svg"), h("span", { text: "Sources" }))), deco("bb-b-ib", ico("1638a.svg")))),
            h("span", { class: "bb-b-disc", text: "AI-generated content may be incorrect" }))),
        h("div", { class: "bb-b-canvas" },
          h("div", { class: "bb-b-edit__head" },
            h("button", { class: "bb-hbtn", type: "button", "aria-label": "Close editor", onclick: closeEditor }, ico("b3f2d.svg")),
            deco("bb-b-name", h("span", { text: BEFORE_TITLE })),
            h("div", { class: "bb-b-hist" }, undoBtn, redoBtn),
            h("div", { class: "bb-pop bb-pop--zoomtop" }, zoomBtn, zoomMenu),
            h("div", { class: "bb-b-edit__right" },
              h("button", { class: "bb-b-dl", type: "button", onclick: download }, ico("89858.svg"), h("span", { text: "Download" })),
              h("button", { class: "bb-hbtn", type: "button", "aria-label": "Copy image", onclick: copyImage }, ico("9d2d8.svg")),
              h("div", { class: "bb-pop" }, moreBtn, moreMenu))),
          h("div", { class: "bb-b-edit__body" }, toolbar, vp, ctxbar),
          deco("bb-b-fb bb-b-fb--top", ico("76e6f.svg", 18.267)),
          deco("bb-b-fb bb-b-fb--bottom", deco("bb-b-fbb", ico("fb295.svg", 11.417)), deco("bb-b-fbb", ico("a3882.svg", 11.417)))));
    }
    el.addEventListener("keydown", e => {
      if (e.defaultPrevented) return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !(e.target instanceof HTMLInputElement)) {
        const k = e.key.toLowerCase();
        if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
        else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); redo(); }
        return;
      }
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (ed.tool) { const key = ed.tool; closeTool(); toolBtns.get(key)?.focus({ preventScroll: true }); } else closeEditor();
    });
    el.addEventListener("pointerdown", e => { if (!e.target.closest(".bb-pop")) closeMenus(); });
    el.reveal = () => { lastTool = "\u0000"; lastSig = ""; closeMenus(); render(); };
    el.focusFirst = () => toolBtns.get("enhance").focus({ preventScroll: true });
    return el;
  };

  /* ---------- Before windows ---------- */
  const navItem = (icon, label, opts = {}) => deco(`bb-b-ni${opts.active ? " is-active" : ""}${opts.indent ? " is-indent" : ""}${opts.link ? " is-link" : ""}${opts.tight ? " is-tight" : ""}${icon ? "" : " is-spaced"}`,
    opts.active ? deco("bb-b-ni__bar") : null, icon ? ico(icon) : null, h("span", { class: "bb-b-ni__t", text: label }), opts.chevron ? ico(opts.chevron, opts.small ? 11.378 : 14.222) : null);

  const barRight = (...icons) => deco("bb-b-head__right", deco("bb-b-new", ico("19938.svg")), ...icons.map(f => deco("bb-b-ib", ico(f))));
  const toggleWebWork = () => deco("bb-b-toggle", h("span", { class: "bb-b-seg bb-b-seg--on", text: "Work" }), h("span", { class: "bb-b-seg bb-b-seg--off", text: "Web" }));

  const cardBefore = () => {
    const user = h("p", { class: "bb-b-prompt", text: PROMPT });
    const preview = h("img", { class: "bb-b-preview", src: CARD_IMAGE, alt: "Generated illustration: a 3D style house with a pool and flamingo, titled Contoso Summer Offsite", width: 298.667, height: 224, draggable: "false" });
    const edit = h("button", { class: "bb-cardbtn bb-cardbtn--b", type: "button", "aria-label": "Edit image", onclick: () => goView("editor") }, ico("47df8.svg"));
    const art = h("div", { class: "bb-b-art" }, preview, h("div", { class: "bb-skel", "aria-hidden": "true" }), h("div", { class: "bb-b-art__shade", "aria-hidden": "true" }),
      h("div", { class: "bb-b-art__btns" }, edit,
        h("button", { class: "bb-cardbtn bb-cardbtn--b", type: "button", "aria-label": "Download image", onclick: download }, ico("14ac8.svg")),
        h("button", { class: "bb-cardbtn bb-cardbtn--b", type: "button", "aria-label": "Copy image", onclick: copyImage }, ico("d02e8.svg"))));
    const cursor = deco("bb-cursor bb-b-cursor", h("img", { src: A("7f3fa.svg"), alt: "", draggable: "false" }));
    const win = h("section", { class: "bb-win bb-win--b bb-win--card", "aria-label": "Image card, Before layout" },
      h("nav", { class: "bb-b-nav", "aria-label": "Microsoft 365" },
        deco("bb-b-nav__top", deco("bb-b-brand", ico("b8b2b.svg"), h("span", { text: "Microsoft 365" })), deco("bb-b-ib", ico("a68d2.svg"))),
        deco("bb-b-nav__scroll",
          navItem("138db.svg", "Home"), navItem("21efa.svg", "Search"), navItem("1e649.svg", "Chat"),
          navItem("65369.svg", "Agents", { indent: true, chevron: "6cda4.svg" }),
          navItem("8d4a3.svg", "Chat history", { indent: true, chevron: "f860e.svg" }),
          navItem(null, "Modern workplace image", { active: true, tight: true }),
          navItem(null, "RFP for new market strategies and opportunities", { tight: true }), navItem(null, "Follow-up Tasks for Meeting", { tight: true, chevron: "071da.svg", small: true }),
          navItem(null, "FY23 Budget Summary", { tight: true }), navItem(null, "Weather on upcoming trip", { tight: true }),
          navItem(null, "All chats", { link: true, tight: true }),
          navItem("15c79.svg", "Pages", { indent: true, chevron: "6cda4.svg" }),
          navItem("5724f.svg", "Notebooks"), navItem("8d076.svg", "Create"), navItem("3d08a.svg", "Actions"), navItem("c0c3a.svg", "Apps"))),
      h("div", { class: "bb-b-main" },
        deco("bb-b-bar", h("span", { class: "bb-b-bar__t", text: "Modern workplace image" }), toggleWebWork(), barRight("6e183.svg", "ef9fa.svg")),
        h("div", { class: "bb-b-conv" },
          h("div", { class: "bb-b-userrow" }, user),
          h("div", { class: "bb-b-replyrow" },
            deco("bb-b-who", ico("fb57b.svg", 17.067), h("span", { text: "Copilot" })),
            h("p", { class: "bb-b-reply bb-b-reply--card", text: REPLY }),
            art,
            deco("bb-b-acts bb-b-acts--card", deco("bb-b-act", ico("e3a18.svg")), deco("bb-b-act", ico("e781b.svg")))),
          deco("bb-b-sug", deco("bb-b-chip", h("span", { text: "Make the image square" })), deco("bb-b-chip", h("span", { text: "Add art on the wall" })), deco("bb-b-lab", ico("d17d5.svg"))),
          deco("bb-b-input", deco("bb-b-input__in", h("span", { class: "bb-b-ph", text: "Message Copilot" }), deco("bb-b-input__row", deco("bb-b-ib bb-b-ib--lg", ico("f67a5.svg", 17.067)), deco("bb-b-ib bb-b-ib--lg", ico("e62e1.svg", 17.067))))),
          h("span", { class: "bb-b-disc bb-b-disc--card", text: "AI-generated content may be incorrect" }))),
      cursor);
    win.setPrompt = text => { user.textContent = text; };
    win.setGenerating = on => win.classList.toggle("is-generating", on);
    win.setPreview = src => { preview.src = src; };
    win.focusFirst = () => edit.focus({ preventScroll: true });
    return win;
  };

  const toolsBefore = () => {
    const input = h("input", { class: "bb-b-text", type: "text", placeholder: "Describe the visuals you want to create", "aria-label": "Describe the visuals you want to create", autocomplete: "off", spellcheck: "false" });
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submitPrompt(input.value); } });
    const grid = h("div", { class: "bb-b-themes", role: "group", "aria-label": "Theme" });
    const refresh = () => {
      grid.textContent = "";
      STYLES_BEFORE.forEach(([label, slug]) => grid.append(h("button", { class: "bb-bstyle", type: "button", "aria-pressed": String(state.style === label), onclick: () => pickStyle(label) },
        h("span", { class: "bb-bstyle__img" }, h("img", { src: A(`style-${slug}.jpg`), alt: "", width: 46, height: 46, draggable: "false" })),
        h("span", { class: "bb-bstyle__label", text: label }))));
    };
    refresh();
    document.addEventListener("bb-style", refresh);
    stage.addEventListener("wp-teardown", () => document.removeEventListener("bb-style", refresh));
    const menu = h("div", { class: "bb-b-menu", id: "bb-b-menu" },
      deco("bb-b-menu__tabs", deco("bb-b-tab", h("span", { text: "Brand and color" })), deco("bb-b-tab bb-b-tab--on", h("span", { text: "Theme" }))),
      grid);
    const styleBtn = h("button", { class: "bb-b-style is-on", type: "button", "aria-expanded": "true", "aria-controls": "bb-b-menu" }, ico("873d9.svg", 17.067), h("span", { text: "Style" }));
    styleBtn.addEventListener("click", () => {
      const open = menu.hidden;
      menu.hidden = !open;
      styleBtn.setAttribute("aria-expanded", String(open));
      styleBtn.classList.toggle("is-on", open);
    });
    const win = h("section", { class: "bb-win bb-win--b bb-win--tools", "aria-label": "Designer tools, Before layout" },
      h("nav", { class: "bb-b-nav", "aria-label": "Microsoft 365 Copilot" },
        deco("bb-b-nav__top", deco("bb-b-brand", ico("08248.svg"), h("span", { text: "M365 Copilot" })), deco("bb-b-ib", ico("530fd.svg"))),
        deco("bb-b-nav__scroll",
          navItem("3a2b1.svg", "Search"), navItem("f0576.svg", "Chat", { active: true }),
          navItem(null, "Agents", { chevron: "4c799.svg" }),
          navItem("74937.svg", "Researcher", { indent: true, tight: true }), navItem("90b75.svg", "Analyst", { indent: true }),
          navItem(null, "All agents", { link: true }), navItem(null, "Create agent", { link: true }),
          navItem(null, "Conversations", { chevron: "90301.svg" }), navItem(null, "Pages", { chevron: "90301.svg" }),
          navItem("9fd21.svg", "Notebooks"), navItem("52ed4.svg", "Create"), navItem("4bd49.svg", "Apps")),
        deco("bb-b-me", deco("bb-b-avatar", h("img", { src: A("a2d5f.png"), alt: "", draggable: "false" }), h("img", { src: A("80d6b.png"), alt: "", draggable: "false" }), h("img", { class: "bb-b-presence", src: A("059bc.svg"), alt: "", draggable: "false" })), h("span", { class: "bb-b-me__name", text: "Erika Fuller" }), deco("bb-b-ib", ico("0a38a.svg")))),
      h("div", { class: "bb-b-main" },
        deco("bb-b-bar bb-b-bar--tools", toggleWebWork(), barRight("af81d.svg", "ca5f3.svg")),
        h("h4", { class: "bb-b-hello", text: "Hi, what do you want to create?" }),
        h("div", { class: "bb-b-box" },
          h("div", { class: "bb-b-input2" },
            input,
            h("div", { class: "bb-b-input2__row" },
              deco("bb-b-ib bb-b-ib--lg", ico("bd0a2.svg", 17.067)), deco("bb-b-ib bb-b-ib--lg", ico("fdd0f.svg", 17.067)), deco("bb-b-div"),
              deco("bb-b-agent", ico("b78c4.svg", 17.067), h("span", { text: "Designer" }), ico("1fc2f.svg")),
              deco("bb-b-dim", ico("56104.svg", 17.067), h("span", { text: "Image" })),
              styleBtn,
              deco("bb-b-spacer"), deco("bb-b-ib bb-b-ib--lg", ico("563e3.svg", 17.067)))),
          menu)));
    win.focusFirst = () => input.focus({ preventScroll: true });
    return win;
  };

  const wins = { after: { tools: toolsAfter(), card: cardAfter(), editor: Editor("after") }, before: { tools: toolsBefore(), card: cardBefore(), editor: Editor("before") } };
  for (const group of Object.values(wins)) for (const w of Object.values(group)) { w.hidden = w !== wins.after.tools; windows.append(w); }

  /* ---------- Flow ---------- */
  let generateTimer = 0;
  const current = () => wins[state.layout][state.view];

  const refreshChrome = () => {
    const [eyebrowText, prefix] = TITLES[state.view];
    eyebrow.textContent = eyebrowText;
    titleText.textContent = `${prefix}Copilot`;
    title.className = `bb-title bb-title--${state.layout}${state.view === "tools" && state.layout === "after" ? " bb-title--short" : ""}`;
    badge.textContent = state.layout === "after" ? "After" : "Before";
    badge.className = `bb-badge bb-badge--${state.layout}`;
    badge.setAttribute("aria-label", state.layout === "after" ? "Showing the After layout. Switch to the Before layout" : "Showing the Before layout. Switch to the After layout");
  };

  const show = focus => {
    for (const [layoutKey, group] of Object.entries(wins)) for (const [viewKey, w] of Object.entries(group)) w.hidden = !(layoutKey === state.layout && viewKey === state.view);
    refreshChrome();
    if (state.view === "editor") current().reveal();
    if (focus) current().focusFirst?.();
  };

  const goView = view => {
    clearTimeout(generateTimer);
    state.generating = false;
    for (const group of Object.values(wins)) group.card.setGenerating(false);
    state.view = view;
    show(true);
    say(view === "editor" ? "Side by side editor opened" : view === "card" ? "Image card" : "Designer tools");
  };

  function startGenerate() {
    for (const group of Object.values(wins)) { group.card.setPrompt(state.typed); group.card.setGenerating(true); }
    state.view = "card";
    state.generating = true;
    show(false);
    say("Generating your image");
    generateTimer = setTimeout(() => {
      state.generating = false;
      for (const group of Object.values(wins)) group.card.setGenerating(false);
      say("Image ready");
      current().focusFirst?.();
    }, reducedMotion() ? 200 : 1400);
  }

  badge.addEventListener("click", () => {
    state.layout = state.layout === "after" ? "before" : "after";
    show(false);
    say(state.layout === "after" ? "Showing the After layout" : "Showing the Before layout");
  });

  // The pointer drawn in the design marks where to click; it leaves once someone uses the prototype.
  windows.addEventListener("pointerdown", () => canvas.classList.add("bb-used"), true);
  windows.addEventListener("keydown", () => canvas.classList.add("bb-used"), true);

  // Edited images show on the cards.
  let shownIdx = 0;
  doc.subs.add(() => {
    if (shownIdx === doc.idx || !doc.ready) return;
    shownIdx = doc.idx;
    const src = doc.edited ? doc.cur.toDataURL("image/png") : CARD_IMAGE;
    for (const group of Object.values(wins)) group.card.setPreview(src);
  });

  refreshChrome();
});

WP.registerDemo("bebop", async d => {
  const A = ".bb-win--a";
  const apply = `${A} .bb-ctx .bb-cbtn--primary`;
  const tool = name => `${A}.bb-win--editor [data-tool=${name}]`;
  const chip = text => ({ css: `${A} .bb-chip`, text });
  await d.say("Pick a style in the Designer tools", 400);
  await d.click({ css: `${A} .bb-style`, text: "Whimsical 3D" }, 500);
  await d.wait(500);
  await d.say("Describe the image you want");
  await d.type(`${A} .bb-a-in`, "Generate an illustration of a house with a pool and flamingo", 36);
  await d.wait(500);
  await d.say("Generate shows the image card");
  await d.click(`${A}.bb-win--tools .bb-a-send`, 500);
  await d.wait(2300);
  await d.say("Select the pencil to edit beside the chat");
  await d.click(`${A}.bb-win--card [aria-label="Edit image"]`, 500);
  await d.wait(1100);
  await d.say("Enhance improves light and detail");
  await d.click(tool("enhance"), 500);
  await d.wait(900);
  await d.click(apply, 500);
  await d.wait(700);
  await d.say("Crop to a ratio, then undo any step");
  await d.click(tool("crop"), 500);
  await d.click(chip("1:1"), 450);
  await d.wait(600);
  await d.click(apply, 500);
  await d.wait(900);
  await d.click(`${A} [aria-label=Undo]`, 500);
  await d.wait(700);
  await d.say("Background swaps the sky");
  await d.click(tool("background"), 500);
  await d.wait(600);
  await d.click(chip("Golden hour"), 450);
  await d.wait(900);
  await d.click(apply, 450);
  await d.wait(700);
  await d.say("Add text and the brand title");
  await d.click(tool("text"), 500);
  d.el(`${A} .bb-text`).value = "";
  await d.type(`${A} .bb-text`, "Save the date", 18);
  await d.wait(500);
  await d.click(apply, 450);
  await d.wait(500);
  await d.click(tool("brand"), 500);
  await d.wait(500);
  await d.click(apply, 450);
  await d.wait(800);
  await d.say("Zoom in to check the details");
  await d.click(`${A} .bb-zoom`, 500);
  await d.click({ css: `${A} .bb-mi`, text: "150%" }, 350);
  await d.wait(900);
  await d.click(`${A} .bb-zoom`, 450);
  await d.click({ css: `${A} .bb-mi`, text: "Fit" }, 350);
  await d.wait(300);
  await d.say("Download as a PNG, or copy the image");
  await d.click(`${A} .bb-dl`, 500);
  await d.wait(900);
  await d.say("The same edits show in the Before layout");
  await d.click(".bb-badge", 600);
  await d.wait(1300);
  await d.say("");
});
