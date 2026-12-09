WP.register("hybrid-work", (stage, { h, modal, scene }) => {
  const image = (group, file, cls = "", size) => h("img", {
    src: `assets/hybrid/${group}/${file}`, alt: "", class: cls,
    width: size, height: size, draggable: "false"
  });
  const presence = cls => h("span", { class: `hw-presence ${cls || ""}`, "aria-hidden": "true", text: "✓" });
  const button = (label, children, action, cls = "hw-link") => h("button", {
    type: "button", class: cls, "aria-label": label, onclick: action
  }, children);
  let dialog = null;
  const show = (title, body) => {
    dialog?.close();
    dialog = modal(stage, { title, body, onClose: () => { dialog = null; } });
  };
  const sample = text => h("div", { class: "hw-details" }, h("p", { text }),
    h("p", { class: "wp-help", text: "Sample design data. Prototype only, nothing is sent." }));
  const sectionLabel = text => h("h4", {}, text, image("d", "3276f.svg"));
  const person = (name, role, group, photo, size = 36) => h("div", { class: "hw-person" },
    image(group, photo, "hw-photo", size), h("div", {}, h("p", { text: name }), h("p", { class: "hw-muted", text: role })));
  const desktop = () => {
    const contact = () => sample("aadikapoor@contoso.com\n+1 (425) 888-8888\nRedmond, Building 32 / 4393");
    const organization = () => person("Babak Shammas", "Design Director", "d", "3f631.png");
    const experience = () => h("div", { class: "hw-experience" },
      h("p", { class: "hw-muted", text: "Experience" }),
      person("Senior Researcher", "Contoso", "d", "6713a.png"),
      h("div", { class: "hw-person" }, h("span", { class: "hw-company" }, image("d", "a3704.svg")),
        h("div", {}, h("p", { text: "Researcher" }), h("p", { class: "hw-muted", text: "Fabrikam" }))));
    const quick = h("input", { class: "hw-quick-input", placeholder: "Send a quick message", "aria-label": "Send a quick message", maxlength: 1000 });
    const send = button("Preview quick message", image("d", "4bd41.svg"), () => {
      if (!quick.value.trim()) { quick.setCustomValidity("Enter a message to preview."); quick.reportValidity(); return; }
      quick.setCustomValidity("");
      show("Message preview", sample(quick.value));
    }, "hw-icon-button");
    quick.addEventListener("input", () => quick.setCustomValidity(""));
    const action = (label, file, fn) => button(label, image("d", file), fn, "hw-icon-button");
    const card = h("article", { class: "hw-card hw-desktop", "aria-label": "Aadi Kapoor profile card" },
      h("header", { class: "hw-header" },
        h("span", { class: "hw-portrait" }, image("d", "cb7ec.png", "hw-photo", 72), presence()),
        h("div", { class: "hw-who" }, h("h3", { text: "Aadi Kapoor" }), h("span", { class: "hw-pronouns", text: "He/Him" }),
          h("p", { text: "Technical Writer" }), h("p", { text: "Research & Development" }))),
      h("div", { class: "hw-actions" },
        action("Chat", "4a65a.svg", () => quick.focus()),
        action("Organization", "d3c92.svg", () => show("Reports to", organization())),
        action("Video call", "d7ef8.svg", () => show("Video call", sample("Aadi Kapoor"))),
        action("Call", "a365b.svg", () => show("Call", sample("+1 (425) 888-8888"))),
        action("LinkedIn", "5dc9a.svg", () => show("LinkedIn", experience()))),
      h("form", { class: "hw-quick", onsubmit: event => { event.preventDefault(); send.click(); } }, quick, send),
      h("div", { class: "hw-highlights" },
        h("div", { class: "hw-availability" },
          h("div", { class: "hw-availability-top" }, presence("hw-presence-small"),
            h("div", {}, h("strong", { text: "Available • Free until 6:00 PM" }), h("p", { text: "Work hours 5:00 PM - 2:00 AM" })),
            button("Show work location", image("d", "454be.svg"), () => show("In the office",
              h("div", { class: "hw-details" }, h("div", { class: "hw-person" }, image("office", "f2605.svg"), "In the office"), sample("Redmond, Building 32 / 4393"))), "hw-location")),
          image("d", "1512f.svg", "hw-divider-image"),
          h("div", { class: "hw-zone" }, image("d", "62126.svg"), h("p", {}, h("strong", { text: "5:30 AM" }), " - Your time zone is 9 h ahead")))),
      h("section", { class: "hw-section hw-contact" }, sectionLabel("Contact"),
        button("Email", h("div", { class: "hw-contact-row" }, image("d", "aca89.svg"), "aadikapoor@contoso.com"), () => show("Email", contact())),
        button("Phone", h("div", { class: "hw-contact-row" }, image("d", "a365b.svg"), "+1 (425) 888-8888"), () => show("Phone", contact())),
        h("div", { class: "hw-contact-row" }, image("d", "6ee0e.svg"), "Redmond, Building 32 / 4393"),
        button("Show more", "Show more", () => show("Contact", contact()))),
      h("section", { class: "hw-section hw-section-bordered" }, sectionLabel("Reports to"), organization(),
        button("Show organization", "Show organization", () => show("Reports to", organization()))),
      h("section", { class: "hw-section hw-section-bordered" },
        h("h4", {}, h("span", { class: "hw-linkedin-logo" }, image("d", "ba22d.svg")), "LinkedIn", image("d", "3276f.svg")),
        experience(), button("Show LinkedIn profile", "Show LinkedIn profile", () => show("LinkedIn", experience()))));
    const host = h("div", { class: "hw-desktop-host hw-design-host" });
    const canvas = scene(host, { width: 340, height: 730 });
    canvas.classList.add("hw-desktop-canvas");
    canvas.append(card);
    return host;
  };
  let favorite = false;
  const mobile = () => {
    const contact = () => sample("henry@contoso.com\n+1 (425) 555-1234\nBravern 11/234");
    const organization = () => person("Collin Ballinger", "Principle designer", "reports", "60442.png", 40);
    const row = (group, file, text, action) => button(text, [image(group, file), text], action, "hw-mobile-row");
    const header = (title, action, fn) => h("div", { class: "hw-mobile-section-title" },
      h("h4", { text: title }), action ? button(action, action, fn) : null);
    const star = button("Favorite Cameron Evans", image("nav", "3c5de.svg"), () => {
      favorite = !favorite;
      star.setAttribute("aria-pressed", String(favorite));
      live.textContent = favorite ? "Cameron Evans added to favorites in this demo." : "Cameron Evans removed from favorites in this demo.";
    }, "hw-mobile-star");
    star.setAttribute("aria-pressed", String(favorite));
    const live = h("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });
    const reopen = button("Reopen profile card", "Reopen profile card", () => { card.hidden = false; canvas.parentElement.hidden = false; reopen.hidden = true; star.focus(); }, "wp-btn");
    reopen.hidden = true;
    const back = button("Close profile card", image("nav", "1c5d8.svg"), () => { card.hidden = true; canvas.parentElement.hidden = true; reopen.hidden = false; reopen.focus(); }, "hw-mobile-back");
    const card = h("article", { class: "hw-card hw-mobile", "aria-label": "Cameron Evans profile card" },
      h("div", { class: "hw-mobile-status", "aria-hidden": "true" }, h("span", { text: "9:14" }),
        image("status", "b68fb.svg", "hw-cell"), image("status", "a17b2.svg", "hw-wifi"),
        image("status", "3835c.svg", "hw-battery-border"), image("status", "93cd8.svg", "hw-battery-fill"), image("status", "dbe73.svg", "hw-battery-cap")),
      h("nav", { class: "hw-mobile-nav", "aria-label": "Profile" }, back, star),
      h("header", { class: "hw-mobile-header" }, image("header", "d2e6a.png", "hw-photo", 72),
        h("div", {}, h("h3", { text: "Cameron Evans" }), h("p", { text: "Senior Researcher" }), h("p", { text: "Research & Development" }),
          h("div", { class: "hw-mobile-actions" },
            button("Email Cameron", image("header", "5b55a.svg"), () => show("Email", contact()), "hw-mobile-action"),
            button("Call Cameron", image("header", "76f10.svg"), () => show("Call", contact()), "hw-mobile-action"),
            button("Chat with Cameron", image("header", "0d12a.svg"), () => show("Chat", sample("Cameron Evans")), "hw-mobile-action")))),
      h("div", { class: "hw-mobile-highlights" },
        h("div", { class: "hw-mobile-status-note" },
          h("p", { class: "hw-mobile-status-title" }, h("span", { text: "Status message" }), " • Posted Aug 5, 2021"),
          h("p", { text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse...more" })),
        h("div", { class: "hw-mobile-availability" },
          h("div", { class: "hw-mobile-availability-top" }, presence(),
            h("div", {}, h("strong", { text: "Available until 8:00 PM" }), h("p", { text: "Work hours: 5:00 PM - 2:00 AM" }))),
          image("highlights", "462de.svg"),
          button("Show remote work details", [image("highlights", "e1473.svg"), h("span", { text: "Working remotely" }), h("span", { text: "5:30 AM (-9h)" })],
            () => show("Working remotely", sample("Available until 8:00 PM\nWork hours: 5:00 PM - 2:00 AM\n5:30 AM (-9h)")), "hw-mobile-location"))),
      h("section", {}, header("Contact", "See all", () => show("Contact", contact())),
        row("contact", "51bb6.svg", "henry@contoso.com", () => show("Email", contact())),
        row("contact", "96782.svg", "+1 (425) 555-1234", () => show("Phone", contact())),
        row("contact", "545d8.svg", "Bravern 11/234", () => show("Office address", contact()))),
      h("section", {}, header("LinkedIn"), row("linkedin", "a3365.svg", "View profile", () => show("LinkedIn", sample("Cameron Evans\nSenior Researcher\nResearch & Development")))),
      h("section", {}, header("Reports to", "See organization", () => show("Reports to", organization())),
        h("div", { class: "hw-mobile-manager" },
          h("span", { class: "hw-mobile-manager-photo" }, image("reports", "60442.png", "hw-photo", 40), image("reports", "7e8ea.svg", "hw-manager-presence")),
          h("div", {}, h("p", { text: "Collin Ballinger" }), h("p", { class: "hw-mobile-muted", text: "Principle designer" })))),
      h("div", { class: "hw-mobile-footer", "aria-hidden": "true" },
        h("span", {}, image("reports", "1577d.svg"), h("span", { class: "hw-notification", text: "2" })),
        h("span", {}, image("reports", "53d65.svg")), h("span", {}, image("reports", "04de4.svg")), h("i", { class: "hw-home-indicator" })));
    const host = h("div", { class: "hw-mobile-host hw-design-host" });
    const canvas = scene(host, { width: 375, height: 935 });
    canvas.classList.add("hw-mobile-canvas");
    canvas.append(card);
    host.append(reopen, live);
    return host;
  };
  stage.classList.add("hw-stage");
  const content = h("div", { class: "hw-content" });
  const switcher = h("div", { class: "wp-seg", role: "group", "aria-label": "Design" });
  const wide = window.matchMedia("(min-width: 900px)");
  let device = window.matchMedia("(max-width: 700px)").matches ? "Mobile" : "Desktop";
  const controls = new Map();
  const teardown = () => { for (const child of content.children) child.dispatchEvent(new CustomEvent("wp-teardown")); };
  const build = () => {
    dialog?.close();
    teardown();
    // On wide screens both designs sit side by side, so the visitor sees desktop and mobile together.
    content.classList.toggle("hw-both", wide.matches);
    switcher.hidden = wide.matches;
    content.replaceChildren(...(wide.matches ? [desktop(), mobile()] : [device === "Mobile" ? mobile() : desktop()]));
    for (const [name, control] of controls) control.setAttribute("aria-pressed", String(device === name));
  };
  for (const name of ["Desktop", "Mobile"]) {
    const control = button(name, name, () => { device = name; build(); }, "");
    controls.set(name, control);
    switcher.append(control);
  }
  wide.addEventListener("change", build);
  stage.append(switcher, content);
  build();
  stage.addEventListener("wp-teardown", () => {
    wide.removeEventListener("change", build);
    teardown();
    dialog?.close();
  }, { once: true });
});
