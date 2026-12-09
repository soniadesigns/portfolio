/* Shared helpers for the working web prototypes. No dependencies, no network. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const PATHS = {
    mic: "M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z",
    speaker: "M3 9v6h4l5 5V4L7 9Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z",
    close: "M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6Z",
    play: "M8 5v14l11-7Z",
    pause: "M6 5h4v14H6Zm8 0h4v14h-4Z",
    stop: "M6 6h12v12H6Z",
    plus: "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6Z",
    check: "M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7Z",
    trash: "M9 3h6l1 2h4v2H4V5h4Zm-3 6h12l-1 12H7Z",
    pencil: "M3 17.25V21h3.75L17.8 9.94l-3.75-3.75ZM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75Z",
    download: "M5 20h14v-2H5Zm7-4 6-6h-4V3h-4v7H6Z",
    copy: "M16 1H4a2 2 0 0 0-2 2v14h2V3h12Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11Z",
    retake: "M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4Z",
    undo: "M12.5 8c-2.65 0-5.05 1-6.9 2.6L2 7v9h9l-3.62-3.62A7.96 7.96 0 0 1 12.5 10c3.04 0 5.67 1.74 7.04 4.28l1.97-.73A9.97 9.97 0 0 0 12.5 8Z",
    chevron: "M9 6 15 12 9 18 7.6 16.6 12.2 12 7.6 7.4Z",
    send: "M3 20v-6l8-2-8-2V4l19 8Z",
    sparkle: "M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8ZM19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9Z",
    chat: "M4 4h16v12H8l-4 4Z",
    people: "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13Zm8 0c-.3 0-.6 0-1 .1 1.2.9 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z",
    calendar: "M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2Zm12 8v10H5V10Z",
    mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm8 7 8-5H4Zm0 2L4 8v10h16V8Z",
    file: "M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V9h5.5Z",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5Z",
    image: "M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2ZM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5Z",
    crop: "M17 15h2V7a2 2 0 0 0-2-2H9v2h8ZM7 17V1H5v4H1v2h4v10a2 2 0 0 0 2 2h10v4h2v-4h4v-2Z",
    text: "M5 4v3h5.5v12h3V7H19V4Z",
    enhance: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-1-5h2v3h-2Zm0 17h2v3h-2ZM2 11h3v2H2Zm17 0h3v2h-3Z",
    palette: "M12 3a9 9 0 0 0 0 18c1 0 1.5-.7 1.5-1.4 0-.4-.2-.7-.4-1a1.5 1.5 0 0 1 1.1-2.6H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8Z",
    badge: "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5Z",
    video: "M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11Z",
    arrowUp: "M12 4 4 12l1.4 1.4L11 7.8V20h2V7.8l5.6 5.6L20 12Z"
  };

  const svg = (name, size = 20) => {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "0 0 24 24");
    el.setAttribute("width", size);
    el.setAttribute("height", size);
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    el.innerHTML = `<path d="${PATHS[name]}" fill="currentColor"/>`;
    return el;
  };

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") el.className = value;
      else if (key === "text") el.textContent = value;
      else if (key === "style" && typeof value === "object") Object.assign(el.style, value);
      else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2), value);
      else if (value === true) el.setAttribute(key, "");
      else el.setAttribute(key, value);
    }
    const add = kid => {
      if (kid === null || kid === undefined || kid === false) return;
      if (Array.isArray(kid)) kid.forEach(add);
      else el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    };
    kids.forEach(add);
    return el;
  };

  let counter = 0;
  const uid = prefix => `${prefix}-${++counter}`;

  const AVATAR_COLOURS = ["#5b5fc7", "#c4314b", "#0f7b6c", "#ca5010", "#8764b8", "#0078d4", "#498205", "#b146c2"];
  const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join("");
  const avatar = (name, size = 32, photo = null) => {
    let hash = 0;
    for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const el = h("span", { class: "wp-avatar", style: { width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.38)}px`, background: AVATAR_COLOURS[hash % AVATAR_COLOURS.length] }, "aria-hidden": "true" }, initials(name));
    if (photo) {
      el.textContent = "";
      el.style.backgroundImage = `url("${photo}")`;
    }
    return el;
  };

  const focusables = root => [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.offsetParent !== null || el === document.activeElement);

  /* A modal that lives inside the prototype window so it never escapes the frame. */
  const stack = [];
  const modal = (host, { title, size = "md", body, footer, onClose }) => {
    const previous = document.activeElement;
    const titleId = uid("wp-title");
    const closeButton = h("button", { class: "wp-iconbtn", type: "button", "aria-label": "Close" }, svg("close", 18));
    const dialog = h("div", { class: `wp-modal wp-modal--${size}`, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId },
      h("div", { class: "wp-modal__head" }, h("h3", { id: titleId }, title), closeButton),
      h("div", { class: "wp-modal__body" }, body),
      footer ? h("div", { class: "wp-modal__foot" }, footer) : null);
    const scrim = h("div", { class: "wp-scrim" }, dialog);
    const others = [...host.children];
    host.append(scrim);
    others.forEach(node => { node.inert = true; });
    let closed = false;
    const onEscape = event => {
      if (event.key !== "Escape" || stack[stack.length - 1] !== api) return;
      event.stopPropagation();
      event.preventDefault();
      api.onRequestClose ? api.onRequestClose() : close();
    };
    const close = () => {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onEscape, true);
      stack.splice(stack.indexOf(api), 1);
      scrim.remove();
      others.forEach(node => { node.inert = false; });
      if (previous instanceof HTMLElement && document.contains(previous)) previous.focus({ preventScroll: true });
      onClose?.();
    };
    closeButton.addEventListener("click", () => (api.onRequestClose ? api.onRequestClose() : close()));
    scrim.addEventListener("keydown", event => {
      if (event.key === "Tab") {
        const items = focusables(dialog);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    const api = { el: dialog, close, onRequestClose: null };
    stack.push(api);
    document.addEventListener("keydown", onEscape, true);
    queueMicrotask(() => (dialog.querySelector("[data-autofocus]") || focusables(dialog)[0] || dialog).focus({ preventScroll: true }));
    return api;
  };

  const toast = (host, message) => {
    const el = h("div", { class: "wp-toast", role: "status" }, message);
    host.append(el);
    setTimeout(() => el.remove(), 2600);
  };

  const toggle = (label, checked, onChange, hint) => {
    const id = uid("wp-sw");
    const button = h("button", { class: "wp-switch", type: "button", role: "switch", "aria-checked": String(!!checked), id, "aria-describedby": hint ? `${id}-hint` : null });
    button.addEventListener("click", () => {
      const next = button.getAttribute("aria-checked") !== "true";
      button.setAttribute("aria-checked", String(next));
      onChange(next);
    });
    const wrap = h("div", { class: "wp-switchrow" },
      h("label", { for: id }, label),
      button,
      hint ? h("p", { class: "wp-help", id: `${id}-hint` }, hint) : null);
    wrap.set = value => button.setAttribute("aria-checked", String(!!value));
    return wrap;
  };

  const segmented = (label, options, value, onChange) => {
    const group = h("div", { class: "wp-segmented", role: "group", "aria-label": label });
    const buttons = options.map(([key, text]) => {
      const button = h("button", { type: "button", "aria-pressed": String(key === value) }, text);
      button.addEventListener("click", () => {
        buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
        onChange(key);
      });
      return button;
    });
    group.append(...buttons);
    return group;
  };

  const registry = new Map();
  const register = (name, factory) => registry.set(name, factory);

  /* Motion foundation: springs settle with velocity, so interrupted motion retargets instead of restarting. */
  const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  class Spring {
    constructor(value = 0, { stiffness = 220, damping = 26, precision = 0.001 } = {}) {
      Object.assign(this, { value, target: value, velocity: 0, stiffness, damping, precision });
    }
    set(target, immediate = false) {
      this.target = target;
      if (immediate || reducedMotion()) { this.value = target; this.velocity = 0; }
    }
    get settled() { return Math.abs(this.target - this.value) < this.precision && Math.abs(this.velocity) < this.precision; }
    step(dt) {
      const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
      this.velocity += force * dt;
      this.value += this.velocity * dt;
      if (this.settled) { this.value = this.target; this.velocity = 0; }
    }
  }
  /* One animation loop per piece: runs only while a spring is moving. */
  const loop = (springs, onFrame) => {
    let raf = 0;
    let last = 0;
    const tick = now => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      for (const s of springs) s.step(dt);
      onFrame();
      raf = springs.every(s => s.settled) ? 0 : requestAnimationFrame(tick);
    };
    return { wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, stop() { cancelAnimationFrame(raf); raf = 0; } };
  };
  /* Pointer drag with capture, so a gesture keeps working when the pointer leaves the element. */
  const drag = (el, { onStart, onMove, onEnd, button = 0 }) => {
    el.addEventListener("pointerdown", event => {
      if (event.button !== button || (event.pointerType === "mouse" && event.buttons > 1)) return;
      if (onStart?.(event) === false) return;
      el.setPointerCapture(event.pointerId);
      const move = e => onMove?.(e);
      const end = e => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", end);
        el.removeEventListener("pointercancel", end);
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        onEnd?.(e);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    });
  };

  /* A fixed-size design canvas (the real Figma frame) scaled to the stage. Below 720px it crops to `crop` so type stays legible. */
  const scene = (stage, { width, height, crop }) => {
    const fit = h("div", { class: "wp-fit" });
    const canvas = h("div", { class: "wp-canvas", style: { width: `${width}px`, height: `${height}px` } });
    fit.append(canvas);
    stage.classList.add("is-scene");
    stage.prepend(fit);
    const apply = () => {
      if (!stage.clientWidth) return;
      const narrow = Boolean(crop) && stage.clientWidth < 720;
      const box = narrow ? crop : { x: 0, y: 0, w: width, h: height };
      const pad = narrow ? 8 : 24;
      // Below 900px the card can't narrow itself, so scale the canvas until its height fits under the site bar.
      const root = stage.closest("[data-wp]");
      const chrome = root ? root.offsetHeight - (root.querySelector(".wp-note")?.offsetHeight || 0) - fit.offsetHeight : 134;
      const room = innerWidth < 900 ? Math.max(240, innerHeight - 90 - chrome) : Infinity;
      const s = Math.min(1, (stage.clientWidth - pad * 2) / box.w, room / box.h);
      canvas.style.transform = `translate(${-box.x * s}px, ${-box.y * s}px) scale(${s})`;
      fit.style.width = `${box.w * s}px`;
      fit.style.height = `${box.h * s}px`;
      fit.dataset.crop = narrow ? "true" : "false";
      stage.style.setProperty("--scene-scale", s);
      stage.style.setProperty("--scene-pad", `${pad}px`);
    };
    const observer = new ResizeObserver(apply);
    observer.observe(stage);
    window.addEventListener("resize", apply);
    stage.addEventListener("wp-teardown", () => { observer.disconnect(); window.removeEventListener("resize", apply); });
    apply();
    return canvas;
  };

  /* Scroll-driven demo: the prototype pins in place and a scripted cursor drives the real UI like a screen recording.
     Each caption in the script is one beat. Scrolling forward plays the next beat, scrolling back rewinds by replaying
     the script instantly to that beat. The first real click or key hands the prototype to the visitor. */
  /* While a demo plays, focus changes inside it must never scroll the page away from the visitor. */
  const nativeFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function focus(options) {
    return nativeFocus.call(this, this.closest?.(".wp-stage.is-demo") ? { ...options, preventScroll: true } : options);
  };
  const nativeScrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function scrollIntoView(options) {
    if (this.closest?.(".wp-stage.is-demo") && !this.closest(".wp-scroll-ok")) return undefined;
    return nativeScrollIntoView.call(this, options);
  };
  const demos = new Map();
  const registerDemo = (name, script) => demos.set(name, script);
  class DemoAbort extends Error {}
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const CURSOR = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 3l14 8-6.2 1.6L9.6 19Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const easeInOut = t => -(Math.cos(Math.PI * t) - 1) / 2;
  const BEAT_VH = 0.4;
  const HOLD_VH = 0.7;
  const PACE = 0.8;
  // The demo plays like a video once it is on screen, instead of following the scroll.
  const AUTOPLAY = true;

  const countBeats = script => (script.toString().match(/\.say\(\s*["'`]\s*[^"'`\s]/g) || []).length;

  /* Pins the prototype while its track scrolls past. Returns the layout numbers the scroll driver needs. */
  const layoutTrack = (root, beats, state) => {
    const track = root.parentElement;
    if (!track) return null;
    if (AUTOPLAY) { Object.assign(state, { pinTop: 0, rootHeight: root.offsetHeight, track, hold: 0 }); return state; }
    track.classList.add("wp-track");
    root.classList.add("wp-sticky");
    const rootHeight = root.offsetHeight;
    const noteHeight = root.querySelector(".wp-note")?.offsetHeight || 0;
    const pinTop = Math.min(78, innerHeight - (rootHeight - noteHeight) - 8);
    root.style.top = `${pinTop}px`;
    track.style.minHeight = `${rootHeight + beats * innerHeight * BEAT_VH + innerHeight * HOLD_VH}px`;
    Object.assign(state, { pinTop, rootHeight, track, hold: innerHeight * HOLD_VH });
    window.dispatchEvent(new CustomEvent("wp-layout"));
    return state;
  };

  const createDemo = (root, stage, script) => {
    const state = root._demo || (root._demo = { owned: false, target: -1, beats: countBeats(script) });
    const beats = state.beats;
    const cursor = h("div", { class: "wp-cursor", "aria-hidden": "true" });
    cursor.innerHTML = `${CURSOR}<span class="wp-cursor-ring"></span>`;
    const caption = h("p", { class: "wp-caption", "aria-hidden": "true" });
    const status = h("button", { class: "wp-demo-state", type: "button" });
    stage.append(cursor, caption, status);
    const lifetime = new AbortController();
    let token = 0;
    let shown = -1;
    let waiters = [];
    let seekTimer = 0;
    let pos = { x: stage.clientWidth * 0.5, y: stage.clientHeight * 0.6 };

    const setStatus = mode => {
      status.dataset.mode = mode;
      status.textContent = mode === "playing" ? "Playing. Select to try it yourself" : mode === "reduced" ? "Play demo" : "Replay demo";
      status.setAttribute("aria-label", mode === "playing" ? "Demo is playing, select the prototype to try it yourself" : "Play the demo");
      stage.classList.toggle("is-demo", mode === "playing");
    };

    const resolveTarget = target => {
      if (!target) return null;
      if (target instanceof Element) return target;
      if (typeof target === "string") return stage.querySelector(target);
      const candidates = [...stage.querySelectorAll(target.css || "*")];
      return candidates.find(el => (target.text ? el.textContent.trim() === target.text || el.getAttribute("aria-label") === target.text : true)) || null;
    };
    // The prototype can be scaled up while the demo runs, so screen pixels are converted to stage pixels.
    const zoom = () => (stage.offsetWidth ? stage.getBoundingClientRect().width / stage.offsetWidth : 1) || 1;
    const centre = el => {
      const r = el.getBoundingClientRect();
      const s = stage.getBoundingClientRect();
      const k = zoom();
      return { x: (r.left - s.left + r.width / 2) / k, y: (r.top - s.top + r.height / 2) / k };
    };
    const guard = mine => { if (mine !== token) throw new DemoAbort(); };
    // Forward scrolling plays every step at a natural pace. Only a rewind replay or an off-screen prototype is fast-forwarded.
    const speedy = () => (!AUTOPLAY && (state.offscreen || state.past)) || (state.fast && shown < state.target);
    const release = () => { const list = waiters; waiters = []; list.forEach(done => done()); };

    const helpers = mine => {
      let beat = -1;
      const pause = async ms => {
        await sleep(speedy() ? Math.min(ms, 25) : ms * PACE); guard(mine);
        while (AUTOPLAY && state.offscreen && !state.fast) { await new Promise(done => waiters.push(done)); guard(mine); }
      };
      const find = async target => {
        for (let tries = 0; tries < 80; tries += 1) {
          guard(mine);
          const el = resolveTarget(target);
          if (el) return el;
          await sleep(speedy() ? 30 : 60);
        }
        throw new Error("demo target not found");
      };
      const glide = (from, to, ms, onFrame) => new Promise(done => {
        const total = speedy() ? 0 : ms * PACE;
        const t0 = performance.now();
        const tick = now => {
          if (mine !== token) return done();
          const p = total ? Math.min(1, (now - t0) / total) : 1;
          const e = easeInOut(p);
          onFrame({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }, p);
          p < 1 ? requestAnimationFrame(tick) : done();
        };
        requestAnimationFrame(tick);
      });
      const place = point => { pos = point; cursor.style.transform = `translate(${pos.x}px, ${pos.y}px)`; };
      const move = async (target, ms = 650) => {
        const el = await find(target);
        const to = typeof target === "object" && "x" in target ? target : centre(el);
        const dist = Math.hypot(to.x - pos.x, to.y - pos.y);
        await glide({ ...pos }, to, Math.max(ms, Math.min(800, 300 + dist * 0.6)), place);
        guard(mine);
        return el;
      };
      const fire = (el, type, init) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true, ...init }));
      const click = async (target, ms) => {
        const el = await move(target, ms);
        const c = centre(el);
        const sr = stage.getBoundingClientRect();
        const init = { clientX: c.x * zoom() + sr.left, clientY: c.y * zoom() + sr.top, button: 0, buttons: 1 };
        cursor.classList.add("is-down");
        fire(el, "pointerdown", init);
        el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, ...init }));
        await pause(90);
        fire(el, "pointerup", { ...init, buttons: 0 });
        el.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, ...init, buttons: 0 }));
        if (typeof el.focus === "function") el.focus({ preventScroll: true });
        el.click();
        cursor.classList.remove("is-down");
        await pause(160);
        return el;
      };
      const type = async (target, text, cps = 15) => {
        const el = await click(target, 500);
        for (const ch of text) {
          guard(mine);
          if ("value" in el) el.value += ch;
          else el.textContent += ch;
          el.dispatchEvent(new InputEvent("input", { bubbles: true, data: ch, inputType: "insertText" }));
          await pause((1000 / cps) * (0.7 + Math.random() * 0.8));
        }
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return el;
      };
      const key = async (name, target) => {
        guard(mine);
        const el = target ? await find(target) : document.activeElement || stage;
        for (const kind of ["keydown", "keyup"]) el.dispatchEvent(new KeyboardEvent(kind, { key: name, bubbles: true, cancelable: true }));
        await pause(200);
      };
      const scroll = async (target, to, ms = 1400) => {
        const el = await find(target);
        const from = el.scrollTop;
        const end = typeof to === "number" ? to : (await find(to)).offsetTop;
        await glide({ x: from, y: 0 }, { x: end, y: 0 }, ms, point => { el.scrollTop = point.x; });
        guard(mine);
      };
      const drag = async (from, to, ms = 800) => {
        const a = await move(from, 600);
        const sr = stage.getBoundingClientRect();
        const start = centre(a);
        const end = typeof to === "object" && "x" in to ? to : centre(await find(to));
        const init = (x, y, buttons) => ({ clientX: x * zoom() + sr.left, clientY: y * zoom() + sr.top, button: 0, buttons });
        cursor.classList.add("is-down");
        fire(a, "pointerdown", init(start.x, start.y, 1));
        await glide(start, end, ms, point => { place(point); fire(a, "pointermove", init(point.x, point.y, 1)); });
        fire(a, "pointerup", init(end.x, end.y, 0));
        cursor.classList.remove("is-down");
        guard(mine);
      };
      /* A caption starts a beat. The script waits here until the scroll position reaches this beat. */
      const say = async (text, ms = 0) => {
        guard(mine);
        if (text) {
          beat += 1;
          while (state.target < beat) {
            await new Promise(done => waiters.push(done));
            guard(mine);
          }
          shown = beat;
          if (shown >= state.target) state.fast = false;
        }
        if (text) {
          caption.textContent = text;
          caption.dataset.on = "true";
        }
        if (text && !speedy()) await sleep(300);
        if (ms) await pause(Math.min(ms, 400));
      };
      const wait = ms => pause(ms);
      return { move, click, type, key, scroll, drag, say, wait, el: resolveTarget, stage };
    };

    const stop = () => { token += 1; started = false; clearTimeout(seekTimer); release(); cursor.dataset.on = "false"; caption.dataset.on = "false"; };
    let started = false;
    const run = async () => {
      started = true;
      const mine = ++token;
      cursor.dataset.on = "true";
      cursor.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      try {
        await script(helpers(mine));
      } catch (error) {
        if (!(error instanceof DemoAbort)) { token += 1; setStatus("idle"); }
      }
    };

    const rewind = () => {
      state.fast = !AUTOPLAY;
      stop();
      stage.dispatchEvent(new CustomEvent("wp-teardown"));
      mount(root);
    };

    /* While the demo runs the prototype grows into the room beside the caption column, then settles back. */
    const grow = rect => {
      const on = innerWidth >= 900 && rect.top < state.pinTop + innerHeight * 0.2 && rect.bottom > state.pinTop + state.rootHeight + 4;
      let k = 1, tx = 0;
      if (on) {
        const noteH = root.querySelector(".wp-note")?.offsetHeight || 0;
        const visibleH = state.rootHeight - noteH;
        const w = root.offsetWidth;
        const edge = innerWidth - 28;
        k = Math.min(1.45, (edge - 56 - 290) / w, (innerHeight - state.pinTop - 14) / visibleH);
        k = Math.max(1, k);
        const left = state.track.getBoundingClientRect().left + root.offsetLeft;
        tx = Math.max(0, edge - w * k - left);
      }
      root.style.setProperty("--k", k.toFixed(4));
      root.classList.toggle("is-grown", on && k > 1.01);
      root.style.transform = k > 1.01 ? `translateX(${tx.toFixed(1)}px) scale(${k.toFixed(4)})` : "";
    };

    /* The prototype sits a little zoomed out until it is the thing on screen, then eases in. Desktop only. */
    const focusZoom = () => {
      if (innerWidth < 900) { root.style.removeProperty("--zoom"); return; }
      const rr = root.getBoundingClientRect();
      const dist = Math.abs((rr.top + rr.bottom) / 2 - innerHeight / 2) / (innerHeight * 0.75);
      const t = Math.max(0, Math.min(1, 1 - dist));
      const eased = t * t * (3 - 2 * t);
      root.style.setProperty("--zoom", (0.88 + 0.18 * eased).toFixed(4));
    };

    const driveFromScroll = () => {
      if (!state.track) return;
      const rect = state.track.getBoundingClientRect();
      focusZoom();
      if (AUTOPLAY) {
        const rr = root.getBoundingClientRect();
        const seen = Math.min(rr.bottom, innerHeight) - Math.max(rr.top, 0);
        const wasOff = state.offscreen;
        state.offscreen = seen < Math.min(rr.height, innerHeight) * 0.35;
        state.target = Infinity;
        if (state.owned) return;
        if (!state.offscreen && !started) run();
        else if (!state.offscreen && wasOff) release();
        return;
      }
      grow(rect);
      if (state.owned) return;
      const span = Math.max(1, state.track.offsetHeight - state.rootHeight - state.hold);
      const progress = (state.pinTop - rect.top) / span;
      // The demo always starts the same way: when the prototype scrolls into the lower part of the screen, before it pins.
      const entered = rect.top < innerHeight * 0.75 && rect.bottom > innerHeight * 0.25;
      const next = progress < 0 ? (entered ? 0 : -1) : Math.min(beats - 1, Math.floor(progress * beats));
      const near = rect.bottom > -innerHeight * 1.2 && rect.top < innerHeight * 2.2;
      state.offscreen = rect.bottom < 0 || rect.top > innerHeight;
      // Leaving the pin early finishes the rest of the demo quickly instead of leaving it half played.
      state.past = rect.bottom < state.pinTop + state.rootHeight - 4;
      if (next === state.target && (started || !near || next < 0)) return;
      state.target = next;
      if (next >= 0 && !started && !state.owned && near) run();
      if (next < shown) {
        clearTimeout(seekTimer);
        seekTimer = setTimeout(rewind, 140);
      } else release();
    };

    const takeOver = event => {
      if (!event.isTrusted || event.target === status || state.owned) return;
      state.owned = true;
      stop();
      setStatus("idle");
    };
    stage.addEventListener("pointerdown", takeOver, true);
    stage.addEventListener("keydown", takeOver, true);
    status.addEventListener("click", () => {
      state.owned = false;
      rewind();
    });

    if (reducedMotion()) { setStatus("reduced"); state.owned = true; return; }
    if (state.owned) { setStatus("idle"); return; }
    if (!layoutTrack(root, beats, state)) return;
    setStatus("playing");
    window.addEventListener("scroll", driveFromScroll, { passive: true, signal: lifetime.signal });
    window.addEventListener("resize", () => { layoutTrack(root, beats, state); driveFromScroll(); }, { signal: lifetime.signal });
    const watcher = new ResizeObserver(() => { layoutTrack(root, beats, state); driveFromScroll(); });
    watcher.observe(root);
    stage.addEventListener("wp-teardown", () => { stop(); lifetime.abort(); watcher.disconnect(); }, { once: true });
    driveFromScroll();
  };

  const mount = root => {
    const name = root.dataset.wp;
    const factory = registry.get(name);
    if (!factory) return;
    root.textContent = "";
    root.classList.add("wp");
    const stage = h("div", { class: "wp-stage", "data-theme": root.dataset.theme || "light" });
    const resetButton = h("button", { class: "wp-reset", type: "button", "aria-label": `Reset ${root.dataset.title || "prototype"}` }, svg("retake", 14), " Reset");
    resetButton.addEventListener("click", () => {
      stage.dispatchEvent(new CustomEvent("wp-teardown"));
      if (root._demo) root._demo.owned = true;
      mount(root);
      root.querySelector("button, input, [tabindex='0']")?.focus({ preventScroll: true });
    });
    root.append(h("div", { class: "wp-bar" }, h("span", { class: "wp-title", text: root.dataset.title || "" }), h("span", { class: "wp-sub", text: root.dataset.date || "" }), resetButton), stage);
    factory(stage, api);
    if (root.dataset.hint) stage.append(h("p", { class: "wp-hint", text: root.dataset.hint }));
    if (root.dataset.note) root.append(h("p", { class: "wp-note" }, root.dataset.note));
    const script = demos.get(name);
    if (script) createDemo(root, stage, script);
  };

  const api = { h, svg, uid, avatar, initials, modal, toast, toggle, segmented, focusables, register, registerDemo, scene, Spring, loop, drag, clamp, lerp, reducedMotion };
  window.WP = api;

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-wp]").forEach(mount);
  });
})();
