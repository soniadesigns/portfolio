/* SONIA.md shell: scroll-scrubbed word reveals, the active-scene bar, the index, deep links and the screen preview. */
(() => {
  "use strict";
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  root.classList.add("js");

  const bar = document.getElementById("bar");
  const crumb = document.getElementById("crumb");
  const indexBtn = document.getElementById("index-btn");
  const indexPanel = document.getElementById("index-panel");
  const scenes = [...document.querySelectorAll("main > section")];
  const barHeight = () => bar.offsetHeight;

  /* ---- Word reveal, scrubbed by scroll ---- */
  const wordBlocks = [...document.querySelectorAll("[data-words]")].map(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", words.join(" "));
    el.textContent = "";
    const spans = words.map(word => {
      const span = document.createElement("span");
      span.className = "w";
      span.setAttribute("aria-hidden", "true");
      span.textContent = `${word} `;
      el.append(span);
      return span;
    });
    return { el, spans, sticky: Boolean(el.closest(".stmt, .ch-scene")) };
  });

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  let frame = 0;

  function paintWords() {
    const vh = innerHeight;
    for (const block of wordBlocks) {
      let t;
      if (reduced.matches) t = 1;
      else if (block.sticky) {
        const sticky = block.el.closest(".stmt, .ch-scene");
        const scene = sticky.getBoundingClientRect();
        const p = clamp((-scene.top) / Math.max(1, scene.height - vh));
        t = sticky.classList.contains("stmt") ? clamp(p * 1.5) : clamp((p - 0.3) / 0.45);
      } else {
        const rect = block.el.getBoundingClientRect();
        t = clamp((vh * 0.9 - rect.top) / (vh * 0.5 + rect.height * 0.4));
      }
      const lit = Math.round(t * block.spans.length);
      block.spans.forEach((span, i) => span.classList.toggle("on", i < lit));
    }
  }

  /* ---- Statement: the big word slides through the palette ---- */
  const stmt = document.getElementById("what");
  const people = stmt?.querySelector(".people");
  const peopleWords = people ? [...people.children] : [];
  let peopleIndex = -1;
  function paintPeople() {
    if (!stmt || !people) return;
    const rect = stmt.getBoundingClientRect();
    const t = clamp(-rect.top / Math.max(1, rect.height - innerHeight));
    if (!reduced.matches) people.style.setProperty("--slide", `${t * 100}%`);
    const index = reduced.matches ? 0 : Math.min(peopleWords.length - 1, Math.floor(t * peopleWords.length * 0.999));
    if (index === peopleIndex) return;
    peopleIndex = index;
    peopleWords.forEach((word, i) => { word.classList.toggle("is-on", i === index); word.classList.toggle("is-past", i < index); });
  }

  /* ---- Chapter openings: word flies in, object rises ---- */
  const chScenes = [...document.querySelectorAll(".ch-scene")].map(el => ({ el, head: el.querySelector(".ch-head") }));
  const ease = t => t * t * (3 - 2 * t);
  function paintChapters() {
    for (const { el, head } of chScenes) {
      if (reduced.matches) { head.style.setProperty("--e1", 1); head.style.setProperty("--e2", 1); continue; }
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -innerHeight * 0.5 || rect.top > innerHeight * 1.5) continue;
      const p = clamp(-rect.top / Math.max(1, rect.height - innerHeight) + 0.18);
      head.style.setProperty("--e1", ease(clamp(p / 0.4)).toFixed(4));
      head.style.setProperty("--e2", ease(clamp((p - 0.12) / 0.45)).toFixed(4));
    }
  }

  /* ---- Hero circles drift as you leave the hero ---- */
  const castRow = document.querySelector(".cast-row");
  function paintCast() {
    if (!castRow || reduced.matches) return;
    const y = Math.min(scrollY, innerHeight);
    castRow.style.transform = `translateY(${y * 0.18}px)`;
  }

  /* ---- Hero wordmark shrinks into the bar name at the top left ---- */
  const heroTitle = document.querySelector(".hero-title");
  const barName = bar.querySelector(".bar-name");
  let wm = null;
  function measureWordmark() {
    if (!heroTitle || !barName) return;
    heroTitle.style.transform = "none";
    const box = heroTitle.getBoundingClientRect();
    const first = heroTitle.querySelector(".hero-sonia").getBoundingClientRect();
    const last = heroTitle.querySelector(".hero-md").getBoundingClientRect();
    wm = { left: first.left, top: box.top + scrollY, width: last.right - first.left, height: box.height };
  }
  function paintWordmark() {
    if (!heroTitle || !barName) return;
    if (!wm) measureWordmark();
    const p = clamp(scrollY / (innerHeight * 0.6));
    if (reduced.matches) {
      heroTitle.style.transform = "none";
      root.style.setProperty("--wm", scrollY > innerHeight * 0.5 ? 1 : 0);
      return;
    }
    const e = p * p * (3 - 2 * p);
    const to = barName.getBoundingClientRect();
    const scale = 1 + (to.width / wm.width - 1) * e;
    const x = wm.left + (to.left - wm.left) * e;
    const centre = wm.top + wm.height / 2 + (to.top + to.height / 2 - (wm.top + wm.height / 2)) * e;
    const y = centre - (wm.height * scale) / 2;
    heroTitle.style.transform = `translate(${x - wm.left}px, ${y - (wm.top - scrollY)}px) scale(${scale})`;
    const fade = clamp((p - 0.82) / 0.18);
    heroTitle.style.opacity = 1 - fade;
    root.style.setProperty("--wm", fade);
  }
  addEventListener("resize", () => { wm = null; });

  /* ---- Active scene: bar colour and crumb ---- */
  let active = "";
  function paintScene() {
    const probe = barHeight() + innerHeight * 0.25;
    let current = scenes[0];
    for (const scene of scenes) if (scene.getBoundingClientRect().top <= probe) current = scene;
    if (current.id === active) return;
    active = current.id;
    const ink = current.dataset.ink || "#f4efe8";
    root.style.setProperty("--bar-ink", ink);
    root.style.setProperty("--bar-bg", getComputedStyle(current).backgroundColor);
    root.style.setProperty("--bar-bg-on", current.id === "top" ? "0" : "1");
    crumb.textContent = current.dataset.name ? `## ${current.dataset.name}` : "";
    if (!settling) history.replaceState(null, "", current.id === "top" ? location.pathname + location.search : `#${current.id}`);
  }

  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      paintWords();
      paintPeople();
      paintCast();
      paintWordmark();
      paintChapters();
      paintScene();
    });
  }
  document.fonts?.ready.then(() => { wm = null; onScroll(); });
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  reduced.addEventListener("change", onScroll);

  /* ---- Block reveal ---- */
  const revealer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("is-in"); revealer.unobserve(entry.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  document.querySelectorAll(".rv").forEach(el => revealer.observe(el));

  /* ---- Index overlay ---- */
  let returnFocus = null;
  function setIndex(open) {
    indexPanel.hidden = !open;
    const mainEl = document.getElementById("main"); if (mainEl) mainEl.inert = open;
    indexBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    document.body.classList.toggle("index-open", open);
    indexBtn.querySelector("span").textContent = open ? "close" : "index";
    if (open) {
      returnFocus = document.activeElement;
      indexPanel.querySelector("a")?.focus();
    } else returnFocus?.focus?.({ preventScroll: true });
  }
  indexBtn.addEventListener("click", () => setIndex(indexPanel.hidden));
  indexPanel.addEventListener("click", event => { if (event.target.closest("a")) setIndex(false); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !indexPanel.hidden) { event.preventDefault(); setIndex(false); return; }
    if (event.key === "Tab" && !indexPanel.hidden) {
      const items = [...indexPanel.querySelectorAll("a")].concat(indexBtn);
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  /* ---- Anchors and deep links ---- */
  let settling = false;
  let settleTarget = "";
  const jump = (id, smooth) => {
    const el = id === "top" ? scenes[0] : document.getElementById(id);
    if (!el) return;
    const behavior = smooth && !reduced.matches ? "smooth" : "instant";
    settling = true;
    clearTimeout(jump.timer);
    jump.timer = setTimeout(() => {
      // Prototype tracks can change height while the page scrolls, so land exactly on the scene afterwards.
      const drift = id === "top" ? 0 : el.getBoundingClientRect().top;
      if (Math.abs(drift) > 4) scrollTo({ top: scrollY + drift, behavior: "instant" });
      settling = false;
      onScroll();
    }, behavior === "smooth" ? 1500 : 150);
    scrollTo({ top: id === "top" ? 0 : el.getBoundingClientRect().top + scrollY, behavior });
  };
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href^='#']");
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey) return;
    const id = link.getAttribute("href").slice(1);
    if (!id) return;
    event.preventDefault();
    settleTarget = "";
    jump(id, true);
    history.pushState(null, "", id === "top" ? location.pathname + location.search : `#${id}`);
  });
  addEventListener("popstate", () => jump(location.hash.slice(1) || "top", false));

  /* Prototype tracks grow as each piece mounts, so a deep link keeps landing on its scene until the visitor scrolls. */
  settleTarget = location.hash.slice(1);
  if (settleTarget) {
    const stop = () => { settleTarget = ""; };
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(type, stop, { once: true, passive: true });
    setTimeout(stop, 4000);
    addEventListener("wp-layout", () => { if (settleTarget) jump(settleTarget, false); });
    jump(settleTarget, false);
  }

  /* ---- Keep every pinned prototype inside the viewport: narrow its card until its height fits under the bar ---- */
  const protos = [...document.querySelectorAll(".ch-proto")];
  let fitFrame = 0;
  function fitProtos(reset) {
    for (const holder of protos) {
      const el = holder.querySelector("[data-wp]");
      if (!el) continue;
      if (reset || innerWidth < 900) holder.style.removeProperty("--proto-w");
      if (el.dataset.fit === "natural" || innerWidth < 900) continue;
      const minWidth = 780;
      const note = el.querySelector(".wp-note")?.offsetHeight || 0;
      const height = el.offsetHeight - note;
      const room = innerHeight - barHeight() - 14;
      if (height > room + 2 && el.offsetWidth > minWidth) {
        const next = Math.max(minWidth, Math.floor(el.offsetWidth * (room / height)));
        holder.style.setProperty("--proto-w", `${next}px`);
      }
    }
  }
  const scheduleFit = reset => { cancelAnimationFrame(fitFrame); fitFrame = requestAnimationFrame(() => fitProtos(reset)); };
  addEventListener("wp-layout", () => scheduleFit(false));
  addEventListener("resize", () => scheduleFit(true));
  setTimeout(() => scheduleFit(true), 600);
  setTimeout(() => scheduleFit(false), 2000);

  /* ---- Screen preview ---- */
  const dialog = document.getElementById("slide-dialog");
  const dialogImage = document.getElementById("slide-dialog-image");
  const dialogCaption = document.getElementById("slide-dialog-caption");
  document.addEventListener("click", event => {
    const opener = event.target.closest?.(".slide-open");
    if (!opener) return;
    const image = opener.querySelector("img");
    dialogImage.src = opener.dataset.full || image.src;
    dialogImage.alt = image.alt;
    dialogCaption.textContent = opener.dataset.caption || "";
    dialog.showModal();
  });
  document.getElementById("slide-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { dialogImage.removeAttribute("src"); });

  /* ---- Toys: the project circles are real objects. They fall, pile up, and can be thrown. Select one without dragging to open it. ---- */
  function toybox(box, { clickable }) {
    const items = [...box.querySelectorAll(".cast")].map(el => ({ el, art: el.querySelector(".cast-art"), r: 0, w: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, av: 0, held: false, rel: Number(el.dataset.size) }));
    if (!items.length) return;
    let width = 0;
    let height = 0;
    let floor = 0;
    let raf = 0;
    let last = 0;
    let running = false;
    let drag = null;
    let placed = false;

    const measure = () => {
      const rect = box.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      floor = height - Math.max(36, height * 0.09);
      const scale = innerWidth < 700 ? 2.3 : 1;
      for (const item of items) {
        item.w = item.rel * innerWidth / 100 * scale * 1.08;
        item.r = item.w * 0.42;
        item.el.style.width = item.el.style.height = `${item.w}px`;
      }
    };
    for (const item of items) {
      item.rot = (Math.random() - 0.5) * 2;
      item.shadow = document.createElement("span");
      item.shadow.className = "cast-shadow";
      item.shadow.setAttribute("aria-hidden", "true");
      box.prepend(item.shadow);
    }
    const draw = item => {
      item.el.style.transform = `translate(${item.x - item.w / 2}px, ${item.y - item.w / 2}px)`;
      item.art.style.transform = `rotate(${item.rot}rad)`;
      const lift = Math.max(0, floor - item.r - item.y);
      const fade = Math.max(0.08, 1 - lift / (item.r * 5));
      const w = item.w * 0.85 * (0.7 + fade * 0.3);
      const h = item.w * 0.15 * (0.7 + fade * 0.3);
      item.shadow.style.width = `${w}px`;
      item.shadow.style.height = `${h}px`;
      item.shadow.style.opacity = String(fade);
      item.shadow.style.transform = `translate(${item.x - w / 2}px, ${floor - h * 0.45}px)`;
    };

    function settleStatically() {
      let x = 0;
      items.forEach((item, i) => {
        item.x = Math.min(width - item.r, Math.max(item.r, (i + 0.5) / items.length * width));
        item.y = floor - item.r;
        draw(item);
        x += item.r;
      });
    }
    function drop() {
      items.forEach((item, i) => {
        item.x = item.r + Math.random() * Math.max(1, width - item.r * 2);
        item.y = -item.r - i * 90 - Math.random() * 120;
        item.vx = (Math.random() - 0.5) * 220;
        item.vy = 0;
      });
      placed = true;
    }

    function step(dt) {
      const g = 2200;
      for (const a of items) {
        if (a.held) { a.rot += (Math.round(a.rot / (Math.PI * 2)) * Math.PI * 2 - a.rot) * Math.min(1, 6 * dt); a.av = 0; continue; }
        a.vy += g * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        a.rot += a.av * dt;
        const onFloor = a.y >= floor - a.r - 2;
        const target = Math.round(a.rot / (Math.PI * 2)) * Math.PI * 2;
        if (onFloor) { a.av += (target - a.rot) * 55 * dt; a.av *= Math.max(0, 1 - 7 * dt); }
        else a.av *= Math.max(0, 1 - 0.4 * dt);
        if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx) * 0.5; }
        if (a.x > width - a.r) { a.x = width - a.r; a.vx = -Math.abs(a.vx) * 0.5; }
        if (a.y > floor - a.r) {
          a.y = floor - a.r;
          if (Math.abs(a.vy) > 90) { a.av += (Math.random() - 0.5) * Math.min(6, a.vy / 260); a.vy = -a.vy * 0.36; } else a.vy = 0;
          a.vx *= 0.985;
        }
      }
      for (let pass = 0; pass < 3; pass += 1) {
        for (let i = 0; i < items.length; i += 1) {
          for (let k = i + 1; k < items.length; k += 1) {
            const a = items[i];
            const b = items[k];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const overlap = min - d;
            const ma = a.r * a.r;
            const mb = b.r * b.r;
            const wa = a.held ? 0 : mb / (ma + mb);
            const wb = b.held ? 0 : ma / (ma + mb);
            const total = wa + wb || 1;
            a.x -= nx * overlap * (wa / total);
            a.y -= ny * overlap * (wa / total);
            b.x += nx * overlap * (wb / total);
            b.y += ny * overlap * (wb / total);
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              const impulse = -(1 + 0.35) * rv / ((a.held ? 0 : 1 / ma) + (b.held ? 0 : 1 / mb) || 1);
              if (!a.held) { a.vx -= impulse * nx / ma; a.vy -= impulse * ny / ma; }
              if (!b.held) { b.vx += impulse * nx / mb; b.vy += impulse * ny / mb; }
            }
          }
        }
      }
      let moving = false;
      for (const item of items) {
        draw(item);
        if (item.held || Math.abs(item.vx) > 4 || Math.abs(item.vy) > 4 || Math.abs(item.av) > 0.02 || Math.abs(item.rot - Math.round(item.rot / (Math.PI * 2)) * Math.PI * 2) > 0.01 || item.y < item.r - 1) moving = true;
        else if (item.y < floor - item.r - 1) moving = true;
      }
      return moving;
    }

    function loop(now) {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      const moving = step(dt);
      raf = running && (moving || drag) ? requestAnimationFrame(loop) : 0;
    }
    const wake = () => { if (!raf && running) { last = performance.now(); raf = requestAnimationFrame(loop); } };

    measure();
    if (reduced.matches) { settleStatically(); return; }
    items.forEach(item => { item.x = width / 2; item.y = -item.r * 4; draw(item); });
    let dropped = false;

    new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !dropped) { dropped = true; drop(); }
      if (running) wake(); else { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.2 }).observe(box);
    addEventListener("resize", () => { measure(); for (const item of items) { item.x = Math.min(width - item.r, item.x); item.y = Math.min(floor - item.r, item.y); } wake(); });

    if (!clickable) { return; }
    for (const item of items) {
      const el = item.el;
      let start = null;
      el.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        const rect = box.getBoundingClientRect();
        start = { x: event.clientX, y: event.clientY, moved: false, at: performance.now() };
        item.held = true;
        item.vx = item.vy = 0;
        drag = { item, ox: event.clientX - rect.left - item.x, oy: event.clientY - rect.top - item.y, samples: [] };
        el.setPointerCapture(event.pointerId);
        el.classList.add("is-held");
        wake();
      });
      el.addEventListener("pointermove", event => {
        if (!drag || drag.item !== item) return;
        const rect = box.getBoundingClientRect();
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) start.moved = true;
        const nx = Math.min(width - item.r, Math.max(item.r, event.clientX - rect.left - drag.ox));
        item.x = nx;
        item.y = Math.min(floor - item.r, Math.max(item.r, event.clientY - rect.top - drag.oy));
        drag.samples.push([performance.now(), item.x, item.y]);
        if (drag.samples.length > 6) drag.samples.shift();
        wake();
      });
      const release = event => {
        if (!drag || drag.item !== item) return;
        const s = drag.samples;
        if (s.length > 1) {
          const [t0, x0, y0] = s[0];
          const [t1, x1, y1] = s[s.length - 1];
          const dt = Math.max(16, t1 - t0) / 1000;
          item.vx = Math.max(-2600, Math.min(2600, (x1 - x0) / dt));
          item.vy = Math.max(-2600, Math.min(2600, (y1 - y0) / dt));
        }
        item.av = Math.max(-9, Math.min(9, item.vx / 260));
        item.held = false;
        drag = null;
        el.classList.remove("is-held");
        if (el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId);
        el._suppress = start?.moved;
        wake();
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("click", event => { if (el._suppress) { event.preventDefault(); event.stopImmediatePropagation(); el._suppress = false; } }, true);
    }
  }
  document.querySelectorAll(".toybox").forEach(box => toybox(box, { clickable: !box.classList.contains("toybox--outro") }));

  /* ---- A small red dot follows the pointer ---- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced.matches) {
    const dot = document.createElement("div");
    dot.className = "dot-cursor";
    dot.setAttribute("aria-hidden", "true");
    document.body.append(dot);
    let tx = 0, ty = 0, cx = 0, cy = 0, run = 0;
    const move = () => {
      cx += (tx - cx) * 0.28;
      cy += (ty - cy) * 0.28;
      dot.style.transform = `translate(${cx}px, ${cy}px)`;
      run = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3 ? requestAnimationFrame(move) : 0;
    };
    addEventListener("pointermove", event => {
      tx = event.clientX; ty = event.clientY;
      dot.classList.add("is-on");
      dot.classList.toggle("is-big", Boolean(event.target.closest?.("a, button, .slide-open")));
      if (!run) run = requestAnimationFrame(move);
    }, { passive: true });
    document.addEventListener("pointerleave", () => dot.classList.remove("is-on"));
  }

  paintWords();
  paintScene();
  onScroll();
})();

/* ---- Count-up for the at-a-glance numbers ---- */
(() => {
  const nums = [...document.querySelectorAll(".proof .num")];
  if (!nums.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      const el = entry.target;
      const end = Number(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 900);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(end * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }, { threshold: 0.6 });
  nums.forEach(el => io.observe(el));
})();
