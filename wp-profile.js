/* Profile Editor: the Teams Me-control, "Edit your profile" dialog and profile card as designed (Phase 1 Teams), with working editing, validation and save. */
WP.register("profile", (stage, { h, scene, reducedMotion }) => {
  const A = file => `assets/profile/${file}`;
  const img = (file, cls, width, height = width) => h("img", { src: A(file), alt: "", class: cls, width, height, draggable: "false" });

  const canvas = scene(stage, { width: 1440, height: 810, crop: { x: 320, y: 43, w: 800, h: 725 } });
  canvas.classList.add("pf-scene");

  /* ---------- Sample data (from the design) ---------- */
  const PHOTO = A("photo-200.png");
  const PHOTO_ORIGINAL = A("photo-900.png");
  const BIO = "Kat is a dedicated and passionate professional who is committed to making a positive impact on people's lives. Her expertise in user research and user-centric design make her a valuable asset to any team focused on creating products that truly meet users' needs.\n\nWith her strong work ethic and attention to detail, Kat consistently delivers high-quality results that exceed expectations. Her ability to understand and empathize with users allows her to design solutions that are both effective and user-friendly.";
  const BIO_PLACEHOLDER = "Use this space to share anything you'd like your colleagues to know about you. For example, accomplishments, areas of expertise, working style, or hobbies.";
  const DISPLAY_NAME = "Kathrin Larsson";
  const WORK_EMAIL = "katlarsson@example.com";
  const WORK_PHONE = "+1 (234) 8712 3429";

  const seed = () => ({
    picture: { kind: "photo", src: PHOTO, original: PHOTO_ORIGINAL, view: { z: 0.3125, cx: 376, cy: 216.5 } },
    preferredName: "Kat Larsson",
    preferredTitle: "Senior financial consultant",
    emails: ["kathrinlarsson@outlook.com"],
    phones: ["+1 (234) 8712 3429"],
    address: "Oslo, Norway",
    company: "Contoso",
    jobTitle: "User Researcher",
    department: "Product Development",
    alias: "katlars",
    birthday: "May 9",
    bio: BIO,
    skills: ["User Research", "Team Building", "UX Design"],
    hobbies: ["Running", "Dogs", "Cooking", "Hiking", "Tennis", "Gardening"],
    projects: ["Self Expression", "Co-pilot", "People App"],
    education: [{ school: "Norwegian University of Science and Technology (NTNU)", degree: "Master of Science - MSc", field: "Human Computer Interaction" }]
  });

  /* The profile card keeps its designed values until a related field is saved. */
  const card = { workEmail: "katlarsson@contonso.com", email: "kat@example.com", mobile: "+1 (425) 888-8888", workPhone: "+1 452 321 456", address: "Oslo, Norway", company: "Contoso", title: "Designer", department: "Research & Development" };

  let saved = seed();
  let draft = null;
  let section = "general";
  let menuOpen = false;
  let cardOpen = false;
  let editorOpen = false;
  let pictureView = false;
  let pic = null;
  const urls = new Set();

  const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });
  const say = text => { live.textContent = ""; requestAnimationFrame(() => { live.textContent = text; }); };
  const track = url => { urls.add(url); return url; };

  const clone = value => JSON.parse(JSON.stringify(value));
  const isDirty = () => JSON.stringify(draft) !== JSON.stringify(saved);
  const initialsOf = () => DISPLAY_NAME.split(" ").map(part => part[0]).join("");

  /* ---------- Avatar ---------- */
  const avatarEl = (size, picture, badge = null) => {
    const wrap = h("span", { class: "pf-avatar", style: { width: `${size}px`, height: `${size}px` } });
    const face = picture.kind === "photo"
      ? h("img", { class: "pf-avatar-face", src: picture.src, alt: "", width: size, height: size, draggable: "false" })
      : h("span", { class: "pf-avatar-face pf-avatar-initials", style: { fontSize: `${Math.round(size * 0.292)}px` }, text: initialsOf() });
    if (badge === "cut") face.classList.add("is-cut");
    wrap.append(face);
    if (badge === "cut") wrap.append(img("presence-16.svg", "pf-badge pf-badge--16", 16));
    if (badge === "ring") wrap.append(img("card-presencebadge.svg", "pf-badge pf-badge--28", 28));
    return wrap;
  };

  /* ---------- Background window and entry point ---------- */
  const shell = h("img", { class: "pf-shell", src: A("teams-window.png"), alt: "Microsoft Teams chat with Marie Beaudouin", width: 1440, height: 810, draggable: "false" });
  const scrim = h("div", { class: "pf-scrim", "aria-hidden": "true" });
  const topAvatar = h("button", { class: "pf-top", type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": "Profile and account menu" });
  const launch = h("button", { class: "pf-launch", type: "button", "aria-haspopup": "menu", "aria-expanded": "false" }, h("span", { class: "pf-launch-avatar" }), h("span", { text: "Open profile menu" }));
  const refreshTop = () => {
    topAvatar.textContent = "";
    if (saved.picture.kind !== "photo" || saved.picture.src !== PHOTO) topAvatar.append(h("span", { class: "pf-top-cover" }, avatarEl(28, saved.picture), img("presence-16.svg", "pf-top-badge", 10)));
    const small = launch.querySelector(".pf-launch-avatar");
    small.textContent = "";
    small.append(avatarEl(28, saved.picture));
  };

  /* ---------- Me-control menu ---------- */
  const menuItem = label => h("button", { class: "pf-menu-item", type: "button", role: "menuitem", "aria-disabled": "true" }, h("span", { text: label }), img("menu-chevron.svg", "", 20));
  const menu = h("div", { class: "pf-menu", role: "menu", "aria-label": "Profile and account", hidden: true });
  const renderMenu = () => {
    menu.textContent = "";
    const editButton = h("button", { class: "pf-menu-edit", type: "button", role: "menuitem", "aria-label": "Edit profile" }, img("menu-edit.svg", "", 20));
    editButton.addEventListener("click", () => openEditor("menu"));
    const viewRow = h("button", { class: "pf-menu-view", type: "button", role: "menuitem", "aria-label": `${saved.preferredName}, katlarsson@contonso.com, View account` },
      avatarEl(48, saved.picture, "cut"),
      h("span", { class: "pf-menu-text" }, h("strong", { text: saved.preferredName }), h("span", { text: "katlarsson@contonso.com" }), h("span", { text: "View account" })));
    viewRow.addEventListener("click", () => openCard());
    menu.append(
      h("div", { class: "pf-menu-top" },
        h("strong", { class: "pf-menu-org", text: "Contoso" }),
        h("button", { class: "pf-menu-signout", type: "button", role: "menuitem", "aria-disabled": "true", text: "Sign out" }),
        viewRow, editButton,
        h("div", { class: "pf-menu-items" }, menuItem("Available"), menuItem("Set status message"))),
      h("div", { class: "pf-menu-more" },
        h("div", { class: "pf-menu-account" },
          h("span", { class: "pf-avatar", style: { width: "48px", height: "48px" } }, h("span", { class: "pf-avatar-face pf-avatar-initials pf-avatar-cornflower is-cut", style: { fontSize: "14px" }, text: "KL" }), img("presence-16.svg", "pf-badge pf-badge--16", 16)),
          h("span", { class: "pf-menu-text pf-menu-text--second" }, h("strong", { text: "Kat Larsson" }), h("span", { text: "kat@example.com" }))),
        h("button", { class: "pf-menu-add", type: "button", role: "menuitem", "aria-disabled": "true" }, h("span", { class: "pf-menu-add-icon" }, img("menu-add.svg", "", 17)), h("span", { text: "Add another account" }))));
  };

  const menuItems = () => [...menu.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])')];
  const entryButton = () => (getComputedStyle(launch).display !== "none" ? launch : topAvatar);
  const setMenu = open => {
    menuOpen = open;
    menu.hidden = !open;
    for (const trigger of [topAvatar, launch]) trigger.setAttribute("aria-expanded", String(open));
    if (open) { renderMenu(); menuItems()[0]?.focus({ preventScroll: true }); }
  };
  const closeMenu = (returnFocus = true) => {
    if (!menuOpen) return;
    setMenu(false);
    if (returnFocus) entryButton().focus({ preventScroll: true });
  };
  for (const trigger of [topAvatar, launch]) trigger.addEventListener("click", () => (menuOpen ? closeMenu() : setMenu(true)));

  const onDocumentPointer = event => {
    if (menuOpen && !menu.contains(event.target) && !topAvatar.contains(event.target) && !launch.contains(event.target)) closeMenu(false);
  };
  document.addEventListener("pointerdown", onDocumentPointer, true);

  /* ---------- Profile card ---------- */
  const cardRoot = h("div", { class: "pf-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "pf-card-name", hidden: true });
  const link = text => h("span", { class: "pf-link", text });
  const cell = (icon, label, value, isLink = true) => h("div", { class: "pf-cell" }, img(icon, "pf-cell-icon", 20), h("div", {}, h("span", { class: "pf-cell-label", text: label }), isLink && value !== "-" ? link(value) : h("span", { class: "pf-cell-value", text: value })));
  const sectionHead = text => h("div", { class: "pf-section" }, h("h4", { text }));
  const job = (logo, role, company, dates) => h("div", { class: "pf-job" }, img(logo, "pf-logo", 40), h("div", {}, h("p", { class: "pf-job-role", text: role }), h("p", { class: "pf-job-co", text: company }), h("p", { class: "pf-job-dates", text: dates })));
  const cardTabs = [{ key: "overview", label: "Overview" }, { key: "contact", label: "Contact" }, { key: "organization", label: "Organization" }, { key: "linkedin", label: "LinkedIn" }];
  let cardBody = null;
  let cardTabButtons = new Map();

  const setCardTab = key => {
    for (const [name, tab] of cardTabButtons) {
      if (name === key) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    }
  };

  const renderCard = () => {
    cardRoot.textContent = "";
    cardTabButtons = new Map();
    const tabNav = h("nav", { class: "pf-tabs", "aria-label": "Profile sections" });
    for (const tab of cardTabs) {
      const tabButton = h("button", { class: "pf-tab", type: "button", "data-t": tab.label }, h("span", { text: tab.label }));
      tabButton.addEventListener("click", () => {
        const target = tab.key === "overview" ? 0 : cardBody.querySelector(`[data-section="${tab.key}"]`).offsetTop - 12;
        cardBody.scrollTo({ top: target, behavior: reducedMotion() ? "auto" : "smooth" });
        setCardTab(tab.key);
      });
      cardTabButtons.set(tab.key, tabButton);
      tabNav.append(tabButton);
    }
    const update = h("button", { class: "pf-update", type: "button" }, img("card-edit.svg", "", 20), h("span", { text: "Update your profile" }));
    update.addEventListener("click", () => openEditor("card"));
    const iconButton = file => h("span", { class: "pf-iconbtn", "aria-hidden": "true" }, img(file, "", 20));
    const close = h("button", { class: "pf-card-close", type: "button", "aria-label": "Close profile card" }, img("card-dismiss.svg", "", 16));
    close.addEventListener("click", () => closeCard());

    const head = h("header", { class: "pf-card-head" },
      h("div", { class: "pf-card-avatar" }, avatarEl(96, saved.picture, "ring")),
      h("div", { class: "pf-who" },
        h("div", { class: "pf-name" }, h("h3", { id: "pf-card-name", text: DISPLAY_NAME }), h("span", { class: "pf-iconbtn pf-iconbtn--mic", "aria-hidden": "true" }, img("card-mic.svg", "", 24))),
        h("div", { class: "pf-title" }, h("span", { class: "pf-pron", text: "They/Them" }), h("span", { text: `${card.title} • ${card.department}` })),
        h("div", { class: "pf-actions" }, update, iconButton("card-chat.svg"), iconButton("card-organization.svg"), iconButton("card-video.svg"), iconButton("card-call.svg"), iconButton("card-linkedin.svg"))),
      close, tabNav);

    const availability = h("section", { class: "pf-avail", "data-section": "overview" },
      h("div", { class: "pf-avail-top" },
        img("card-icon.svg", "pf-avail-icon", 16),
        h("div", {}, h("p", { class: "pf-strong", text: "Available • Free until 6:00 PM" }), h("p", { text: "Work hours 5:00 PM - 2:00 AM" })),
        h("span", { class: "pf-office" }, img("card-building.svg", "", 20), "In the office")),
      h("div", { class: "pf-avail-time" }, img("card-clock.svg", "pf-avail-icon", 20), h("p", {}, h("span", { class: "pf-strong", text: "5:30 AM" }), " - Your time zone is 9 hours ahead")));
    const contact = h("section", { class: "pf-block", "data-section": "contact" },
      sectionHead("Contact"),
      h("div", { class: "pf-grid" },
        cell("card-mail.svg", "Work email", card.workEmail),
        cell("card-mail.svg", "Email", card.email),
        cell("card-call1.svg", "Mobile", card.mobile),
        cell("card-call1.svg", "Work phone", card.workPhone),
        cell("card-location.svg", "Business Address", card.address),
        cell("card-building1.svg", "Company", card.company, false)),
      h("p", { class: "pf-more" }, link("Show more contact information")));
    const org = h("section", { class: "pf-block pf-block--ruled", "data-section": "organization" },
      sectionHead("Reports to"),
      h("div", { class: "pf-person" }, img("person-babak.png", "pf-person-photo", 40), h("div", {}, h("p", { class: "pf-person-name", text: "Babak Shammas" }), h("p", { class: "pf-person-role", text: "Design Director" }))),
      h("p", { class: "pf-more" }, link("Show organization")));
    const linkedin = h("section", { class: "pf-block pf-block--ruled", "data-section": "linkedin" },
      sectionHead("LinkedIn"),
      h("p", { class: "pf-exp", text: "Experience" }),
      job("job-contoso.png", "Senior Marketer", "Contoso", "Mar 2020 - Present"),
      job("job-relecloud.png", "Marketing Specialist", "Relecloud", "Nov 2017 - Feb 2020"),
      h("p", { class: "pf-more" }, link("Show more from LinkedIn")));

    cardBody = h("div", { class: "pf-card-body", tabindex: "0", role: "region", "aria-label": "Profile details" }, availability, contact, org, linkedin);
    cardBody.addEventListener("scroll", () => {
      let current = "overview";
      for (const tab of cardTabs.slice(1)) if (cardBody.scrollTop >= cardBody.querySelector(`[data-section="${tab.key}"]`).offsetTop - 80) current = tab.key;
      if (cardBody.scrollTop + cardBody.clientHeight >= cardBody.scrollHeight - 2) current = "linkedin";
      setCardTab(current);
    }, { passive: true });
    cardRoot.append(head, cardBody);
    setCardTab("overview");
  };

  function openCard() {
    if (cardOpen) return;
    closeMenu(false);
    cardOpen = true;
    renderCard();
    cardRoot.hidden = false;
    scrim.classList.add("is-on");
    cardRoot.querySelector(".pf-update").focus({ preventScroll: true });
  }
  function closeCard(returnFocus = true) {
    if (!cardOpen) return;
    cardOpen = false;
    cardRoot.hidden = true;
    if (!editorOpen) scrim.classList.remove("is-on");
    if (returnFocus) entryButton().focus({ preventScroll: true });
  }

  /* ---------- Editor dialog: shared bits ---------- */
  const dialog = h("div", { class: "pf-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "pf-title", hidden: true });
  let panels = new Map();
  let navButtons = new Map();
  let fields = [];
  let mainView = null;
  let picView = null;
  let unsavedBar = null;
  let headAvatar = null;
  let discardButton = null;

  const button = (label, cls, onClick, extra = {}) => {
    const el = h("button", { class: `pf-btn ${cls}`, type: "button", ...extra }, h("span", { text: label }));
    if (onClick) el.addEventListener("click", onClick);
    return el;
  };

  const NAV = [
    { key: "general", label: "General", icon: "settings" },
    { key: "about", label: "About", icon: "person" },
    { key: "contact", label: "Contact", icon: "contact" },
    { key: "privacy", label: "Data and privacy", icon: "shield" },
    { key: "visibility", label: "Visibility", icon: "eye" }
  ];

  /* ---------- Validation ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const rules = {
    email: value => (!value || EMAIL.test(value) ? "" : "Enter a valid email address, for example name@example.com."),
    phone: value => {
      if (!value) return "";
      const digits = value.replace(/\D/g, "");
      return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15 ? "" : "Enter a valid phone number, for example +1 (425) 555-0100.";
    },
    required: label => value => (value.trim() ? "" : `${label} can't be empty.`),
    max: (label, limit) => value => (value.length <= limit ? "" : `${label} can be up to ${limit} characters.`),
    alias: value => (!value.trim() ? "Alias can't be empty." : /^[A-Za-z0-9._-]+$/.test(value.trim()) ? "" : "Alias can only use letters, numbers, periods, hyphens and underscores."),
    birthday: value => {
      if (!value.trim()) return "";
      const match = value.trim().match(/^([A-Za-z]+)\s+(\d{1,2})$/);
      const word = match ? match[1].toLowerCase() : "";
      const month = match ? MONTHS.findIndex(name => name === word || name.slice(0, 3) === word) : -1;
      return match && month >= 0 && +match[2] >= 1 && +match[2] <= DAYS[month] ? "" : "Enter a month and day, for example May 9.";
    }
  };
  const chain = (...checks) => value => { for (const check of checks) { const message = check(value); if (message) return message; } return ""; };

  /* Tooltip for the details the organisation controls. */
  const tip = h("div", { class: "pf-tip", id: "pf-tip", role: "tooltip", hidden: true },
    "This info may be provided by your IT or human resources department and can\u2019t be edited. Visit (", h("span", { class: "pf-tip-link", text: "HR Web" }), ")");
  const attachTip = (box, input) => {
    const show = () => {
      const host = dialog.getBoundingClientRect();
      const rect = box.getBoundingClientRect();
      const scale = host.width / 800;
      tip.hidden = false;
      tip.style.left = `${(rect.left - host.left) / scale + 105}px`;
      tip.style.top = `${(rect.top - host.top) / scale - tip.offsetHeight - 6}px`;
    };
    const hide = () => { tip.hidden = true; };
    box.addEventListener("pointerenter", show);
    box.addEventListener("pointerleave", () => { if (document.activeElement !== input) hide(); });
    input.addEventListener("focus", show);
    input.addEventListener("blur", hide);
  };

  const autosize = input => { input.style.height = "auto"; input.style.height = `${Math.max(input.scrollHeight + 2, 72)}px`; };

  /* A labelled input bound to the draft, with inline validation. */
  const field = ({ label, get, set, check = () => "", placeholder = "", locked = false, editIcon = false, info = false, multiline = false, section: owner, inputMode, group }) => {
    const id = `pf-f-${fields.length}-${Math.random().toString(36).slice(2, 6)}`;
    const errorId = `${id}-e`;
    const input = h(multiline ? "textarea" : "input", { id, class: "pf-control", placeholder, "aria-describedby": errorId, inputmode: inputMode, spellcheck: multiline ? "true" : "false", autocomplete: "off" });
    if (!multiline) input.type = "text";
    input.value = get();
    const error = h("p", { class: "pf-error", id: errorId });
    const box = h("div", { class: `pf-input${locked ? " is-locked" : ""}${multiline ? " pf-input--multi" : ""}` }, input);
    const item = { id, input, owner, group, touched: false };
    item.validate = () => {
      const message = check(input.value);
      error.textContent = message;
      box.classList.toggle("is-invalid", Boolean(message));
      if (message) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      return !message;
    };
    if (locked) {
      input.readOnly = true;
      input.setAttribute("aria-describedby", `${errorId} pf-tip`);
      box.append(img("lock.svg", "pf-icon-end", 20));
      attachTip(box, input);
    } else {
      input.addEventListener("input", () => {
        set(input.value);
        if (multiline) autosize(input);
        if (item.touched) item.validate();
      });
      input.addEventListener("blur", () => { item.touched = true; item.validate(); });
      if (editIcon) {
        input.readOnly = true;
        const pencil = h("button", { class: "pf-icon-btn", type: "button", "aria-label": `Edit ${label.toLowerCase()}` }, img("pencil.svg", "", 20));
        pencil.addEventListener("click", () => { input.readOnly = false; box.classList.add("is-editing"); pencil.hidden = true; input.focus({ preventScroll: true }); });
        box.append(pencil);
        box.classList.add("is-edit");
      }
    }
    const labelRow = h("div", { class: "pf-label-row" }, h("label", { class: "pf-label", for: id, text: label }));
    if (info) labelRow.append(h("span", { class: "pf-info", "aria-hidden": "true" }, img("info.svg", "", 16)));
    item.el = h("div", { class: "pf-field", "data-field": label }, labelRow, box, error);
    item.focus = () => {
      const pencil = box.querySelector(".pf-icon-btn");
      if (input.readOnly && pencil && !pencil.hidden) pencil.click(); else input.focus({ preventScroll: true });
    };
    fields.push(item);
    if (multiline) requestAnimationFrame(() => autosize(input));
    return item;
  };
  const dropFields = name => { fields = fields.filter(item => item.group !== name); };

  const heading = (text, description) => h("div", { class: "pf-head-block" }, h("h3", { class: "pf-h", text }), description ? h("p", { class: "pf-sub", text: description }) : null);
  const divider = () => h("div", { class: "pf-divider", "aria-hidden": "true" });
  const addLink = (text, onClick) => {
    const el = h("button", { class: "pf-add", type: "button" }, img("add.svg", "", 20), h("span", { text }));
    el.addEventListener("click", onClick);
    return el;
  };

  /* ---------- Panels ---------- */
  const buildGeneral = () => {
    const panel = h("section", { class: "pf-panel pf-panel--general", id: "pf-panel-general", role: "tabpanel", "aria-labelledby": "pf-tab-general" });
    const picture = h("div", { class: "pf-picture" });
    panel.renderPicture = () => {
      picture.textContent = "";
      const edit = h("button", { class: "pf-edit-picture", type: "button", "aria-label": "Edit picture" }, img("edit-picture.svg", "", 36));
      edit.addEventListener("click", () => openPicture());
      const label = h("button", { class: "pf-picture-label", type: "button" }, h("span", { text: "Picture" }));
      label.addEventListener("click", () => openPicture());
      picture.append(h("div", { class: "pf-picture-face" }, avatarEl(120, draft.picture), edit), label);
    };
    panel.renderPicture();
    const display = field({ label: "Display name", get: () => DISPLAY_NAME, set: () => {}, locked: true, info: true, section: "general" });
    const preferredName = field({ label: "Preferred full name", get: () => draft.preferredName, set: v => { draft.preferredName = v; }, check: chain(rules.required("Preferred full name"), rules.max("Preferred full name", 64)), editIcon: true, section: "general" });
    const preferredTitle = field({ label: "Preferred job title", get: () => draft.preferredTitle, set: v => { draft.preferredTitle = v; }, check: rules.max("Preferred job title", 64), editIcon: true, section: "general" });
    panel.append(
      h("div", { class: "pf-visuals" }, heading("Visuals", "Upload a picture, create a short video, or generate an avatar for your profile."), picture),
      divider(),
      h("div", { class: "pf-group" }, display.el),
      h("div", { class: "pf-group" }, heading("External display name & title"), preferredName.el, preferredTitle.el));
    return panel;
  };

  const buildTags = (key, title, placeholder, description) => {
    const wrap = h("div", { class: "pf-tagblock" });
    const message = h("p", { class: "pf-error pf-error--tags", id: `pf-tags-${key}-e` });
    const box = h("div", { class: "pf-tags" });
    const input = h("input", { class: "pf-tag-input", type: "text", "aria-label": title, "aria-describedby": message.id, autocomplete: "off" });
    const fail = text => { message.textContent = text; box.classList.add("is-invalid"); return false; };
    const paint = () => {
      box.textContent = "";
      draft[key].forEach((tag, index) => {
        const remove = h("button", { class: "pf-tag-remove", type: "button", "aria-label": `Remove ${tag}` }, img("tag-dismiss.svg", "", 20));
        remove.addEventListener("click", () => {
          draft[key].splice(index, 1);
          paint();
          say(`${tag} removed.`);
          input.focus({ preventScroll: true });
        });
        box.append(h("span", { class: "pf-tag" }, h("span", { class: "pf-tag-text", text: tag }), remove));
      });
      input.placeholder = draft[key].length ? "" : placeholder;
      box.append(input);
    };
    const add = () => {
      const value = input.value.trim().replace(/[,;]+$/, "").trim();
      if (!value) { input.value = ""; message.textContent = ""; box.classList.remove("is-invalid"); return true; }
      if (value.length > 40) return fail(`${title} entries can be up to 40 characters.`);
      if (draft[key].some(tag => tag.toLowerCase() === value.toLowerCase())) return fail(`${value} is already added.`);
      if (draft[key].length >= 20) return fail("You can add up to 20 entries.");
      draft[key].push(value);
      input.value = "";
      message.textContent = "";
      box.classList.remove("is-invalid");
      paint();
      say(`${value} added.`);
      input.focus({ preventScroll: true });
      return true;
    };
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === ",") { event.preventDefault(); add(); }
      else if (event.key === "Backspace" && !input.value && draft[key].length) {
        const removed = draft[key].pop();
        paint();
        say(`${removed} removed.`);
        input.focus({ preventScroll: true });
      }
    });
    input.addEventListener("input", () => { if (message.textContent) { message.textContent = ""; box.classList.remove("is-invalid"); } });
    input.addEventListener("blur", () => { if (input.value.trim()) add(); });
    box.addEventListener("click", event => { if (event.target === box) input.focus({ preventScroll: true }); });
    paint();
    wrap.append(heading(title, description), box, message);
    fields.push({ owner: "about", validate: add, focus: () => input.focus({ preventScroll: true }) });
    return wrap;
  };

  const buildAbout = () => {
    const panel = h("section", { class: "pf-panel", id: "pf-panel-about", role: "tabpanel", "aria-labelledby": "pf-tab-about" });
    const bio = field({ label: "Biography", get: () => draft.bio, set: v => { draft.bio = v; }, check: rules.max("Biography", 1000), placeholder: BIO_PLACEHOLDER, multiline: true, section: "about" });
    bio.el.querySelector(".pf-label-row").replaceWith(heading("Biography", "Use the suggestion below or enter your own."));
    bio.input.setAttribute("aria-label", "Biography");
    const education = h("div", { class: "pf-education" });
    const paintEducation = focusLast => {
      education.textContent = "";
      dropFields("education");
      draft.education.forEach((entry, index) => {
        const set = h("div", { class: "pf-edu" });
        for (const [label, prop] of [["School", "school"], ["Degree", "degree"], ["Field of studies", "field"]]) {
          const item = field({ label, get: () => entry[prop], set: v => { entry[prop] = v; }, check: rules.max(label, 100), section: "about", group: "education" });
          set.append(item.el);
        }
        education.append(set);
        if (focusLast && index === draft.education.length - 1) set.querySelector("input").focus({ preventScroll: true });
      });
    };
    paintEducation();
    panel.append(
      bio.el, divider(),
      buildTags("skills", "Skills and expertise", "Add skills"), divider(),
      buildTags("hobbies", "Interests and hobbies", "Add an interest or hobby"), divider(),
      buildTags("projects", "Projects", "Add a project title", "Add projects you are working on"), divider(),
      h("div", { class: "pf-group" }, heading("Education"), education, addLink("Add education", () => { draft.education.push({ school: "", degree: "", field: "" }); paintEducation(true); })));
    return panel;
  };

  const buildContact = () => {
    const panel = h("section", { class: "pf-panel", id: "pf-panel-contact", role: "tabpanel", "aria-labelledby": "pf-tab-contact" });
    const emails = h("div", { class: "pf-list" });
    const phones = h("div", { class: "pf-list" });
    const paintList = (host, key, label, check, mode, focusLast) => {
      host.textContent = "";
      dropFields(key);
      draft[key].forEach((value, index) => {
        const item = field({ label, get: () => draft[key][index], set: v => { draft[key][index] = v; }, check, inputMode: mode, section: "contact", group: key });
        host.append(item.el);
        if (focusLast && index === draft[key].length - 1) item.input.focus({ preventScroll: true });
      });
    };
    paintList(emails, "emails", "Personal email", rules.email, "email");
    paintList(phones, "phones", "Mobile", rules.phone, "tel");
    const emailLocked = field({ label: "Email address", get: () => WORK_EMAIL, set: () => {}, locked: true, section: "contact" });
    const phoneLocked = field({ label: "Work", get: () => WORK_PHONE, set: () => {}, locked: true, section: "contact" });
    const address = field({ label: "Business address", get: () => draft.address, set: v => { draft.address = v; }, check: rules.max("Business address", 100), section: "contact" });
    const company = field({ label: "Company", get: () => draft.company, set: v => { draft.company = v; }, check: rules.max("Company", 64), section: "contact" });
    const jobTitle = field({ label: "Job Title", get: () => draft.jobTitle, set: v => { draft.jobTitle = v; }, check: rules.max("Job Title", 64), section: "contact" });
    const department = field({ label: "Department", get: () => draft.department, set: v => { draft.department = v; }, check: rules.max("Department", 64), section: "contact" });
    const alias = field({ label: "Alias", get: () => draft.alias, set: v => { draft.alias = v; }, check: rules.alias, section: "contact" });
    const birthday = field({ label: "Birthday", get: () => draft.birthday, set: v => { draft.birthday = v; }, check: rules.birthday, section: "contact" });
    panel.append(
      h("div", { class: "pf-group" }, heading("Email"), emailLocked.el, emails, addLink("Add email", () => { draft.emails.push(""); paintList(emails, "emails", "Personal email", rules.email, "email", true); })),
      divider(),
      h("div", { class: "pf-group" }, heading("Phone"), phoneLocked.el, phones, addLink("Add phone", () => { draft.phones.push(""); paintList(phones, "phones", "Mobile", rules.phone, "tel", true); })),
      divider(),
      h("div", { class: "pf-group" }, heading("Address"), address.el),
      divider(),
      h("div", { class: "pf-group" }, heading("Work information"), company.el, jobTitle.el, department.el, alias.el, addLink("Add work information", () => company.input.focus({ preventScroll: true }))),
      divider(),
      h("div", { class: "pf-group" }, heading("Birthday"), birthday.el));
    return panel;
  };

  const textLink = (text, onClick, href) => {
    const el = href
      ? h("a", { class: "pf-text-link", href, target: "_blank", rel: "noopener noreferrer", text })
      : h("button", { class: "pf-text-link", type: "button", text });
    if (onClick) el.addEventListener("click", onClick);
    return el;
  };
  const downloadData = () => {
    const data = { displayName: DISPLAY_NAME, workEmail: WORK_EMAIL, workPhone: WORK_PHONE, ...saved, picture: saved.picture.kind };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    h("a", { href: url, download: "profile-data.json" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say("Profile data downloaded as a JSON file.");
  };

  const buildPrivacy = () => {
    const panel = h("section", { class: "pf-panel pf-panel--privacy", id: "pf-panel-privacy", role: "tabpanel", "aria-labelledby": "pf-tab-privacy" });
    panel.append(
      h("div", { class: "pf-block-text" }, h("h3", { class: "pf-h", text: "What kind of information can I show on my profile?" }),
        h("p", { class: "pf-copy pf-copy--gap" }, "To learn what you can show on your profile, see ", textLink("Profile cards in Microsoft 365"), ".", h("br"), "If your administrator has disabled certain information from showing on profile cards, you won\u2019t have the option to add it.")),
      divider(),
      h("div", { class: "pf-block-text" }, h("h3", { class: "pf-h", text: "Why can\u2019t I edit my info?" }),
        h("p", { class: "pf-copy", text: "Some details, like your name and job title, may be provided by your IT or human resources department. You can hover over the detail to view possible editing options." })),
      divider(),
      h("div", { class: "pf-block-text" }, h("h3", { class: "pf-h", text: "Get a copy of your data" }),
        h("p", { class: "pf-copy" }, "You can export your data by downloading it as a JSON file. ", textLink("Learn more"))),
      divider(),
      h("div", { class: "pf-block-text" }, h("h3", { class: "pf-h", text: "See also" }),
        h("ul", { class: "pf-links" },
          h("li", {}, textLink("Microsoft privacy statement", null, "https://privacy.microsoft.com/privacystatement")),
          h("li", {}, textLink("Profile cards in M365")),
          h("li", {}, textLink("Download profile data", downloadData)))));
    return panel;
  };

  const buildVisibility = () => {
    const panel = h("section", { class: "pf-panel pf-panel--visibility", id: "pf-panel-visibility", role: "tabpanel", "aria-labelledby": "pf-tab-visibility" });
    const toggle = h("button", { class: "pf-collapse", type: "button", "aria-expanded": "true", "aria-controls": "pf-public", "aria-label": "Public visibility" }, img("chevron-down.svg", "", 20));
    const detail = h("div", { class: "pf-public", id: "pf-public" },
      h("p", { class: "pf-sub", text: "Select if you want people outside your organization to see more details on your profile. When this setting isn't selected, your profile is still visible to everyone in your organization when they use Microsoft 365." }),
      h("button", { class: "pf-select", type: "button", "aria-disabled": "true" }, img("people.svg", "", 20), h("span", { text: "Text" }), img("chevron-down-s.svg", "", 12)),
      h("div", { class: "pf-viewers" },
        h("h4", { text: "Can view profile outside your organization" }),
        h("div", { class: "pf-viewer-row" },
          img("vis-1.png", "pf-viewer", 40), img("vis-2.png", "pf-viewer", 40),
          h("span", { class: "pf-viewer pf-viewer--mb", text: "MB" }), h("span", { class: "pf-viewer pf-viewer--ls", text: "LS" }), h("span", { class: "pf-viewer pf-viewer--more", text: "+12" })),
        h("button", { class: "pf-manage", type: "button", "aria-disabled": "true", text: "Manage access" })));
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.classList.toggle("is-collapsed", !open);
      detail.hidden = !open;
    });
    panel.append(
      h("div", { class: "pf-group" }, heading("Who can view your profile", "Your profile is visible to everyone in your organization when they use Microsoft 365.")),
      h("div", { class: "pf-group pf-group--public" }, h("div", { class: "pf-public-head" }, h("h3", { class: "pf-h", text: "Public visibility" }), toggle), detail));
    return panel;
  };

  const BUILDERS = { general: buildGeneral, about: buildAbout, contact: buildContact, privacy: buildPrivacy, visibility: buildVisibility };

  /* ---------- Editor: structure ---------- */
  const selectSection = (key, focusTab = false) => {
    section = key;
    for (const [name, panel] of panels) panel.hidden = name !== key;
    for (const item of NAV) {
      const tab = navButtons.get(item.key);
      const on = item.key === key;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.querySelector("img").src = A(`nav-${item.icon}${on ? "-on" : ""}.svg`);
    }
    dialog.dataset.section = key;
    panels.get(key).parentElement.scrollTop = 0;
    panels.get(key).querySelectorAll("textarea").forEach(autosize);
    if (focusTab) navButtons.get(key).focus({ preventScroll: true });
  };

  const buildEditor = () => {
    dialog.textContent = "";
    panels = new Map();
    navButtons = new Map();
    fields = [];
    headAvatar = h("span", { class: "pf-head-avatar" }, avatarEl(32, draft.picture));
    const head = h("header", { class: "pf-head" }, headAvatar, h("h2", { class: "pf-title-text", id: "pf-title", text: "Edit your profile" }));

    const nav = h("div", { class: "pf-nav", role: "tablist", "aria-orientation": "vertical", "aria-label": "Profile sections" });
    for (const item of NAV) {
      const tab = h("button", { class: "pf-nav-item", type: "button", role: "tab", id: `pf-tab-${item.key}`, "aria-controls": `pf-panel-${item.key}`, "aria-selected": "false", tabindex: "-1" }, img(`nav-${item.icon}.svg`, "", 20), h("span", { class: "pf-nav-text", "data-t": item.label, text: item.label }));
      tab.addEventListener("click", () => selectSection(item.key));
      navButtons.set(item.key, tab);
      nav.append(tab);
    }
    nav.addEventListener("keydown", event => {
      const keys = NAV.map(item => item.key);
      const at = keys.indexOf(section);
      let next = null;
      if (event.key === "ArrowDown") next = keys[(at + 1) % keys.length];
      else if (event.key === "ArrowUp") next = keys[(at - 1 + keys.length) % keys.length];
      else if (event.key === "Home") next = keys[0];
      else if (event.key === "End") next = keys.at(-1);
      if (next) { event.preventDefault(); selectSection(next, true); }
    });

    const scroller = h("div", { class: "pf-scroll" });
    for (const item of NAV) {
      const panel = BUILDERS[item.key]();
      panel.hidden = true;
      panels.set(item.key, panel);
      scroller.append(panel);
    }
    const saveButton = button("Save", "pf-btn--primary", saveProfile);
    discardButton = button("Discard", "", requestClose);
    const footer = h("footer", { class: "pf-foot" }, h("div", { class: "pf-foot-rule" }), h("div", { class: "pf-foot-buttons" }, saveButton, discardButton));
    mainView = h("div", { class: "pf-main" }, h("div", { class: "pf-body" }, nav, scroller), footer);
    picView = h("div", { class: "pf-pic", hidden: true });
    unsavedBar = h("div", { class: "pf-unsaved", role: "alert", hidden: true });
    dialog.append(head, mainView, picView, unsavedBar, tip);
    for (const file of ["msg-error.svg", "msg-warning.svg", "msg-dismiss.svg", "upload-off.svg", "camera-off.svg", "delete-off.svg"]) new Image().src = A(file);
    selectSection(section);
  };

  /* ---------- Editor: open, close, save ---------- */
  const visible = root => [...root.querySelectorAll('button, input, textarea, a[href], [tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled && !el.closest("[hidden]") && !el.closest("[inert]") && el.getAttribute("aria-disabled") !== "true" && el.tabIndex !== -1 && !el.classList.contains("visually-hidden"));

  function openEditor() {
    if (editorOpen) return;
    closeMenu(false);
    draft = clone(saved);
    section = "general";
    pictureView = false;
    pic = null;
    buildEditor();
    editorOpen = true;
    dialog.hidden = false;
    scrim.classList.add("is-on");
    if (cardOpen) cardRoot.inert = true;
    navButtons.get(section).focus({ preventScroll: true });
    say("Edit your profile dialog opened.");
  }

  function finishEditor(saveResult = false) {
    stopCamera();
    editorOpen = false;
    pictureView = false;
    dialog.hidden = true;
    dialog.textContent = "";
    cardRoot.inert = false;
    draft = null;
    pic = null;
    if (saveResult) {
      cardOpen = false;
      openCard();
    } else if (cardOpen) {
      cardRoot.querySelector(".pf-update").focus({ preventScroll: true });
    } else {
      scrim.classList.remove("is-on");
      entryButton().focus({ preventScroll: true });
    }
  }

  const showUnsaved = leave => {
    if (!unsavedBar.hidden) return;
    unsavedBar.textContent = "";
    const stay = button("Stay on this page", "pf-btn--small", () => hideUnsaved());
    const discard = button("Discard", "pf-btn--small", () => { hideUnsaved(false); leave(); });
    const dismiss = h("button", { class: "pf-bar-dismiss", type: "button", "aria-label": "Dismiss" }, img("msg-dismiss.svg", "", 20));
    dismiss.addEventListener("click", () => hideUnsaved());
    unsavedBar.append(img("msg-warning.svg", "pf-bar-icon", 20), h("p", { class: "pf-bar-text" }, h("strong", { text: "You have unsaved changes" }), " Are you sure you want to leave this page"), h("div", { class: "pf-bar-actions" }, stay, discard, dismiss));
    unsavedBar.hidden = false;
    dialog.classList.add("is-blocked");
    for (const part of [mainView, picView, headAvatar]) part.inert = true;
    stay.focus({ preventScroll: true });
    say("You have unsaved changes. Are you sure you want to leave this page?");
  };
  function hideUnsaved(refocus = true) {
    if (unsavedBar.hidden) return;
    unsavedBar.hidden = true;
    dialog.classList.remove("is-blocked");
    for (const part of [mainView, picView, headAvatar]) part.inert = false;
    if (refocus) (pictureView ? picView.querySelector(".pf-foot-buttons .pf-btn:last-child") : discardButton)?.focus({ preventScroll: true });
  }

  function requestClose() {
    if (!editorOpen) return;
    if (pictureView) {
      if (pic && pic.changed) showUnsaved(leavePicture);
      else leavePicture();
      return;
    }
    if (isDirty()) showUnsaved(() => { finishEditor(); say("Changes discarded."); });
    else finishEditor();
  }

  function saveProfile() {
    const failing = fields.filter(item => !item.validate());
    if (failing.length) {
      const first = failing[0];
      for (const item of failing) item.touched = true;
      if (first.owner && first.owner !== section) selectSection(first.owner);
      first.focus();
      say(`${failing.length} ${failing.length === 1 ? "field needs" : "fields need"} attention before you can save.`);
      return;
    }
    const before = saved;
    saved = clone(draft);
    const sync = (key, prev, next) => { if (prev !== next) card[key] = next || "-"; };
    sync("email", before.emails[0], saved.emails[0]);
    sync("mobile", before.phones[0], saved.phones[0]);
    sync("address", before.address, saved.address);
    sync("company", before.company, saved.company);
    sync("title", before.jobTitle, saved.jobTitle);
    sync("department", before.department, saved.department);
    refreshTop();
    finishEditor(true);
    say("Profile saved. The profile card shows your changes.");
  }

  /* ---------- Picture editor ---------- */
  const D = 360;
  const CX = 375.74;
  const CY = 210;
  let cropImg = null;
  let slider = null;
  let video = null;
  let stream = null;

  const viewSize = () => (D / Math.min(pic.nat.w, pic.nat.h)) * (1 + 0.8 * pic.z);
  const stopCamera = () => { stream?.getTracks().forEach(track => track.stop()); stream = null; video = null; };

  const placeImage = () => {
    if (!cropImg) return;
    const size = viewSize();
    const halfW = (pic.nat.w * size) / 2;
    const halfH = (pic.nat.h * size) / 2;
    pic.cx = Math.min(CX - D / 2 + halfW, Math.max(CX + D / 2 - halfW, pic.cx));
    pic.cy = Math.min(CY - D / 2 + halfH, Math.max(CY + D / 2 - halfH, pic.cy));
    Object.assign(cropImg.style, { width: `${halfW * 2}px`, height: `${halfH * 2}px`, left: `${pic.cx - halfW}px`, top: `${pic.cy - halfH}px` });
    if (slider) { slider.value = String(pic.z); slider.style.setProperty("--pf-fill", `${pic.z * 100}%`); }
  };
  const zoomBy = delta => {
    pic.z = Math.min(1, Math.max(0, pic.z + delta));
    pic.changed = true;
    placeImage();
  };

  const loadImage = src => new Promise((resolve, reject) => {
    const probe = new Image();
    probe.onload = () => resolve(probe);
    probe.onerror = () => reject(new Error("decode"));
    probe.src = src;
  });

  async function openPicture() {
    const current = draft.picture;
    pic = { tab: "photo", kind: current.kind === "photo" ? "photo" : "none", src: current.original || null, nat: null, z: current.view?.z ?? 0.3125, cx: current.view?.cx ?? CX, cy: current.view?.cy ?? 216.5, changed: false, message: null, camera: false, failed: false };
    if (pic.kind === "photo") {
      try {
        pic.el = await loadImage(pic.src);
        pic.nat = { w: pic.el.naturalWidth, h: pic.el.naturalHeight };
      } catch { pic.failed = true; }
    }
    pictureView = true;
    mainView.hidden = true;
    picView.hidden = false;
    renderPicture();
    picView.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
    say("Edit picture.");
  }

  function leavePicture() {
    stopCamera();
    pictureView = false;
    pic = null;
    picView.hidden = true;
    mainView.hidden = false;
    panels.get("general").renderPicture();
    headAvatar.textContent = "";
    headAvatar.append(avatarEl(32, draft.picture));
    section = "general";
    selectSection("general");
    dialog.querySelector(".pf-edit-picture")?.focus({ preventScroll: true });
  }

  const offline = () => navigator.onLine === false;

  async function takePicture(file) {
    if (offline()) { pic.message = { retry: () => takePicture(file) }; return renderPicture(); }
    if (!file || !/^image\//.test(file.type) || file.size > 12 * 1024 * 1024) { pic.failed = true; return renderPicture(); }
    const url = track(URL.createObjectURL(file));
    try {
      const probe = await loadImage(url);
      Object.assign(pic, { el: probe, nat: { w: probe.naturalWidth, h: probe.naturalHeight }, src: url, kind: "photo", camera: false, z: 0, cx: CX, cy: CY, changed: true, message: null, tab: "photo" });
    } catch { pic.failed = true; }
    renderPicture();
    picView.querySelector(".pf-crop")?.focus({ preventScroll: true });
  }

  async function startCamera() {
    if (offline()) { pic.message = { retry: startCamera }; return renderPicture(); }
    try {
      stopCamera();
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      pic.camera = true;
      pic.message = null;
      renderPicture();
    } catch {
      pic.failed = true;
      renderPicture();
    }
  }

  function capture() {
    if (!video || !video.videoWidth) return;
    const shot = document.createElement("canvas");
    shot.width = video.videoWidth;
    shot.height = video.videoHeight;
    shot.getContext("2d").drawImage(video, 0, 0);
    shot.toBlob(blob => {
      if (!blob) { pic.failed = true; return renderPicture(); }
      stopCamera();
      takePicture(new File([blob], "photo.png", { type: "image/png" }));
    }, "image/png");
  }

  function removePicture() {
    Object.assign(pic, { kind: "none", src: null, nat: null, camera: false, message: null, tab: "photo", changed: draft.picture.kind === "photo" });
    renderPicture();
    say("Picture removed.");
    picView.querySelector(".pf-pic-actions button:not([disabled])")?.focus({ preventScroll: true });
  }

  function addToProfile() {
    if (pic.failed || pic.camera) return;
    const done = () => { leavePicture(); say("Picture added to your profile. Select Save to keep it."); };
    if (pic.tab === "initials" || pic.kind === "none") { draft.picture = { kind: "initials" }; return done(); }
    if (!pic.changed) return done();
    const out = document.createElement("canvas");
    out.width = 256;
    out.height = 256;
    const size = viewSize();
    const left = pic.cx - (pic.nat.w * size) / 2;
    const top = pic.cy - (pic.nat.h * size) / 2;
    out.getContext("2d").drawImage(pic.el, (CX - D / 2 - left) / size, (CY - D / 2 - top) / size, D / size, D / size, 0, 0, 256, 256);
    out.toBlob(blob => {
      draft.picture = { kind: "photo", src: track(URL.createObjectURL(blob)), original: pic.src, view: { z: pic.z, cx: pic.cx, cy: pic.cy } };
      done();
    }, "image/png");
  }

  const picAction = (file, offFile, label, onClick, enabled) => {
    const el = h("button", { class: "pf-pic-action", type: "button", disabled: !enabled }, img(enabled ? file : offFile, "", 24), h("span", { text: label }));
    if (onClick) el.addEventListener("click", onClick);
    return el;
  };

  const messageBar = () => {
    if (!pic.message) return null;
    const retry = button("Try again", "pf-btn--small", () => { const next = pic.message.retry; pic.message = null; next(); });
    const dismiss = h("button", { class: "pf-bar-dismiss", type: "button", "aria-label": "Dismiss" }, img("msg-dismiss.svg", "", 20));
    dismiss.addEventListener("click", () => { pic.message = null; renderPicture(); picView.querySelector(".pf-pic-action")?.focus({ preventScroll: true }); });
    return h("div", { class: "pf-bar pf-bar--error", role: "alert" }, img("msg-error.svg", "pf-bar-icon", 20), h("p", { class: "pf-bar-text" }, h("strong", { text: "No Internet connection" }), " Please try after sometime."), h("div", { class: "pf-bar-actions" }, retry, dismiss));
  };

  const dockSpec = [[-32.5, -34.58, -41.13, -34.58], null, [-32.19, -38.44, -44.69, -38.44], null, null, [-36.35, -42.6, -48.85, -42.6], null, [-43.75, -50, -50, -49.97], null];
  const buildDock = () => {
    const dock = h("div", { class: "pf-dock", "aria-hidden": "true" });
    dockSpec.forEach((inset, index) => {
      const holder = h("span", { class: "pf-dock-item" });
      const icon = img(`dock-${index + 1}.svg`, inset ? "pf-dock-icon" : "pf-dock-icon pf-dock-icon--shadow", 16);
      if (inset) Object.assign(icon.style, { top: `${inset[0]}%`, left: `${inset[3]}%`, width: `${100 - inset[1] - inset[3]}%`, height: `${100 - inset[0] - inset[2]}%` });
      holder.append(h("span", { class: "pf-dock-box" }, icon));
      if (index === 7) { holder.classList.add("has-tip"); holder.append(h("span", { class: "pf-dock-tip", text: "AI photo" })); }
      dock.append(holder);
    });
    return dock;
  };

  const buildCrop = () => {
    cropImg = h("img", { class: "pf-crop-img", src: pic.src, alt: "", draggable: "false" });
    const body = h("div", { class: "pf-crop", tabindex: "0", role: "group", "aria-label": "Adjust picture. Drag to move it, use the arrow keys to move, plus or minus to zoom." },
      h("div", { class: "pf-crop-bg" }), cropImg, img("crop-mask.svg", "pf-crop-mask", 752, 420), buildDock(), h("span", { class: "pf-crop-square", "aria-hidden": "true" }, img("capture.svg", "", 20)));
    let drag = null;
    body.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      drag = { x: event.clientX, y: event.clientY, cx: pic.cx, cy: pic.cy };
      try { body.setPointerCapture(event.pointerId); } catch { /* synthetic pointers (autoplay demo) cannot be captured */ }
      body.classList.add("is-dragging");
    });
    body.addEventListener("pointermove", event => {
      if (!drag) return;
      const scale = body.getBoundingClientRect().width / 752;
      pic.cx = drag.cx + (event.clientX - drag.x) / scale;
      pic.cy = drag.cy + (event.clientY - drag.y) / scale;
      pic.changed = true;
      placeImage();
    });
    const end = () => { drag = null; body.classList.remove("is-dragging"); };
    body.addEventListener("pointerup", end);
    body.addEventListener("pointercancel", end);
    body.addEventListener("keydown", event => {
      const step = event.shiftKey ? 24 : 8;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[event.key]) { event.preventDefault(); pic.cx += moves[event.key][0]; pic.cy += moves[event.key][1]; pic.changed = true; placeImage(); }
      else if (event.key === "+" || event.key === "=") { event.preventDefault(); zoomBy(0.05); }
      else if (event.key === "-" || event.key === "_") { event.preventDefault(); zoomBy(-0.05); }
    });
    return body;
  };

  function renderPicture() {
    picView.textContent = "";
    cropImg = null;
    slider = null;
    video = null;
    if (pic.failed) {
      stopCamera();
      picView.append(
        h("div", { class: "pf-wrong" }, img("error-illustration.png", "pf-wrong-art", 256), h("h3", { text: "Something went wrong" }), h("p", { text: "Please close this window and try again." })),
        h("div", { class: "pf-pic-foot" },
          h("div", { class: "pf-pic-actions" }, picAction("upload.svg", "upload-off.svg", "Upload", null, false), picAction("camera.svg", "camera-off.svg", "Take photo", null, false), picAction("delete.svg", "delete-off.svg", "Remove", null, false)),
          h("div", { class: "pf-foot-buttons" }, button("Add to profile", "pf-btn--primary", null, { disabled: true }), button("Discard", "", () => leavePicture()))));
      picView.querySelector(".pf-foot-buttons .pf-btn:last-child").focus({ preventScroll: true });
      return;
    }
    const tabs = h("div", { class: "pf-pic-tabs", role: "tablist", "aria-label": "Picture type" });
    for (const [key, label, enabled] of [["photo", "Photo", true], ["initials", "Initials", true], ["emoji", "Emoji", false], ["library", "Image Library", false]]) {
      const tab = h("button", { class: "pf-pic-tab", type: "button", role: "tab", "aria-selected": String(pic.tab === key), "aria-disabled": enabled ? null : "true", tabindex: pic.tab === key ? "0" : "-1" }, h("span", { "data-t": label, text: label }));
      if (enabled) tab.addEventListener("click", () => {
        pic.tab = key;
        if (key === "initials") pic.changed = pic.changed || draft.picture.kind !== "initials";
        pic.camera = false;
        stopCamera();
        renderPicture();
        picView.querySelector('[role="tab"][aria-selected="true"]').focus({ preventScroll: true });
      });
      tabs.append(tab);
    }
    tabs.addEventListener("keydown", event => {
      const list = [...tabs.querySelectorAll('[role="tab"]:not([aria-disabled="true"])')];
      const at = list.indexOf(document.activeElement);
      const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (at >= 0 && move) { event.preventDefault(); list[(at + move + list.length) % list.length].click(); }
    });

    let body;
    if (pic.camera) {
      video = h("video", { class: "pf-video", autoplay: true, playsinline: true, "aria-label": "Camera preview" });
      video.muted = true;
      video.srcObject = stream;
      const shutter = h("button", { class: "pf-shutter", type: "button", "aria-label": "Take photo" }, img("capture.svg", "", 20));
      shutter.addEventListener("click", capture);
      body = h("div", { class: "pf-crop pf-crop--camera" }, video, shutter);
    } else if (pic.tab === "photo" && pic.kind === "photo") {
      body = buildCrop();
    } else {
      body = h("div", { class: "pf-uploader" },
        h("span", { class: "pf-uploader-circle", "aria-hidden": "true", text: initialsOf() }),
        h("p", { class: "pf-uploader-text" }, pic.tab === "photo" ? h("span", { class: "pf-uploader-lead", text: "You don't have a custom picture yet." }) : null, h("span", { class: "pf-uploader-line" }, "Add a picture and help others recognize you.", img("info-brand.svg", "", 20))));
    }

    let zoomRow = null;
    if (cropImg) {
      const out = h("button", { class: "pf-zoom-btn", type: "button", "aria-label": "Zoom out" }, img("zoom-out.svg", "", 24));
      const into = h("button", { class: "pf-zoom-btn", type: "button", "aria-label": "Zoom in" }, img("zoom-in.svg", "", 24));
      slider = h("input", { class: "pf-slider", type: "range", min: "0", max: "1", step: "0.01", "aria-label": "Zoom" });
      slider.addEventListener("input", () => { pic.z = +slider.value; pic.changed = true; placeImage(); });
      out.addEventListener("click", () => zoomBy(-0.1));
      into.addEventListener("click", () => zoomBy(0.1));
      zoomRow = h("div", { class: "pf-zoom" }, out, slider, into);
    }

    const fileInput = h("input", { type: "file", accept: "image/*", class: "visually-hidden", tabindex: "-1", "aria-hidden": "true" });
    fileInput.addEventListener("change", () => { const file = fileInput.files[0]; fileInput.value = ""; if (file) takePicture(file); });
    const upload = picAction("upload.svg", "upload-off.svg", "Upload", () => {
      if (offline()) { pic.message = { retry: () => fileInput.click() }; renderPicture(); return; }
      fileInput.click();
    }, true);
    const camera = picAction("camera.svg", "camera-off.svg", "Take photo", startCamera, true);
    const remove = picAction("delete.svg", "delete-off.svg", "Remove", removePicture, pic.kind === "photo");
    const add = button("Add to profile", "pf-btn--primary", addToProfile, { disabled: pic.camera || !(pic.changed || pic.kind === "photo") });
    picView.append(tabs, h("div", { class: "pf-pic-body" }, body, messageBar(), zoomRow), h("div", { class: "pf-pic-foot" }, h("div", { class: "pf-pic-actions" }, upload, camera, remove, fileInput), h("div", { class: "pf-foot-buttons" }, add, button("Discard", "", requestClose))));
    if (cropImg) placeImage();
  }

  /* ---------- Keyboard: focus trap and Escape ---------- */
  const trap = (event, root) => {
    if (event.key !== "Tab") return;
    const items = visible(root);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  };

  canvas.addEventListener("keydown", event => {
    if (editorOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (!unsavedBar.hidden) hideUnsaved(); else requestClose();
        return;
      }
      trap(event, dialog);
    } else if (cardOpen) {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeCard(); return; }
      trap(event, cardRoot);
    } else if (menuOpen) {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeMenu(); return; }
      const items = menuItems();
      const at = items.indexOf(document.activeElement);
      const move = { ArrowDown: 1, ArrowUp: -1 }[event.key] ?? (event.key === "Tab" ? (event.shiftKey ? -1 : 1) : 0);
      if (move) { event.preventDefault(); items[(at + move + items.length) % items.length].focus(); }
    }
  });

  stage.addEventListener("wp-teardown", () => {
    document.removeEventListener("pointerdown", onDocumentPointer, true);
    stopCamera();
    for (const url of urls) URL.revokeObjectURL(url);
  });

  renderMenu();
  refreshTop();
  canvas.append(shell, topAvatar, launch, scrim, menu, cardRoot, dialog, live);
});

