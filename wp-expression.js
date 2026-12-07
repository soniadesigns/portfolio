/* Visual expression in People Profiles: the Teams window (Me-Control), the Me menu, the profile Editor (General and Appearance) and the Teams profile card, as designed in the Final concept file, with a working editor. */
WP.register("expression", (stage, { h, scene }) => {
  const A = file => `assets/expression/${file}`;
  const NS = "http://www.w3.org/2000/svg";

  const PATHS = {
    send: ["0 0 20 20", "M2.18412 2.11244C2.33657 1.98818 2.54771 1.96483 2.72363 2.05279L17.7236 9.55279C17.893 9.63749 18 9.81062 18 10C18 10.1894 17.893 10.3625 17.7236 10.4472L2.72363 17.9472C2.54771 18.0352 2.33657 18.0118 2.18412 17.8876C2.03167 17.7633 1.96623 17.5612 2.0169 17.3712L3.98255 10L2.0169 2.62884C1.96623 2.4388 2.03167 2.2367 2.18412 2.11244ZM4.88416 10.5L3.26911 16.5564L16.382 10L3.26911 3.44357L4.88416 9.5H11.5C11.7762 9.5 12 9.72386 12 10C12 10.2761 11.7762 10.5 11.5 10.5H4.88416Z"],
    mail: ["0 0 20 20", "M15.5 4C16.8807 4 18 5.11929 18 6.5V14.5C18 15.8807 16.8807 17 15.5 17H4.5C3.11929 17 2 15.8807 2 14.5V6.5C2 5.11929 3.11929 4 4.5 4H15.5ZM17 7.961L10.2535 11.931C10.1231 12.0077 9.96661 12.0205 9.82751 11.9693L9.74649 11.931L3 7.963V14.5C3 15.3284 3.67157 16 4.5 16H15.5C16.3284 16 17 15.3284 17 14.5V7.961ZM15.5 5H4.5C3.67157 5 3 5.67157 3 6.5V6.802L10 10.9199L17 6.801V6.5C17 5.67157 16.3284 5 15.5 5Z"],
    chat: ["0 0 20 20", "M10 2C14.4183 2 18 5.58172 18 10C18 14.4183 14.4183 18 10 18C8.72679 18 7.49591 17.7018 6.38669 17.1393L6.266 17.075L2.62109 17.9851C2.31127 18.0625 2.02622 17.8369 2.00131 17.5438L2.00114 17.4624L2.01493 17.3787L2.925 13.735L2.86169 13.6153C2.4066 12.7186 2.12433 11.7422 2.03275 10.7283L2.00738 10.3463L2 10C2 5.58172 5.58172 2 10 2ZM10 3C6.13401 3 3 6.13401 3 10C3 11.217 3.31054 12.3878 3.89352 13.4249C3.94046 13.5084 3.9621 13.603 3.95692 13.6973L3.94274 13.7912L3.187 16.812L6.21104 16.0583C6.27294 16.0429 6.33662 16.0396 6.39873 16.0479L6.4903 16.0691L6.57701 16.1075C7.61362 16.6898 8.7837 17 10 17C13.866 17 17 13.866 17 10C17 6.13401 13.866 3 10 3ZM10.5 11C10.7761 11 11 11.2239 11 11.5C11 11.7455 10.8231 11.9496 10.5899 11.9919L10.5 12H7.5C7.22386 12 7 11.7761 7 11.5C7 11.2545 7.17688 11.0504 7.41012 11.0081L7.5 11H10.5ZM12.5 8C12.7761 8 13 8.22386 13 8.5C13 8.74546 12.8231 8.94961 12.5899 8.99194L12.5 9H7.5C7.22386 9 7 8.77614 7 8.5C7 8.25454 7.17688 8.05039 7.41012 8.00806L7.5 8H12.5Z"],
    video: ["0 0 20 20", "M4.5 4C3.11929 4 2 5.11929 2 6.5V13.5C2 14.8807 3.11929 16 4.5 16H11.5C12.8807 16 14 14.8807 14 13.5V12.5L16.4 14.3C17.0592 14.7944 18 14.324 18 13.5V6.49998C18 5.67594 17.0592 5.20556 16.4 5.69998L14 7.49998V6.5C14 5.11929 12.8807 4 11.5 4H4.5ZM14 8.74998L17 6.49998V13.5L14 11.25V8.74998ZM13 6.5V13.5C13 14.3284 12.3284 15 11.5 15H4.5C3.67157 15 3 14.3284 3 13.5V6.5C3 5.67157 3.67157 5 4.5 5H11.5C12.3284 5 13 5.67157 13 6.5Z"],
    call: ["0 0 20 20", "M6.98726 2.06583L6.27056 2.28186C4.96704 2.67478 4.00964 3.78795 3.81618 5.13559C3.5192 7.20432 4.18343 9.62236 5.78388 12.3944C7.38097 15.1606 9.13886 16.9432 11.0741 17.723C12.3437 18.2346 13.795 17.9591 14.7888 17.0179L15.3316 16.5039C16.0591 15.8149 16.1645 14.694 15.5783 13.8815L14.2217 12.0013C13.846 11.4807 13.1807 11.2568 12.5667 11.4445L10.516 12.0715L10.463 12.0819C10.2368 12.1149 9.7156 11.6259 9.06547 10.4998C8.38532 9.32175 8.24436 8.63292 8.43214 8.45535L9.47549 7.48242C10.2574 6.75326 10.4884 5.60722 10.0501 4.63206L9.38861 3.16069C8.97672 2.24445 7.94908 1.77591 6.98726 2.06583ZM8.47653 3.57071L9.13799 5.04209C9.40083 5.62676 9.26232 6.31388 8.79349 6.75107L7.74759 7.72639C7.0785 8.35912 7.30012 9.44212 8.19944 10.9998C9.04565 12.4655 9.81764 13.1898 10.6471 13.0642L10.7715 13.0376L12.8591 12.4008C13.0637 12.3383 13.2855 12.4129 13.4107 12.5864L14.7673 14.4666C15.0605 14.8728 15.0078 15.4333 14.644 15.7778L14.1012 16.2918C13.3913 16.9641 12.3547 17.1609 11.4478 16.7955C9.74976 16.1112 8.14495 14.4839 6.64991 11.8944C5.15181 9.29963 4.54551 7.09248 4.80603 5.27769C4.94422 4.31509 5.62807 3.51997 6.55916 3.23931L7.27586 3.02328C7.75677 2.87832 8.27059 3.11259 8.47653 3.57071Z"],
    speaker: ["0 0 24 24", "M15 4.24999C15 3.17137 13.7255 2.59913 12.9195 3.31581L8.42794 7.30908C8.29065 7.43114 8.11333 7.49857 7.92961 7.49857H4.25C3.00736 7.49857 2 8.50593 2 9.74857V14.2465C2 15.4891 3.00736 16.4965 4.25 16.4965H7.92956C8.11329 16.4965 8.29063 16.5639 8.42793 16.686L12.9194 20.6797C13.7255 21.3965 15 20.8242 15 19.7456V4.24999ZM9.4246 8.43009L13.5 4.80677V19.1888L9.42465 15.565C9.01275 15.1988 8.48074 14.9965 7.92956 14.9965H4.25C3.83579 14.9965 3.5 14.6607 3.5 14.2465V9.74857C3.5 9.33436 3.83579 8.99857 4.25 8.99857H7.92961C8.48075 8.99857 9.01272 8.79629 9.4246 8.43009ZM18.9916 5.89731C19.3244 5.65078 19.7941 5.72075 20.0407 6.05361C21.2717 7.71569 22 9.77388 22 12C22 14.2261 21.2717 16.2843 20.0407 17.9464C19.7941 18.2793 19.3244 18.3492 18.9916 18.1027C18.6587 17.8562 18.5888 17.3865 18.8353 17.0536C19.8815 15.6411 20.5 13.8938 20.5 12C20.5 10.1062 19.8815 8.35895 18.8353 6.9464C18.5888 6.61354 18.6587 6.14385 18.9916 5.89731ZM17.143 8.36931C17.5072 8.17212 17.9624 8.30756 18.1596 8.67182C18.6958 9.66243 19 10.7968 19 12C19 13.2032 18.6958 14.3375 18.1596 15.3281C17.9624 15.6924 17.5072 15.8279 17.143 15.6307C16.7787 15.4335 16.6432 14.9783 16.8404 14.6141C17.2609 13.8373 17.5 12.9477 17.5 12C17.5 11.0523 17.2609 10.1627 16.8404 9.38592C16.6432 9.02165 16.7787 8.5665 17.143 8.36931Z"]
  };
  const icon = (name, size) => {
    const [viewBox, d] = PATHS[name];
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", viewBox);
    el.setAttribute("width", size);
    el.setAttribute("height", size);
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    el.innerHTML = `<path d="${d}" fill="currentColor"/>`;
    return el;
  };
  const presence = () => {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "0 0 16 16");
    el.setAttribute("width", 16);
    el.setAttribute("height", 16);
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<circle cx="8" cy="8" r="7.5" fill="#54B054" stroke="#fff"/><path d="M4.9 8.2 7 10.2 11.1 6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>';
    return el;
  };
  const pic = (file, cls, width, height) => h("img", { src: A(file), alt: "", class: cls, width, height, draggable: "false" });

  /* ---------- Design data ---------- */
  const SWATCHES = [
    ["#D69CA5", "Dark red"], ["#EEACB2", "Cranberry"], ["#F1BBBC", "Red"], ["#FFE1D8", "Light orange"], ["#FFDDB3", "Peach"], ["#F9E2AE", "Marigold"],
    ["#ECDFA5", "Gold"], ["#E0CEA2", "Brass"], ["#DDC3B0", "Brown"], ["#9AD29A", "Dark green"], ["#9BD9DB", "Teal"], ["#A9D3F2", "Blue"],
    ["#9ABFDC", "Royal blue"], ["#A3B2E8", "Navy"], ["#C8D1FA", "Cornflower"], ["#C6B1DE", "Purple"], ["#D9A7E0", "Orchid"], ["#E6BFED", "Light orchid"]
  ];
  const DESIGNED_INK = { "#FFE1D8": "#DD3F04" };
  const ARTS = [
    { src: "art-642d8.webp", w: 705, h: 863, cx: 0.22, cy: 0.7, rot: 163.54, name: "Background image 1", thumb: "thumb1.webp" },
    { src: "art-efd73.webp", w: 616, h: 898, cx: 0.687, cy: 0.118, name: "Background image 2", thumb: "thumb2.webp" },
    { src: "art-58f91.webp", w: 676, h: 899, cx: 0.72, cy: 0.78, name: "Background image 3", thumb: "thumb3.webp" },
    { src: "art-58f91.webp", w: 676, h: 899, cx: 0.47, cy: 0.16, name: "Background image 4", thumb: "thumb4.webp" },
    { src: "art-kat.webp", w: 705, h: 863, kat: true, name: "Background image 5", thumb: "thumb5.webp" }
  ];
  const STYLES = [
    { key: "bold", name: "Bold", tile: "ts-bold.svg", w: 90, h: 52 },
    { key: "italic", name: "Italic", tile: "ts-italic.svg", w: 89, h: 51 },
    { key: "lower", name: "Lowercase", tile: "ts-lower.svg", w: 89, h: 51 },
    { key: "outline", name: "Outline", tile: "ts-outline.svg", w: 89, h: 51 },
    { key: "upper", name: "Uppercase", tile: "ts-upper.svg", w: 89, h: 51 }
  ];
  const PRONOUN_EXAMPLES = ["They/Them", "She/Her", "He/Him"];
  const PERSON = { first: "Kathrin", last: "Larsson", title: "Principal Designer", dept: "Research and Development", place: "Oslo, Norway" };
  const LAYOUT = { ev: { w: 800, h: 226, scale: 2.05 }, pv: { w: 528, h: 247, scale: 1.15 } };
  /* Image fill transforms of the design's own background art, per layout (Figma imageTransform). */
  const KAT_TRANSFORM = {
    ev: [[-0.5543807148933411, -0.21810825169086456, 0.5578734278678894], [-0.5611857771873474, 0.14379046857357025, 0.12735338509082794]],
    pv: [[-0.7071068286895752, 0.33078667521476746, 0.2192288339138031], [-0.5776480436325073, -0.27022549510002136, 0.7524823546409607]]
  };
  const cropMatrix = (T, boxW, boxH, imgW, imgH) => {
    const [[a, b, c], [d, e, f]] = T;
    const m11 = a / boxW, m12 = b / boxH, m21 = d / boxW, m22 = e / boxH;
    const det = m11 * m22 - m12 * m21;
    const i11 = m22 / det, i12 = -m12 / det, i21 = -m21 / det, i22 = m11 / det;
    return `matrix(${i11 / imgW}, ${i21 / imgW}, ${i12 / imgH}, ${i22 / imgH}, ${-(i11 * c + i12 * f)}, ${-(i21 * c + i22 * f)})`;
  };
  const DEFAULT = { swatch: 3, art: 4, style: 0, pronouns: "They/Them" };

  /* ---------- Colour ---------- */
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const luminance = hex => {
    const [r, g, b] = rgb(hex).map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const hue = hex => {
    const [r, g, b] = rgb(hex).map(v => v / 255);
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    if (!d) return 0;
    const raw = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (raw * 60 + 360) % 360;
  };
  const fromHsl = (hDeg, s, l) => {
    const k = n => (n + hDeg / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return `#${[f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
  };
  const inkCache = new Map();
  /* The design pairs each background with a deep tone of the same hue. Where the design only draws one pairing, the tone is derived from the hue and darkened until it reads at 4.5:1. */
  const inkFor = bg => {
    if (DESIGNED_INK[bg]) return DESIGNED_INK[bg];
    if (!inkCache.has(bg)) {
      let ink = "#242424";
      for (let l = 0.36; l >= 0.1; l -= 0.01) {
        const candidate = fromHsl(hue(bg), 0.75, l);
        if (contrast(candidate, bg) >= 4.5 && contrast(candidate, "#ffffff") >= 4.5) { ink = candidate; break; }
      }
      inkCache.set(bg, ink);
    }
    return inkCache.get(bg);
  };

  /* ---------- Scene ---------- */
  const canvas = scene(stage, { width: 1440, height: 980, crop: { x: 300, y: 20, w: 1140, h: 940 } });
  canvas.classList.add("ve-scene");
  const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });

  let saved = { ...DEFAULT };
  let draft = null;
  let layer = null; // "menu" | "editor" | "profile"
  let editorTab = "general";
  let promptOpen = false;

  /* ---------- Card (profile header) ---------- */
  const buildCard = kind => {
    const ev = kind === "ev";
    const art = h("img", { class: "ve-art", alt: "", draggable: "false" });
    const portrait = h("div", { class: "ve-portrait" }, pic("portrait.webp", "", 1100, 807));
    const badge = h("span", { class: "ve-badge" });
    const title = h("span", { class: "ve-line", text: PERSON.title });
    const name = ev
      ? h("h3", { class: "ve-name" }, `${PERSON.first} ${PERSON.last}`)
      : h("h3", { class: "ve-name" }, h("span", { text: PERSON.first }), h("span", { text: PERSON.last }));
    const rows = ev
      ? [
          h("div", { class: "ve-namerow" }, name, h("span", { class: "ve-speaker" }, icon("speaker", 24))),
          h("div", { class: "ve-row" }, badge, title, h("span", { class: "ve-line", "aria-hidden": "true", text: "•" }), h("span", { class: "ve-line", text: PERSON.dept })),
          h("div", { class: "ve-row" }, presence(), h("span", { class: "ve-line", text: "Available" }), h("span", { class: "ve-line", "aria-hidden": "true", text: "•" }), h("span", { class: "ve-line", text: PERSON.place }))
        ]
      : [name, h("div", { class: "ve-stack" }, h("div", { class: "ve-row" }, badge, title), h("span", { class: "ve-line", text: PERSON.place }))];
    const info = h("div", { class: "ve-info" }, h("div", { class: "ve-place" }), h("div", { class: "ve-col" }, h("div", { class: "ve-who" }, ...rows)));
    const root = h("div", { class: `ve-card ve-card--${kind}` }, h("div", { class: "ve-art-box", "aria-hidden": "true" }, art));
    let closeButton = null;
    if (ev) {
      closeButton = h("button", { class: "ve-dismiss", type: "button", "aria-label": "Close profile card" }, pic("icons/dismiss.svg", "", 16, 16));
      const tabs = ["About", "Contact", "Organization", "LinkedIn"].map((label, i) => h("button", { class: `ve-tab${i ? "" : " is-current"}`, type: "button", "aria-disabled": i ? "true" : null, "aria-current": i ? null : "true", tabindex: i ? "-1" : null }, h("span", { text: label })));
      const actions = h("div", { class: "ve-actions" },
        h("div", { class: "ve-quick" }, h("span", { text: "Send a quick message" }), h("span", { class: "ve-quick-icon" }, icon("send", 20))),
        h("div", { class: "ve-buttons" }, ...["mail", "chat", "video", "call"].map(n => h("span", { class: "ve-action" }, icon(n, 20)))));
      info.querySelector(".ve-col").append(actions);
      root.append(h("nav", { class: "ve-nav", "aria-label": "Profile sections" }, ...tabs, closeButton), info, portrait);
    } else {
      root.append(info, portrait);
    }
    const update = model => {
      const [bg] = SWATCHES[model.swatch];
      const ink = inkFor(bg);
      root.style.setProperty("--ve-bg", bg);
      root.style.setProperty("--ve-ink", ink);
      root.style.setProperty("--ve-edge", `${ink}26`);
      for (const s of STYLES) root.classList.toggle(`ve-ts-${s.key}`, STYLES[model.style] === s);
      badge.textContent = model.pronouns;
      badge.hidden = !model.pronouns;
      const spec = ARTS[model.art];
      const box = LAYOUT[kind];
      let place;
      if (spec.kat) place = { left: 0, top: 0, width: spec.w, height: spec.h, transform: cropMatrix(KAT_TRANSFORM[kind], box.w, box.h, spec.w, spec.h), transformOrigin: "0 0" };
      else {
        const width = spec.w * box.scale;
        const height = spec.h * box.scale;
        place = { left: box.w * 0.3 - spec.cx * width, top: box.h * 0.5 - spec.cy * height, width, height, transform: spec.rot ? `rotate(${spec.rot}deg)` : "", transformOrigin: `${spec.cx * 100}% ${spec.cy * 100}%` };
      }
      art.src = A(spec.src);
      Object.assign(art.style, { left: `${place.left}px`, top: `${place.top}px`, width: `${place.width}px`, height: `${place.height}px`, transform: place.transform, transformOrigin: place.transformOrigin || "50% 50%" });
    };
    return { el: root, update, closeButton };
  };

  /* ---------- Teams window ---------- */
  const shell = h("img", { class: "ve-shell", src: A("shell.webp"), alt: "Microsoft Teams window with a chat open and a profile card in the conversation", width: 1440, height: 980, draggable: "false" });
  const scrim = h("div", { class: "ve-scrim", "aria-hidden": "true", hidden: true });
  const meButton = h("button", { class: "ve-me", type: "button", "aria-label": "Me control: your profile and account", "aria-haspopup": "dialog", "aria-expanded": "false" });
  const layerHost = h("div", { class: "ve-layers" });

  /* ---------- Me menu ---------- */
  const menuItem = (text, chevron = true) => h("button", { class: "ve-menu-item", type: "button", "aria-disabled": "true", tabindex: "-1" }, h("span", { text }), chevron ? pic("icons/chevron.svg", "", 20, 20) : null);
  const buildMenu = () => {
    const editButton = h("button", { class: "ve-menu-edit", type: "button", "aria-label": "Edit your profile" }, pic("icons/edit.svg", "", 16, 16));
    const openCard = h("button", { class: "ve-menu-who", type: "button", "aria-label": "Open your profile card" },
      h("span", { class: "ve-menu-avatar" }, pic("me-avatar.png", "", 48, 48), h("span", { class: "ve-menu-presence" }, pic("icons/presence-me.svg", "", 16, 16))),
      h("span", { class: "ve-menu-text" }, h("strong", { text: "Kat Larsson" }), h("span", { text: "katlarsson@contonso.com" }), h("span", { text: "View account" })));
    const menu = h("div", { class: "ve-menu", role: "dialog", "aria-label": "Me control" },
      h("div", { class: "ve-menu-top" },
        h("strong", { class: "ve-menu-org", text: "Contoso" }),
        h("span", { class: "ve-menu-out", text: "Sign out" }),
        h("div", { class: "ve-menu-profile" }, openCard, editButton),
        h("div", { class: "ve-menu-section" }, h("div", { class: "ve-menu-stack" }, menuItem("Available"), menuItem("Set status message")), h("div", { class: "ve-menu-rule" }))),
      h("div", { class: "ve-menu-add" }, h("span", { class: "ve-menu-plus" }, pic("icons/add-bg.svg", "ve-menu-plus-bg", 32, 32), pic("icons/person-add.svg", "ve-menu-plus-icon", 20, 20)), h("span", { text: "Add another account" })));
    editButton.addEventListener("click", () => openEditor());
    openCard.addEventListener("click", () => openProfile());
    return { el: menu, focus: editButton };
  };

  /* ---------- Editor ---------- */
  const radioGroup = (container, count, getIndex, choose) => {
    container.addEventListener("keydown", event => {
      const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      let next = null;
      if (delta) next = (getIndex() + delta + count) % count;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = count - 1;
      if (next === null) return;
      event.preventDefault();
      choose(next);
      container.children[next].focus();
    });
  };

  const buildEditor = () => {
    const preview = buildCard("pv");
    const sections = {};
    const tabIcons = {};
    const status = text => { live.textContent = text; };

    const refresh = () => {
      preview.update(draft);
      swatchButtons.forEach((button, i) => { button.setAttribute("aria-checked", String(i === draft.swatch)); button.tabIndex = i === draft.swatch ? 0 : -1; });
      artButtons.forEach((button, i) => { button.setAttribute("aria-checked", String(i === draft.art)); button.tabIndex = i === draft.art ? 0 : -1; });
      styleButtons.forEach((button, i) => { button.setAttribute("aria-checked", String(i === draft.style)); button.tabIndex = i === draft.style ? 0 : -1; });
      if (pronounInput.value !== draft.pronouns) pronounInput.value = draft.pronouns;
    };

    /* Appearance */
    const swatchRow = h("div", { class: "ve-swatches", role: "radiogroup", "aria-label": "Background color" });
    const swatchButtons = SWATCHES.map(([hex, label], i) => {
      const button = h("button", { class: "ve-swatch", type: "button", role: "radio", "aria-label": label }, h("span", { class: "ve-swatch-dot" }));
      button.style.setProperty("--ve-swatch", hex);
      button.addEventListener("click", () => { draft.swatch = i; refresh(); status(`Background color: ${label}. Preview updated.`); });
      swatchRow.append(button);
      return button;
    });
    radioGroup(swatchRow, SWATCHES.length, () => draft.swatch, i => { draft.swatch = i; refresh(); status(`Background color: ${SWATCHES[i][1]}. Preview updated.`); });

    const artRow = h("div", { class: "ve-arts", role: "radiogroup", "aria-label": "Background image" });
    const artButtons = ARTS.map((art, i) => {
      const button = h("button", { class: "ve-art-option", type: "button", role: "radio", "aria-label": art.name }, pic(art.thumb, "", 88, 50));
      button.addEventListener("click", () => { draft.art = i; refresh(); status(`${art.name}. Preview updated.`); });
      artRow.append(button);
      return button;
    });
    radioGroup(artRow, ARTS.length, () => draft.art, i => { draft.art = i; refresh(); status(`${ARTS[i].name}. Preview updated.`); });

    const styleRow = h("div", { class: "ve-styles", role: "radiogroup", "aria-label": "Text style" });
    const styleButtons = STYLES.map((style, i) => {
      const button = h("button", { class: "ve-style", type: "button", role: "radio", "aria-label": style.name }, pic(`icons/${style.tile}`, "", style.w, style.h));
      button.addEventListener("click", () => { draft.style = i; refresh(); status(`Text style: ${style.name}. Preview updated.`); });
      styleRow.append(button);
      return button;
    });
    radioGroup(styleRow, STYLES.length, () => draft.style, i => { draft.style = i; refresh(); status(`Text style: ${STYLES[i].name}. Preview updated.`); });

    const promptInput = h("input", { class: "ve-prompt-input", type: "text", placeholder: "Describe the image you want to generate", "aria-label": "Describe the image you want to generate", autocomplete: "off", maxlength: "200" });
    const promptField = h("div", { class: "ve-prompt", hidden: true }, promptInput, h("span", { class: "ve-prompt-icon" }, pic("icons/sparkle.svg", "", 20, 20)));
    promptInput.addEventListener("keydown", event => {
      if (event.key === "Enter" && promptInput.value.trim()) { event.preventDefault(); status("Background generation is not part of this prototype."); }
    });
    const generate = h("button", { class: "ve-generate", type: "button", "aria-expanded": "false" }, pic("icons/sparkle.svg", "", 20, 20), h("span", { text: "Generate background" }));

    const heading = text => h("h4", { class: "ve-sub", text });
    const divider = () => h("div", { class: "ve-divider" }, h("span"));
    sections.appearance = h("div", { class: "ve-panel ve-panel--appearance" },
      h("div", { class: "ve-group" }, heading("Profile preview"), preview.el),
      divider(),
      h("div", { class: "ve-group" }, heading("Background color"), swatchRow),
      divider(),
      h("div", { class: "ve-group" }, h("div", { class: "ve-split" }, heading("Background image"), generate), artRow, promptField),
      divider(),
      h("div", { class: "ve-group" }, heading("Text style"), styleRow));

    generate.addEventListener("click", () => {
      promptOpen = !promptOpen;
      promptField.hidden = !promptOpen;
      generate.setAttribute("aria-expanded", String(promptOpen));
      dialog.classList.toggle("is-tall", promptOpen);
      if (promptOpen) promptInput.focus({ preventScroll: true });
    });

    /* General */
    const pronounInput = h("input", { class: "ve-input", type: "text", placeholder: "Enter your pronouns or select from examples", "aria-label": "Pronouns", maxlength: "20", autocomplete: "off" });
    pronounInput.addEventListener("input", () => { draft.pronouns = pronounInput.value.trim(); preview.update(draft); });
    const chips = PRONOUN_EXAMPLES.map(value => {
      const chip = h("button", { class: "ve-chip", type: "button", text: value });
      chip.addEventListener("click", () => { draft.pronouns = value; refresh(); status(`Pronouns: ${value}. Preview updated.`); });
      return chip;
    });
    const visual = (file, label) => h("div", { class: "ve-visual" }, h("span", { class: "ve-visual-pic" }, pic(file, "", 126, 122)), h("span", { class: "ve-visual-label", text: label }));
    sections.general = h("div", { class: "ve-panel ve-panel--general" },
      h("div", { class: "ve-static", "aria-hidden": "true", inert: true },
        h("div", { class: "ve-block" },
          h("h4", { class: "ve-sub ve-sub--plain", text: "Visuals" }),
          h("p", { class: "ve-copy", text: "Upload a picture, create a short video, or generate an avatar for your profile." }),
          h("div", { class: "ve-visuals" }, visual("vis-picture.webp", "Picture"), visual("vis-video.webp", "Video"), visual("vis-avatar.webp", "Avatar"))),
        divider(),
        h("div", { class: "ve-block" },
          h("h4", { class: "ve-sub ve-sub--plain", text: "Name pronunciation" }),
          h("p", { class: "ve-copy ve-copy--soft", text: "Record and add an audio clip of your name. " }),
          h("div", { class: "ve-record" }, h("span", { class: "ve-mic" }, pic("icons/mic.svg", "", 24, 24)), h("p", {}, "Select to start recording up to 10 seconds. ", h("br"), "Make sure you’re in a quiet environment."), h("span", { class: "ve-link ve-link--plain", text: "Audio settings" })))),
      divider(),
      h("div", { class: "ve-block" },
        h("h4", { class: "ve-sub ve-sub--plain", text: "Pronouns" }),
        h("p", { class: "ve-copy" }, "Include pronouns in your profile info to let others know how to refer to you. Your pronouns are available to people at your work or school when they use Microsoft 365. ", pic("icons/info.svg", "ve-infoicon", 23, 23)),
        h("div", { class: "ve-pron" }, pronounInput, h("div", { class: "ve-examples" }, h("span", { class: "ve-examples-label", text: "Examples:" }), h("div", { class: "ve-chips" }, ...chips), h("span", { class: "ve-link", "aria-hidden": "true", text: "Learn more" })))));

    /* Chrome */
    const navItem = (key, label, iconOff, iconOn) => {
      const img = pic(`icons/${iconOff}`, "", 20, 20);
      tabIcons[key] = { img, off: iconOff, on: iconOn };
      const enabled = key === "general" || key === "appearance";
      const button = h("button", { class: "ve-navitem", type: "button", role: "tab", "data-tab": key, "aria-disabled": enabled ? null : "true", tabindex: enabled ? null : "-1" }, img, h("span", { text: label }), h("i", { class: "ve-bar" }));
      if (enabled) button.addEventListener("click", () => switchTab(key));
      return button;
    };
    const nav = h("div", { class: "ve-nav-list", role: "tablist", "aria-orientation": "vertical", "aria-label": "Edit your profile" },
      navItem("general", "General", "calendar-a.svg", "calendar-g.svg"),
      navItem("appearance", "Appearance", "color-g.svg", "color-a.svg"),
      navItem("about", "About", "person.svg"),
      navItem("contact", "Contact", "contact.svg"),
      navItem("privacy", "Privacy", "lock.svg"));
    nav.addEventListener("keydown", event => {
      if (event.target.closest(".ve-navitem[aria-disabled]")) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        switchTab(editorTab === "general" ? "appearance" : "general");
        nav.querySelector(`[data-tab="${editorTab}"]`).focus();
      }
    });

    const body = h("div", { class: "ve-body", tabindex: "-1" }, nav, h("div", { class: "ve-content", role: "tabpanel" }, sections.general, sections.appearance));
    const discard = h("button", { class: "ve-btn", type: "button", text: "Discard" });
    const saveButton = h("button", { class: "ve-btn ve-btn--primary", type: "button", text: "Save" });
    const dialog = h("div", { class: "ve-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "ve-editor-title" },
      h("header", { class: "ve-head" }, h("span", { class: "ve-head-avatar" }, pic("avatar.webp", "", 720, 480)), h("h3", { id: "ve-editor-title", text: "Edit your profile" })),
      body,
      h("footer", { class: "ve-foot" }, discard, saveButton));

    const switchTab = key => {
      editorTab = key;
      dialog.dataset.tab = key;
      sections.general.hidden = key !== "general";
      sections.appearance.hidden = key !== "appearance";
      for (const [name, entry] of Object.entries(tabIcons)) {
        const button = nav.querySelector(`[data-tab="${name}"]`);
        const active = name === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", String(active));
        button.tabIndex = active ? 0 : (button.hasAttribute("aria-disabled") ? -1 : 0);
        if (entry.on) entry.img.src = A(`icons/${active ? entry.on : entry.off}`);
      }
      body.querySelector(".ve-content").setAttribute("aria-label", key === "general" ? "General" : "Appearance");
    };

    discard.addEventListener("click", () => closeEditor(false));
    saveButton.addEventListener("click", () => closeEditor(true));
    dialog.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeEditor(false); }
      if (event.key === "Tab") trapFocus(dialog, event);
    });

    refresh();
    switchTab(editorTab);
    return { el: dialog, focus: () => nav.querySelector(`[data-tab="${editorTab}"]`) };
  };

  /* ---------- Profile card in Teams ---------- */
  const buildProfile = () => {
    const card = buildCard("ev");
    card.update(saved);
    const body = h("div", { class: "ve-ev-body", tabindex: "0", role: "region", "aria-label": "Profile details" }, pic("evbody.webp", "", 800, 772));
    body.firstChild.alt = "Availability today, About, Viva topics, Achievements and Interests for Kathrin Larsson";
    const wrap = h("div", { class: "ve-profile", role: "dialog", "aria-modal": "true", "aria-label": `Profile card for ${PERSON.first} ${PERSON.last}` }, card.el, body);
    card.closeButton.addEventListener("click", () => closeProfile());
    wrap.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeProfile(); }
      if (event.key === "Tab") trapFocus(wrap, event);
    });
    return { el: wrap, focus: card.closeButton };
  };

  /* ---------- Layer control ---------- */
  const trapFocus = (root, event) => {
    const items = [...root.querySelectorAll("button:not([aria-disabled]):not([disabled]), input, [tabindex='0']")].filter(el => !el.closest("[hidden]") && !el.closest("[inert]"));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  let current = null;
  const show = (name, built, focus) => {
    hideLayer();
    layer = name;
    current = built;
    layerHost.append(built.el);
    scrim.hidden = name === "menu";
    meButton.setAttribute("aria-expanded", String(name === "menu"));
    canvas.classList.toggle("is-open", Boolean(name));
    (focus || built.focus)?.focus?.({ preventScroll: true });
  };
  function hideLayer() {
    current?.el.remove();
    current = null;
    layer = null;
    scrim.hidden = true;
    meButton.setAttribute("aria-expanded", "false");
    canvas.classList.remove("is-open");
  }
  const toWindow = () => { hideLayer(); meButton.focus({ preventScroll: true }); };

  function openMenu() {
    const menu = buildMenu();
    show("menu", menu);
    menu.el.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); toWindow(); }
      if (event.key === "Tab") trapFocus(menu.el, event);
    });
  }
  function openEditor() {
    draft = { ...saved };
    editorTab = "general";
    promptOpen = false;
    const editor = buildEditor();
    show("editor", editor, editor.focus());
    live.textContent = "Edit your profile opened. General. Select Appearance to change how your profile card looks.";
  }
  function openProfile() {
    show("profile", buildProfile());
  }
  function closeProfile() { toWindow(); }
  function closeEditor(commit) {
    if (commit) {
      saved = { ...draft };
      draft = null;
      live.textContent = "Saved. Your profile card now shows your new look.";
      openProfile();
    } else {
      draft = null;
      live.textContent = "Changes discarded.";
      toWindow();
    }
  }

  meButton.addEventListener("click", () => (layer === "menu" ? toWindow() : openMenu()));
  scrim.addEventListener("click", () => { if (layer === "profile") closeProfile(); });
  document.addEventListener("click", outside);
  function outside(event) {
    if (layer === "menu" && !current.el.contains(event.target) && !meButton.contains(event.target) && canvas.contains(event.target)) toWindow();
  }
  stage.addEventListener("wp-teardown", () => document.removeEventListener("click", outside));

  canvas.append(shell, meButton, scrim, layerHost, live);
});

WP.registerDemo("expression", async d => {
  await d.say("Select your profile picture in Teams", 900);
  await d.click(".ve-me");
  await d.wait(1100);
  await d.say("The Me menu has a pencil to edit your profile");
  await d.click(".ve-menu-edit");
  await d.wait(1400);
  await d.say("Open Appearance to shape your profile card");
  await d.click('[data-tab="appearance"]');
  await d.wait(1300);
  await d.say("Pick a background color, the preview updates");
  await d.click(".ve-swatch:nth-child(12)");
  await d.wait(1200);
  await d.click(".ve-swatch:nth-child(15)");
  await d.wait(1300);
  await d.say("Choose a background image");
  await d.click(".ve-art-option:nth-child(3)");
  await d.wait(1500);
  await d.say("Choose a text style");
  await d.click(".ve-style:nth-child(5)");
  await d.wait(1200);
  await d.click(".ve-style:nth-child(2)");
  await d.wait(1500);
  await d.say("Select Save to keep the new look");
  await d.click(".ve-btn--primary");
  await d.wait(1600);
  await d.say("Your profile card in Teams now shows it");
  await d.scroll(".ve-ev-body", 330, 1500);
  await d.wait(900);
  await d.scroll(".ve-ev-body", 0, 1000);
  await d.wait(1600);
  await d.say("");
});
