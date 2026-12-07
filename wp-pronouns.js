/* Pronouns in Microsoft 365: the profile card, "Add your pronouns" and privacy dialogs, the pre-join screen and the meeting as designed, with working behaviour. Data stays in the page. */
WP.register("pronouns", (stage, { h, scene }) => {
  const A = file => `assets/pronouns/${file}`;
  const img = (file, cls, w, ht, alt = "") => h("img", { src: A(file), alt, class: cls, width: w, height: ht, draggable: "false" });
  const SUGGESTIONS = ["They/Them", "She/Her", "He/Him"];
  const spaced = value => value.replace(/\s*\/\s*/g, " / ");
  const NOTE_LIMIT = 120;
  const PRONOUN_LIMIT = 30;

  stage.classList.add("pr-stage");

  /* State (page only). The profile is Daisy Fillips; the meeting is Aadi Kapoor, as in the design. */
  const profile = { pronouns: "", visibility: "org", onlyInTeams: false, noteOn: false, note: "" };
  const meet = { profilePronouns: "She/Her", draft: "", useProfile: false, shared: "", joined: false, notice: false };

  const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });

  const glyph = (html, size) => {
    const span = h("span", { class: "pr-glyph", "aria-hidden": "true", style: { width: `${size}px`, height: `${size}px` } });
    span.innerHTML = html;
    return span;
  };
  const DISMISS = "M4.4 4.55 4.47 4.47a.75.75 0 0 1 .98-.07l.08.07L12 10.94l6.47-6.47a.75.75 0 0 1 1.13.98l-.07.08L13.06 12l6.47 6.47c.27.27.29.69.07.98l-.07.08a.75.75 0 0 1-.98.07l-.08-.07L12 13.06l-6.47 6.47a.75.75 0 0 1-1.13-.98l.07-.08L10.94 12 4.47 5.53a.75.75 0 0 1-.07-.98Z";

  /* ---------- Views and tabs ---------- */
  const views = {};
  const makeView = (key, crop, label) => {
    const el = h("div", { class: "pr-view", role: "tabpanel", "aria-label": label, hidden: true });
    stage.append(el);
    const canvas = scene(el, { width: 1920, height: 1080, crop });
    canvas.classList.add("pr-scene");
    canvas.append(img("bg-wallpaper.jpg", "pr-wall", 1920, 1080), img("bg-taskbar.png", "pr-taskbar", 1920, 41));
    views[key] = { el, canvas };
    return canvas;
  };

  const tabs = [["profile", "Profile card"], ["meeting", "Join a meeting"]];
  const tabButtons = new Map();
  const tabBar = h("div", { class: "pr-tabs", role: "tablist", "aria-label": "Flows" });
  for (const [key, label] of tabs) {
    const tab = h("button", { class: "pr-tab", type: "button", role: "tab", text: label });
    tab.addEventListener("click", () => show(key));
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const order = tabs.map(item => item[0]);
      const index = order.indexOf(key);
      const next = event.key === "Home" ? 0 : event.key === "End" ? order.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + order.length) % order.length;
      show(order[next]);
      tabButtons.get(order[next]).focus();
    });
    tabButtons.set(key, tab);
    tabBar.append(tab);
  }
  stage.prepend(tabBar);

  const show = key => {
    for (const [name, tab] of tabButtons) {
      tab.setAttribute("aria-selected", String(name === key));
      tab.tabIndex = name === key ? 0 : -1;
    }
    views.profile.el.hidden = key !== "profile";
    views.prejoin.el.hidden = !(key === "meeting" && !meet.joined);
    views.meeting.el.hidden = !(key === "meeting" && meet.joined);
  };

  /* ---------- Dialog host: focus trap, Escape, inert background, focus return ---------- */
  const makeHost = (canvas, background, onOpenChange) => {
    let el = null;
    let returnTo = null;
    let escapeFirst = null;

    const focusable = () => [...el.querySelectorAll("button:not([disabled]), input:not([disabled])")].filter(node => !node.closest("[hidden]"));
    const onKey = event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (!escapeFirst?.()) host.close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const outside = !el.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || outside)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || outside)) { event.preventDefault(); first.focus(); }
    };

    const host = {
      get isOpen() { return Boolean(el); },
      open(node, trigger) {
        if (el) return;
        el = node;
        returnTo = trigger;
        el.addEventListener("keydown", onKey);
        canvas.append(el);
        background.inert = true;
        onOpenChange(true);
      },
      swap(node) {
        if (!el) return;
        node.addEventListener("keydown", onKey);
        el.replaceWith(node);
        el = node;
      },
      setEscape(fn) { escapeFirst = fn; },
      focusFirst() { (el.querySelector("[data-autofocus]") || focusable()[0])?.focus({ preventScroll: true }); },
      close() {
        if (!el) return;
        el.remove();
        el = null;
        background.inert = false;
        onOpenChange(false);
        returnTo?.focus({ preventScroll: true });
      }
    };
    return host;
  };

  const button = (label, kind, onClick, extra = {}) => {
    const node = h("button", { class: `pr-btn pr-btn--${kind}`, type: "button", text: label, ...extra });
    if (onClick) node.addEventListener("click", onClick);
    return node;
  };

  /* A text field with the design's 2px brand focus bar. */
  const field = (props, onInput) => {
    const input = h("input", { class: "pr-input", type: "text", autocomplete: "off", spellcheck: "false", ...props });
    if (onInput) input.addEventListener("input", () => onInput(input.value));
    return h("div", { class: "pr-field" }, input, h("span", { class: "pr-field-bar", "aria-hidden": "true" }));
  };
  const fieldInput = wrapper => wrapper.firstChild;

  const dialogShell = (cls, titleId, ...children) => h("div", { class: `pr-dlg ${cls}`, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId }, ...children);

  const suggestions = (input, onPick) => h("div", { class: "pr-suggest" },
    h("span", { class: "pr-suggest-label", text: "Suggestions:" }),
    h("div", { class: "pr-chips", role: "group", "aria-label": "Suggestions" }, ...SUGGESTIONS.map(text => {
      const chip = h("button", { class: "pr-chip", type: "button", text });
      chip.addEventListener("click", () => { fieldInput(input).value = text; onPick(text); fieldInput(input).focus(); });
      return chip;
    })));

  /* ================= PROFILE ================= */
  const P = makeView("profile", { x: 560, y: 170, w: 760, h: 640 }, "Profile card in Microsoft Teams");
  const pBg = h("div", { class: "pr-bg" });
  const win = h("div", { class: "pr-win" },
    img("teams-chat.png", "pr-abs", 1440, 810, "Microsoft Teams chat window behind the profile card"),
    img("teams-titlebar.png", "pr-abs", 1440, 48),
    h("div", { class: "pr-dim pr-dim--a", "aria-hidden": "true" }),
    h("div", { class: "pr-dim pr-dim--b", "aria-hidden": "true" }));
  pBg.append(win);

  const badge = h("button", { class: "pr-badge", type: "button" });
  const coach = h("div", { class: "pr-coach", role: "tooltip", id: "pr-coach", hidden: true });
  const badgeWrap = h("div", { class: "pr-badgewrap" }, badge, coach);
  const hasNote = () => Boolean(profile.pronouns && profile.noteOn && profile.note);

  const BEAK = '<svg viewBox="0 0 16 6" width="16" height="6" focusable="false"><path d="M0 6c2 0 3.6-1.2 5.2-3C6.2 1.7 7 1 8 1s1.8.7 2.8 2C12.4 4.8 14 6 16 6Z" fill="#6264a7"/></svg>';
  const renderCoach = () => {
    coach.textContent = "";
    if (!hasNote()) { coach.hidden = true; return; }
    coach.append(
      glyph(BEAK, 16),
      h("div", { class: "pr-coach-body" },
        h("p", { class: "pr-coach-title" }, "Daisy Fillips uses the pronouns ", h("strong", { text: profile.pronouns })),
        h("div", { class: "pr-coach-line", "aria-hidden": "true" }),
        h("div", { class: "pr-coach-msg" },
          h("span", { class: "pr-coach-av" }, img("k-8621d.png", "", 32, 32), img("h-c4465.svg", "pr-coach-presence", 16, 16)),
          h("div", { class: "pr-coach-bubble" },
            h("p", { class: "pr-coach-name" }, h("span", { text: "Daisy Fillips" }), h("span", { class: "pr-coach-date", text: "12/24" })),
            h("p", { class: "pr-coach-text", text: profile.note })))));
  };
  const renderBadge = () => {
    badge.textContent = "";
    if (profile.pronouns) {
      badge.append(h("span", { class: "pr-badge-text", text: profile.pronouns }));
      if (profile.noteOn && profile.note) badge.append(img("h-b16dc.svg", "pr-lock", 12, 12));
      badge.setAttribute("aria-label", `Pronouns: ${profile.pronouns}${hasNote() ? ", with a privacy note" : ""}. Edit pronouns`);
    } else {
      badge.append(img("i-person-chat.svg", "pr-badge-icon", 16, 16), h("span", { class: "pr-badge-text", text: "Pronouns" }));
      badge.setAttribute("aria-label", "Add your pronouns");
    }
    if (hasNote()) badge.setAttribute("aria-describedby", "pr-coach");
    else badge.removeAttribute("aria-describedby");
    renderCoach();
  };
  const setCoach = on => { coach.hidden = !(on && coach.childElementCount); };
  badgeWrap.addEventListener("mouseenter", () => { if (!pDialog.isOpen) setCoach(true); });
  badgeWrap.addEventListener("mouseleave", () => setCoach(false));
  badge.addEventListener("focus", () => { if (!pDialog.isOpen) setCoach(true); });
  badge.addEventListener("blur", () => setCoach(false));
  badgeWrap.addEventListener("keydown", event => { if (event.key === "Escape") setCoach(false); });

  const closeButton = h("button", { class: "pr-close", type: "button", "aria-label": "Close profile card" }, img("h-f5f76.svg", "", 20, 20));
  const reopen = h("button", { class: "pr-reopen", type: "button", hidden: true, text: "Open Daisy Fillips’s profile card" });

  const card = h("div", { class: "pr-card", role: "group", "aria-label": "Profile card for Daisy Fillips" },
    h("div", { class: "pr-head" },
      h("div", { class: "pr-avatar" }, img("h-359bc.png", "pr-photo", 120, 120), h("span", { class: "pr-avatar-edit", "aria-hidden": "true" }, img("h-09e85.svg", "", 20, 20))),
      h("div", { class: "pr-details" },
        h("div", { class: "pr-name" }, h("h3", { text: "Daisy Fillips" }), h("span", { class: "pr-name-icons", "aria-hidden": "true" }, img("h-09f4d.svg", "", 20, 20), img("h-11009.svg", "", 20, 20))),
        badgeWrap,
        h("div", { class: "pr-info" }, h("span", { text: "Senior Researcher" }), img("h-f239d.svg", "pr-dot", 3, 3), h("span", { text: "Contoso R&D" })),
        h("div", { class: "pr-info" }, h("span", { class: "pr-presence" }, img("h-c4465.svg", "", 16, 16)), h("span", { text: "Available" }), img("h-dbabf.svg", "", 12, 12))),
      closeButton),
    h("div", { class: "pr-ptabs", "aria-hidden": "true" },
      h("span", { class: "pr-ptab pr-ptab--on" }, h("span", { text: "Overview" })),
      ...["Contact", "Feed", "Organization", "Files", "Conversations", "LinkedIn"].map(label => h("span", { class: "pr-ptab", text: label }))),
    img("card-contact.png", "pr-contact", 988, 369, "Contact information, Ask me about, and organization for Daisy Fillips"),
    img("card-org.png", "pr-org", 988, 139),
    h("div", { class: "pr-card-dim", "aria-hidden": "true" }));
  win.append(card, reopen);
  P.append(pBg);

  closeButton.addEventListener("click", () => {
    card.hidden = true;
    reopen.hidden = false;
    reopen.focus({ preventScroll: true });
  });
  reopen.addEventListener("click", () => {
    card.hidden = false;
    reopen.hidden = true;
    badge.focus({ preventScroll: true });
  });

  const pDialog = makeHost(P, pBg, open => card.classList.toggle("is-dimmed", open));
  const draft = { pronouns: "", visibility: "org", onlyInTeams: false, noteOn: false, note: "" };
  let step = "add";
  let closeList = () => false;
  pDialog.setEscape(() => closeList());

  const renderStep = () => {
    const node = step === "intro1" || step === "intro2" ? introStep() : step === "add" ? addStep() : privacyStep();
    if (pDialog.isOpen) pDialog.swap(node);
    else pDialog.open(node, badge);
    pDialog.focusFirst();
  };

  const INTRO = {
    intro1: {
      art: "intro-1.png",
      title: "Pronouns on your profile",
      paragraphs: [
        "Pronouns are the words we use to replace someone’s name in a sentence. Pronouns exist in many languages, as do gender neutral versions of them. This field is an optional place for you to display your pronouns to others via your profile card.",
        "Correctly using someone’s pronouns is a simple way to show that we value being inclusive and respectful. Sharing pronouns when you introduce yourself,  or on your profile card contributes to creating a more inclusive environment. "
      ]
    },
    intro2: {
      art: "intro-2.png",
      title: "Avoiding assumptions",
      paragraphs: [
        "Pronouns are part of a person's identity. If the gender you identify with matches the gender assigned to you at birth, you may never have had to think about which pronouns people use in reference to you. When an incorrect pronoun is used to refer to someone, it can be hurtful, whether intentional or unintentional.",
        ["Try to avoid guessing which pronouns someone uses based on name or initial observations of the person. If you’re unsure, simply ask or use their name. ", h("span", { class: "pr-fake-link", text: "Learn more" })]
      ]
    }
  };

  const introStep = () => {
    const copy = INTRO[step];
    const dismiss = h("button", { class: "pr-dlg-x", type: "button", "aria-label": "Close" }, img("i-dismiss24.svg", "", 24, 24));
    dismiss.addEventListener("click", () => pDialog.close());
    const readMore = step === "intro1"
      ? h("button", { class: "pr-link", type: "button", text: "Read more" })
      : h("span", { class: "pr-link", text: "Read more" });
    if (step === "intro1") readMore.addEventListener("click", () => { step = "intro2"; renderStep(); });
    return dialogShell("pr-dlg--intro", "pr-intro-title",
      h("div", { class: "pr-intro-art" }, img(copy.art, "", 398, 161), dismiss),
      h("div", { class: "pr-intro-body" },
        h("h3", { id: "pr-intro-title", text: copy.title }),
        h("div", { class: "pr-intro-text" }, ...copy.paragraphs.map(p => h("p", {}, ...(Array.isArray(p) ? p : [p])))),
        h("div", { class: "pr-foot pr-foot--split" }, readMore, button("Add your pronouns", "primary", () => { step = "add"; renderStep(); }, { "data-autofocus": "" }))));
  };

  const addStep = () => {
    const previewIn = h("span", { class: "pr-badge-in" });
    const previewBadge = h("span", { class: "pr-badge pr-badge--static" }, previewIn);
    const renderPreview = () => {
      const text = draft.pronouns.trim();
      previewIn.textContent = "";
      if (!text) previewIn.append(img("i-person-chat.svg", "pr-badge-icon", 16, 16));
      previewIn.append(h("span", { class: "pr-badge-text", text: text || "Pronouns" }));
    };
    const next = button("Next", "primary", () => { step = "privacy"; renderStep(); });
    const update = value => { draft.pronouns = value; renderPreview(); next.disabled = !value.trim(); };
    const input = field({ value: draft.pronouns, placeholder: "Enter your pronouns or select a suggestion", maxlength: String(PRONOUN_LIMIT), "aria-label": "Pronouns", "data-autofocus": "" }, update);
    renderPreview();
    next.disabled = !draft.pronouns.trim();
    return dialogShell("pr-dlg--add", "pr-add-title",
      h("div", { class: "pr-dlg-head" }, h("h3", { id: "pr-add-title", text: "Add your pronouns" })),
      h("div", { class: "pr-dlg-body" },
        h("p", { class: "pr-dlg-para", text: "Display your pronouns on your profile and let others know how to refer to you." }),
        h("div", { class: "pr-preview" },
          h("div", { class: "pr-preview-av" }, img("h-359bc.png", "", 72, 72)),
          h("div", { class: "pr-preview-text" },
            h("p", { class: "pr-preview-name", text: "Daisy Fillips" }), previewBadge,
            h("p", { class: "pr-preview-role", text: "Senior Researcher" }),
            h("p", { class: "pr-preview-dept", text: "Research & Development" }))),
        h("div", { class: "pr-entry" }, input, suggestions(input, update))),
      h("div", { class: "pr-foot" }, button("Cancel", "secondary", () => pDialog.close()), next));
  };

  const makeSwitch = (label, checked, onChange, labelId, trailing) => {
    const sw = h("button", { class: "pr-switch", type: "button", role: "switch", "aria-checked": String(checked), "aria-labelledby": labelId }, h("span", { class: "pr-switch-knob" }));
    sw.addEventListener("click", () => {
      const on = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(on));
      onChange(on);
    });
    return h("div", { class: "pr-switch-row" }, sw, h("span", { class: "pr-switch-label", id: labelId, text: label }), trailing || null);
  };

  const OPTIONS = [
    { key: "org", label: "Everyone in your organization" },
    { key: "external", label: "Everyone including external", soon: true },
    { key: "people", label: "Choose People", soon: true }
  ];

  const privacyStep = () => {
    const selected = h("span", { class: "pr-dd-value", id: "pr-dd-value", text: "Everyone in your organisation" });
    const trigger = h("button", { class: "pr-dd-btn", type: "button", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-labelledby": "pr-vis-label pr-dd-value" }, selected, img("p-b1219.svg", "pr-dd-chevron", 20, 20));
    const list = h("div", { class: "pr-dd-list", role: "listbox", "aria-labelledby": "pr-vis-label", hidden: true });
    const hideList = refocus => {
      if (list.hidden) return false;
      list.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      if (refocus) trigger.focus({ preventScroll: true });
      return true;
    };
    const items = OPTIONS.map(option => {
      const item = h("div", { class: "pr-dd-item", role: "option", "aria-selected": String(draft.visibility === option.key), "aria-disabled": option.soon ? "true" : null, tabindex: "-1" },
        h("span", { class: "pr-dd-item-text", text: option.label }), option.soon ? h("span", { class: "pr-dd-soon", text: "coming soon" }) : null);
      if (!option.soon) {
        item.addEventListener("click", () => {
          draft.visibility = option.key;
          for (const other of list.children) other.setAttribute("aria-selected", String(other === item));
          hideList(true);
        });
        item.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); item.click(); } });
      }
      list.append(item);
      return item;
    });
    const showList = () => {
      list.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      items.find(item => item.getAttribute("aria-disabled") !== "true")?.focus({ preventScroll: true });
    };
    closeList = () => hideList(true);
    trigger.addEventListener("click", () => (list.hidden ? showList() : hideList(true)));
    trigger.addEventListener("keydown", event => { if (event.key === "ArrowDown" && list.hidden) { event.preventDefault(); showList(); } });
    list.addEventListener("focusout", event => { if (!list.contains(event.relatedTarget) && event.relatedTarget !== trigger) hideList(false); });

    const noteField = field({ value: draft.note, placeholder: "Enter your privacy note", maxlength: String(NOTE_LIMIT), "aria-label": "Privacy note" }, value => { draft.note = value; });
    noteField.hidden = !draft.noteOn;
    const teams = makeSwitch("Show your pronouns only in Teams", draft.onlyInTeams, on => { draft.onlyInTeams = on; }, "pr-sw-teams");
    const note = makeSwitch("Add a privacy note next to your pronouns", draft.noteOn, on => {
      draft.noteOn = on;
      noteField.hidden = !on;
      if (on) fieldInput(noteField).focus();
    }, "pr-sw-note", h("span", { class: "pr-info-23", "aria-hidden": "true" }, img("p-88b4c.svg", "", 23, 23)));

    return dialogShell("pr-dlg--privacy", "pr-priv-title",
      h("div", { class: "pr-dlg-head" }, h("h3", { id: "pr-priv-title", text: "Privacy settings" })),
      h("div", { class: "pr-dlg-body pr-dlg-body--priv" },
        h("div", { class: "pr-vis" },
          h("div", { class: "pr-vis-label" }, h("span", { id: "pr-vis-label", text: "Choose who can see your pronouns" }), h("span", { class: "pr-info-12", "aria-hidden": "true" }, img("p-e2446.svg", "", 12, 12))),
          h("div", { class: "pr-dd" }, trigger, list)),
        h("div", { class: "pr-rule", "aria-hidden": "true" }),
        h("div", { class: "pr-switches" }, teams, note, noteField)),
      h("div", { class: "pr-foot" }, button("Back", "secondary", () => { hideList(false); step = "add"; renderStep(); }), button("Save", "primary", saveProfile)));
  };

  const saveProfile = () => {
    const pronouns = draft.pronouns.trim();
    if (!pronouns) return;
    Object.assign(profile, { pronouns, visibility: draft.visibility, onlyInTeams: draft.onlyInTeams, noteOn: draft.noteOn, note: draft.note.trim() });
    renderBadge();
    pDialog.close();
    live.textContent = `Pronouns saved: ${pronouns}.${hasNote() ? " Privacy note added." : ""}`;
  };

  badge.addEventListener("click", () => {
    setCoach(false);
    Object.assign(draft, profile);
    step = profile.pronouns ? "add" : "intro1";
    renderStep();
  });
  renderBadge();

  /* ================= PRE-JOIN ================= */
  const J = makeView("prejoin", { x: 359, y: 161, w: 1202, h: 758 }, "Choose your audio and video options");
  const pronounInput = h("input", { class: "pr-pj-input", type: "text", placeholder: "Enter your Pronouns", maxlength: String(PRONOUN_LIMIT), autocomplete: "off", spellcheck: "false", "aria-label": "Enter your Pronouns" });
  const useProfile = h("button", { class: "pr-pj-switch", type: "button", role: "switch", "aria-checked": "false", "aria-labelledby": "pr-pj-use-label" }, h("span", { class: "pr-pj-knob" }));
  const syncPrejoin = () => {
    pronounInput.value = meet.draft;
    useProfile.setAttribute("aria-checked", String(meet.useProfile));
  };
  pronounInput.addEventListener("input", () => {
    meet.draft = pronounInput.value;
    meet.useProfile = meet.draft.trim() !== "" && meet.draft.trim() === meet.profilePronouns;
    useProfile.setAttribute("aria-checked", String(meet.useProfile));
  });
  useProfile.addEventListener("click", () => {
    meet.useProfile = !meet.useProfile;
    meet.draft = meet.useProfile ? meet.profilePronouns : "";
    syncPrejoin();
    live.textContent = meet.useProfile ? `Using your profile pronouns: ${meet.profilePronouns}.` : "Pronouns cleared.";
  });

  const cancelJoin = button("Cancel", "dark", () => {
    meet.draft = "";
    meet.useProfile = false;
    syncPrejoin();
    pronounInput.focus();
    live.textContent = "Pronouns cleared.";
  });
  const joinNow = button("Join now", "dark-primary", () => join());
  J.append(h("div", { class: "pr-pj" },
    h("h3", { class: "pr-pj-title", text: "Choose your audio and video options" }),
    img("prejoin-video.png", "pr-pj-video", 518, 350, "Camera preview"),
    img("prejoin-audio.png", "pr-pj-audio", 448, 195, "Audio source: Internal Mic and Speaker"),
    h("div", { class: "pr-pj-panel" },
      h("div", { class: "pr-pj-row" }, img("j-person-chat.svg", "", 24, 24), pronounInput),
      h("div", { class: "pr-pj-use" }, h("span", { class: "pr-pj-use-label", id: "pr-pj-use-label", text: "Use my pronouns in profile" }), useProfile),
      h("p", { class: "pr-pj-note" }, h("span", { class: "pr-pj-note-icon", "aria-hidden": "true" }, img("p-e2446.svg", "", 12, 12)), h("span", { text: "You share your pronouns with everyone in this meeting." }))),
    h("div", { class: "pr-pj-actions" }, cancelJoin, joinNow)));
  pronounInput.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); join(); } });

  /* ================= MEETING ================= */
  const M = makeView("meeting", { x: 277, y: 156, w: 1366, h: 768 }, "Teams meeting");
  const chatWin = h("div", { class: "pr-chatwin" });
  const mtg = h("div", { class: "pr-mtg" }, img("meeting-chat.jpg", "pr-abs", 1366, 768, "Teams meeting with five video tiles and the participant list"));
  chatWin.append(mtg);

  const tag = (text, semi) => h("span", { class: `pr-tag${semi ? " pr-tag--semi" : ""}`, text });
  const TILES = [
    { name: "Serena Davis", file: "t-serena.jpg", box: [0, 84, 421, 408.5], inset: [0, 2, 3.5, 4] },
    { name: "Aadi Kapoor", file: "t-aadi.jpg", box: [421, 84, 421, 408.5], inset: [0, 4, 3.5, 2], mine: true },
    { name: "Babak Shammas", file: "t-babak.jpg", box: [0, 492.5, 280.67, 275.5], inset: [0, 0.67, 3.5, 4] },
    { name: "Charlotte de Crum", file: "t-charlotte.jpg", box: [280.67, 492.5, 280.67, 275.5], inset: [0, 2.67, 3.5, 3] },
    { name: "Danielle Booker", file: "t-danielle.jpg", box: [561.33, 492.5, 280.67, 275.5], inset: [0, 3.67, 3.5, 1], tag: "She/Her" }
  ];
  let mineLabel = null;
  for (const tile of TILES) {
    const [left, top, width, height] = tile.box;
    const [t, r, b, l] = tile.inset;
    const label = h("div", { class: "pr-label" }, h("span", { class: "pr-label-name", text: tile.name }), tile.tag ? tag(tile.tag) : null);
    if (tile.mine) mineLabel = label;
    mtg.append(h("div", { class: "pr-tile", style: { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` } },
      h("div", { class: "pr-tile-in", style: { inset: `${t}px ${r}px ${b}px ${l}px` } }, img(tile.file, "pr-tile-img", 415, 405), label)));
  }

  /* Own row in the participant list: covers the baked name and keeps the baked avatar and microphone. */
  const rowTag = h("button", { class: "pr-tag pr-tag--semi pr-row-tag", type: "button", hidden: true });
  const avatarBtn = h("button", { class: "pr-row-avatar", type: "button", "aria-label": "Aadi Kapoor, profile card", "aria-expanded": "false", "aria-controls": "pr-lpc" });
  mtg.append(h("div", { class: "pr-row" }, h("span", { class: "pr-row-name", text: "Aadi Kapoor" }), rowTag), avatarBtn);

  /* Presenter notice */
  const noticeText = h("span", { class: "pr-notice-text" });
  const noticeDelete = h("button", { class: "pr-sbtn pr-sbtn--secondary", type: "button", text: "Delete" });
  const noticeChange = h("button", { class: "pr-sbtn pr-sbtn--primary", type: "button", text: "Change Pronouns" });
  const noticeClose = h("button", { class: "pr-notice-x", type: "button", "aria-label": "Dismiss" }, glyph(`<svg viewBox="0 0 24 24" width="16" height="16" focusable="false"><path d="${DISMISS}" fill="currentColor"/></svg>`, 16));
  const WARNING = '<svg viewBox="0 0 20 20" width="20" height="20" focusable="false"><path d="M10 2.6 18.4 17H1.6Z" fill="#fff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 7.6v4.2" stroke="#292828" stroke-width="1.5" stroke-linecap="round"/><circle cx="10" cy="14.2" r=".9" fill="#292828"/></svg>';
  const notice = h("div", { class: "pr-notice", role: "group", "aria-label": "Your pronouns in this meeting", hidden: true },
    h("div", { class: "pr-notice-msg" }, glyph(WARNING, 20), noticeText),
    h("div", { class: "pr-notice-actions" }, h("div", { class: "pr-notice-btns" }, noticeDelete, noticeChange), noticeClose));
  mtg.append(notice);

  /* Profile card for Aadi, from the participant list */
  const lpcBadge = h("div", { class: "pr-lpc-badge", hidden: true });
  const lpcLine = (file, content) => h("div", { class: "pr-lpc-line" }, img(file, "", 20, 20), content);
  const lpc = h("div", { class: "pr-lpc", id: "pr-lpc", role: "dialog", "aria-label": "Profile card for Aadi Kapoor", hidden: true },
    h("div", { class: "pr-lpc-top" },
      h("div", { class: "pr-lpc-av" }, img("l-aadi.png", "", 72, 72), img("h-c4465.svg", "pr-lpc-presence", 16, 16)),
      h("div", { class: "pr-lpc-id" },
        h("div", { class: "pr-lpc-nm" }, h("span", { text: "Aadi Kapoor" }), img("l-mic.svg", "", 16, 16)),
        lpcBadge,
        h("p", { class: "pr-lpc-role", text: "Senior Researcher" }), h("p", { class: "pr-lpc-dept", text: "Research & Development" }))),
    h("div", { class: "pr-lpc-actions", "aria-hidden": "true" }, ...["l-chat.svg", "l-org.svg", "l-video.svg", "l-call.svg"].map(file => h("span", {}, img(file, "", 20, 20)))),
    h("div", { class: "pr-lpc-rule", "aria-hidden": "true" }),
    h("div", { class: "pr-lpc-list" },
      h("div", { class: "pr-lpc-line" }, h("span", { class: "pr-lpc-avail" }, img("h-c4465.svg", "", 16, 16)), h("span", { text: "Available  •  Free until 8:00 PM" })),
      lpcLine("l-clock.svg", h("span", { text: "10:28 AM - You’re 9h ahead" })),
      lpcLine("l-mail.svg", h("span", { class: "pr-lpc-link", text: "aadi.kapoor@microsoft.com" })),
      lpcLine("l-call.svg", h("span", { class: "pr-lpc-link", text: "+47 452 26 565" })),
      lpcLine("l-location.svg", h("span", { text: "Redmond, Building 32 / 4393" })),
      h("p", { class: "pr-lpc-more", text: "Show more" })),
    img("l-line.svg", "pr-lpc-sep", 292, 1),
    h("div", { class: "pr-lpc-reports" },
      h("p", { class: "pr-lpc-h", text: "Reports to" }),
      h("div", { class: "pr-lpc-person" }, img("l-babak.png", "pr-lpc-pav", 28, 28), h("p", { class: "pr-lpc-pname", text: "Babak Shammas" }), h("p", { class: "pr-lpc-prole", text: "Design Director" })),
      h("p", { class: "pr-lpc-org", text: "Show organization" })));
  mtg.append(lpc);

  const leave = h("button", { class: "pr-leave", type: "button", "aria-label": "Leave the meeting" });
  mtg.append(leave);

  const scrim = h("div", { class: "pr-mscrim", "aria-hidden": "true", hidden: true });
  const mDialog = makeHost(M, chatWin, open => { scrim.hidden = !open; });
  M.append(chatWin, scrim);

  const renderMeeting = () => {
    const shared = meet.shared;
    mineLabel.querySelector(".pr-tag")?.remove();
    if (shared) mineLabel.append(tag(shared));
    rowTag.hidden = !shared;
    rowTag.textContent = shared ? spaced(shared) : "";
    if (shared) rowTag.setAttribute("aria-label", `Your pronouns: ${shared}. Show change and delete options`);
    noticeText.textContent = `You’re sharing your pronouns: ${shared}`;
    notice.hidden = !(shared && meet.notice);
    lpcBadge.hidden = !shared;
    lpcBadge.textContent = shared;
  };

  const closeLpc = refocus => {
    if (lpc.hidden) return;
    lpc.hidden = true;
    avatarBtn.setAttribute("aria-expanded", "false");
    if (refocus) avatarBtn.focus({ preventScroll: true });
  };
  avatarBtn.addEventListener("click", () => {
    if (lpc.hidden) { lpc.hidden = false; avatarBtn.setAttribute("aria-expanded", "true"); }
    else closeLpc(false);
  });
  mtg.addEventListener("keydown", event => { if (event.key === "Escape" && !lpc.hidden) { event.stopPropagation(); closeLpc(true); } });
  mtg.addEventListener("pointerdown", event => { if (!lpc.hidden && !lpc.contains(event.target) && !avatarBtn.contains(event.target)) closeLpc(false); });

  rowTag.addEventListener("click", () => { meet.notice = true; renderMeeting(); noticeChange.focus({ preventScroll: true }); });
  noticeClose.addEventListener("click", () => { meet.notice = false; renderMeeting(); rowTag.focus({ preventScroll: true }); });
  noticeDelete.addEventListener("click", () => {
    meet.shared = "";
    meet.notice = false;
    renderMeeting();
    leave.focus({ preventScroll: true });
    live.textContent = "Your pronouns were deleted from this meeting.";
  });

  /* Change pronouns reuses the Add your pronouns dialog styling. */
  noticeChange.addEventListener("click", () => {
    const state = { value: meet.shared };
    const save = button("Save", "primary", () => {
      const value = state.value.trim();
      if (!value) return;
      meet.shared = value;
      meet.notice = true;
      renderMeeting();
      mDialog.close();
      live.textContent = `You’re sharing your pronouns: ${value}.`;
    });
    save.disabled = !state.value.trim();
    const input = field({ value: state.value, placeholder: "Enter your pronouns or select a suggestion", maxlength: String(PRONOUN_LIMIT), "aria-label": "Pronouns", "data-autofocus": "" }, value => { state.value = value; save.disabled = !value.trim(); });
    mDialog.open(dialogShell("pr-dlg--change", "pr-chg-title",
      h("div", { class: "pr-dlg-head" }, h("h3", { id: "pr-chg-title", text: "Add your pronouns" })),
      h("div", { class: "pr-dlg-body" }, h("div", { class: "pr-entry" }, input, suggestions(input, value => { state.value = value; save.disabled = !value.trim(); }))),
      h("div", { class: "pr-foot" }, button("Cancel", "secondary", () => mDialog.close()), save)), noticeChange);
    mDialog.focusFirst();
  });

  leave.addEventListener("click", () => {
    closeLpc(false);
    meet.joined = false;
    meet.notice = false;
    meet.draft = meet.shared;
    meet.useProfile = meet.shared !== "" && meet.shared === meet.profilePronouns;
    syncPrejoin();
    show("meeting");
    joinNow.focus({ preventScroll: true });
    live.textContent = "You left the meeting.";
  });

  function join() {
    const value = meet.draft.trim();
    meet.shared = value;
    meet.notice = Boolean(value);
    meet.joined = true;
    renderMeeting();
    show("meeting");
    (value ? noticeChange : leave).focus({ preventScroll: true });
    live.textContent = value ? `You joined the meeting. You’re sharing your pronouns: ${value}.` : "You joined the meeting.";
  }

  stage.append(live);
  syncPrejoin();
  renderMeeting();
  show("profile");
  stage.addEventListener("wp-teardown", () => { pDialog.close(); mDialog.close(); });
});

WP.registerDemo("pronouns", async d => {
  const chip = text => ({ css: ".pr-chip", text });
  await d.say("Select Pronouns on the profile card", 900);
  await d.click(".pr-badge");
  await d.say("A short intro explains what pronouns are", 1300);
  await d.click(".pr-link");
  await d.say("It also covers avoiding assumptions", 1200);
  await d.click(".pr-dlg .pr-btn--primary");
  await d.say("Type your pronouns or pick a suggestion", 900);
  await d.click(chip("They/Them"));
  await d.wait(700);
  await d.click(".pr-dlg--add .pr-btn--primary");
  await d.say("Choose who can see your pronouns", 900);
  await d.click(".pr-dd-btn");
  await d.say("Other audiences are marked coming soon", 1300);
  await d.key("Escape");
  await d.wait(500);
  await d.say("Add a privacy note if you want one", 700);
  await d.click('.pr-switch[aria-labelledby="pr-sw-note"]');
  await d.type(".pr-switches .pr-input", "Don’t share my pronouns with my family.", 32);
  await d.wait(600);
  await d.click(".pr-dlg--privacy .pr-btn--primary");
  await d.say("The profile card shows your pronouns", 1200);
  await d.say("Hover the badge to read the privacy note", 1500);
  await d.say("In a meeting, set pronouns before you join", 600);
  await d.click({ css: ".pr-tab", text: "Join a meeting" });
  await d.wait(500);
  await d.type(".pr-pj-input", "They/Them", 10);
  await d.wait(800);
  await d.click(".pr-btn--dark-primary");
  await d.say("They show on your tile and in the list", 1800);
  await d.say("Change them from the notice", 700);
  await d.click(".pr-sbtn--primary");
  await d.wait(600);
  await d.click(chip("She/Her"));
  await d.wait(800);
  await d.click(".pr-dlg--change .pr-btn--primary");
  await d.say("The tile and list update", 1600);
  await d.say("Delete removes them from the meeting", 700);
  await d.click(".pr-sbtn--secondary");
  await d.say("", 1600);
});
