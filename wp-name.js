/* Name Pronunciation: the Teams desktop profile card and "Add name pronunciation" dialog, and the Teams mobile profile card with its bottom sheet and "Record your name" dialog, as designed (MVP 1), sharing one working recorder. */
WP.register("name-pronunciation", (stage, { h, scene, reducedMotion, uid }) => {
  const MAX_SECONDS = 10;
  const A = file => `assets/np/${file}`;
  const img = (file, cls, size) => h("img", { src: A(file), alt: "", class: cls, width: size, height: size, draggable: "false" });
  const pic = (file, cls) => h("img", { src: A(file), alt: "", class: cls, draggable: "false" });
  const fmt = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, "0")}`;

  /* ---------- Shared: the saved recording, the recorder and clip playback ---------- */
  let saved = null; // { url, seconds }
  const setSaved = next => {
    if (saved && (!next || saved.url !== next.url)) URL.revokeObjectURL(saved.url);
    saved = next;
  };

  const core = (() => {
    let session = 0; // bumped whenever pending work must be ignored (dialog closed, retake, new attempt)
    let denials = 0;
    let rec = null; // { url, seconds, borrowed }: borrowed means the URL belongs to the saved recording
    let stream = null;
    let recorder = null;
    let chunks = [];
    let startedAt = 0;
    let raf = 0;
    let audio = null;
    let analyser = null;
    let audioCtx = null;

    const release = () => {
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach(track => track.stop());
      audioCtx?.close().catch(() => {});
      stream = null;
      audioCtx = null;
      analyser = null;
    };
    const dropRec = () => {
      if (rec && !rec.borrowed) URL.revokeObjectURL(rec.url);
      rec = null;
    };

    const api = {
      errorText: "Access to your microphone has been denied",
      get rec() { return rec; },
      reset() { denials = 0; },
      adopt(clip) { rec = { url: clip.url, seconds: clip.seconds, borrowed: true }; },
      commit() {
        const clip = rec && { url: rec.url, seconds: rec.seconds };
        rec = null;
        return clip;
      },
      drop(onStop) {
        api.stopPreview(onStop);
        session += 1;
        dropRec();
      },
      cancel(onStop) {
        session += 1;
        api.stopPreview(onStop);
        if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch { /* already stopped */ } }
        release();
        dropRec();
      },
      discard(onStop) {
        api.stopPreview(onStop);
        session += 1;
      },

      async begin({ alive, onRecording, onTick, onStopped, onFail }) {
        const mine = ++session;
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
          api.errorText = "This browser can't record audio";
          return onFail("denied");
        }
        try {
          const media = stage.classList.contains("is-demo") ? await demoStream() : await navigator.mediaDevices.getUserMedia({ audio: true });
          if (mine !== session || !alive()) { media.getTracks().forEach(track => track.stop()); return; }
          stream = media;
        } catch (error) {
          if (mine !== session || !alive()) return;
          if (error?.name === "NotFoundError") {
            api.errorText = "No microphone was found";
            return onFail("denied");
          }
          denials += 1;
          let permission = "";
          try { permission = (await navigator.permissions.query({ name: "microphone" })).state; } catch { /* permissions API unavailable */ }
          api.errorText = "Access to your microphone has been denied";
          return onFail(denials > 1 || permission === "denied" ? "blocked" : "denied");
        }
        chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.addEventListener("dataavailable", event => event.data.size && chunks.push(event.data));
        recorder.addEventListener("stop", () => {
          if (mine !== session) return;
          const seconds = Math.max(1, Math.min(MAX_SECONDS, Math.round((performance.now() - startedAt) / 1000)));
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          release();
          dropRec();
          rec = { url: URL.createObjectURL(blob), seconds };
          onStopped(rec);
        });
        try {
          audioCtx = new AudioContext();
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          audioCtx.createMediaStreamSource(stream).connect(analyser);
        } catch { analyser = null; }
        onRecording();
        startedAt = performance.now();
        recorder.start();
        const data = new Uint8Array(128);
        const tick = () => {
          const elapsed = (performance.now() - startedAt) / 1000;
          let level = 0;
          if (stage.classList.contains("is-demo")) level = reducedMotion() ? 0 : 0.35 + 0.35 * Math.abs(Math.sin(elapsed * 7.3)) * Math.abs(Math.sin(elapsed * 2.1));
          else if (analyser && !reducedMotion()) {
            analyser.getByteTimeDomainData(data);
            let peak = 0;
            for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
            level = Math.min(1, peak / 90);
          }
          onTick(elapsed, level);
          if (elapsed >= MAX_SECONDS) return api.stop();
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },

      stop() {
        cancelAnimationFrame(raf);
        if (recorder && recorder.state !== "inactive") recorder.stop();
      },

      stopPreview(onStop) {
        cancelAnimationFrame(raf);
        if (audio) { audio.pause(); audio = null; }
        onStop?.();
      },

      togglePreview({ onPlay, onTick, onStop, onEnd }) {
        if (audio) return api.stopPreview(onStop);
        const mine = audio = new Audio(rec.url);
        mine.muted = stage.classList.contains("is-demo");
        onPlay();
        const update = () => {
          const t = Math.min(rec.seconds, mine.currentTime || 0);
          onTick(t, rec.seconds);
          if (audio === mine && !mine.paused) raf = requestAnimationFrame(update);
        };
        mine.addEventListener("ended", () => { if (audio !== mine) return; api.stopPreview(onStop); onEnd?.(); });
        mine.play().then(update).catch(() => { if (audio === mine) api.stopPreview(onStop); });
      }
    };
    return api;
  })();

  /* Plays the saved recording on a card, reporting progress as a 0 to 1 ratio. */
  const clip = (() => {
    let audio = null;
    let raf = 0;
    let hooks = null;
    const finish = () => {
      cancelAnimationFrame(raf);
      const done = hooks;
      audio = null;
      hooks = null;
      done?.onEnd?.();
    };
    const api = {
      get playing() { return Boolean(audio); },
      play(url, seconds, next) {
        api.stop();
        const mine = audio = new Audio(url);
        mine.muted = stage.classList.contains("is-demo");
        hooks = next;
        next.onStart?.();
        const tick = () => {
          if (audio !== mine) return;
          const duration = Number.isFinite(mine.duration) && mine.duration > 0 ? mine.duration : seconds;
          next.onProgress?.(Math.min(1, mine.currentTime / duration));
          if (!mine.paused) raf = requestAnimationFrame(tick);
        };
        const ended = () => { if (audio === mine) finish(); };
        mine.addEventListener("ended", ended);
        mine.addEventListener("pause", ended);
        mine.play().then(tick).catch(error => {
          ended();
          console.error("Name pronunciation playback failed", error);
          next.onFail?.(error);
        });
      },
      stop() {
        if (!audio) return;
        const previous = audio;
        finish();
        previous.pause();
      }
    };
    return api;
  })();

  const visible = element => element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible";
  const trapTab = (event, root) => {
    if (event.key !== "Tab") return;
    const items = [...root.querySelectorAll("button:not([disabled])")].filter(visible);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  /* ---------- Desktop (Teams desktop MVP 1) ---------- */
  const desktopView = host => {
    const canvas = scene(host, { width: 1440, height: 810, crop: { x: 320, y: 58, w: 800, h: 741 } });
    canvas.classList.add("np-scene");

    let state = "start"; // start | recording | preview | denied | blocked
    let dialog = null;

    const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });
    const nameButton = h("button", { class: "np-name-play", type: "button", text: "Tim Deboer", "aria-label": "Play pronunciation of Tim Deboer", title: "Play computer-generated demo pronunciation" });
    nameButton.addEventListener("click", () => {
      if (clip.playing) return clip.stop();
      live.classList.add("visually-hidden");
      live.textContent = saved ? "Playing your saved pronunciation." : "Playing computer-generated demo pronunciation, not a person's recording.";
      clip.play(saved?.url || A("demo-tim.wav"), saved?.seconds || 2, {
        onStart: () => nameButton.classList.add("is-playing"),
        onEnd: () => nameButton.classList.remove("is-playing"),
        onFail: () => { live.classList.remove("visually-hidden"); live.textContent = "Audio could not play. Please try again."; }
      });
    });

    /* ---------- Card ---------- */
    const shell = h("img", { class: "np-shell", src: A("teams-window.png"), alt: "Microsoft Teams chat window behind the profile card", width: 1440, height: 810, draggable: "false" });
    const scrim = h("div", { class: "np-scrim", "aria-hidden": "true" });

    const decorative = file => h("span", { class: "np-iconbtn np-iconbtn--static", "aria-hidden": "true" }, img(file, "", 20));

    const pronunciationBtn = h("button", { class: "np-iconbtn np-pron", type: "button" });
    const refreshPronunciation = () => {
      pronunciationBtn.textContent = "";
      nameButton.title = saved ? "Play your saved pronunciation" : "Play computer-generated demo pronunciation";
      if (saved) {
        pronunciationBtn.append(img("c-speaker.svg", "np-speaker", 20));
        pronunciationBtn.setAttribute("aria-label", "Play how to pronounce Tim Deboer");
      } else {
        pronunciationBtn.append(img("c-5acad.svg", "", 24));
        pronunciationBtn.setAttribute("aria-label", "Add name pronunciation");
      }
    };

    const tabs = [
      { key: "overview", label: "Overview" },
      { key: "contact", label: "Contact" },
      { key: "organization", label: "Organization" },
      { key: "linkedin", label: "LinkedIn" }
    ];
    const tabButtons = new Map();
    const tabNav = h("nav", { class: "np-tabs", "aria-label": "Profile sections" });
    for (const tab of tabs) {
      const button = h("button", { class: "np-tab", type: "button", "data-t": tab.label }, h("span", { text: tab.label }));
      button.addEventListener("click", () => goTo(tab.key));
      tabButtons.set(tab.key, button);
      tabNav.append(button);
    }

    const closeButton = h("button", { class: "np-close", type: "button", "aria-label": "Close profile card" }, img("c-adf3a.svg", "", 16));

    const header = h("header", { class: "np-head" },
      h("div", { class: "np-avatar" }, img("c-6df9c.png", "np-photo", 96), img("c-fd0d8.svg", "np-presence", 28)),
      h("div", { class: "np-who" },
        h("div", { class: "np-name" }, h("h3", { "aria-label": "Tim Deboer" }, nameButton), pronunciationBtn),
        h("div", { class: "np-title" }, h("span", { class: "np-badge", text: "He/Him" }), h("span", { text: "Designer • Research & Development" })),
        h("div", { class: "np-actions" }, decorative("c-c53a2.svg"), decorative("c-eae4b.svg"), decorative("c-58f4b.svg"), decorative("c-4ca71.svg"), decorative("c-543fe.svg"))),
      closeButton,
      tabNav);

    const link = text => h("span", { class: "np-link", text });
    const contactCell = (icon, label, value, isLink = true) => h("div", { class: "np-cell" }, img(icon, "np-cell-icon", 20), h("div", {}, h("span", { class: "np-label", text: label }), isLink ? link(value) : h("span", { class: "np-value", text: value })));
    const sectionHeader = (text, icon) => h("div", { class: "np-section" }, icon ? img(icon, "", 16) : null, h("h4", { text }));
    const job = (logo, role, company, dates) => h("div", { class: "np-job" }, img(logo, "np-logo", 40), h("div", {}, h("p", { class: "np-job-role", text: role }), h("p", { class: "np-job-co", text: company }), h("p", { class: "np-job-dates", text: dates })));

    const availability = h("section", { class: "np-avail", "data-section": "overview" },
      h("div", { class: "np-avail-top" },
        img("c-2d890.svg", "np-avail-icon", 16),
        h("div", {}, h("p", { class: "np-strong", text: "Available • Free until 6:00 PM" }), h("p", { text: "Work hours 5:00 PM - 2:00 AM" })),
        h("span", { class: "np-office" }, img("c-5242f.svg", "", 20), "In the office")),
      h("div", { class: "np-avail-time" }, img("c-30c4d.svg", "np-avail-icon", 20), h("p", {}, h("span", { class: "np-strong", text: "5:30 AM" }), " - Your time zone is 9 hours ahead")));

    const contact = h("section", { class: "np-block", "data-section": "contact" },
      sectionHeader("Contact"),
      h("div", { class: "np-grid" },
        contactCell("c-26234.svg", "Work email", "aadikapoor@contoso.com"),
        contactCell("c-26234.svg", "Email", "aadi@gmail.com"),
        contactCell("c-57b87.svg", "Mobile", "+1 (425) 888-8888"),
        contactCell("c-57b87.svg", "Work phone", "+1 452 321 456"),
        contactCell("c-e4280.svg", "Business Address", "Oslo, Norway"),
        contactCell("c-cf03b.svg", "Company", "Contoso", false)),
      h("p", { class: "np-more" }, link("Show more contact information")));

    const org = h("section", { class: "np-block np-block--ruled", "data-section": "organization" },
      sectionHeader("Reports to"),
      h("div", { class: "np-person" }, img("c-af96d.png", "np-person-photo", 40), h("div", {}, h("p", { class: "np-person-name", text: "Babak Shammas" }), h("p", { class: "np-person-role", text: "Design Director" }))),
      h("p", { class: "np-more" }, link("Show organization")));

    const linkedin = h("section", { class: "np-block np-block--ruled", "data-section": "linkedin" },
      sectionHeader("LinkedIn", "c-b74dd.svg"),
      h("p", { class: "np-exp", text: "Experience" }),
      job("c-contoso.png", "Senior Marketer", "Contoso", "Mar 2020 - Present"),
      job("c-relecloud.png", "Marketing Specialist", "Relecloud", "Nov 2017 - Feb 2020"),
      h("p", { class: "np-more" }, link("Show more from LinkedIn")));

    const body = h("div", { class: "np-body", tabindex: "0", role: "region", "aria-label": "Profile details" }, availability, contact, org, linkedin);
    const card = h("div", { class: "np-card", role: "group", "aria-label": "Profile card for Tim Deboer" }, header, body, h("div", { class: "np-card-scrim", "aria-hidden": "true" }));

    const reopen = h("button", { class: "np-reopen", type: "button", hidden: true, text: "Open Tim's profile card" });

    const goTo = key => {
      const target = key === "overview" ? 0 : body.querySelector(`[data-section="${key}"]`).offsetTop - 12;
      body.scrollTo({ top: target, behavior: reducedMotion() ? "auto" : "smooth" });
      setActiveTab(key);
    };
    const setActiveTab = key => {
      for (const [name, button] of tabButtons) {
        if (name === key) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      }
    };
    body.addEventListener("scroll", () => {
      let current = "overview";
      for (const tab of tabs.slice(1)) if (body.scrollTop >= body.querySelector(`[data-section="${tab.key}"]`).offsetTop - 80) current = tab.key;
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) current = "linkedin";
      setActiveTab(current);
    }, { passive: true });
    setActiveTab("overview");

    closeButton.addEventListener("click", () => {
      card.hidden = true;
      reopen.hidden = false;
      reopen.focus({ preventScroll: true });
    });
    reopen.addEventListener("click", () => {
      card.hidden = false;
      reopen.hidden = true;
      pronunciationBtn.focus({ preventScroll: true });
    });

    /* ---------- Playback of the saved recording on the card ---------- */
    pronunciationBtn.addEventListener("click", () => {
      if (!saved) return openDialog();
      clip.play(saved.url, saved.seconds, {
        onStart: () => pronunciationBtn.classList.add("is-playing"),
        onEnd: () => pronunciationBtn.classList.remove("is-playing")
      });
    });

    /* ---------- Dialog ---------- */
    const circle = (cls, children, label, onClick, disabled = false) => {
      const button = h("button", { class: `np-circle ${cls}`, type: "button", "aria-label": label, disabled }, ...children);
      if (onClick) button.addEventListener("click", onClick);
      return button;
    };
    const bar = h("span", { class: "np-bar", "aria-hidden": "true" }, h("span", { class: "np-fill" }));
    const fill = bar.firstChild;
    const time = h("span", { class: "np-time" });
    let halo = null;

    const setProgress = ratio => { fill.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`; };

    const renderEdit = () => {
      const area = dialog.querySelector(".np-edit");
      area.textContent = "";
      area.dataset.state = state;
      const copy = text => h("p", { class: "np-copy", text });
      if (state === "start" || state === "denied" || state === "blocked") {
        const mic = state === "blocked"
          ? circle("np-circle--off", [img("d-mic-gray.svg", "np-mic", 24)], "Microphone unavailable", null, true)
          : circle("np-circle--brand", [img("d-mic.svg", "np-mic", 24)], "Start recording", beginRecording);
        const text = h("div", { class: "np-text" });
        if (state === "start") text.append(copy("Make sure you're in a quiet environment. Use a headset to ensure best experience and quality. Select the microphone button and record up to 10 seconds."));
        else {
          text.append(copy("To continue, please check your browser website settings and enable microphone access."));
          if (state === "denied") text.append(h("p", { class: "np-error", role: "alert" }, img("d-error.svg", "", 12), core.errorText));
        }
        area.append(h("div", { class: "np-slot" }, mic), text);
        dialog.querySelector(".np-save").disabled = true;
      } else if (state === "recording") {
        halo = img("d-399db.svg", "np-halo", 60);
        const stop = circle("np-circle--pressed", [img("d-f43be.svg", "np-mic", 24)], "Stop recording", () => core.stop());
        area.append(h("div", { class: "np-slot np-slot--halo" }, halo, stop), h("div", { class: "np-text" }, copy("Select the stop icon to stop recording"), bar, h("div", { class: "np-timerow" }, img("d-12500.svg", "", 6), time)));
        dialog.querySelector(".np-save").disabled = true;
      } else {
        const play = circle("np-circle--brand", [], "Play recording", togglePreview);
        play.append(img("d-play.svg", "np-mic np-play", 24));
        const retake = h("button", { class: "np-retake", type: "button" }, img("d-retake.svg", "", 20), h("span", { text: "Retake" }));
        retake.addEventListener("click", retakeRecording);
        area.append(h("div", { class: "np-slot" }, play), h("div", { class: "np-text" }, copy("Select the play icon to preview."), bar, h("div", { class: "np-timerow" }, time)), retake);
        dialog.querySelector(".np-save").disabled = false;
      }
    };

    const setState = next => {
      state = next;
      renderEdit();
      if (next === "recording") time.textContent = `0:00/${fmt(MAX_SECONDS)}`;
      if (next === "preview") { setProgress(0); time.textContent = `0:00/${fmt(core.rec.seconds)}`; }
      if (next !== "recording" && next !== "preview") setProgress(0);
      const target = dialog.querySelector(".np-edit button:not([disabled])");
      if (document.activeElement === document.body || !dialog.contains(document.activeElement)) (target || dialog.querySelector(".np-cancel")).focus({ preventScroll: true });
    };

    const beginRecording = () => core.begin({
      alive: () => Boolean(dialog),
      onRecording: () => {
        setState("recording");
        live.textContent = "Recording started.";
      },
      onTick: (elapsed, level) => {
        setProgress(elapsed / MAX_SECONDS);
        time.textContent = `${fmt(elapsed)}/${fmt(MAX_SECONDS)}`;
        if (halo) halo.style.transform = `scale(${1 + level * 0.22})`;
      },
      onStopped: rec => {
        setState("preview");
        live.textContent = `Recording stopped. ${rec.seconds} seconds. Select play to preview.`;
      },
      onFail: setState
    });

    const previewHooks = {
      onPlay: () => {
        dialog.querySelector(".np-play").setAttribute("src", A("d-pause.svg"));
        dialog.querySelector(".np-circle").setAttribute("aria-label", "Pause recording");
      },
      onTick: (t, total) => {
        setProgress(t / total);
        time.textContent = `${fmt(t)}/${fmt(total)}`;
      },
      onStop: () => {
        dialog?.querySelector(".np-play")?.setAttribute("src", A("d-play.svg"));
        dialog?.querySelector(".np-circle")?.setAttribute("aria-label", "Play recording");
      },
      onEnd: () => {
        setProgress(0);
        time.textContent = `0:00/${fmt(core.rec?.seconds ?? 0)}`;
      }
    };
    const togglePreview = () => core.togglePreview(previewHooks);

    const retakeRecording = () => {
      core.discard(previewHooks.onStop);
      setState("start");
      live.textContent = "Recording discarded.";
    };

    const closeDialog = ({ silent = false } = {}) => {
      if (!dialog) return;
      core.cancel(previewHooks.onStop);
      dialog.remove();
      dialog = null;
      card.classList.remove("is-dimmed");
      card.inert = false;
      if (!silent) pronunciationBtn.focus({ preventScroll: true });
    };

    const save = () => {
      if (state !== "preview" || !core.rec) return;
      setSaved(core.commit());
      refreshPronunciation();
      closeDialog();
      live.textContent = "Name pronunciation saved. Select the speaker next to the name to play it.";
    };

    function openDialog() {
      if (dialog) return;
      state = "start";
      core.reset();
      const cancel = h("button", { class: "np-btn np-cancel", type: "button", text: "Cancel" });
      const saveButton = h("button", { class: "np-btn np-save", type: "button", disabled: true, text: "Save" });
      cancel.addEventListener("click", () => closeDialog());
      saveButton.addEventListener("click", save);
      const info = img("d-a8280.svg", "np-info", 23);
      dialog = h("div", { class: "np-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "np-dialog-title", "aria-describedby": "np-dialog-desc" },
        h("h3", { id: "np-dialog-title", text: "Add name pronunciation" }),
        h("p", { id: "np-dialog-desc", class: "np-desc" }, "Record your name and help colleagues pronounce it correctly. The recording is available to people at your work or school when they use Microsoft 365. ", info),
        h("div", { class: "np-edit" }),
        h("div", { class: "np-footer" }, cancel, saveButton));
      dialog.addEventListener("keydown", event => {
        if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeDialog(); }
        trapTab(event, dialog);
      });
      card.classList.add("is-dimmed");
      card.inert = true;
      canvas.append(dialog);
      setState("start");
      dialog.querySelector(".np-circle").focus({ preventScroll: true });
    }

    refreshPronunciation();
    canvas.append(shell, scrim, card, reopen, live);

    return {
      destroy() {
        closeDialog({ silent: true });
        clip.stop();
        host.dispatchEvent(new CustomEvent("wp-teardown"));
        host.remove();
      }
    };
  };

  /* ---------- Mobile (Teams iOS MVP 1) ---------- */
  const mobileView = host => {
    const canvas = scene(host, { width: 390, height: 878, crop: { x: 0, y: 0, w: 390, h: 878 } });
    canvas.classList.add("npm-scene");

    const NAME = "Devon Lane";
    const DESCRIPTIONS = {
      start: "Make sure you're in a quiet environment. Use a headset to ensure best experience and quality. Select the microphone button and record up to 10 seconds.",
      recording: "Select the stop icon to stop recording",
      preview: "Preview recorded pronunciation or delete to record again",
      denied: "To continue, please check your browser website settings and enable microphone access.",
      blocked: "To continue, please check your browser website settings and enable microphone access."
    };
    const GLYPHS = { start: "m-rec-mic.svg", denied: "m-rec-mic.svg", blocked: "d-mic-gray.svg", recording: "m-stop.svg" };
    const RING = 2 * Math.PI * 50;

    let state = "start"; // start | recording | preview | denied | blocked
    let sheet = null;
    let overlay = null;
    let modal = null;
    let dialog = null;
    let sheetOpenedAt = 0;
    let toastEl = null;
    let toastTimer = 0;

    const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });

    /* ---------- Screen ---------- */
    const hintId = uid("npm-hint");
    const letters = [...NAME].map(char => h("span", { text: char }));
    const nameButton = h("button", { class: "np-name-play", type: "button", "aria-label": `Play pronunciation of ${NAME}`, title: "Play computer-generated demo pronunciation" }, h("span", { "aria-hidden": "true" }, ...letters));
    const speaker = h("button", { class: "npm-pron", type: "button", "aria-describedby": hintId }, pic("m-speaker.svg", ""));
    const refreshSpeaker = () => {
      speaker.setAttribute("aria-label", saved ? `Play how to pronounce ${NAME}` : "Add name pronunciation");
      nameButton.title = saved ? "Play your saved pronunciation" : "Play computer-generated demo pronunciation";
    };

    const paintName = ratio => {
      const reached = ratio < 0 ? 0 : Math.min(letters.length, Math.floor(ratio * letters.length) + 1);
      letters.forEach((letter, index) => letter.classList.toggle("is-on", index < reached));
    };

    const listen = () => {
      if (!saved) return openDialog(speaker);
      if (clip.playing) return clip.stop();
      clip.play(saved.url, saved.seconds, {
        onStart: () => { speaker.classList.add("is-playing"); paintName(0); },
        onProgress: paintName,
        onEnd: () => { speaker.classList.remove("is-playing"); paintName(-1); }
      });
    };
    nameButton.addEventListener("click", () => {
      if (saved) return listen();
      if (clip.playing) return clip.stop();
      live.textContent = "Playing computer-generated demo pronunciation, not a person's recording.";
      clip.play(A("demo-devon.wav"), 2, {
        onStart: () => { nameButton.classList.add("is-playing"); paintName(0); },
        onProgress: paintName,
        onEnd: () => { nameButton.classList.remove("is-playing"); paintName(-1); },
        onFail: () => showToast("Audio could not play. Please try again.")
      });
    });

    let pressTimer = 0;
    let longPressed = false;
    speaker.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      longPressed = false;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => { longPressed = true; openSheet(speaker); }, 500);
    });
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) speaker.addEventListener(type, () => clearTimeout(pressTimer));
    speaker.addEventListener("click", () => {
      if (longPressed) { longPressed = false; return; }
      listen();
    });
    speaker.addEventListener("contextmenu", event => { event.preventDefault(); openSheet(speaker); });

    const updateButton = h("button", { class: "npm-btn", type: "button" }, pic("m-edit.svg", ""), h("span", { text: "Update profile" }));
    updateButton.addEventListener("click", () => openSheet(updateButton));

    const link = text => h("span", { class: "npm-link", text });
    const note = (top, accent, title, when, color) => h("div", { class: "npm-note", style: { top: `${top}px` } },
      h("div", { class: "npm-note-card" },
        h("div", { class: "npm-note-body" },
          h("div", { class: "npm-note-title" }, h("b", { style: { color }, text: title }), h("span", { text: "•" }), h("span", { text: when })),
          h("p", { class: "npm-note-text", text: "I am currently out of office, please sent me an email and I will have a look at it later." })),
        h("span", { class: "npm-note-bar", style: { background: accent } })));
    const row = (icon, content, cls = "") => h("div", { class: `npm-row ${cls}` }, pic(icon, ""), h("span", {}, content));

    const screen = h("div", { class: "npm-screen" },
      h("div", { class: "npm-status", "aria-hidden": "true" },
        h("span", { class: "npm-clock", text: "9:14" }),
        h("span", { class: "npm-cell" }, pic("m-cell.svg", "")),
        h("span", { class: "npm-wifi" }, pic("m-wifi.svg", "")),
        h("span", { class: "npm-battery" }, pic("m-battery.svg", ""))),
      h("span", { class: "npm-back", "aria-hidden": "true" }, pic("m-back.svg", "")),
      h("span", { class: "npm-star", "aria-hidden": "true" }, pic("m-star.svg", "")),
      h("section", { class: "npm-profile", "aria-label": `Profile of ${NAME}` },
        h("div", { class: "npm-avatar" }, pic("m-devon.png", "npm-photo"), h("span", { class: "npm-presence" }, pic("m-presence.svg", ""))),
        h("div", { class: "npm-details" },
          h("div", { class: "npm-name" },
            h("h3", { class: "npm-fullname", "aria-label": NAME }, nameButton),
            speaker,
            h("span", { id: hintId, class: "visually-hidden", text: "Press and hold for more options" })),
          h("div", { class: "npm-pronouns" }, h("span", { class: "npm-badge", text: "He/Him" })),
          h("p", { text: "Senior Researcher" }),
          h("p", { text: "R&D" }),
          h("p", { class: "npm-avail", text: "Available" }),
          h("div", { class: "npm-btns" }, h("span", { class: "npm-btn npm-btn--static", "aria-hidden": "true" }, pic("m-chat.svg", "")), updateButton))),
      note(290, "#b4009e", "Automatic replies", "4/12 - 4/16", "#b4009e"),
      note(383, "#5b5fc7", "Status message", "2 hours ago", "#5b5fc7"),
      h("section", { class: "npm-contact", "aria-label": "Contact" },
        h("div", { class: "npm-sub" }, h("h4", { text: "Contact" }), link("Show more")),
        row("m-clock.svg", "9:14 AM"),
        row("m-mail.svg", link("devonlane@contoso.com")),
        row("m-phone.svg", link("+1 (425) 555-1234")),
        row("m-pin.svg", "Redmond, Building 32 / 4393"),
        h("div", { class: "npm-sub" }, h("h4", { text: "Reports to" }), link("Show organisation")),
        h("div", { class: "npm-row npm-row--two" }, pic("m-collin.png", "npm-reports-photo"), h("div", {}, h("p", { class: "npm-reports-name", text: "Collin Ballinger" }), h("p", { class: "npm-reports-role", text: "Principle designer" })))),
      h("div", { class: "npm-home", "aria-hidden": "true" }, h("span")));

    /* ---------- Toast ---------- */
    const dismissToast = () => {
      clearTimeout(toastTimer);
      toastEl?.remove();
      toastEl = null;
    };
    const showToast = text => {
      dismissToast();
      const close = h("button", { class: "npm-toast-x", type: "button", "aria-label": "Dismiss" }, pic("m-dismiss.svg", ""));
      close.addEventListener("click", dismissToast);
      toastEl = h("div", { class: "npm-toast" }, h("p", { text }), close);
      canvas.append(toastEl);
      live.textContent = text;
      toastTimer = setTimeout(dismissToast, 4000);
    };

    /* ---------- Bottom sheet ---------- */
    const lock = locked => { screen.inert = locked; };

    function openSheet(trigger) {
      if (sheet || dialog) return;
      sheetOpenedAt = performance.now();
      const item = (icon, label, onPick) => {
        const button = h("button", { class: "npm-sheet-row", type: "button" }, pic(icon, ""), h("span", { text: label }));
        button.addEventListener("click", onPick);
        return button;
      };
      sheet = h("div", { class: "npm-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Update profile" },
        h("div", { class: "npm-handle", "aria-hidden": "true" }, h("span")),
        h("h3", { class: "npm-sheet-title", text: "Update profile" }),
        h("div", { class: "npm-sheet-rule", "aria-hidden": "true" }),
        h("div", { class: "npm-sheet-list" },
          item("m-photo.svg", "Profile photo", () => closeSheet(trigger)),
          item("m-mic.svg", "Name pronunciation", () => { closeSheet(trigger, { instant: true, focus: false }); openDialog(trigger); }),
          item("m-pronouns.svg", "Pronouns", () => closeSheet(trigger))),
        h("div", { class: "npm-sheet-home", "aria-hidden": "true" }, h("span")));
      overlay = h("div", { class: "npm-overlay", "aria-hidden": "true" });
      overlay.addEventListener("click", () => { if (performance.now() - sheetOpenedAt > 350) closeSheet(trigger); });
      sheet.addEventListener("keydown", event => {
        if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeSheet(trigger); }
        trapTab(event, sheet);
      });
      lock(true);
      canvas.append(overlay, sheet);
      sheet.querySelector("button").focus({ preventScroll: true });
    }

    function closeSheet(trigger, { instant = false, focus = true } = {}) {
      if (!sheet) return;
      longPressed = false;
      const leaving = [sheet, overlay];
      sheet = null;
      overlay = null;
      lock(false);
      if (focus) trigger?.focus({ preventScroll: true });
      if (instant || reducedMotion()) return leaving.forEach(el => el.remove());
      for (const el of leaving) {
        el.classList.add("is-closing");
        el.inert = true;
        setTimeout(() => el.remove(), 200);
      }
    }

    /* ---------- Dialog ---------- */
    const title = h("h3", { id: "npm-dialog-title", text: "Record your name" });
    const desc = h("p", { id: "npm-dialog-desc", class: "npm-dialog-desc" });
    const ns = (tag, attrs) => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      return el;
    };
    const ringFill = ns("circle", { class: "npm-ring-fill", cx: 60, cy: 60, r: 50 });
    const ring = ns("svg", { class: "npm-ring", viewBox: "0 0 120 120", "aria-hidden": "true" });
    ring.append(ns("circle", { class: "npm-ring-track", cx: 60, cy: 60, r: 50 }), ringFill);
    const halo = h("span", { class: "npm-halo", "aria-hidden": "true" });
    const glyph = pic("m-rec-mic.svg", "npm-glyph");
    const big = h("button", { class: "npm-big", type: "button" }, glyph);
    const label = h("p", { class: "npm-label" });
    const remove = h("button", { class: "npm-delete", type: "button", text: "Delete name pronunciation" });
    const cancel = h("button", { class: "npm-dbtn", type: "button", text: "Cancel" });
    const saveButton = h("button", { class: "npm-dbtn npm-dbtn--primary", type: "button", text: "Save" });
    let playing = false;

    const setRing = ratio => { ringFill.style.strokeDashoffset = String(RING * (1 - Math.max(0, Math.min(1, ratio)))); };

    const renderDialog = () => {
      dialog.dataset.state = state;
      dialog.dataset.playing = String(playing);
      desc.textContent = DESCRIPTIONS[state];
      glyph.setAttribute("src", A(state === "preview" ? (playing ? "m-pause.svg" : "m-play.svg") : GLYPHS[state]));
      big.disabled = state === "blocked";
      big.setAttribute("aria-label", { start: "Start recording", denied: "Start recording", blocked: "Microphone unavailable", recording: "Stop recording", preview: playing ? "Pause recording" : "Play recording" }[state]);
      label.textContent = "";
      label.classList.remove("npm-label--time");
      if (state === "preview" && !playing) label.textContent = "Play to listen";
      if (state === "denied") label.append(pic("d-error.svg", "npm-error-icon"), h("span", { role: "alert", text: core.errorText }));
      saveButton.disabled = state !== "preview";
    };

    const setState = next => {
      state = next;
      playing = false;
      setRing(0);
      halo.style.transform = "";
      renderDialog();
      if (next === "recording") setTime(0, MAX_SECONDS);
      if (!dialog.contains(document.activeElement) || document.activeElement.disabled) (big.disabled ? cancel : big).focus({ preventScroll: true });
    };

    const setTime = (current, total) => {
      label.classList.add("npm-label--time");
      label.textContent = `${fmt(current)}/${fmt(total)}`;
    };

    const beginRecording = () => core.begin({
      alive: () => Boolean(dialog),
      onRecording: () => {
        setState("recording");
        live.textContent = "Recording started.";
      },
      onTick: (elapsed, level) => {
        setRing(elapsed / MAX_SECONDS);
        setTime(elapsed, MAX_SECONDS);
        halo.style.transform = `scale(${1 + level * 0.2})`;
      },
      onStopped: rec => {
        setState("preview");
        live.textContent = `Recording stopped. ${rec.seconds} seconds. Select play to preview.`;
      },
      onFail: next => {
        setState(next);
        showToast(core.errorText);
      }
    });

    const previewHooks = {
      onPlay: () => { playing = true; renderDialog(); },
      onTick: (t, total) => { setRing(t / total); setTime(t, total); },
      onStop: () => {
        if (!dialog || !playing) return;
        playing = false;
        setRing(0);
        renderDialog();
      }
    };

    big.addEventListener("click", () => {
      if (state === "start" || state === "denied") beginRecording();
      else if (state === "recording") core.stop();
      else if (state === "preview") core.togglePreview(previewHooks);
    });

    remove.addEventListener("click", () => {
      const hadSaved = Boolean(saved);
      core.drop(previewHooks.onStop);
      if (hadSaved) {
        clip.stop();
        setSaved(null);
        refreshSpeaker();
        showToast("Name pronunciation deleted");
      }
      setState("start");
      live.textContent = hadSaved ? "Name pronunciation deleted." : "Recording discarded.";
    });

    function closeDialog({ silent = false, trigger } = {}) {
      if (!dialog) return;
      core.cancel(previewHooks.onStop);
      modal.remove();
      dialog = null;
      modal = null;
      lock(false);
      if (!silent) (trigger?.isConnected ? trigger : speaker).focus({ preventScroll: true });
    }

    function openDialog(trigger) {
      if (dialog) return;
      core.reset();
      if (saved) core.adopt(saved);
      state = saved ? "preview" : "start";
      playing = false;
      dialog = h("div", { class: "npm-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "npm-dialog-title", "aria-describedby": "npm-dialog-desc" },
        h("div", { class: "npm-dialog-head" }, title, desc),
        h("div", { class: "npm-spot" },
          h("div", { class: "npm-group" }, h("div", { class: "npm-play" }, halo, ring, big), label),
          remove),
        h("div", { class: "npm-dialog-foot" }, h("div", { class: "npm-dialog-buttons" }, cancel, saveButton)));
      modal = h("div", { class: "npm-modal" }, dialog);
      cancel.onclick = () => closeDialog({ trigger });
      saveButton.onclick = () => {
        if (state !== "preview" || !core.rec) return;
        const borrowed = core.rec.borrowed;
        if (!borrowed) {
          setSaved(core.commit());
          refreshSpeaker();
          showToast("Name pronunciation saved");
        }
        closeDialog({ trigger });
      };
      dialog.addEventListener("keydown", event => {
        if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeDialog({ trigger }); }
        trapTab(event, dialog);
      });
      lock(true);
      canvas.append(modal);
      renderDialog();
      big.focus({ preventScroll: true });
    }

    refreshSpeaker();
    canvas.append(screen, live);

    return {
      destroy() {
        closeDialog({ silent: true });
        closeSheet(null, { instant: true, focus: false });
        clip.stop();
        dismissToast();
        host.dispatchEvent(new CustomEvent("wp-teardown"));
        host.remove();
      }
    };
  };

  /* The autoplay demo records a synthetic tone, so it never asks for the microphone. */
  const demoStream = async () => {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const out = ctx.createMediaStreamDestination();
    osc.frequency.value = 220;
    gain.gain.value = 0.02;
    osc.connect(gain).connect(out);
    osc.start();
    ctx.resume().catch(() => {});
    const stream = out.stream;
    stream.getTracks().forEach(track => track.addEventListener("ended", () => ctx.close().catch(() => {})));
    return stream;
  };

  /* ---------- Device switch ---------- */
  const HINTS = { desktop: "Click Tim's name to hear a computer-generated demo. The speaker opens the real recorder.", mobile: "Tap Devon's name to hear a computer-generated demo. The speaker opens the real recorder; press and hold for more options." };
  const DEVICES = [["desktop", "Desktop"], ["mobile", "Mobile"]];
  let device = window.matchMedia("(max-width: 700px)").matches ? "mobile" : "desktop";
  let view = null;
  const buttons = new Map();

  const build = () => {
    const host = h("div", { class: `npm-host npm-host--${device}` });
    stage.prepend(host);
    view = device === "mobile" ? mobileView(host) : desktopView(host);
    const hint = stage.querySelector(".wp-hint");
    if (hint) {
      HINTS.desktop ??= hint.textContent;
      hint.textContent = HINTS[device];
    }
    for (const [key, button] of buttons) button.setAttribute("aria-pressed", String(key === device));
  };

  stage.classList.add("npm-stage");
  const switcher = h("div", { class: "wp-corner wp-corner--tl" }, h("div", { class: "wp-seg", role: "group", "aria-label": "Design" }));
  for (const [key, text] of DEVICES) {
    const button = h("button", { type: "button", text });
    button.addEventListener("click", () => {
      if (device === key) return;
      view.destroy();
      device = key;
      build();
    });
    buttons.set(key, button);
    switcher.firstChild.append(button);
  }
  stage.append(switcher);
  build();

  stage.addEventListener("wp-teardown", () => {
    view?.destroy();
    view = null;
    setSaved(null);
  });
});

WP.registerDemo("name-pronunciation", async d => {
  await d.say("Select the microphone beside the name", 900);
  await d.click(".np-pron");
  await d.wait(700);
  await d.say("Record your name, up to 10 seconds");
  await d.click('.np-dialog [aria-label="Start recording"]');
  await d.wait(3300);
  await d.say("Select stop when you are done");
  await d.click('.np-dialog [aria-label="Stop recording"]');
  await d.wait(500);
  await d.say("Preview it, retake it, or save it");
  await d.click('.np-dialog [aria-label="Play recording"]');
  await d.wait(1800);
  await d.click(".np-save");
  await d.wait(600);
  await d.say("The speaker beside the name plays it for colleagues");
  await d.click(".np-pron");
  await d.wait(1800);
  await d.say("");
});
