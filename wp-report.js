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

  /* ---------- Immersive view in the Bebop shell: icon rail, floating header pills, serif editorial page and contents card ---------- */
  const IM = file => `assets/report/im/${file}`;
  const im = (file, cls, size = 20) => h("img", { src: IM(file), alt: "", class: cls, width: size, height: size, draggable: "false" });
  const NS = "http://www.w3.org/2000/svg";
  const svgGlyph = (markup, size, cls) => {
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
  const stroke = d => `<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
  const GLYPHS = {
    expand: stroke('<path d="M12 3.5h4.5V8M16.5 3.5 11 9M8 16.5H3.5V12M3.5 16.5 9 11"/>'),
    more: '<path fill="currentColor" d="M6.25 10a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0m5 0a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0M15 11.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5"/>',
    chevron: stroke('<path d="m5.5 8 4.5 4.5L14.5 8"/>'),
    arrowLeft: stroke('<path d="M16 10H4m0 0 4.5-4.5M4 10l4.5 4.5"/>'),
    arrowRight: stroke('<path d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5"/>'),
    pages: stroke('<path d="M5.5 2.5h6l3.5 3.5v11a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-13.5a1 1 0 0 1 1-1z"/><path d="M11 2.8V6.5h3.7M7.5 10h5M7.5 13h5"/>'),
    word: stroke('<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="m6.2 7.6 1.3 5 1.6-4.4 1.6 4.4 1.3-5"/>'),
    ppt: stroke('<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="M8.3 14V6.8h2.2a2 2 0 0 1 0 4H8.3"/>'),
    pdf: stroke('<path d="M5.5 2.5h6l3.5 3.5v11a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-13.5a1 1 0 0 1 1-1z"/><path d="M7 14.2c1.2-1.3 2-3 2.3-5 .2 1.7 1.2 3 3 3.6M7 14.2c.9.2 3.4-.2 5.3-1"/>'),
    infographic: stroke('<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 14v-3M10 14V7M13 14v-5"/>'),
    audio: stroke('<path d="M4 12v-1.5a6 6 0 0 1 12 0V12M4 12h2v4H5a1 1 0 0 1-1-1zM16 12h-2v4h1a1 1 0 0 0 1-1z"/>'),
    download: stroke('<path d="M10 3v10m0 0 3.5-3.5M10 13 6.5 9.5M4 16.5h12"/>'),
    copilot: stroke('<rect x="3.5" y="5.5" width="8.5" height="9" rx="3.2" transform="rotate(-18 7.75 10)"/><rect x="8" y="5.5" width="8.5" height="9" rx="3.2" transform="rotate(18 12.25 10)"/>'),
    search: '<path fill="currentColor" d="M13.73 14.44a6.5 6.5 0 1 1 .7-.7l3.42 3.4a.5.5 0 0 1-.63.77l-.07-.06zm-.71-.71A5.5 5.5 0 0 0 15 9.5a5.5 5.5 0 1 0-1.98 4.23"/>',
    planet: '<path fill="currentColor" d="M10 3.5a6.5 6.5 0 0 0-6.47 7.15c-.5.06-.82.01-1-.06a8 8 0 0 1 .01-1.38c-.83.13-1.33.58-1.48.98a.8.8 0 0 0 .04.68c.12.22.38.47.89.66q.89.36 2.92-.15 2-.52 4.89-1.83a32 32 0 0 1 5.06-1.9c1.4-.36 2.6-.46 3.5-.12q1.01.38 1.42 1.11c.26.49.28 1.03.1 1.52-.35.9-1.33 1.57-2.6 1.65a7.5 7.5 0 0 1-13.82 1.86q.53-.04 1.08-.13a6.5 6.5 0 0 0 11.93-4.2q.74-.06 1 .07a8 8 0 0 1-.01 1.38c.83-.12 1.32-.57 1.48-.98a.8.8 0 0 0-.04-.69c-.12-.22-.38-.47-.88-.65q-.9-.36-2.92.15-2 .52-4.89 1.84a32 32 0 0 1-5.06 1.9c-1.4.35-2.6.44-3.51.1a2.6 2.6 0 0 1-1.42-1.1 1.8 1.8 0 0 1-.1-1.52c.35-.9 1.33-1.56 2.6-1.65a7.5 7.5 0 0 1 13.82-1.86 9 9 0 0 0-1.08.13A6.5 6.5 0 0 0 10 3.5"/>',
    newchat: '<path fill="currentColor" d="M10.5 4a.5.5 0 0 1 0 1H6a2 2 0 0 0-2 2v7c0 1.1.9 2 2 2h7a2 2 0 0 0 2-2V9.5a.5.5 0 1 1 1 0V14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm5.65-.85a.5.5 0 1 1 .7.7l-7.79 7.8L8 12l.35-1.06z"/>',
    library: '<path fill="currentColor" d="M2 3.5C2 2.67 2.67 2 3.5 2h1C5.33 2 6 2.67 6 3.5v12.98c0 .83-.67 1.5-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5zM3.5 3a.5.5 0 0 0-.5.5v12.98c0 .28.22.5.5.5h1a.5.5 0 0 0 .5-.5V3.5a.5.5 0 0 0-.5-.5zm3.5.5C7 2.67 7.67 2 8.5 2h1c.83 0 1.5.67 1.5 1.5v12.98c0 .83-.67 1.5-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5zM8.5 3a.5.5 0 0 0-.5.5v12.98c0 .28.22.5.5.5h1a.5.5 0 0 0 .5-.5V3.5a.5.5 0 0 0-.5-.5zm7.22 3.16a1.5 1.5 0 0 0-1.87-1.1l-.75.2A1.5 1.5 0 0 0 12.04 7l2 9.8c.18.84 1.02 1.36 1.84 1.15l.99-.25c.79-.2 1.27-1 1.1-1.78zM14.12 6a.5.5 0 0 1 .62.37L17 16.14a.5.5 0 0 1-.37.6l-.98.25a.5.5 0 0 1-.61-.39l-2-9.8a.5.5 0 0 1 .35-.58z"/>',
    agents: '<path fill="currentColor" d="M9.5 2a.5.5 0 1 1 0 1H6.69q-.41.01-.64.35L2.11 9.6a.8.8 0 0 0 0 .8l3.87 6.13a1 1 0 0 0 .85.47h.02a1 1 0 0 0 .96-.74l3.4-12.78A2 2 0 0 1 13.16 2h.02a2 2 0 0 1 1.7.93l3.86 6.14c.36.57.36 1.3 0 1.86l-3.94 6.25c-.32.51-.88.82-1.48.82H10.5a.5.5 0 0 1 0-1h2.8q.42-.01.64-.35l3.94-6.25a.8.8 0 0 0 0-.8l-3.86-6.13a1 1 0 0 0-.85-.47h-.02a1 1 0 0 0-.97.74l-3.4 12.78A2 2 0 0 1 6.85 18h-.02a2 2 0 0 1-1.7-.93l-3.86-6.14a1.8 1.8 0 0 1 0-1.86L5.2 2.82C5.53 2.3 6.09 2 6.69 2z"/>',
    folder: '<path fill="currentColor" d="M4.5 3A2.5 2.5 0 0 0 2 5.5v9A2.5 2.5 0 0 0 4.5 17h11a2.5 2.5 0 0 0 2.5-2.5v-7A2.5 2.5 0 0 0 15.5 5H9.7L8.23 3.51A1.8 1.8 0 0 0 6.98 3zM3 5.5C3 4.67 3.67 4 4.5 4h2.48q.32 0 .53.22L8.8 5.5 7.44 6.85a.5.5 0 0 1-.35.15H3zM3 8h4.09c.4 0 .78-.16 1.06-.44L9.7 6h5.79c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5z"/>',
    chats: '<path fill="currentColor" d="M8.54 2a6.5 6.5 0 0 0-5.68 9.67l-.8 2.08a1 1 0 0 0 1.21 1.32l2.49-.7q1.27.62 2.78.63a6.5 6.5 0 1 0 0-13m-5.5 6.5a5.5 5.5 0 1 1 3 4.9l-.18-.09-2.86.8.97-2.53-.13-.21a5.5 5.5 0 0 1-.8-2.87M11.5 18a6.5 6.5 0 0 1-4.93-2.26 8 8 0 0 0 1.76.26 5.5 5.5 0 0 0 5.67.4l.18-.09 2.86.8-.97-2.53.13-.21a5.5 5.5 0 0 0-.16-5.98q-.02-.91-.24-1.76a6.5 6.5 0 0 1 1.38 8.04l.8 2.08a1 1 0 0 1-1.21 1.32l-2.49-.7q-1.28.61-2.78.63"/>',
    grid: '<path fill="currentColor" d="M4.25 14.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M4.25 8.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M4.25 3a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M10 3a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 10 3m5.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5"/>',
    wave: stroke('<path d="M4 8.5v3M7 6v8M10 3.5v13M13 6.5v7M16 8.5v3"/>'),
    chat: stroke('<path d="M4.5 4.5h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-3.5 2.5v-2.5h-1a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z"/>')
  };
  const glyph = (name, size = 20, cls) => svgGlyph(GLYPHS[name], size, cls);

  const TITLE = "Apollo Moon landing";
  const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
  const CHAT_LIST = ["Lowest performing store", "RFP for new market strategy", "Follow-up tasks for meeting", "FY23 budget summary", "Weather on upcoming trip", "Quick help with excel formula", "Vendor email response"];
  const CONVERT = [["Pages", "pages"], ["Word", "word"], ["PowerPoint", "ppt"], ["PDF", "pdf"], ["Infographic", "infographic"], ["Audio Overview", "audio"]];
  const INSIGHT_ICONS = ["icon-ruler.svg", "icon-weather-squalls.svg", "icon-rocket.svg"];

  /* The sample text carries dashes; the portfolio avoids them, so colons, commas, hyphens and "to" stand in. */
  const clean = text => String(text)
    .replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g, "$1 to $2")
    .replace(/\s+[\u2013\u2014]\s+/g, ": ")
    .replace(/([A-Za-z])\u2013([A-Za-z])/g, "$1-$2")
    .replace(/[\u2013\u2014]/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:])/g, "$1");
  const titleNodes = title => {
    const words = clean(title).split(" ");
    return [`${words.slice(0, -2).join(" ")} `, h("em", { text: words.slice(-2).join(" ") })];
  };

  const canvasI = scene(stage, { width: 1912, height: 1032, crop: { x: 630, y: 0, w: 880, h: 1032 } });
  canvasI.classList.add("rp-scene", "rp-b-app");
  const fitI = canvasI.parentElement;
  fitI.hidden = true;
  stage.prepend(bar);
  observer.observe(fitI);

  const scaleOf = () => (canvasI.getBoundingClientRect().width / 1912) || 1;

  let built = null;

  /* ---- The report page: the Apollo blocks restyled as one serif editorial column ---- */
  const buildDocument = blocks => {
    const doc = h("article", { class: "rp-d-doc", "aria-label": TITLE });
    const sources = [];
    let breaks = 0;
    let section = -1;
    let headings = 0;
    const para = (text, grey) => h("p", { class: `rp-d-p${grey ? " is-grey" : ""}`, text: clean(text) });
    const heading = (block) => {
      const sub = block.tsz === 28;
      const el = h(sub ? "h3" : "h2", { class: sub ? "rp-d-h3" : "rp-d-h2", id: `rp-d-h${headings++}`, text: clean(block.title) });
      if (!sub) section += 1;
      sources.push({ el, text: clean(block.title), sub, section: sub ? null : section });
      return el;
    };
    for (const block of blocks) {
      switch (block.t) {
        case "header":
          doc.append(h("h1", { class: "rp-d-title" }, ...titleNodes(block.title)), h("hr", { class: "rp-d-rule" }));
          break;
        case "st":
          if (block.title) doc.append(heading(block));
          doc.append(para(block.text, block.v === "b20g"));
          for (const text of block.more || []) if (!/^["\u201C]/.test(text)) doc.append(para(text, block.v === "b20g"));
          break;
        case "p":
          doc.append(para(block.text, block.v === "b20g"));
          break;
        case "brk":
          breaks += 1;
          doc.append(h("div", { class: "rp-d-divider" }, h("span", { class: "rp-d-num", text: block.num || String(breaks) }), h("span", { class: "rp-d-divider-line" }), block.label ? h("span", { class: "rp-d-kicker", text: clean(block.label) }) : null));
          break;
        case "quote":
          doc.append(h("blockquote", { class: "rp-d-quote" }, h("p", { class: "rp-d-quote-text", text: clean(block.text) }), h("footer", { class: "rp-d-quote-cite", text: clean(block.cite.replace(/^\s*[\u2013\u2014]\s*/, "")) })));
          break;
        case "arch":
          doc.append(h("div", { class: "rp-d-cards" }, ...block.items.map(item => h("article", { class: "rp-d-card" },
            h("span", { class: "rp-d-card-n", text: item.n }), h("h4", { class: "rp-d-card-t", text: clean(item.title) }), h("p", { class: "rp-d-card-d", text: clean(item.text) })))));
          break;
        case "tl": {
          const left = block.items.filter(item => item.side === "left");
          const right = block.items.filter(item => item.side === "right");
          const ordered = [];
          for (let i = 0; i < Math.max(left.length, right.length); i++) { if (left[i]) ordered.push(left[i]); if (right[i]) ordered.push(right[i]); }
          doc.append(h("ol", { class: "rp-d-tl", "aria-label": "Apollo mission timeline" }, ...ordered.map(item => h("li", { class: "rp-d-tl-item" },
            h("span", { class: "rp-d-tl-year", text: item.year }),
            h("div", { class: "rp-d-tl-body" }, h("span", { class: "rp-d-tl-date", text: item.date }), h("h4", { class: "rp-d-tl-title", text: clean(item.title) }), h("p", { class: "rp-d-tl-desc", text: clean(item.desc) }))))));
          break;
        }
        case "insights":
          doc.append(h("div", { class: "rp-d-cards" }, ...block.items.map((item, i) => h("article", { class: "rp-d-card" },
            h("img", { src: A(INSIGHT_ICONS[i]), alt: "", class: "rp-d-card-ico", width: 28, height: 28, draggable: "false" }), h("h4", { class: "rp-d-card-t", text: clean(item.title) }), h("p", { class: "rp-d-card-d", text: clean(item.text) })))));
          break;
        default:
      }
    }
    return { doc, sources };
  };

  const buildApp = () => {
    const blocks = window.RP_CONTENT.apolloOne;
    const { doc: reportDoc, sources } = buildDocument(blocks);
    const first = blocks.find(b => b.t === "st" && b.title);
    const header = blocks.find(b => b.t === "header");
    let opened = false;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    stage.addEventListener("wp-teardown", () => { timers.forEach(clearTimeout); timers.clear(); });

    /* ---- Navigation: the list in chat, the icon rail while reading ---- */
    const row = (t, rt, cls, icon, text, extra) => h("span", { class: `rp-b-nav-row ${cls || ""}`, style: `--t: ${t}px; --rt: ${rt}px` }, icon, text ? h("span", { class: "rp-b-nav-label", text }) : null, extra);
    const nav = h("div", { class: "rp-b-nav", "aria-hidden": "true" },
      row(12, 12, "rp-b-nav-mark", glyph("copilot", 24), null, h("span", { class: "rp-b-nav-grid" }, glyph("grid", 20))),
      row(49, 58, "", glyph("newchat", 20), "New Chat"),
      row(83, 94, "", glyph("search", 20), "Search"),
      row(117, 117, "rp-b-wide", glyph("library", 20), "Library"),
      row(151, 130, "", glyph("agents", 20), "Agents"),
      row(188, 188, "rp-b-wide rp-b-nav-sub", glyph("planet", 20), "Researcher"),
      row(228, 228, "rp-b-wide", glyph("folder", 20), "Projects"),
      row(268, 268, "rp-b-wide", glyph("chats", 20), "Chats"),
      ...CHAT_LIST.map((text, i) => row(310 + i * 38, 310 + i * 38, "rp-b-wide rp-b-nav-chat", null, text)),
      h("span", { class: "rp-b-nav-user" }, im("nav-avatar.png", "rp-b-avatar", 28), h("span", { class: "rp-b-nav-who" }, h("b", { text: "Andi Lane" }), "Premium")));

    /* ---- Convert to: pill row used at the end of the chat reply and at the end of the report ---- */
    const convertRow = () => {
      const notYet = name => { if (stage.classList.contains("is-demo")) return; toast(stage, "Not part of this prototype"); live.textContent = `${name}: Not part of this prototype`; };
      const scroller = h("div", { class: "rp-b-convert-scroll" }, ...CONVERT.map(([name, icon]) => {
        const button = h("button", { class: "rp-b-pill", type: "button", "data-name": name }, glyph(icon, 20), name);
        button.addEventListener("click", () => notYet(name));
        return button;
      }));
      const step = dir => h("button", { class: "rp-b-step", type: "button", "aria-label": dir < 0 ? "Scroll formats left" : "Scroll formats right" }, glyph(dir < 0 ? "arrowLeft" : "arrowRight", 18));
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
      return h("section", { class: "rp-b-convert", "aria-label": "Convert to" }, h("h3", { class: "rp-b-convert-title", text: "Convert to" }), h("div", { class: "rp-b-convert-row" }, left, scroller, right));
    };
    const docEnd = convertRow();
    docEnd.classList.add("rp-b-convert--doc");
    reportDoc.append(docEnd);

    /* ---- Chat ---- */
    const chatHead = h("div", { class: "rp-b-chat-head", "aria-hidden": "true" },
      h("span", { class: "rp-b-chat-title" }, glyph("planet", 20), h("b", { text: TITLE }), h("span", { class: "rp-b-auto" }, "Auto", glyph("chevron", 14))),
      h("span", { class: "rp-b-float rp-b-chat-actions" }, im("shield-check.svg", "", 20), glyph("chat", 20), glyph("more", 20)));

    const tip = h("span", { class: "rp-b-tip", text: "Expand view" });
    const card = h("button", { class: "rp-b-card", type: "button", "aria-label": "Expand view: The Apollo Moon Landings" },
      h("span", { class: "rp-b-card-page", "aria-hidden": "true" },
        h("span", { class: "rp-b-pv-title" }, ...titleNodes(header.title)),
        h("span", { class: "rp-b-pv-rule" }),
        h("span", { class: "rp-b-pv-h", text: clean(first.title) }),
        h("span", { class: "rp-b-pv-p", text: clean(first.text) })),
      h("span", { class: "rp-b-card-tools", "aria-hidden": "true" }, h("span", { class: "rp-b-tool" }, glyph("expand", 20), tip), h("span", { class: "rp-b-tool" }, glyph("more", 20))),
      h("span", { class: "rp-b-card-chip", "aria-hidden": "true" }, im("planet.svg", "", 24), "Apollo Moon Landings"));
    card.addEventListener("pointerenter", () => card.classList.add("is-hover"));
    card.addEventListener("pointerleave", () => card.classList.remove("is-hover"));

    const footer = h("div", { class: "rp-b-reply-foot", "aria-hidden": "true" },
      h("span", { class: "rp-b-foot-btns" }, ...["copy.svg", "like.svg", "dislike.svg", "more.svg"].map(file => h("span", { class: "rp-b-foot-btn" }, im(file, "", 20)))),
      h("span", { class: "rp-b-foot-div" }),
      h("span", { class: "rp-b-sources" }, h("span", { class: "rp-b-sources-stack" }, im("src-avatar.png", "rp-b-src-avatar", 22), h("span", { class: "rp-b-src-chip" }, im("src-word.svg", "", 14)), h("span", { class: "rp-b-src-chip" }, im("src-excel.svg", "", 14))), "Sources"));

    const thread = h("div", { class: "rp-b-thread", role: "log", "aria-label": "Chat", tabindex: "0" },
      h("div", { class: "rp-b-col" },
        h("div", { class: "rp-b-user" }, h("p", { class: "rp-b-user-bubble", text: "Go ahead" })),
        h("p", { class: "rp-b-intro", text: "I am creating the research plan to include a comprehensive analysis of the Apollo Moon landing, examining its technological, political, and societal dimensions, along with key factors that shaped its development and impact." }),
        h("p", { class: "rp-b-reasoning", text: "Reasoning completed in 15 min \u00B7 32 citations \u00B7 120 sources" }),
        card, convertRow(), footer));

    const composer = h("div", { class: "rp-b-composer", "aria-hidden": "true" },
      h("div", { class: "rp-b-compose-row" },
        im("add.svg", "rp-b-plus", 24),
        h("span", { class: "rp-b-input" }, h("span", { class: "rp-b-placeholder", text: "Message Researcher" }), im("mic.svg", "", 20)),
        h("span", { class: "rp-b-wave" }, glyph("wave", 20))),
      h("p", { class: "rp-b-disclaimer", text: "AI-generated content may be incorrect" }));

    const chat = h("div", { class: "rp-b-chat" }, chatHead, thread, composer);

    /* ---- Reading page: floating header pills, contents card and the report ---- */
    const statusChip = h("p", { class: "rp-b-status", role: "status", "aria-live": "polite", hidden: true });
    const showStatus = text => {
      statusChip.textContent = text;
      statusChip.hidden = false;
      live.textContent = text;
      later(() => { statusChip.hidden = true; }, 4200);
    };

    const back = h("button", { class: "rp-b-icon rp-b-back", type: "button", "aria-label": "Back to chat" }, glyph("arrowLeft", 20));
    const hdrLeft = h("div", { class: "rp-b-float rp-b-hdr-left" }, back, glyph("planet", 20, "rp-b-hdr-glyph"), h("h2", { class: "rp-b-hdr-title", text: TITLE }));

    const exportBtn = h("button", { class: "rp-b-icon rp-b-export", type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": "Export" }, im("arrow-export.svg", "", 20));
    const menuStatus = h("p", { class: "rp-b-menu-status", role: "status", "aria-live": "polite" });
    const EXPORTS = [["word", "Word", "word"], ["pdf", "PDF", "pdf"], ["pptx", "Powerpoint", "ppt"], ["html", "Download HTML", "download"]];
    const menuItems = EXPORTS.map(([key, name, icon]) => h("button", { class: "rp-b-menu-item", type: "button", role: "menuitem", tabindex: "-1", "data-key": key }, h("span", { class: "rp-b-menu-ico" }, glyph(icon, 20)), h("span", { text: name })));
    const menu = h("div", { class: "rp-b-menu", role: "menu", "aria-label": "Export", hidden: true }, ...menuItems, menuStatus);
    const sourcesBtn = h("button", { class: "rp-b-sources-btn", type: "button" }, "Sources");
    const shield = h("span", { class: "rp-b-icon rp-b-static", role: "img", "aria-label": "Protected content" }, im("shield-check.svg", "", 20));
    const hdrRight = h("div", { class: "rp-b-float rp-b-hdr-right" }, shield, h("div", { class: "rp-b-menu-wrap" }, exportBtn, menu), sourcesBtn);

    const scroll = h("div", { class: "rp-b-scroll", tabindex: "0", role: "region", "aria-label": "Report" }, h("div", { class: "rp-b-page" }, reportDoc));

    /* ---- Contents card built from the report's own headings ---- */
    const entries = sources.map(s => ({ ...s, id: s.el.id }));
    const tocList = h("ul", { class: "rp-b-toc-list" });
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
      const link = h("button", { class: "rp-b-toc-link", type: "button", title: entry.text, "data-section": entry.sub ? null : String(entry.section) }, entry.text);
      link.addEventListener("click", () => { setActive(entry.id); jump(entry); });
      linkEls.set(entry.id, link);
      tocList.append(h("li", { class: `rp-b-toc-item${entry.sub ? " is-sub" : ""}` }, link));
    });
    const toc = h("nav", { class: "rp-b-toc", id: "rp-b-toc", "aria-label": "Table of contents" }, tocList);
    const tocToggle = h("button", { class: "rp-b-toc-toggle", type: "button", "aria-expanded": "true", "aria-controls": "rp-b-toc", "aria-label": "Hide table of contents" }, im("text-bullet-list.svg", "", 20));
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

    const note = h("p", { class: "rp-b-note", "aria-hidden": "true", text: "AI-generated content may be incorrect" });
    const inner = h("div", { class: "rp-b-panel-inner" }, scroll, h("div", { class: "rp-b-fade", "aria-hidden": "true" }), note, tocToggle, toc, hdrLeft, hdrRight, statusChip);
    const panel = h("section", { class: "rp-b-panel", hidden: true, "aria-label": `${TITLE}, report` }, inner);
    const main = h("div", { class: "rp-b-main" }, chat);
    const area = h("div", { class: "rp-b-area" }, nav, main, panel);
    canvasI.append(area);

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

    const collectDocCss = async () => {
      const rules = [];
      for (const sheet of document.styleSheets) {
        let list;
        try { list = sheet.cssRules; } catch { continue; }
        for (const rule of list) {
          if (rule.type === CSSRule.FONT_FACE_RULE) {
            const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "").trim();
            if (family !== "Selawik" && family !== "RP Serif") continue;
            let text = rule.cssText;
            const match = text.match(/url\(["']?([^"')]+)["']?\)/);
            if (match) text = text.replace(match[0], `url("${await toDataUrl(new URL(match[1], sheet.href || location.href).href)}")`);
            rules.push(text);
          } else if (sheet.href && sheet.href.includes("piece-report.css") && (/\.rp-d-/.test(rule.cssText) || /^\.rp-scene\b/.test(rule.cssText))) {
            rules.push(rule.cssText);
          }
        }
      }
      return rules.join("\n");
    };
    const downloadDoc = async () => {
      const clone = reportDoc.cloneNode(true);
      for (const image of clone.querySelectorAll("img")) image.setAttribute("src", await toDataUrl(new URL(image.getAttribute("src"), location.href).href));
      clone.querySelector(".rp-b-convert")?.remove();
      const css = await collectDocCss();
      const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${clean(header.title).replace(/</g, "&lt;")}</title>\n<style>\nbody{margin:0;background:#fff}\n.rp-scene{border-radius:0;padding:24px;overflow:visible}\n${css}\n</style>\n</head>\n<body>\n<main class="rp-scene">\n${clone.outerHTML}\n</main>\n</body>\n</html>\n`;
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const link = h("a", { href: url, download: "apollo-moon-landings.html" });
      document.body.append(link);
      link.click();
      link.remove();
      later(() => URL.revokeObjectURL(url), 4000);
    };
    menuItems.forEach((item, i) => item.addEventListener("click", async () => {
      const [key, name] = EXPORTS[i];
      if (key !== "html") {
        menuStatus.textContent = `${name}: Not part of this prototype`;
        return;
      }
      closeMenu(true);
      try {
        await downloadDoc();
        toast(stage, "Report downloaded as HTML");
        live.textContent = "Report downloaded as HTML";
      } catch {
        toast(stage, "Could not export the report");
      }
    }));
    sourcesBtn.addEventListener("click", () => showStatus("Sources: Not part of this prototype"));
    const onPointerDown = event => {
      if (opened && !menu.hidden && !event.target.closest(".rp-b-menu-wrap")) closeMenu(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("wp-teardown", () => document.removeEventListener("pointerdown", onPointerDown));

    /* ---- Open and close: FLIP from the card ---- */
    const flip = s => {
      const a = card.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      return { sx: a.width / b.width, sy: a.height / b.height, dx: (a.left - b.left) / s, dy: (a.top - b.top) / s, ok: b.width > 0 };
    };
    const open = () => {
      if (opened) return;
      opened = true;
      area.classList.add("is-reading");
      panel.hidden = false;
      scroll.scrollTop = 0;
      const f = flip(scaleOf());
      if (!reducedMotion() && f.ok) {
        panel.animate([
          { transform: `translate(${f.dx}px, ${f.dy}px) scale(${f.sx}, ${f.sy})`, borderRadius: `${28 / f.sx}px / ${28 / f.sy}px` },
          { transform: "none", borderRadius: "0px" }
        ], { duration: 320, easing: EASE });
        inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 320, easing: "linear" });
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
        if (animate) card.focus({ preventScroll: true });
      };
      if (animate && !reducedMotion()) {
        const f = flip(scaleOf());
        inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "linear", fill: "forwards" });
        const motion = panel.animate([
          { transform: "none", borderRadius: "0px" },
          { transform: `translate(${f.dx}px, ${f.dy}px) scale(${f.sx}, ${f.sy})`, borderRadius: `${28 / f.sx}px / ${28 / f.sy}px` }
        ], { duration: 280, easing: EASE, fill: "forwards" });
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
  const enter = el => el?.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
  const leave = el => el?.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
  await d.say("Reports land in the chat as a preview card", 900);
  const card = d.el(".rp-b-card");
  await d.move(card, 700);
  enter(card);
  await d.wait(1400);
  leave(card);
  await d.say("Expand view opens the report beside the icon rail");
  await d.click(".rp-b-card");
  await d.wait(1500);
  await d.say("The report reads like a designed document");
  await d.scroll(".rp-b-scroll", 900, 1800);
  await d.wait(500);
  await d.say("The contents card follows where you are");
  await d.scroll(".rp-b-scroll", 2400, 1800);
  await d.wait(500);
  await d.say("Select a heading to jump to that section");
  await d.click('.rp-b-toc-link[data-section="3"]');
  await d.wait(1500);
  await d.say("Export and sources sit in the top right pill");
  await d.click(".rp-b-export");
  await d.wait(1400);
  await d.click(".rp-b-export");
  await d.wait(300);
  await d.say("Back to the chat, then convert the report");
  await d.click(".rp-b-back");
  await d.wait(1000);
  const thread = d.el(".rp-b-thread");
  await d.scroll(thread, thread.scrollHeight, 1200);
  await d.wait(400);
  await d.click('.rp-b-thread .rp-b-pill[data-name="PDF"]');
  await d.wait(1200);
});
