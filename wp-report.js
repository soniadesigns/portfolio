/* Researcher report: the Fluent editorial report designs as working prototypes. Sample content from the design frames (not real Researcher output). */
WP.register("report", (stage, { h, svg, scene, toast, reducedMotion }) => {
  const A = file => `assets/report/${file}`;
  const REPORTS = [
    { key: "mdcn", label: "Microsoft Development Center Norway", views: [{ key: "final", label: "Final", doc: "final" }, { key: "pass1", label: "Pass 1, collapsible sections", doc: "pass1" }] },
    { key: "apollo", label: "The Apollo Moon Landings", views: [{ key: "side", label: "Side titles", doc: "apolloDef" }, { key: "one", label: "One column", doc: "apolloOne" }] }
  ];
  const state = { report: "mdcn", view: { mdcn: "final", apollo: "side" }, collapsed: new Set() };

  const canvas = scene(stage, { width: 1068, height: 720, crop: { x: 182, y: 0, w: 704, h: 720 } });
  canvas.classList.add("rp-scene");
  const fit = canvas.parentElement;

  const live = h("p", { class: "rp-status", role: "status", "aria-live": "polite" });
  const view = h("div", { class: "rp-view", tabindex: "0", role: "region", "aria-label": "Report" });
  canvas.append(view);

  /* ---------- Text helpers ---------- */
  const t = (tag, cls, text, extra = {}) => h(tag, { class: `${cls} rp-trim`, text, ...extra });
  const bodyClass = v => (v === "b20" ? "rp-body rp-body--20" : v === "b20g" ? "rp-body rp-body--20g" : "rp-body");
  const img = (file, cls, extra = {}) => h("img", { src: A(file), alt: "", class: cls, draggable: "false", ...extra });

  /* ---------- Blocks ---------- */
  const header = block => {
    const meta = block.meta
      ? h("p", { class: "rp-meta rp-serif-i rp-trim" }, ...block.meta.split(" · ").flatMap((part, i) => (i ? [h("span", { class: "rp-dot", "aria-hidden": "true", text: "\u00A0·\u00A0\u00A0" }), part] : [part])))
      : null;
    return h("header", { class: "rp-header" }, meta, t("h1", "rp-h1 rp-serif", block.title));
  };

  const heroImage = (file, box) => h("img", { src: A(file), alt: "", draggable: "false", style: { left: "0", top: "-3.84%", width: "124.16%", height: "119.53%", ...box } });

  const para = block => {
    const cls = `${bodyClass(block.v)} rp-trim`;
    if (block.pl) return h("div", { class: "rp-col rp-pl" }, h("p", { class: cls, text: block.text }));
    return h("div", { class: "rp-col" }, h("p", { class: cls, text: block.text }));
  };

  const sectionTitle = block => {
    const body = h("div", { class: "rp-st-body" }, t("p", bodyClass(block.v), block.text));
    const frameW = block.w === 708 ? 708 : block.w === 888 ? 888 : 704;
    const wrap = h("div", { class: `rp-st${block.col ? " rp-st--col" : ""}`, style: { width: `${frameW}px`, paddingTop: `${block.ptv}px`, gap: `${block.gap}px` } });
    if (block.title) {
      const cls = block.col ? " rp-st-title--col" : block.titleW === 212 ? " rp-st-title--w212" : "";
      const small = block.tsz === 28 ? { fontSize: "28px", lineHeight: "34px" } : null;
      const inner = h("div", { class: "rp-st-inner" },
        block.line ? h("div", { class: "rp-st-line", "aria-hidden": "true" }, img(block.col ? "line-title-664.svg" : "line-title-271.svg")) : null,
        t("h2", "rp-st-h rp-serif", block.title, small ? { style: small } : {}));
      wrap.append(h("div", { class: `rp-st-title${cls}` }, inner), body);
    } else {
      if (block.titleH && !block.col) wrap.append(h("div", { class: "rp-st-title rp-st-title--blank", "aria-hidden": "true" }));
      wrap.append(body);
    }
    for (const text of block.more || []) wrap.append(h("div", { class: "rp-st-body", style: { flex: "none", width: "100%" } }, t("p", bodyClass(block.v), text)));
    return wrap;
  };

  const sectionBreak = (block, n) => h("div", { class: "rp-break", role: "separator" },
    h("span", { class: "rp-badge", text: block.num || String(n) }),
    h("span", { class: "rp-break-rule", "aria-hidden": "true" }),
    block.label ? t("span", "rp-break-label rp-serif-i", block.label) : null);

  const callout = block => {
    const [a, b, c, d] = block.runs;
    return h("div", { class: "rp-callout" },
      h("p", { class: "rp-callout-row" }, h("span", { class: "rp-pill rp-pill--violet" }, t("span", "rp-serif", a.text)), t("span", "rp-callout-text rp-callout-text--g rp-serif", b.text)),
      h("p", { class: "rp-callout-row" }, t("span", "rp-callout-text rp-callout-text--k rp-serif", c.text), h("span", { class: "rp-pill" }, t("span", "rp-serif", d.text))));
  };

  const titledBlock = block => h("div", { class: "rp-bt" },
    h("div", { class: "rp-bt-title" }, block.title ? t("h3", "rp-bt-h rp-serif", block.title) : h("span", { "aria-hidden": "true", class: "rp-bt-h", text: "\u00A0" })),
    h("div", { class: "rp-bt-body" }, t("p", bodyClass(block.v), block.text)));

  const CURVES = {
    left: [
      { file: "tl-curve-left-1.svg", x: 284.5, y: 17.5, w: 103, h: 43 },
      { file: "tl-curve-left-2.svg", x: 284.5, y: 146, w: 103, h: 256 },
      { file: "tl-curve-left-3.svg", x: 284.5, y: 468, w: 103, h: 253.149 }
    ],
    right: [
      { file: "tl-curve-right-1.svg", x: 387.5, y: 5, w: 103, h: 203.655 },
      { file: "tl-curve-right-2.svg", x: 387.5, y: 332, w: 103, h: 205 },
      { file: "tl-curve-right-3.svg", x: 387.5, y: 641, w: 103, h: 205 }
    ]
  };
  const LEFT_Y = [25, 365, 681];
  const RIGHT_Y = [169.5, 500.5, 807.5];

  const timeline = block => {
    const apollo = block.kind === "apollo";
    const list = h("ol", { class: "rp-tl", style: { height: `${apollo ? 1037 : 1022}px` }, "aria-label": apollo ? "Apollo mission timeline" : "Timeline" });
    const counts = { left: 0, right: 0 };
    for (const item of block.items) {
      const i = counts[item.side]++;
      const top = (item.side === "left" ? LEFT_Y : RIGHT_Y)[i];
      list.append(h("li", { class: `rp-tl-item rp-tl-item--${item.side}`, style: { top: `${top}px` } },
        h("span", { class: "rp-chip" }, t("span", "rp-serif", item.year)),
        apollo ? t("span", "rp-tl-date rp-serif-i", item.date) : null,
        t("h3", "rp-tl-title", item.title),
        h("p", { class: "rp-tl-desc rp-trim", text: item.desc })));
    }
    for (const side of ["left", "right"]) {
      CURVES[side].forEach((c, i) => {
        const file = apollo && side === "right" && i === 0 ? "tl-curve-right-1-apollo.svg" : c.file;
        list.append(h("span", { class: `rp-tl-curve${side === "right" ? " rp-tl-curve--flip" : ""}`, "aria-hidden": "true", style: { left: `${c.x}px`, top: `${c.y}px`, width: `${c.w}px`, height: `${c.h}px` } }, img(file)));
      });
    }
    return list;
  };

  const figure = () => h("figure", { class: "rp-figure" }, h("div", {}, img("sketch.jpg")));

  const cards2 = block => h("div", { class: "rp-cards2" }, ...block.cards.map((card, i) => h("article", { class: "rp-card" },
    h("div", { class: "rp-card-top" }, t("h3", "rp-card-h rp-serif", card.title), img(i ? "icon-hat-graduation.svg" : "icon-beaker.svg", "rp-card-icon")),
    t("p", "rp-body rp-card-text", card.text))));

  const SHELL = [
    { cls: "rp-pink", x: 43, w: 160, circle: { x: 0, y: 140, s: 158 }, value: { x: 24, y: 51.5, w: 110 }, label: { x: 24, y: 102.5, w: 110 }, cap: { w: 148, inner: 158, pr: 8 } },
    { cls: "rp-blue", x: 203, w: 194, circle: { x: 0, y: 86, s: 192 }, value: { x: 8, y: 68.5, w: 176 }, label: { x: 8, y: 119.5, w: 176 }, cap: { w: 135, inner: 192, pr: 10 } },
    { cls: "rp-green", x: 397, w: 264, circle: { x: 0, y: 0, s: 262 }, value: { x: 24, y: 99.5, w: 214 }, label: { x: 24, y: 158.5, w: 214 }, cap: { w: 205, inner: 262, pr: 10 } }
  ];
  const px = (n) => `${n}px`;
  const shell = (block, dark) => h("div", { class: "rp-shell", role: "list", "aria-label": "Highlights" }, h("div", { style: { position: "absolute", left: "24px", top: "0", width: "656px", height: "386px" } },
    ...block.cols.map((col, i) => {
      const g = SHELL[i];
      const tone = dark ? ["rp-amber-d", "rp-violet-d", "rp-plum-d"][i] : g.cls;
      return h("div", { class: "rp-shell-col", role: "listitem", style: { left: px(g.x - 24), width: px(g.w) } },
        h("div", { class: `rp-shell-circle ${tone}`, style: { left: px(g.circle.x), top: px(g.circle.y), width: px(g.circle.s), height: px(g.circle.s) } },
          t("span", "rp-shell-value rp-serif", col.value, { style: { left: px(g.value.x), top: px(g.value.y), width: px(g.value.w) } }),
          t("span", "rp-shell-label", col.label, { style: { left: px(g.label.x), top: px(g.label.y), width: px(g.label.w) } })),
        h("div", { style: { position: "absolute", left: "0", top: "326px", width: px(g.cap.inner), height: "48px", display: "flex", justifyContent: "flex-end", alignItems: "flex-end", paddingRight: px(g.cap.pr) } },
          h("p", { class: "rp-shell-cap", style: { position: "static", width: px(g.cap.w), whiteSpace: i === 2 ? "nowrap" : "normal" }, text: col.caption })));
    })));

  const arch = block => {
    const widths = [231, 293, 316];
    const tones = ["rp-pink", "rp-blue", "rp-green"];
    return h("div", { class: "rp-arch" }, ...block.items.map((item, i) => h("article", { class: `rp-arch-card ${tones[i]}`, style: { width: px(widths[i]) } },
      h("div", { class: "rp-arch-head" }, h("p", { class: "rp-arch-n rp-serif", text: item.n }), h("h3", { class: "rp-arch-t rp-serif-i", text: item.title })),
      h("p", { class: "rp-arch-d", text: item.text }))));
  };

  const quote = block => {
    const inner = h("blockquote", { class: "rp-quote", style: { margin: "0" } },
      h("div", { class: "rp-quote-mark", "aria-hidden": "true" }, img("quote-mark.svg")),
      h("div", { class: "rp-quote-body" }, t("p", "rp-quote-text rp-serif", block.text), t("p", "rp-quote-cite rp-serif-i", block.cite)));
    return block.wrapPy ? h("div", { class: "rp-quote-wrap", style: { paddingBlock: px(block.wrapPy) } }, inner) : inner;
  };

  const insights = block => {
    const icons = ["icon-ruler.svg", "icon-weather-squalls.svg", "icon-rocket.svg"];
    return h("div", { class: "rp-insights" }, ...block.items.map((item, i) => h("article", { class: "rp-insight", style: { zIndex: String(i + 1) } },
      h("div", { class: "rp-insight-top" }, img(icons[i]), h("h3", { class: "rp-insight-h rp-serif", text: item.title })),
      h("p", { class: "rp-insight-text", text: item.text }))));
  };

  /* ---------- Pass 1 only ---------- */
  const p1Header = (image, block) => h("header", { class: "rp-header--p1" },
    h("div", { class: "rp-p1-image" }, heroImage("hero.jpg")),
    h("div", { class: "rp-p1-title" },
      t("h1", "rp-p1-line1 rp-serif", block.lines[0]),
      h("p", { class: "rp-p1-line2" }, t("span", "rp-serif", block.lines[1]), t("span", "rp-serif-i", block.lines[2]))));

  const P1_LEFT = [{ y: 139, img: "tl-fast-founded.jpg", line: "first" }, { y: 587, img: "tl-rebranding.jpg", line: "left" }, { y: 1035, img: "tl-oslo-hq.jpg", line: "left" }];
  const P1_RIGHT = [{ y: 367, img: "tl-acquires-fast.jpg" }, { y: 796.75, img: "tl-expanded-mandate.jpg" }, { y: 1235.75, img: "tl-m365-core.jpg" }];
  const P1_LINES = { first: { file: "p1-line-first.svg", x: 85, y: 96, w: 444.5, h: 78.652 }, left: { file: "p1-line-left.svg", x: 0, y: -83, w: 439.5, h: 121 } };

  const timeline2 = block => {
    const root = h("div", { class: "rp-tl2", role: "group", "aria-label": "Timeline" });
    const chips = h("ol", { class: "rp-tl2-chips" });
    block.years.forEach((year, i) => {
      chips.append(h("li", { class: "rp-chip" + (i === 3 ? " rp-chip--violet" : "") }, t("span", "rp-serif", year)));
      chips.append(h("li", { class: "rp-tl2-vline", "aria-hidden": "true", style: { height: i === 5 ? "44px" : "140.5px" } }, img(i === 5 ? "p1-vline-3.svg" : i === 0 ? "p1-vline-1.svg" : "p1-vline-2.svg")));
    });
    root.append(chips);
    const counts = { left: 0, right: 0 };
    for (const item of block.items) {
      const i = counts[item.side]++;
      const spec = (item.side === "left" ? P1_LEFT : P1_RIGHT)[i];
      const x = item.side === "left" ? 90 : 695;
      const el = h("article", { class: `rp-tl2-item rp-tl2-item--${item.side}`, style: { left: px(x), top: px(spec.y) } },
        h("div", { class: "rp-tl2-content" },
          t("h3", "rp-tl2-title rp-serif", item.title),
          h("div", { class: "rp-tl2-img" }, img(spec.img))),
        h("p", { class: "rp-tl2-desc", text: item.desc }));
      root.append(el);
      if (item.side === "left") {
        const line = P1_LINES[spec.line];
        root.append(h("span", { class: "rp-abs", "aria-hidden": "true", style: { left: px(x + line.x), top: px(spec.y + line.y), width: px(line.w), height: px(line.h) } }, img(line.file, "", { width: line.w, height: line.h })));
        if (spec.line === "left") root.append(h("span", { class: "rp-abs", "aria-hidden": "true", style: { left: "90px", top: px(spec.y + 23), width: "10px", height: "10px" } }, img("p1-dot-a.svg")));
      } else {
        root.append(h("span", { class: "rp-abs", "aria-hidden": "true", style: { left: "529px", top: px(spec.y - 83), width: "449.5px", height: "121px", transform: "scaleX(-1)", transformOrigin: "50% 50%" } }, img("p1-line-right.svg", "", { width: 449.5, height: 121 })));
        root.append(h("span", { class: "rp-abs", "aria-hidden": "true", style: { left: px(i === 0 ? 973 : 969), top: px(spec.y + 23), width: "10px", height: "10px" } }, img(i === 0 ? "p1-dot-a.svg" : "p1-dot-b.svg")));
      }
    }
    root.append(h("div", { class: "rp-tl2-fade", "aria-hidden": "true" }));
    return root;
  };

  const cardList = block => h("div", { class: "rp-cardlist" }, ...block.cards.map((card, i) => h("article", { class: "rp-lcard" },
    img(i ? "icon-network.svg" : "icon-hourglass.svg", "rp-lcard-icon"),
    h("div", { class: "rp-lcard-body" }, t("h3", "rp-lcard-h rp-serif", card.title), t("p", "rp-body", card.text)))));

  /* ---------- Document assembly ---------- */
  const renderBlock = (block, ctx) => {
    switch (block.t) {
      case "header": return header(block);
      case "p": return para(block);
      case "img": return block.name === "2:1" ? h("div", { class: "rp-hero" }, h("div", { class: "rp-hero-box" }, heroImage("hero.jpg"))) : figure();
      case "st": return sectionTitle(block);
      case "brk": return sectionBreak(block, ++ctx.breaks);
      case "callout": return callout(block);
      case "bt": return titledBlock(block);
      case "tl": return timeline(block);
      case "tl2": return timeline2(block);
      case "cards2": return cards2(block);
      case "cardlist": return cardList(block);
      case "shell": return shell(block, ctx.dark);
      case "arch": return arch(block);
      case "quote": return quote(block);
      case "insights": return insights(block);
      default: return null;
    }
  };

  const buildDoc = (docKey, reportKey) => {
    const blocks = window.RP_CONTENT[docKey];
    const doc = h("article", { class: `rp-doc${docKey === "pass1" ? " rp-doc--p1" : ""}`, "data-doc": docKey });
    const ctx = { breaks: 0, dark: docKey === "pass1" };
    let group = null;
    let groupIndex = 0;
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      if (docKey === "pass1" && block.t === "img" && blocks[i + 1]?.t === "header") {
        doc.append(p1Header(block, blocks[i + 1]));
        i++;
        continue;
      }
      if (block.t === "chead") {
        const id = `${docKey}-${groupIndex++}`;
        const open = !state.collapsed.has(id);
        const button = h("button", { class: "rp-chead-btn", type: "button", "aria-expanded": String(open), "aria-controls": `rp-${id}` },
          t("span", "rp-chead-label rp-serif-i", block.title),
          h("span", { class: "rp-chead-chev", "aria-hidden": "true" }, img("icon-chevron.svg")));
        const target = h("div", { class: "rp-group-body", id: `rp-${id}`, role: "group", "aria-label": block.title, hidden: !open });
        group = target;
        button.addEventListener("click", () => {
          const expanded = button.getAttribute("aria-expanded") === "true";
          button.setAttribute("aria-expanded", String(!expanded));
          target.hidden = expanded;
          if (expanded) state.collapsed.add(id); else state.collapsed.delete(id);
          live.textContent = `${block.title} ${expanded ? "collapsed" : "expanded"}`;
        });
        doc.append(h("h2", { class: "rp-chead" }, button), target);
        continue;
      }
      const node = renderBlock(block, ctx);
      if (!node) continue;
      (group || doc).append(node);
    }
    return doc;
  };

  const currentDoc = () => REPORTS.find(r => r.key === state.report).views.find(v => v.key === state.view[state.report]).doc;

  const render = () => {
    const report = REPORTS.find(r => r.key === state.report);
    view.replaceChildren(buildDoc(currentDoc(), state.report));
    view.scrollTop = 0;
    view.setAttribute("aria-label", `${report.label} report`);
  };

  /* ---------- Toolbar ---------- */
  const reportTabs = h("div", { class: "rp-group", role: "tablist", "aria-label": "Report" });
  const viewGroup = h("div", { class: "rp-group", role: "group", "aria-label": "Design version" });
  const reportButtons = new Map();
  const viewButtons = [];

  const syncBar = () => {
    for (const [key, button] of reportButtons) {
      button.setAttribute("aria-selected", String(key === state.report));
      button.tabIndex = key === state.report ? 0 : -1;
    }
    viewGroup.replaceChildren();
    viewButtons.length = 0;
    const report = REPORTS.find(r => r.key === state.report);
    for (const v of report.views) {
      const button = h("button", { class: "rp-opt", type: "button", "aria-pressed": String(state.view[state.report] === v.key), text: v.label });
      button.addEventListener("click", () => {
        state.view[state.report] = v.key;
        syncBar();
        render();
        live.textContent = `${v.label} version shown`;
      });
      viewButtons.push(button);
      viewGroup.append(button);
    }
  };

  const selectReport = (key, focus) => {
    state.report = key;
    syncBar();
    render();
    if (focus) reportButtons.get(key).focus();
    live.textContent = `${REPORTS.find(r => r.key === key).label} report shown`;
  };

  for (const report of REPORTS) {
    const button = h("button", { class: "rp-opt", type: "button", role: "tab", "aria-selected": "false", text: report.label });
    button.addEventListener("click", () => selectReport(report.key));
    button.addEventListener("keydown", event => {
      const index = REPORTS.findIndex(r => r.key === state.report);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const next = REPORTS[(index + (event.key === "ArrowRight" ? 1 : REPORTS.length - 1)) % REPORTS.length];
        selectReport(next.key, true);
      }
    });
    reportButtons.set(report.key, button);
    reportTabs.append(button);
  }

  /* ---------- Copy and export ---------- */
  const plainText = () => view.querySelector(".rp-doc").innerText.replace(/\u00A0/g, " ").replace(/\n{3,}/g, "\n\n").trim();

  const copyText = async () => {
    const text = plainText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = h("textarea", { "aria-hidden": "true", style: { position: "fixed", opacity: "0", pointerEvents: "none" } });
      area.value = text;
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    toast(stage, "Report text copied");
    live.textContent = "Report text copied";
  };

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
      for (const rule of list) {
        const isFont = rule.type === CSSRule.FONT_FACE_RULE;
        if (isFont) {
          const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "").trim();
          if (family !== "Selawik" && family !== "RP Serif") continue;
          let text = rule.cssText;
          const match = text.match(/url\(["']?([^"')]+)["']?\)/);
          if (match) text = text.replace(match[0], `url("${await toDataUrl(new URL(match[1], sheet.href || location.href).href)}")`);
          rules.push(text);
        } else if (sheet.href && sheet.href.includes("piece-report.css") && !/\.rp-(stage-bar|opt|act|spacer|status|i-)|@keyframes rp-i-|\.rp-group(?![-\w])/.test(rule.cssText)) {
          rules.push(rule.cssText);
        }
      }
    }
    return rules.join("\n");
  };

  const downloadHtml = async (docEl, filename) => {
    const clone = docEl.cloneNode(true);
    for (const image of clone.querySelectorAll("img")) {
      image.setAttribute("src", await toDataUrl(new URL(image.getAttribute("src"), location.href).href));
    }
    const css = await collectCss();
    const title = clone.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim() || "Report";
    const script = "document.querySelectorAll('.rp-chead-btn').forEach(function(b){b.addEventListener('click',function(){var g=document.getElementById(b.getAttribute('aria-controls'));var open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));g.hidden=open;});});";
    const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title.replace(/</g, "&lt;")}</title>\n<style>\nbody{margin:0;background:#fff;overflow-x:auto}\n.rp-scene{width:1068px;margin:0 auto;border-radius:0}\n${css}\n</style>\n</head>\n<body>\n<main class="rp-scene">\n${clone.outerHTML}\n</main>\n<script>${script}</script>\n</body>\n</html>\n`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const link = h("a", { href: url, download: filename });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const exportHtml = async () => {
    const button = exportButton;
    button.disabled = true;
    try {
      const report = REPORTS.find(r => r.key === state.report);
      await downloadHtml(view.querySelector(".rp-doc"), `${report.key === "apollo" ? "apollo-moon-landings" : "mdcn-report"}.html`);
      toast(stage, "Report downloaded as HTML");
      live.textContent = "Report downloaded as HTML";
    } catch {
      toast(stage, "Could not export the report");
    } finally {
      button.disabled = false;
    }
  };

  const copyButton = h("button", { class: "rp-act", type: "button" }, svg("copy", 16), "Copy text");
  const exportButton = h("button", { class: "rp-act", type: "button" }, svg("download", 16), "Download HTML");
  copyButton.addEventListener("click", copyText);
  exportButton.addEventListener("click", exportHtml);

  const modeGroup = h("div", { class: "rp-group", role: "group", "aria-label": "Mode" });
  const modeButtons = {
    report: h("button", { class: "rp-opt", type: "button", "aria-pressed": "true", text: "Report" }),
    immersive: h("button", { class: "rp-opt", type: "button", "aria-pressed": "false", text: "Immersive view" })
  };
  modeGroup.append(modeButtons.report, modeButtons.immersive);

  const bar = h("div", { class: "rp-stage-bar" }, modeGroup, reportTabs, viewGroup, h("span", { class: "rp-spacer" }), copyButton, exportButton, live);
  stage.prepend(bar);
  let activeFit = fit;
  const syncBarWidth = () => { bar.style.width = `${activeFit.offsetWidth}px`; };
  const observer = new ResizeObserver(syncBarWidth);
  observer.observe(fit);
  stage.addEventListener("wp-teardown", () => observer.disconnect());
  syncBarWidth();

  /* ---------- Immersive view: the Researcher chat in Microsoft 365 and its full-page reading environment (Figma "Immersive view") ---------- */
  const IM = file => `assets/report/im/${file}`;
  const im = (file, cls, size = 20) => h("img", { src: IM(file), alt: "", class: cls, width: size, height: size, draggable: "false" });
  const NS = "http://www.w3.org/2000/svg";
  const ICONS = {
    maximize: ["M15.5 4c.28 0 .5.22.5.5v6a.5.5 0 0 1-1 0V5.7L5.7 15h4.8a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5v-6a.5.5 0 0 1 1 0v4.8L14.3 5H9.5a.5.5 0 0 1 0-1z"],
    more: ["M6.25 10a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0m5 0a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0M15 11.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5"],
    download: ["M15.5 17a.5.5 0 0 1 .09 1H4.5a.5.5 0 0 1-.09-1H15.5M10 2a.5.5 0 0 1 .5.41V14.3l3.64-3.65a.5.5 0 0 1 .64-.06l.07.06c.17.17.2.44.06.63l-.06.07-4.5 4.5a.5.5 0 0 1-.25.14L10 16a.5.5 0 0 1-.4-.2l-4.46-4.45a.5.5 0 0 1 .64-.76l.07.06 3.65 3.64V2.5c0-.27.22-.5.5-.5"]
  };
  const icon = (name, size = 20, cls) => {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "0 0 20 20");
    el.setAttribute("width", size);
    el.setAttribute("height", size);
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    if (cls) el.setAttribute("class", cls);
    el.innerHTML = ICONS[name].map(d => `<path d="${d}" fill="currentColor"/>`).join("");
    return el;
  };

  const TITLE = "Apollo Moon landing";
  const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

  const canvasI = scene(stage, { width: 1912, height: 1032, crop: { x: 560, y: 0, w: 800, h: 1032 } });
  canvasI.classList.add("rp-scene", "rp-i-app");
  const fitI = canvasI.parentElement;
  fitI.hidden = true;
  stage.prepend(bar);
  observer.observe(fitI);

  const scaleOf = () => (canvasI.getBoundingClientRect().width / 1912) || 1;

  let built = null;

  const buildApp = () => {
    const reportDoc = buildDoc("apolloOne", "apollo");
    const previewDoc = buildDoc("apolloOne", "apollo");
    let opened = false;

    /* Navigation, chat header, message footer and composer follow the Figma "Preview Card" frame: visual only. */
    const row = (top, cls, ...kids) => h("span", { class: `rp-i-nav-row ${cls || ""}`, style: { top: `${top - 16}px` } }, ...kids);
    const label = text => h("span", { class: "rp-i-nav-label", text });
    const agent = (top, file, text, selected) => row(top, `rp-i-nav-agent${selected ? " is-selected" : ""}`, im(file, "rp-i-nav-ico"), label(text));
    const nav = h("div", { class: "rp-i-nav", "aria-hidden": "true" },
      row(30, "rp-i-nav-head", im("nav-m365.svg", "rp-i-nav-ico"), h("span", { class: "rp-i-nav-label rp-i-strong", text: "Microsoft 365" }), im("nav-sidebar.svg", "rp-i-nav-side")),
      row(78, "", im("nav-search.svg", "rp-i-nav-ico"), label("Search")),
      row(118, "", im("nav-chat.svg", "rp-i-nav-ico"), label("Chat")),
      row(158, "rp-i-nav-group", h("span", { class: "rp-i-nav-label rp-i-strong", text: "Agents" }), im("nav-chevron.svg", "rp-i-nav-chev is-up", 20)),
      h("span", { class: "rp-i-nav-accent" }),
      agent(196, "nav-researcher.svg", "Researcher", true),
      agent(234, "nav-eventify.svg", "Eventify"),
      agent(272, "nav-idea-coach.svg", "Idea Coach"),
      agent(310, "nav-planner.svg", "Planner"),
      agent(348, "nav-prompt-coach.png", "Prompt Coach"),
      row(386, "rp-i-nav-link", label("All agents")),
      row(424, "rp-i-nav-link", label("Create agents")),
      row(468, "rp-i-nav-group", h("span", { class: "rp-i-nav-label rp-i-strong", text: "Chats" }), im("nav-chevron.svg", "rp-i-nav-chev", 20)),
      row(508, "rp-i-nav-group", h("span", { class: "rp-i-nav-label rp-i-strong", text: "Pages" }), im("nav-chevron.svg", "rp-i-nav-chev", 20)),
      row(548, "", im("nav-notebooks.svg", "rp-i-nav-ico"), label("Notebooks")),
      row(588, "", im("nav-create.svg", "rp-i-nav-ico"), label("Create")),
      row(628, "", im("nav-apps.svg", "rp-i-nav-ico"), label("Apps")),
      row(1002, "rp-i-nav-user", h("span", { class: "rp-i-nav-avatar" }, im("nav-avatar.png", "", 24), im("nav-presence.svg", "rp-i-nav-presence", 8)), label("Erika Fuller"), im("nav-more.svg", "rp-i-nav-side")));

    const crumb = h("span", { class: "rp-i-crumb" },
      h("span", { class: "rp-i-crumb-btn is-strong" }, im("planet.svg", "", 20), "Researcher"),
      im("chevron-right-12.svg", "rp-i-crumb-sep", 12),
      h("span", { class: "rp-i-crumb-btn" }, "Recent Developments in Alzheimer\u2019s Research"));
    const mainHeader = h("div", { class: "rp-i-main-head", "aria-hidden": "true" }, crumb,
      h("span", { class: "rp-i-main-actions" },
        h("span", { class: "rp-i-compose" }, im("compose.svg", "", 20)),
        h("span", { class: "rp-i-plain-btn" }, im("shield-task.svg", "", 20)),
        h("span", { class: "rp-i-plain-btn" }, im("more.svg", "", 20))));

    /* ---- Chiclet: the report preview card in chat ---- */
    const tip = text => h("span", { class: "rp-i-tip", text });
    const card = h("button", { class: "rp-i-card", type: "button", "aria-label": "Open artifact: The Apollo Moon Landings" },
      h("span", { class: "rp-i-card-actions", "aria-hidden": "true" },
        h("span", { class: "rp-i-card-btn" }, icon("maximize", 20), tip("Expand")),
        h("span", { class: "rp-i-card-btn" }, icon("more", 20), tip("More actions"))),
      h("span", { class: "rp-i-card-preview", "aria-hidden": "true" }, h("span", { class: "rp-i-card-scaler" }, previewDoc)));

    const footer = h("div", { class: "rp-i-msg-footer", "aria-hidden": "true" },
      h("span", { class: "rp-i-foot-btns" }, ...["copy.svg", "like.svg", "dislike.svg", "refresh.svg", "more.svg"].map(file => h("span", { class: "rp-i-foot-btn" }, im(file, "", 20)))),
      h("span", { class: "rp-i-foot-div" }),
      h("span", { class: "rp-i-sources" },
        h("span", { class: "rp-i-sources-stack" }, im("src-avatar.png", "rp-i-src-avatar", 20), h("span", { class: "rp-i-src-chip" }, im("src-word.svg", "", 16)), h("span", { class: "rp-i-src-chip" }, im("src-excel.svg", "", 16))),
        "Sources"));

    const thread = h("div", { class: "rp-i-thread", role: "log", "aria-label": "Chat" },
      h("p", { class: "rp-i-intro" }, h("span", { class: "rp-i-agent", "aria-hidden": "true" }, im("planet-outline.svg", "", 20)), "I am creating the research plan to include a comprehensive analysis of the Apollo Moon landing, examining its technological, political, and societal dimensions, along with key factors that shaped its development and impact."),
      h("p", { class: "rp-i-reasoning", text: "Reasoning completed in 15 min \u00B7 32 citations \u00B7 120 sources" }),
      card, footer);

    const composer = h("div", { class: "rp-i-composer", "aria-hidden": "true" },
      h("div", { class: "rp-i-input" },
        h("div", { class: "rp-i-input-inner" },
          h("div", { class: "rp-i-input-text" }, h("span", { class: "rp-i-caret" })),
          h("div", { class: "rp-i-input-controls" }, h("span", { class: "rp-i-input-btn" }, im("add.svg", "", 24)), h("span", { class: "rp-i-spacer" }), h("span", { class: "rp-i-input-btn" }, im("pen-sparkle.svg", "", 24)), h("span", { class: "rp-i-input-btn" }, im("mic.svg", "", 24)), h("span", { class: "rp-i-send" }, im("arrow-right.svg", "", 24))))),
      h("p", { class: "rp-i-disclaimer", text: "AI-generated content may be incorrect" }));

    const chat = h("div", { class: "rp-i-chat" }, mainHeader, thread, composer);

    /* ---- Reading panel: header, table of contents and report (Figma "ToC" and "Export" frames) ---- */
    const statusChip = h("p", { class: "rp-i-chip-status", role: "status", "aria-live": "polite", hidden: true });
    let statusTimer = 0;
    const showStatus = text => {
      statusChip.textContent = text;
      statusChip.hidden = false;
      live.textContent = text;
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => { statusChip.hidden = true; }, 4200);
    };

    const back = h("button", { class: "rp-i-back", type: "button", "aria-label": "Back to chat" }, im("arrow-left.svg", "", 20));
    const shield = h("span", { class: "rp-i-iconbtn rp-i-static", role: "img", "aria-label": "Protected content" }, im("shield-check.svg", "", 20));
    const shareBtn = h("button", { class: "rp-i-iconbtn", type: "button", "aria-label": "Share" }, im("share.svg", "", 20));
    const exportBtn = h("button", { class: "rp-i-iconbtn", type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": "Export" }, im("arrow-export.svg", "", 20));
    const moreBtn = h("button", { class: "rp-i-iconbtn", type: "button", "aria-label": "More actions" }, im("more.svg", "", 20));
    const sourcesBtn = h("button", { class: "rp-i-sources-btn", type: "button" }, "Sources");
    const menuStatus = h("p", { class: "rp-i-menu-status", role: "status", "aria-live": "polite" });
    const EXPORTS = [
      { key: "word", label: "Word", file: "word.svg" },
      { key: "pdf", label: "PDF", file: "pdf.svg" },
      { key: "pptx", label: "Powerpoint", file: "powerpoint.svg" },
      { key: "html", label: "Download HTML", file: "arrow-export.svg" }
    ];
    const menuItems = EXPORTS.map(item => h("button", { class: "rp-i-menu-item", type: "button", role: "menuitem", tabindex: "-1", "data-key": item.key }, im(item.file, "", 20), h("span", { text: item.label })));
    const menu = h("div", { class: "rp-i-menu", role: "menu", "aria-label": "Export", hidden: true }, ...menuItems, menuStatus);

    const header = h("div", { class: "rp-i-header" },
      h("div", { class: "rp-i-header-left" }, back, h("span", { class: "rp-i-header-icon", "aria-hidden": "true" }, im("planet-outline.svg", "", 20)), h("h2", { class: "rp-i-header-title", text: TITLE })),
      h("div", { class: "rp-i-header-actions" }, shield, shareBtn, h("div", { class: "rp-i-export-wrap" }, exportBtn, menu), moreBtn, sourcesBtn));

    const scroll = h("div", { class: "rp-i-scroll", tabindex: "0", role: "region", "aria-label": "Report" });
    const reportCol = h("div", { class: "rp-i-report" }, reportDoc);

    /* ---- Table of contents: built from the report's own headings ---- */
    const headings = [...reportDoc.querySelectorAll("h1, h2, h3")].filter(el => el.textContent.trim() && !el.closest(".rp-tl, .rp-tl2"));
    const entries = headings.map((el, i) => {
      el.id = `rp-i-h${i}`;
      return { id: el.id, el, text: el.textContent.replace(/\s+/g, " ").trim(), level: Math.min(Number(el.tagName[1]), 3) };
    });
    const tocHead = h("button", { class: "rp-i-toc-head", type: "button", "aria-expanded": "true", "aria-label": "Collapse table of contents" }, im("text-bullet-list.svg", "rp-i-toc-ico", 20), h("span", { class: "rp-i-toc-head-text", text: "Table of Contents" }));
    const stripe = h("span", { class: "rp-i-toc-progress", "aria-hidden": "true" });
    const tocList = h("ul", { class: "rp-i-toc-list" }, stripe);
    const linkEls = new Map();
    const jump = entry => {
      const s = scaleOf();
      const top = scroll.scrollTop + (entry.el.getBoundingClientRect().top - scroll.getBoundingClientRect().top) / s - 16;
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
      tocList.append(h("li", { class: `rp-i-toc-item rp-i-toc-l${entry.level}` }, link));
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
        const frac = Math.min(1, Math.max(0, (threshold - tops[tops.length - 1]) / s / Math.max(1, scroll.clientHeight)));
        px = item.offsetTop + frac * item.offsetHeight;
      }
      stripe.style.height = `${px}px`;
    };
    scroll.addEventListener("scroll", updateToc, { passive: true });

    scroll.append(h("div", { class: "rp-i-toc-rail" }, toc), reportCol);
    const footerNote = h("p", { class: "rp-i-reading-note", "aria-hidden": "true", text: "AI-generated content may be incorrect" });
    const inner = h("div", { class: "rp-i-panel-inner" }, header, statusChip, scroll, footerNote);
    const panel = h("section", { class: "rp-i-panel", hidden: true, "aria-label": `${TITLE}, report` }, inner);
    const main = h("div", { class: "rp-i-main" }, chat);
    const area = h("div", { class: "rp-i-area" }, nav, main, panel);
    canvasI.append(area);

    /* ---- Menus ---- */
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
    menuItems.forEach((item, i) => item.addEventListener("click", async () => {
      const spec = EXPORTS[i];
      if (spec.key !== "html") {
        menuStatus.textContent = `${spec.label}: Not part of this prototype`;
        return;
      }
      closeMenu(true);
      try {
        await downloadHtml(reportDoc, "apollo-moon-landings.html");
        toast(stage, "Report downloaded as HTML");
        live.textContent = "Report downloaded as HTML";
      } catch {
        toast(stage, "Could not export the report");
      }
    }));
    shareBtn.addEventListener("click", () => showStatus("Share: Not part of this prototype"));
    moreBtn.addEventListener("click", () => showStatus("More actions: Not part of this prototype"));
    sourcesBtn.addEventListener("click", () => showStatus("Sources: Not part of this prototype"));
    document.addEventListener("pointerdown", event => {
      if (opened && !menu.hidden && !event.target.closest(".rp-i-export-wrap")) closeMenu(false);
    });
    stage.addEventListener("wp-teardown", () => { clearTimeout(statusTimer); });

    /* ---- Open and close: FLIP from the chiclet's own rect ---- */
    /* The Copilot window stays around the report: nav on the left, the chat as a side column on the right. */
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
      live.textContent = `${TITLE} report opened`;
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

    return { open, close, card, panel, isOpen: () => opened };
  };

  const setMode = mode => {
    const immersive = mode === "immersive";
    if (!immersive && built) built.close(false);
    state.mode = mode;
    modeButtons.report.setAttribute("aria-pressed", String(!immersive));
    modeButtons.immersive.setAttribute("aria-pressed", String(immersive));
    fit.hidden = immersive;
    fitI.hidden = !immersive;
    for (const el of [reportTabs, viewGroup, copyButton, exportButton]) el.hidden = immersive;
    activeFit = immersive ? fitI : fit;
    if (immersive && !built) ready.then(() => { if (!built) built = buildApp(); });
    syncBarWidth();
    live.textContent = immersive ? "Immersive view shown" : "Report view shown";
  };
  modeButtons.report.addEventListener("click", () => setMode("report"));
  modeButtons.immersive.addEventListener("click", () => setMode("immersive"));

  /* ---------- Content ---------- */
  const ready = window.RP_CONTENT ? Promise.resolve() : new Promise((resolve, reject) => {
    const script = h("script", { src: A("content.js") });
    script.addEventListener("load", resolve);
    script.addEventListener("error", reject);
    document.head.append(script);
  });
  syncBar();
  // The portfolio shows Immersive View only, so the mode and report controls stay out of sight.
  setMode("immersive");
  bar.style.display = "none";
  ready.then(render).catch(() => {
    view.replaceChildren(h("p", { class: "rp-body", style: { padding: "40px" }, text: "The sample report could not be loaded." }));
  });
});

WP.registerDemo("report", async d => {
  await d.say("Reports land in the chat as a preview card", 900);
  await d.wait(600);
  await d.say("Open the card to read the report beside the chat");
  await d.click(".rp-i-card");
  await d.wait(1300);
  await d.say("The report reads like a designed document");
  await d.scroll(".rp-i-scroll", 900, 1800);
  await d.wait(500);
  await d.say("The table of contents follows where you are");
  await d.scroll(".rp-i-scroll", 2200, 1800);
  await d.wait(500);
  await d.say("Select a heading to jump to that section");
  await d.click(".rp-i-toc-item:nth-of-type(3) .rp-i-toc-link");
  await d.wait(1400);
  await d.say("Export, share and sources sit at the top right");
  await d.click('.rp-i-iconbtn[aria-label="Export"]');
  await d.wait(1400);
  await d.click('.rp-i-iconbtn[aria-label="Export"]');
  await d.wait(300);
  await d.say("Back to the chat");
  await d.click(".rp-i-back");
  await d.wait(900);
});