WP.registerDemo("profile", async d => {
  const clear = target => { const el = d.el(target); el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true })); };
  const centre = el => {
    const r = el.getBoundingClientRect();
    const s = d.stage.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
  };
  const go = (target, ms = 480) => d.click(target, ms);
  const entry = getComputedStyle(d.el(".pf-launch")).display !== "none" ? ".pf-launch" : ".pf-top";

  await d.say("Select your photo to open the profile menu", 600);
  await go(entry);
  await d.wait(800);
  await d.say("Choose the pencil to edit your profile");
  await go(".pf-menu-edit");
  await d.wait(1200);
  await d.say("Details from your organization can't be edited");
  await go("#pf-panel-general .pf-input.is-locked input");
  await d.wait(1400);

  await d.say("Contact details are yours to edit");
  await go("#pf-tab-contact");
  await d.wait(800);
  clear("#pf-panel-contact .pf-list .pf-control");
  await d.type("#pf-panel-contact .pf-list .pf-control", "kat.larsson@", 18);
  await d.wait(400);
  await d.say("Fields check what you enter");
  await go(".pf-foot .pf-btn--primary");
  await d.wait(1300);
  await d.say("Fix the entry and the message clears");
  clear("#pf-panel-contact .pf-list .pf-control");
  await d.type("#pf-panel-contact .pf-list .pf-control", "kat.larsson@outlook.com", 22);
  await d.wait(700);
  clear('[data-field="Job Title"] input');
  await d.type('[data-field="Job Title"] input', "Senior User Researcher", 20);
  await d.wait(800);

  await d.say("Add skills in the About section");
  await go("#pf-tab-about");
  await d.wait(800);
  await d.type("#pf-panel-about .pf-tag-input", "Prototyping", 16);
  await d.key("Enter", "#pf-panel-about .pf-tag-input");
  await d.wait(1200);

  await d.say("Review privacy and visibility");
  await go("#pf-tab-privacy");
  await d.wait(1000);
  await go("#pf-tab-visibility");
  await d.wait(1300);

  await d.say("Adjust your picture");
  await go("#pf-tab-general");
  await d.wait(700);
  await go(".pf-edit-picture");
  await d.wait(900);
  const crop = d.el(".pf-crop");
  const at = centre(crop);
  await d.drag(crop, { x: at.x + 44, y: at.y + 20 }, 900);
  await go('[aria-label="Zoom in"]');
  await d.wait(700);
  await go(".pf-pic .pf-btn--primary");
  await d.wait(800);

  await d.say("Save to update your profile card");
  await go(".pf-foot .pf-btn--primary");
  await d.wait(1000);
  await d.say("The card shows your saved changes");
  await go({ css: ".pf-tab", text: "Contact" });
  await d.wait(1800);
  await d.say("");
});
