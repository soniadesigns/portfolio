/* Catch-up agent in Microsoft 365 Copilot, side by side with the item. A working replica of the Figma page "SxS Protoype" (1920 x 1080 frames).
   Rule-based over the sample data in the design: no AI model, no network calls. */
WP.register("catchup", (stage, { h, scene, reducedMotion }) => {
  const A = f => `assets/catchup/${f}`;
  const canvas = scene(stage, { width: 1920, height: 1080 });
  canvas.classList.add("cu-scene");
  const quick = reducedMotion();
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, quick ? Math.min(ms, 30) : ms);
    timers.add(id);
    return id;
  };
  let playTimer = 0;
  stage.addEventListener("wp-teardown", () => { timers.forEach(clearTimeout); clearInterval(playTimer); });

  const img = (file, cls, alt = "") => h("img", { src: A(file), alt, class: cls || null, draggable: "false" });
  const ic = (name, cls) => img(`${name}.svg`, cls);
  const b = t => h("b", {}, t);
  const lk = t => h("span", { class: "cu-lnk" }, t);
  const NS = "http://www.w3.org/2000/svg";
  const collapseIcon = () => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 32 32");
    s.setAttribute("width", "32");
    s.setAttribute("height", "32");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M17.5 14.5 23 9M17.5 14.5h4M17.5 14.5v-4M14.5 17.5 9 23M14.5 17.5h-4M14.5 17.5v4" stroke="#424242" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  };

  /* Avatars that are a circle with initials or a person glyph in the design */
  const FB = { person: { bg: "peocomp-subtract4", g: "peocomp-subtract5" }, km: { color: "#f7c0e3", g: "peocomp-subtract8" }, rd: { bg: "psres-subtract2", g: "psres-subtract3" }, its: { bg: "peochat-subtract4", g: "peochat-subtract5" } };
  const avEl = (av, cls) => {
    const f = FB[av];
    if (!f) return img(av, cls);
    return h("span", { class: `cu-fb${cls ? ` ${cls}` : ""}`, style: f.color ? { background: f.color } : null }, f.bg ? ic(f.bg) : null, ic(f.g, "g"));
  };

  /* ---------- Sample data (from the design) ---------- */
  const PEOPLE = [
    { id: "henry", n: "Henry Brill", s: "Requested your feedback", si: "peocomp-checkmarkcircle", av: "av-henry.png", pr: "peocomp-icon", pin: true },
    { id: "myteam", n: "My team", s: "Jack mentioned you", si: "peocomp-mention", av: "av-myteam.png", team: true, pin: true },
    { id: "isaac", n: "Isaac Fielder", s: "Left a comment in your document", si: "peocomp-comment", av: "av-isaac.png", pr: "peocomp-icon1" },
    { id: "katri", n: "Katri Ahokas", s: "Waiting for RSVP", si: "peocomp-calendar", av: "person", pr: "peocomp-icon2" },
    { id: "lydia", n: "Lydia Bauer", s: "Mentioned you", si: "peocomp-mention", av: "av-lydia.png", pr: "peocomp-icon3" },
    { id: "serena", n: "Serena Davis", s: "Shared a file with you", si: "peocomp-share", av: "person", pr: "peocomp-icon2" },
    { id: "krystal", n: "Krystal McKinsey", s: "Asked a question", si: "peocomp-questioncircle", av: "km", pr: "peocomp-icon4" },
    { id: "kian", n: "Kian Lambert", s: "Started a new thread", si: "peocomp-chat", av: "av-kian.png", pr: "peocomp-icon3" }
  ];
  const DIR = [
    { id: "evans", n: "Cameron Evans", r: "Principal Designer", av: "av-cameron.png", pr: "peocomp-icon3" },
    { id: "muller", n: "Cameron Müller", r: "Senior Designer", av: "av-muller.png", pr: "peocomp-icon" },
    { id: "devi", n: "Cameron Devi", r: "Product Manager", av: "rd", pr: "peocomp-icon2" },
    { id: "williams", n: "Cameron Williams", r: "Senior Designer", av: "av-williams.png", pr: "peocomp-icon3" },
    { id: "gonzalez", n: "Cameron González", r: "Product Manager", av: "av-gonzalez.png", pr: "peocomp-icon1" },
    { id: "hussein", n: "Cameron Hussein", r: "Senior Designer", av: "av-hussein.png", pr: "peocomp-icon" },
    { id: "sharma", n: "Cameron Sharma", r: "Senior Engineer", av: "av-sharma.png", pr: "peocomp-icon" },
    { id: "hernandez", n: "Cameron Hernandez", r: "Designer II", av: "av-hernandez.png", pr: "peocomp-icon2" }
  ];
  const PEOPLE_ALL = [...DIR.map(p => ({ ...p })), ...PEOPLE.map(p => ({ id: p.id, n: p.n, r: p.s, av: p.av, pr: p.pr, team: p.team }))];

  const EVENTS = [
    { label: "Earlier today", ev: [
      { id: "allhands", t: "Microsoft All Hands", tm: "10:30 AM", sync: true, pile: ["ginger", "suit", "woman"], more: "+6", bar: "hatch" },
      { id: "q3", t: "Sync on the Q3 Budget", tm: "10:30 AM", pile: ["blonde", "glasses", "orange"], more: "+12", bar: "hatch" }] },
    { label: "Yesterday", ev: [
      { id: "standup", t: "Stand-up meeting", tm: "10:30 AM", sync: true, pile: ["ginger", "suit", "woman"], more: "+6", bar: "solid" },
      { id: "fhl", t: "[FHL] Starting with your own AI system - ByJames", tm: "10:30 AM", sync: true, pile: ["blue"], more: "+49", bar: "hatch" },
      { id: "ai", t: "AI Unlocked: The GitHub Copilot Journey", tm: "12:00 AM", pile: ["ginger"], more: "+6", bar: "out" },
      { id: "dev", t: "Working with Dev", tm: "10:30 AM", pile: ["smile", "suit", "smile"], bar: "hatch" }] },
    { label: "Monday", ev: [
      { id: "jerry", t: "Jerry’s Principal’s Briefing", tm: "10:00 AM", sync: true, pile: ["ginger", "suit"], more: "+12", bar: "hatch" },
      { id: "aaron", t: "1-1 with Aaron", tm: "10:30 AM", pile: ["ginger"], bar: "hatch" }] }
  ];

  const MEET = {
    coreux: { head: "Copilot Core UX - Work Share", title: "Copilot Core UX - Work Share", time: "12:30 AM - 1:00 AM", org: "Mona Kane", th: "th-coreux.jpg",
      take: ["Arnita Saini presented a new feature for Biz Chat that helps users schedule meetings within the chat. This feature originated from the Time and Places team in Outlook.", "Peter and Katrina shared updates from the People Experiences team, including new AI features designed to help users feel prepared for upcoming interactions."] },
    allhands: { head: "All Hands", title: "Microsoft All Hands", time: "12:00 PM - 1:00 PM", org: "Satya", th: "th-allhands.jpg",
      take: ["Satya Nadella emphasized the importance of making high-quality decisions faster to reduce friction and drive clarity.", "He urged employees to reflect on their personal D&I goals and discuss them with managers.", "The town hall included an open Q&A session where employees asked Satya Nadella and the leadership team various questions. This session provided valuable insights into the company's direction"] },
    standup: { head: "Stand-up meeting", title: "Stand-up meeting", time: "12:00 PM - 1:00 PM", org: "Mona Kane", th: "th-standup.jpg",
      take: ["Design Sprint and Concepts: Chris explained the cross-team design sprint and the focus on improving interactions with the PMA in Planner.", "Ensuring the lookup feature for meetings is functional.", "Deciding on the inclusion of meeting recommendation Design Sprint and Concepts: Chris explained the cross-team design sprint and the focus on improving interactions with the PMA in Planner."] },
    fhl: { head: "[FHL] Starting with your own AI system - ByJames", title: "[FHL] Starting with your own AI system - ByJames", time: "12:00 PM - 1:00 PM", org: "James", th: "th-fhl.jpg",
      take: ["James  presented an overview of AI system design, emphasizing the importance of understanding the core components such as machine learning, natural language processing, and computer vision.", "Emphasized responsible AI practices, including fairness, transparency, and accountability, using tools like the Responsible AI dashboard.", "Shared practical insights on AI implementation, showcasing use cases like automated customer support and predictive analytics."] },
    ai: { head: "AI Unlocked: The GitHub Copilot Journey", title: "AI Unlocked: The GitHub Copilot Journey", time: "12:00 PM - 1:00 PM", org: "James", th: "th-aiunlocked.jpg",
      text: ["This meeting was a deep dive into the journey and advancements of GitHub Copilot, an AI-powered tool that assists developers by providing code completions directly in the editor. The session highlighted the transformative impact of GitHub Copilot on developer productivity and satisfaction.", "The speakers, Max Magorsch and Ankur Gupta, discussed the evolution of Copilot, its current capabilities, and future enhancements. They emphasized how Copilot is provisioned to every Microsoft FTE, making it a valuable tool for the entire development community"] }
  };
  const MEET_ORDER = ["coreux", "allhands", "standup", "fhl"];
  const MEET_DAYS = { coreux: "Today", standup: "Yesterday", fhl: "Monday" };

  const ITEMS = {
    word: { kind: "word", name: "Contoso Client Contract - Final", app: "Word", icon: "peochat-word", chip: "2024-RFP-template", sub: "Henry Brill’s Files | Alex Carter modified on Tuesday", open: "Open in Word", edit: true },
    mail: { kind: "mail", name: "Re: Follow-Up on DA++ Work Progress", app: "Outlook", icon: "peochat-outlook", chip: "Re: Follow-Up on DA++ Work Progress", sub: "Fri 3/15/2024 3:25 PM", open: "Open in Outlook" },
    teams: { kind: "teams", name: "Biotech Design Review", app: "Teams", icon: "peochat-teams", chip: "Biotech Design Review", sub: "Serena Davis asked for a follow up - 2 hours ago", open: "Open in Teams", edit: true },
    ppt: { kind: "ppt", name: "Evaluating Prompts and Management", app: "PowerPoint", icon: "peochat-powerpoint", chip: "Market Analysis for 2024", sub: "Daichi Fukuda’s Files | Aadi modified on Tuesday", open: "Open in Word", head: "Market Analysis for 2024" },
    excel: { kind: "excel", name: "Sales Report Biotech", app: "Excel", icon: "peochat-excel", chip: "Sales Report Biotech", sub: "Henry Brill’s Files | Alex Carter modified on Tuesday", open: "Open in Word" }
  };

  const SECTIONS = [
    { key: "henry", when: "2h ago", av: "av-henry.png", name: "Henry Brill (Your Manager)", head: "Urgent: Update on Client Presentation", card: "word",
      body: () => [h("p", { class: "cu-p" }, "Alex wants you to review the final client contract with ", h("span", { class: "cu-lnk b" }, "Cameron Evans"), " before the 2 PM client meeting. Requests your feedback.")] },
    { key: "cameron", when: "Earlier today", av: "av-cameron.png", name: "Cameron Evans reached out to you", card: "mail",
      body: () => [
        h("p", { class: "cu-p" }, "The ", b("upgrade schedule"), " has ", b("been revised"), " due to supplier delays, pushing some installations to ", b("May"), " instead of late May."),
        h("p", { class: "cu-p" }, "John asks whether to ", b("prioritize certain labs over others"), " in the new timeline."),
        h("p", { class: "cu-p" }, b("Affected teams have been notified"), ", but she suggests a leadership discussion to avoid further disruptions.")],
      quote: () => [lk("Erika"), ", I wanted to check in on the DA++ progress and any key updates. Erika about the latest design changes in this view how was the user feedback regarding the 3 designs we presented?"] },
    { key: "serena", when: "Yesterday", av: "av-serena.png", name: "Serena Davis asked for your input", card: "teams",
      body: () => [
        h("p", { class: "cu-p" }, "Serena David is interested in how the latest Biotech project design changes impact user experience and invites input on this matter."),
        h("p", { class: "cu-p" }, "They actively seeking input on these changes to ensure continued satisfaction and effectiveness for users."),
        h("p", { class: "cu-p" }, "Serena requests your input on next steps ", b("before the regulatory submission."))],
      quote: () => ["We need a follow-up with you ", lk("Erika"), " about the latest design changes in this view how was the user feedback regarding the 3 designs we presented?"] },
    { key: "allen", when: "Monday", av: "av-allen.png", name: "Allen Munger commented on the BioLab project proposal", card: "ppt",
      body: () => [
        h("p", { class: "cu-p" }, "Aaron recommends ", b("adjusting the budget allocation"), " for the ", b("R&D phase"), ", citing underestimated costs for third-party testing."),
        h("p", { class: "cu-p" }, "He also suggests ", b("extending the project timeline by two weeks"), " to allow for additional QA testing."),
        h("p", { class: "cu-p" }, b("Requests a short call"), " to go over these points before the next project review meeting.")],
      quote: () => ["We neede to follow-up with ", lk("Erika"), " about the latest design changes in this view. Can you set up a meeting?"] },
    { key: "kian", av: "its", name: "Kian Lambert asked you for the Biotech sales report", card: "excel", bullets: true,
      body: () => [
        ["Kian recommends ", b("adjusting the budget allocation"), " for the R&D phase, citing underestimated costs for third-party testing."],
        ["He also suggests ", b("extending the project timeline by two weeks"), " to allow for additional QA testing."],
        [b("Requests a short call"), " to go over these points before the next project review meeting."]] }
  ];
  const SEC_OF = { henry: "henry", serena: "serena", kian: "kian" };

  const EXCEL = {
    Year: [2021, 2022, 2021, 2022, 2021, 2022, 2021, 2021, 2021, 2021, 2021, 2022, 2022, 2022, 2022, 2022, 2021, 2022, 2022, 2022, 2021, 2022, 2022, 2022, 2021, 2022, 2022, 2021, 2021, 2022, 2021, 2022, 2022, 2021, 2021, 2022, 2022, 2021, 2022, 2021, 2022, 2022, 2022, 2021, 2021, 2021, 2021, 2022, 2022, 2021],
    Price: "1,613|1,130|1,555|1,881|1,665|1,006|1,368|1,046|1,052|1,534|1,610|1,169|1,667|1,141|1,797|1,028|1,638|1,752|1,684|1,557|1,302|1,267|1,035|1,915|1,414|1,117|1,405|1,984|1,945|1,722|1,898|1,694|1,218|1,351|1,260|1,584|1,414|1,455|1,655|1,393|1,795|1,447|1,189|1,603|1,738|1,886|1,235|1,160|1,767|1,392",
    "Units sold": "43|16|11|24|32|18|45|28|35|11|15|48|12|16|18|21|22|28|23|46|26|10|16|44|40|25|46|28|20|24|42|29|26|15|34|24|32|44|27|46|35|26|23|15|22|49|49|30|17|45",
    "Total sales": "69,359|18,080|17,105|45,144|53,280|18,108|61,560|29,288|36,820|16,874|24,150|56,112|20,004|18,256|32,346|21,588|36,036|49,056|38,732|71,622|33,852|12,670|16,560|84,260|56,560|27,925|64,630|55,552|38,900|41,328|79,716|49,126|31,668|20,265|42,840|38,016|45,248|64,020|44,685|64,078|62,825|37,622|27,347|24,045|38,236|92,414|60,515|34,800|30,039|62,640",
    "Rep name": "Maria Torres|Jason Chavez|Jason Chavez|Adam Parker|Anna Smith|Gloria Wilson|Gloria Wilson|Maria Torres|Adam Parker|Maria Torres|Gloria Wilson|Adam Parker|Ethan Long|Adam Parker|Jason Chavez|Adam Parker|Jason Chavez|Jason Chavez|Adam Parker|Adam Parker|Ethan Long|Adam Parker|Anna Smith|Adam Parker|Anna Smith|Adam Parker|Adam Parker|Ethan Long|Ethan Long|Ethan Long|Adam Parker|Jason Chavez|Jason Chavez|Adam Parker|Jason Chavez|Adam Parker|Jason Chavez|Maria Torres|Jason Chavez|Jason Chavez|Jason Chavez|Maria Torres|Maria Torres|Adam Parker|Maria Torres|Jason Chavez|Adam Parker|Maria Torres|Anna Smith|Maria Torres",
    Area: "South|East|West|South|South|North|South|West|South|North|North|North|East|West|West|South|South|South|West|North|North|East|North|South|East|East|West|South|South|West|South|East|South|East|North|North|North|East|East|South|East|North|North|North|East|East|East|South|North|North",
    "Area bonus": "3,468|1,808|2,053|2,257|2,664|1,268|3,078|3,515|1,841|1,181|1,691|3,928|2,000|2,191|3,882|1,079|1,802|2,453|4,648|5,014|2,370|1,267|1,159|4,213|5,656|2,793|7,756|2,778|1,945|4,959|3,986|4,913|1,583|2,027|2,999|2,661|3,167|6,402|4,469|3,204|6,283|2,634|1,914|1,683|3,824|9,241|6,052|1,740|2,103|4,385",
    "Sales bonus": "13,872|-|-|6,772|8,525|-|12,312|-|1,841|-|-|9,539|-|-|1,617|-|1,802|7,358|1,937|14,324|1,693|-|-|16,852|9,615|-|12,926|9,444|1,945|4,133|15,943|7,369|1,583|-|4,284|1,901|6,787|12,804|4,469|12,816|12,565|1,881|-|-|1,912|18,483|12,103|1,740|1,502|12,528"
  };

  /* ---------- State ---------- */
  const S = { lens: "mentions", comp: "ppl", sxs: false, item: null, chip: null, chat: [], pinned: new Set(PEOPLE.filter(p => p.pin).map(p => p.id)),
    q: "", sres: "idle", calQ: "", day: 3, menu: false, view: "recap", speaker: false, vt: 23, playing: false, pf: "copilot", prompt: -1, docReply: "", slide: 0, tmExtra: [] };
  const timer = { search: 0 };
  let uidN = 0;

  /* ---------- Window chrome ---------- */
  const toast = msg => {
    canvas.querySelectorAll(".cu-toast").forEach(n => n.remove());
    const t = h("div", { class: "cu-toast", role: "status" }, msg);
    canvas.append(t);
    later(() => t.remove(), 2200);
  };
  const capBtn = path => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 10 10"); s.innerHTML = path; return h("span", {}, s); };
  const chrome = h("div", { class: "cu-bar" },
    h("div", { class: "cu-bar-l" },
      h("button", { class: "cu-chb", type: "button", "aria-label": "Back", onclick: () => toast("Browser controls are part of the frame") }, ic("chr-back")),
      h("button", { class: "cu-chb", type: "button", "aria-label": "Refresh", onclick: () => toast("Browser controls are part of the frame") }, ic("chr-refresh"))),
    h("div", { class: "cu-omni" }, h("div", { class: "cu-lock" }, ic("chr-lock")), h("span", {}, "https://", h("b", {}, "office.com/chat"))),
    h("button", { class: "cu-chb", type: "button", "aria-label": "Settings and more", onclick: () => toast("Browser controls are part of the frame") }, ic("chr-more")),
    h("div", { class: "cu-cap" }, capBtn('<path d="M0 5h10"/>'), capBtn('<rect x=".5" y=".5" width="9" height="9"/>'), capBtn('<path d="M0 0l10 10M10 0 0 10"/>')));

  /* ---------- Navigation ---------- */
  const page = h("div", { class: "cu-page is-full" });
  /* [class, top, icon, label, options]; rows below the agents group move up when Agents is collapsed */
  const NAV = [
    ["top", 58, "nav-search", "Search"],
    ["top", 98, "nav-chatempty", "Chat"],
    ["sect top is-open", 138, null, "Agents", { chev: true, group: "agents" }],
    ["ag in-agents", 180, "nav-icon", "Researcher", { agent: true, on: true }],
    ["ag in-agents", 218, "nav-icon1", "Eventify", { agent: true }],
    ["ag in-agents", 256, "nav-icon2", "Idea Coach", { agent: true }],
    ["ag in-agents", 294, "nav-icon3", "Planner", { agent: true }],
    ["ag in-agents", 332, "ag-prompt.png", "Prompt Coach", { agent: true }],
    ["lnk in-agents", 370, null, "All agents"],
    ["lnk in-agents", 408, null, "Create agents"],
    ["sect top below", 448, null, "Chats", { chev: true }],
    ["sect top below", 488, null, "Pages", { chev: true }],
    ["top below", 528, "nav-book", "Notebooks"],
    ["top below", 568, "nav-designideas", "Create"],
    ["top below", 608, "nav-apps", "Apps"]
  ];
  const navRows = NAV.map(([cls, top, icon, label, o = {}]) => {
    const row = h("button", { class: `cu-nav-row ${cls}${o.on ? " is-on" : ""}`, type: "button", style: { top: `${top}px` }, "aria-current": o.on ? "true" : null,
      "aria-expanded": o.chev ? String(!!o.group) : null,
      onclick: () => {
        if (o.chev) {
          const open = row.classList.toggle("is-open");
          row.setAttribute("aria-expanded", String(open));
          if (o.group) {
            navRows.forEach(r => {
              if (r.classList.contains("in-agents")) r.hidden = !open;
              if (r.classList.contains("below")) r.style.top = `${Number(r.dataset.top) + (open ? 0 : -268)}px`;
            });
          }
        } else if (!o.on) toast(`${label} is not part of this prototype`);
      } },
      icon ? (icon.endsWith(".png") ? img(icon, "ic") : ic(icon, "ic")) : null, h("span", { class: "tx" }, label),
      o.chev ? ic("nav-chevron", "chev") : null, o.agent ? ic("nav-pin", "pin") : null, o.agent ? ic("nav-morehorizontal", "more") : null);
    row.dataset.top = top;
    return row;
  });
  const navIn = h("div", { class: "cu-nav-in" },
    h("div", { class: "cu-brand" }, ic("nav-copilot"), "Microsoft 365"),
    h("button", { class: "cu-togg", type: "button", style: { left: "230px", top: "14px" }, "aria-label": "Collapse navigation", onclick: () => toast("Navigation stays open in this prototype") }, ic("nav-fluenticon")),
    ...navRows,
    h("button", { class: "cu-user", type: "button", onclick: () => toast("Account is not part of this prototype") }, img("av-erika.png", "av"), "Erika Fuller", ic("nav-morehorizontal1", "dots")));
  const nav = h("nav", { class: "cu-nav", "aria-label": "Microsoft 365 navigation" }, navIn);

  /* ---------- Header (full view) ---------- */
  const head = h("header", { class: "cu-head" },
    h("div", { class: "cu-crumb" },
      h("button", { class: "b1", type: "button", onclick: () => toast("Researcher is not part of this prototype") }, ic("hdr-planet"), "Researcher"),
      ic("hdr-chevron", "sep"),
      h("button", { class: "b2", type: "button", onclick: () => toast("Chat title is not editable in this prototype") }, "Project updates - June 18")),
    h("div", { class: "cu-hright" },
      h("button", { class: "cu-hbtn brand", type: "button", "aria-label": "New chat", onclick: () => reset() }, ic("hdr-compose")),
      h("button", { class: "cu-hbtn", type: "button", "aria-label": "Protection", onclick: () => toast("Protection is not part of this prototype") }, ic("hdr-shield")),
      h("button", { class: "cu-hbtn", type: "button", "aria-label": "More", onclick: () => toast("More options are not part of this prototype") }, ic("hdr-more"))));

  /* ---------- Side by side top bar ---------- */
  const TABS = [["meetings", "Meetings", "pschat-calendar", "pschat-calendar"], ["mentions", "Mentions", "pschat-mention", "pschat-mention"], ["people", "People", "pschat-people", "peocomp-icon"], ["files", "Files", "pschat-folder", "pschat-folder"]];
  const tabBtns = TABS.map(([k, label, icon]) => h("button", { class: "cu-tab", type: "button", role: "tab", "data-k": `tab-${k}`, onclick: () => switchLens(k) }, ic(icon), label));
  const sxTop = h("div", { class: "cu-sx-top" },
    h("button", { class: "cu-togg cu-sx-togg", type: "button", "aria-label": "Show navigation", onclick: () => closeItem() }, ic("nav-fluenticon")),
    h("div", { class: "cu-tabs", role: "tablist", "aria-label": "Catch-up views" }, ...tabBtns),
    h("button", { class: "cu-hbtn cu-sx-more", type: "button", "aria-label": "More", style: { position: "absolute" }, onclick: () => toast("More options are not part of this prototype") }, ic("hdr-more")));
  const refreshTabs = () => TABS.forEach(([k], i) => {
    const on = S.lens === k;
    tabBtns[i].setAttribute("aria-selected", String(on));
    tabBtns[i].querySelector(".cv")?.remove();
    if (k === "people" && on) tabBtns[i].append(ic("hdr-chevron", "cv"));
  });

  /* ---------- Chat column ---------- */
  const out = h("div", { class: "cu-out", "aria-live": "polite", "aria-label": "Catch-up chat" });
  const scroll = h("div", { class: "cu-scroll", tabindex: "0", role: "region", "aria-label": "Chat output, scrollable" }, out);
  const input = h("input", { type: "text", placeholder: "What would you like to research today?", "aria-label": "Ask Copilot", "data-k": "composer", autocomplete: "off", spellcheck: "false" });
  const chipSlot = h("div", { style: { display: "contents" } });
  const composer = h("form", { class: "cu-input", onsubmit: e => { e.preventDefault(); const v = input.value; input.value = ""; ask(v); } },
    h("div", { class: "cu-input-in" }, input,
      h("div", { class: "cu-input-ctl" },
        h("button", { class: "ib", type: "button", "aria-label": "Add", onclick: () => toast("Attachments are not part of this prototype") }, ic("inp-add")),
        chipSlot, h("span", { class: "sp" }),
        h("button", { class: "ib", type: "button", "aria-label": "Voice input", onclick: () => toast("Voice input is off in this prototype") }, ic("inp-mic")))));
  const chat = h("section", { class: "cu-chat", "aria-label": "Chat with the Catch-up agent" }, scroll, composer,
    h("p", { class: "cu-disc" }, "AI-generated content may be incorrect"));

  const renderChip = () => {
    chipSlot.textContent = "";
    if (!S.chip) return;
    const c = S.chip;
    chipSlot.append(h("button", { class: "cu-chip is-in", type: "button", onclick: () => input.focus(), "aria-label": `Context: ${c.label}` }, c.fb ? avEl(c.fb) : c.photo ? img(c.photo) : img(c.icon, "sq"), h("span", {}, c.label)));
  };

  /* ---------- Chat blocks ---------- */
  const who = (label, linked) => h("div", { class: "cu-who" }, ic("meetchat-icon"), h("span", { class: linked ? "ln" : null }, label));
  const divider = t => h("div", { class: "cu-div" }, h("span", {}, t));
  const loader = text => h("div", { class: "cu-loadw" }, text ? h("p", { class: "cu-cap2" }, text, ic("hdr-chevron")) : null,
    h("div", { class: "cu-load", style: { marginTop: text ? "12px" : "0" } }, h("i"), h("i"), h("i"), h("i"), h("i"), h("i")));
  const actions = (extra = []) => {
    const mk = (name, label, kind) => h("button", { type: "button", "aria-label": label, "aria-pressed": kind === "toggle" ? "false" : null,
      onclick: e => {
        if (kind === "toggle") { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", String(on)); } else toast(`${label} is not part of this prototype`);
      } }, ic(name));
    return h("div", { class: "cu-actions" }, ...extra.map(([n, l]) => mk(n, l)), mk("meetchat-icon1", "Copy"), mk("meetchat-icon2", "Like", "toggle"), mk("meetchat-icon3", "Dislike", "toggle"), mk("meetchat-icon4", "More"));
  };
  const trailing = (open, edit) => open ? collapseIcon() : edit ? ic("peochat-edit") : ic("peochat-arrowmaximize");
  const isOpen = key => S.sxs && S.item && S.item.key === key;

  const entityCard = key => {
    const it = ITEMS[key];
    const open = isOpen(key);
    return h("button", { class: `cu-ecard${open ? " is-open" : ""}`, type: "button", "data-k": `card-${key}`, "aria-label": open ? `Close ${it.name}` : `Open ${it.name} beside Copilot`, "aria-pressed": String(open),
      onclick: () => (open ? closeItem() : openItem(key)) },
      h("span", { class: "ico" }, ic(it.icon)), h("span", { class: "tt" }, h("b", {}, it.name), h("span", {}, it.app)),
      h("span", { class: "x" }, trailing(open, it.edit && !S.sxs)));
  };
  const meetCard = (mid, bar = true) => {
    const m = MEET[mid];
    const key = `meet-${mid}`;
    const open = isOpen(key);
    if (open) {
      return h("button", { class: "cu-ecard is-open", type: "button", "data-k": `card-${key}`, "aria-label": `Close ${m.title}`, "aria-pressed": "true", onclick: () => closeItem() },
        h("span", { class: "ico" }, ic("peochat-teams")), h("span", { class: "tt" }, h("b", {}, m.title), h("span", {}, "Teams")), h("span", { class: "x" }, collapseIcon()));
    }
    return h("button", { class: `cu-mcard${open ? " is-open" : ""}`, type: "button", "data-k": `card-${key}`, "aria-label": open ? `Close ${m.title}` : `Open ${m.title} beside Copilot`, "aria-pressed": String(open),
      onclick: () => (open ? closeItem() : openItem(key)) },
      h("span", { class: "cu-mc-ev" }, h("span", { class: "rv" }), h("span", { class: "d" }, h("b", {}, "5 Mar"), h("span", {}, "Wednesday"))),
      h("span", { class: "cu-mc-tx" },
        h("span", { class: "cu-mc-t" }, h("span", {}, m.title), ic("meetchat-shieldlock")),
        h("span", { class: "cu-mc-m" }, m.time),
        h("span", { class: "cu-mc-r" }, img("f-mona.jpg"), `${m.org} organized this`)),
      img(m.th, "cu-mc-th"), h("span", { class: "cu-mc-x" }, open ? collapseIcon() : ic("meetchat-arrowmaximize")));
  };
  const personCard = pid => {
    const p = PEOPLE_ALL.find(x => x.id === pid);
    const key = `person-${pid}`;
    const open = isOpen(key);
    const can = pid === "evans";
    return h("button", { class: `cu-ecard is-person${open ? " is-open" : ""}`, type: "button", "data-k": `card-${key}`, "aria-label": can ? (open ? `Close ${p.n}` : `Open ${p.n} beside Copilot`) : p.n,
      onclick: () => (can ? (open ? closeItem() : openItem(key)) : toast(`${p.n}'s profile is not part of this prototype`)) },
      h("span", { class: "ico pic" }, avEl(p.av)), h("span", { class: "tt" }, h("b", {}, p.n), h("span", {}, can ? "Principle Product Designer" : p.r)),
      can ? h("span", { class: "x" }, trailing(open, false)) : null);
  };
  const para = (...k) => h("p", { class: "cu-p" }, ...k);

  const sectionNode = sec => {
    const kids = sec.name ? [h("div", { class: "cu-ph" }, avEl(sec.av), sec.name)] : [];
    if (sec.head) kids.push(h("p", { class: "cu-p cu-sbh" }, sec.head));
    if (sec.bullets) kids.push(h("ul", { class: "cu-ul k" }, ...sec.body().map(parts => h("li", {}, ...parts))));
    else kids.push(...sec.body());
    if (sec.quote) kids.push(h("div", { class: "cu-quote" }, ic("peochat-textquote"), h("span", {}, ...sec.quote())));
    kids.push(entityCard(sec.card), actions());
    return h("div", { class: "cu-sec", "data-sec": sec.key }, ...kids);
  };

  const catchBlock = (variant, loading) => {
    const frag = [];
    frag.push(who("Catch-up"));
    if (loading) {
      frag.push(loader(variant === "mentions" ? "Combing through your mentions in chats, documents, meetings" : "Combing through your updates from your top collaborators"));
      return frag;
    }
    frag.push(para(variant === "mentions" ? "Here are your mentions from your collaborators across Outlook and Teams from the last 72 hours:" : "Here are your 5 most recent updates from your top collaborators across Outlook and Teams from the last 72 hours:"));
    SECTIONS.forEach(sec => { if (sec.when) frag.push(divider(sec.when)); frag.push(sectionNode(sec)); });
    return frag;
  };

  const meetSection = mid => {
    const m = MEET[mid];
    return h("div", { class: "cu-msec", "data-sec": mid },
      h("h3", { class: "cu-h" }, m.head),
      h("div", {}, h("p", { class: "cu-kt" }, "Key takeaways"), h("ul", { class: "cu-ul m" }, ...m.take.map(t => h("li", {}, t)))),
      meetCard(mid), actions());
  };
  const meetIntro = () => {
    const intro = para("I´ll help you research on your emails, chats, meetings and files. Based you your work and role, I suggest to cover the items below.");
    intro.classList.add("lg");
    const frag = [divider("Today"), who("Catch-up"), intro];
    MEET_ORDER.forEach(mid => { if (MEET_DAYS[mid] && mid !== "coreux") frag.push(divider(MEET_DAYS[mid])); frag.push(meetSection(mid)); });
    return frag;
  };

  const promptNode = parts => h("div", { class: "cu-pillw" }, h("div", { class: "cu-pill" }, ...parts));
  const refPill = (n, icon, title, sub) => h("button", { class: "cu-rp", type: "button", onclick: () => toast("References are not part of this prototype") }, h("span", { class: "n" }, n), ic(icon), h("span", { class: "tt" }, h("b", {}, title), h("span", {}, sub)));
  const personSummary = entry => {
    const frag = [who("Catch-up", true)];
    const pid = entry.pid;
    const p = PEOPLE_ALL.find(x => x.id === pid);
    frag.push(personCard(pid));
    if (entry.loading) { frag.push(loader(`Coming through meetings, chats, and files by ${p.n}`)); return frag; }
    if (pid === "evans") {
      const list = (head, a, c) => h("div", {}, h("p", { class: "cu-kt", style: { marginBottom: "4px" } }, head), h("ul", { class: "cu-ul w" }, h("li", {}, a), h("li", {}, c)));
      frag.push(para("Here’s the summary of Recent Communications from Cameron Evans:"));
      frag.push(list("Emails", "Subject: “VitalStream Budget Review - Q2 Concerns”", "Cameron highlighted a projected 8% overspend in Q2 due to increased vendor costs."));
      frag.push(list("Chat", "Topic: “Nicco Partnership Agreement - Final Review”", "He asked whether the legal team should proceed with the final clause revision."));
      frag.push(list("Files", "File: “BioLabs Equipment Procurement Plan - Revised”", "Updated based on finance team feedback to reflect adjusted supplier costs."));
      frag.push(para("If you have any questions or need further details, feel free to ask!"));
      frag.push(h("div", { class: "cu-refs" }, refPill(1, "peochat-outlook", "VitalStream Budget Rev", "Elvia Atkins modified on..."), refPill(2, "peochat-teams", "Nicco Partnership Agre", "Elvia Atkins modified on..."), refPill(3, "pschat-icon7", "BioLabs Equipment Pro", "Amanda Brady updated o..."),
        h("button", { class: "cu-rp more", type: "button", "aria-label": "Show more references", onclick: () => toast("References are not part of this prototype") }, ic("pschat-directiondownsize16themeregular"))));
      frag.push(actions([["pschat-icon8", "Edit in Pages"]]));
      return frag;
    }
    const sec = SECTIONS.find(s => s.key === SEC_OF[pid]);
    if (sec) frag.push(sectionNode({ ...sec, av: null, name: null }));
    else frag.push(para(`No recent emails, chats or files from ${p.n} in this sample.`));
    return frag;
  };
  const recapBlock = entry => {
    const m = MEET[entry.mid];
    const frag = [who("Catch-up", true)];
    if (!m) { frag.push(para(`No recap for ${entry.title} in this sample.`)); return frag; }
    frag.push(meetCard(entry.mid));
    if (entry.loading) { frag.push(loader("Coming through meetings and chats")); return frag; }
    if (m.text) frag.push(...m.text.map((t, i) => { const p = para(t); if (i) p.classList.add("sp"); return p; }));
    else frag.push(h("div", {}, h("p", { class: "cu-kt" }, "Key takeaways"), h("ul", { class: "cu-ul m" }, ...m.take.map(t => h("li", {}, t)))));
    const act = actions();
    if (m.text) act.style.marginTop = "24px";
    frag.push(act);
    return frag;
  };

  const renderChat = (keepScroll = true) => {
    const top = scroll.scrollTop;
    out.textContent = "";
    S.chat.forEach(e => {
      if (e.t === "catch") out.append(...catchBlock(e.variant, e.loading));
      else if (e.t === "meet") out.append(...meetIntro());
      else if (e.t === "prompt") out.append(promptNode(e.parts));
      else if (e.t === "person") out.append(...personSummary(e));
      else if (e.t === "recap") out.append(...recapBlock(e));
      else if (e.t === "text") out.append(who("Catch-up", true), para(e.text));
    });
    if (keepScroll) scroll.scrollTop = top;
  };
  const toEnd = (smooth = true) => later(() => {
    const t = scroll.scrollHeight;
    if (smooth && !quick && !stage.classList.contains("is-demo")) scroll.scrollTo({ top: t, behavior: "smooth" }); else scroll.scrollTop = t;
  }, 40);

  /* ---------- Companion panel ---------- */
  const comp = h("aside", { class: "cu-comp ppl", "aria-label": "Companion" });
  const searchInput = h("input", { type: "text", placeholder: "Search for a person", "aria-label": "Search", "data-k": "search", autocomplete: "off", spellcheck: "false" });
  let compBody = null;
  const LENS_MENU = [["meetings", "Calendar", "cal-size20themecolor"], ["mentions", "Mentions", "pschat-mention"], ["people", "People", "peocomp-size20themecolor"]];

  const presence = icon => (icon ? ic(icon, "pr") : null);
  const personRow = (p, { pin, role, onpick, hi } = {}) => {
    const av = avEl(p.av, "ph");
    const row = h("div", { class: `cu-row${hi ? " is-hi" : ""}` },
      h("button", { class: "cu-rowmain", type: "button", "data-k": `row-${p.id}`, onclick: () => onpick(p), "aria-label": role ? `${p.n}, ${p.r}` : `${p.n}, ${p.s}` },
        h("span", { class: `av${p.team ? " team" : ""}` }, av, p.pr ? ic(p.pr, "pr") : null),
        h("span", { class: "tt" }, h("b", {}, p.n), role ? h("span", {}, p.r) : h("span", {}, ic(p.si), p.s))));
    if (pin) {
      const pinned = S.pinned.has(p.id);
      row.append(h("button", { class: "cu-pinb", type: "button", "aria-pressed": String(pinned), "aria-label": pinned ? `Unpin ${p.n}` : `Pin ${p.n}`, onclick: () => { pinned ? S.pinned.delete(p.id) : S.pinned.add(p.id); renderPeople(); } }, ic(pinned ? "nav-pin" : "peocomp-pin")));
    }
    return row;
  };
  const skeleton = () => h("div", { class: "cu-sk", "aria-hidden": "true" }, h("div", { class: "sc" }), h("div", { class: "sl" }));

  const renderPeople = () => {
    if (!compBody) return;
    compBody.textContent = "";
    const q = S.q.trim();
    if (!q) {
      const pinned = PEOPLE.filter(p => S.pinned.has(p.id));
      const rest = PEOPLE.filter(p => !S.pinned.has(p.id));
      compBody.append(h("p", { class: "cu-lbl first" }, "Pinned"), ...pinned.map(p => personRow(p, { pin: true, onpick: pickPerson })),
        h("p", { class: "cu-lbl gap" }, "Suggested"), ...rest.map(p => personRow(p, { pin: true, onpick: pickPerson })));
      return;
    }
    if (S.sres === "loading") { compBody.append(...Array.from({ length: 7 }, skeleton)); compBody.setAttribute("aria-busy", "true"); return; }
    compBody.removeAttribute("aria-busy");
    const hits = PEOPLE_ALL.filter(p => p.n.toLowerCase().includes(q.toLowerCase()));
    if (!hits.length) { compBody.append(h("p", { class: "cu-empty" }, `No results for “${q}”`)); return; }
    compBody.append(h("p", { class: "cu-lbl first" }, "Top results"), ...hits.slice(0, 3).map(p => personRow(p, { role: true, onpick: pickPerson })));
    if (hits.length > 3) compBody.append(h("p", { class: "cu-lbl gap" }, "All results"), ...hits.slice(3).map(p => personRow(p, { role: true, onpick: pickPerson })));
  };

  const evRow = e => h("button", { class: "cu-ev", type: "button", "data-k": `ev-${e.id}`, onclick: () => pickMeeting(e), "aria-label": `${e.t}, ${e.tm}` },
    h("span", { class: `rv ${e.bar === "solid" ? "" : e.bar}` }),
    h("span", { class: "tx" }, h("b", {}, e.t), h("span", { class: "tm" }, e.tm, e.sync ? ic("cal-arrowsync") : null)),
    h("span", { class: "cu-pile" }, ...e.pile.map(f => img(`f-${f}.jpg`)), e.more ? h("span", {}, e.more) : null));
  const renderCal = () => {
    if (!compBody) return;
    compBody.textContent = "";
    const q = S.calQ.trim().toLowerCase();
    let any = false;
    EVENTS.forEach(g => {
      const evs = g.ev.filter(e => !q || e.t.toLowerCase().includes(q) || (MEET[e.id]?.org || "").toLowerCase().includes(q));
      if (!evs.length) return;
      any = true;
      compBody.append(h("div", { class: "cu-ag-g" }, h("p", { class: "cu-lbl" }, g.label), ...evs.map(evRow)));
    });
    if (!any) compBody.append(h("p", { class: "cu-empty" }, `No events match “${S.calQ}”`));
  };

  const buildComp = () => {
    comp.className = `cu-comp ${S.comp}`;
    comp.textContent = "";
    searchInput.value = S.comp === "ppl" ? S.q : S.calQ;
    searchInput.placeholder = S.comp === "ppl" ? "Search for a person" : "Search for an event or attendee";
    const isCal = S.comp === "cal";
    const menu = h("div", { class: "cu-menu", role: "menu", hidden: !S.menu }, ...LENS_MENU.map(([k, label, icon]) => h("button", { type: "button", role: "menuitemradio", "aria-checked": String(S.lens === k), "data-k": `menu-${k}`,
      onclick: () => { S.menu = false; switchLens(k); } }, ic(icon), label)));
    const trigger = h("button", { type: "button", "aria-haspopup": "menu", "aria-expanded": String(S.menu), "data-k": "comp-menu", "aria-label": `${isCal ? "Calendar" : "People"} panel, change view`,
      onclick: () => { S.menu = !S.menu; menu.hidden = !S.menu; trigger.setAttribute("aria-expanded", String(S.menu)); } }, ic(isCal ? "cal-size20themecolor" : "peocomp-size20themecolor"), isCal ? "Calendar" : "People", ic("cal-chevron", "cv"));
    const clr = h("button", { class: "clr", type: "button", "aria-label": "Clear search", hidden: !(isCal ? S.calQ : S.q), onclick: () => { searchInput.value = ""; onSearch(); searchInput.focus(); } }, ic("email-dismiss"));
    searchInput.oninput = onSearch;
    searchInput.onkeydown = e => {
      if (e.key === "Escape" && searchInput.value) { e.stopPropagation(); searchInput.value = ""; onSearch(); }
      if (e.key === "Enter" && !isCal) { e.preventDefault(); const first = compBody.querySelector(".cu-rowmain"); if (S.q.trim() && S.sres === "results" && first) first.click(); }
    };
    const search = h("div", { class: "cu-search" }, ic(isCal ? "cal-search" : "peocomp-search", "s"), searchInput, clr);
    comp.append(h("div", { class: "cu-comp-h" }, trigger, menu), search);
    if (isCal) {
      comp.append(h("div", { class: "cu-cal-top" }, h("h3", {}, "Wed, April 3"),
        h("button", { class: "cu-agenda", type: "button", onclick: () => toast("Agenda is the only view in this prototype") }, ic("cal-calendaragenda"), "Agenda", ic("cal-chevron"))),
        h("div", { class: "cu-week", role: "group", "aria-label": "Week of April 1" }, ...[["S", 30], ["M", 1], ["T", 2], ["W", 3], ["T", 4], ["F", 5], ["S", 6]].map(([l, n]) =>
          h("button", { class: "cu-day", type: "button", "aria-pressed": String(S.day === n), "aria-label": `${l === "S" ? "Weekend" : "Day"} ${n}`, onclick: ev => { S.day = n; ev.currentTarget.parentElement.querySelectorAll(".cu-day").forEach(d => d.setAttribute("aria-pressed", String(d === ev.currentTarget))); } }, h("span", {}, l), h("b", {}, String(n))))));
    }
    compBody = h("div", { class: "cu-comp-body" });
    comp.append(compBody);
    isCal ? renderCal() : renderPeople();
  };
  const onSearch = () => {
    clearTimeout(timer.search);
    const clr = comp.querySelector(".clr");
    if (S.comp === "cal") { S.calQ = searchInput.value; clr.hidden = !S.calQ; renderCal(); return; }
    S.q = searchInput.value;
    clr.hidden = !S.q;
    if (!S.q.trim()) { S.sres = "idle"; renderPeople(); return; }
    S.sres = "loading";
    renderPeople();
    timer.search = later(() => { S.sres = "results"; renderPeople(); }, 520);
  };

  /* ---------- Side by side item ---------- */
  const art = h("section", { class: "cu-art", "aria-label": "Item beside Copilot" });
  const fmt = t => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  const metaOf = it => {
    if (it.kind === "meeting") return { icon: "meetart-icon", title: MEET[it.mid].title, sub: "Organized by Mona Kane", open: "Open in Teams" };
    if (it.kind === "person") return { icon: "profile-icon", title: "People", sub: null, open: "Open in Word" };
    const x = ITEMS[it.key];
    return { icon: x.icon, title: x.head || x.name, sub: x.sub, open: x.open };
  };
  const logoOf = it => (it.kind === "meeting" ? "meetart-icon" : it.kind === "person" ? "peocomp-size20themecolor" : ITEMS[it.key].icon);

  const recapView = it => {
    const markers = [[33, "meetart-markericon"], [361, "meetart-markericon2"], [441, "meetart-markericon1"], [667, "meetart-markericon2"], [796, "meetart-markericon2"], [1104, "meetart-markericon"]];
    const thumb = h("u", { style: { left: `${(S.vt / 3600) * 1160}px` } });
    const timeEl = h("span", { class: "tm" }, `${fmt(S.vt)} / 1:00:00`);
    const playBtn = h("button", { type: "button", "aria-label": S.playing ? "Pause" : "Play", "data-k": "play", onclick: () => togglePlay(thumb, timeEl) },
      S.playing ? h("span", { class: "pbars" }, h("i"), h("i")) : ic("meetart-pause"));
    const seek = d => { S.vt = Math.max(0, Math.min(3600, S.vt + d)); thumb.style.left = `${(S.vt / 3600) * 1160}px`; timeEl.textContent = `${fmt(S.vt)} / 1:00:00`; };
    const ctl = h("div", { class: "ctl" }, playBtn,
      h("button", { type: "button", "aria-label": "Back 10 seconds", onclick: () => seek(-10) }, ic("meetart-skipback10")),
      h("button", { type: "button", "aria-label": "Forward 10 seconds", onclick: () => seek(10) }, ic("meetart-skipforward10")),
      h("button", { type: "button", "aria-label": "Volume", onclick: () => toast("Audio is off in this prototype") }, ic("meetart-speaker")), timeEl, h("span", { class: "sp" }),
      h("button", { type: "button", "aria-label": "Captions", onclick: () => toast("Captions are not part of this prototype") }, ic("meetart-closedcaption")),
      h("button", { type: "button", "aria-label": "Playback speed", onclick: () => toast("Playback speed is not part of this prototype") }, ic("meetart-speed1x")),
      h("button", { type: "button", "aria-label": "Settings", onclick: () => toast("Settings are not part of this prototype") }, ic("meetart-settings")),
      h("button", { type: "button", "aria-label": "Full screen", onclick: () => toast("Full screen is not part of this prototype") }, ic("meetart-fullscreenmaximize")));
    const vid = h("div", { class: "cu-vid" }, img(S.speaker ? "vid-speaker.jpg" : "vid-grid.jpg", "fr"), h("div", { class: "shade" }),
      ...markers.map(([x, i]) => h("span", { class: "mk", style: { left: `${x}px` } }, ic(i))),
      h("div", { class: "scrub" }, ...Array.from({ length: 9 }, () => h("i")), thumb), ctl);
    const mentions = [["Kat Larsson", 11 * 60 + 38, "f-kat.jpg"], ["Miguel Garcia", 11 * 60 + 45, "f-bearded.jpg"], ["Elvia Atkins", 12 * 60 + 36, "f-elvia.jpg"], ["Kat Larsson", 12 * 60 + 58, "f-kat.jpg"]];
    return h("div", { class: "cu-rec" },
      h("div", { class: "cu-rtabs", role: "tablist" }, ...[["recap", "Meeting recap", "meetart-calendarplay"], ["ai", "AI highlights only", "meetart-calendarsparkle"]].map(([k, label, icon]) =>
        h("button", { class: "cu-rtab", type: "button", role: "tab", "aria-selected": String(S.view === k), onclick: () => { S.view = k; renderArt(); } }, ic(icon), label))),
      vid,
      h("div", { class: "cu-rchap" }, h("h4", {}, "Chapters"), h("ol", {}, ...["1. Introduction of the team", "2. Recap of V1 and Research Insights", "3. Research Findings and Pillars", "4. Design Sprint and Concepts", "5. Collaborating with PMA at Plan Level"].map((t, i) =>
        h("li", {}, h("button", { type: "button", onclick: () => toast("Chapters are not part of this prototype") }, t))))),
      h("div", { class: "cu-rment" }, h("h4", {}, "Mentioned your name"), h("div", {}, ...mentions.map(([n, t, f], i) =>
        h("button", { class: `cu-mchip${S.speaker && S.vt === t ? " is-on" : ""}`, type: "button", "data-k": `mchip-${i}`, onclick: () => { S.speaker = true; S.vt = t; renderArt(); } }, img(f), `${n} • ${fmt(t).replace(/^0/, "")}`)))));
  };
  const togglePlay = (thumb, timeEl) => {
    S.playing = !S.playing;
    clearInterval(playTimer);
    if (S.playing) playTimer = setInterval(() => { S.vt = Math.min(3600, S.vt + 1); thumb.style.left = `${(S.vt / 3600) * 1160}px`; timeEl.textContent = `${fmt(S.vt)} / 1:00:00`; }, 1000);
    renderArt();
  };

  const wordView = () => {
    const rb = (icon, label, extra = {}) => h("button", { class: "rb", type: "button", "aria-label": label, "aria-pressed": extra.toggle ? "false" : null, onclick: e => { if (extra.toggle) e.currentTarget.setAttribute("aria-pressed", String(e.currentTarget.getAttribute("aria-pressed") !== "true")); else toast(`${label} is not part of this prototype`); } }, ic(icon), extra.chev ? ic("word-chevron", "sm") : null);
    const reply = h("input", { type: "text", placeholder: "Reply to Alex", "aria-label": "Reply to Alex", "data-k": "reply" });
    const cmt = h("form", { class: "cu-cmt", onsubmit: e => { e.preventDefault(); if (reply.value.trim()) { S.docReply = reply.value.trim(); renderArt(); } } },
      h("div", { class: "who" }, img("f-bearded.jpg"), "Alex Carter"),
      h("p", {}, "Erika, do you think we can afford to have such expenses next year? I’d like to discuss this with the client."), h("p", {}, "Can you reply before 2 PM today?"),
      S.docReply ? h("p", { class: "reply" }, S.docReply) : null, h("div", { class: "rp" }, reply));
    return h("div", { class: "cu-word" },
      h("div", { class: "cu-wtabs", role: "tablist" }, ...["File", "Home", "Insert", "Layout", "References", "Review", "View", "Help"].map(t => h("button", { class: "cu-wtab", type: "button", role: "tab", "aria-selected": String(t === "Home"), onclick: () => toast(`${t} is not part of this prototype`) }, t))),
      h("div", { class: "cu-wact" },
        h("button", { class: "cu-wb", type: "button", onclick: () => toast("Comments are shown beside the document") }, ic("word-icon1"), "Comments"),
        h("button", { class: "cu-wb", type: "button", onclick: () => toast("Catch Up is the agent in the chat") }, ic("word-icon2"), "Catch Up"),
        h("button", { class: "cu-wb", type: "button", onclick: () => toast("Editing modes are not part of this prototype") }, ic("word-icon3"), "Editing", ic("word-chevron1")),
        h("button", { class: "cu-wb pr", type: "button", onclick: () => toast("Sharing is not part of this prototype") }, ic("word-icon4"), "Share", ic("word-chevron1"))),
      h("div", { class: "cu-rib", role: "toolbar", "aria-label": "Word ribbon" },
        rb("word-undoquickcommand", "Undo", { chev: true }), rb("word-icon7", "Paste", { chev: true }), rb("word-icon8", "Format painter"), h("span", { class: "sep" }),
        h("span", { class: "sel", style: { width: "135px" } }, "Aptos (Body)", ic("word-chevron", "sm")), h("span", { class: "sel", style: { width: "56px", marginLeft: "6px" } }, "11", ic("word-chevron", "sm")),
        rb("word-icon9", "Bold", { toggle: true }), rb("word-icon10", "Italic", { toggle: true }), rb("word-icon11", "Underline", { toggle: true, chev: true }), rb("word-icon12", "Highlight", { chev: true }), rb("word-icon13", "Font color", { chev: true }), rb("word-icon14", "More font options"), h("span", { class: "sep" }),
        rb("word-icon15", "Bullets", { chev: true }), rb("word-icon16", "Alignment", { chev: true }), h("span", { class: "sep" }), rb("word-icon17", "Styles", { chev: true }), h("span", { class: "sep" }),
        rb("word-icon18", "Find", { chev: true }), rb("word-icon19", "Search in document"), h("span", { class: "sep" }), rb("word-icon20", "Dictate", { chev: true }), rb("word-icon21", "Editor"), h("span", { class: "sep" }), rb("word-icon22", "Design", { chev: true }),
        h("span", { style: { flex: 1 } }), h("button", { class: "rb", type: "button", onclick: () => toast("Copilot in Word is not part of this prototype"), style: { gap: "6px", padding: "0 8px" } }, ic("word-icon23"), "Copilot", ic("word-icon24", "sm"))),
      h("div", { class: "cu-docw" },
        h("div", { class: "cu-doc", tabindex: "0", role: "document", "aria-label": "Document, scrollable" }, h("div", { class: "cu-doc-in" },
          h("h2", {}, "EcoWind Weekly Sales Report"), h("p", { class: "wk" }, b("Week 02:"), " Jan 8 - Jan 14"),
          h("h3", {}, "Product Performance"),
          h("h4", {}, "Residential Turbines (ResTurbine)"),
          h("p", {}, "The ResTurbine line achieved a revenue of $817,500 from the sale of 85 units, marking a 9% growth from the previous week. This substantial increase is attributed to several factors, including heightened market demand and the successful launch of a new model variant. This variant features advanced technology that enhances efficiency and performance, contributing to the increased sales figures."),
          h("p", {}, "The residential sector continues to show strong growth potential, driven by increased consumer awareness of renewable energy benefits and government incentives for residential installations. The ResTurbine's positive reception in the market reflects EcoWind’s ability to innovate and meet the evolving needs of residential customers."),
          h("h4", {}, "Commercial Turbines (CoTurbine)"),
          h("p", {}, "The CoTurbine line generated $2.73 million in revenue from 48 units sold, demonstrating a weekly growth rate of 9%. This growth is primarily driven by the introduction of the new EcoWind Vortex model, which has garnered significant interest from commercial clients. The Vortex model’s advanced features and efficiency have positioned it as a leading choice in the commercial sector."),
          h("p", {}, "The commercial segment remains a key revenue driver for EcoWind, reflecting the increasing demand for large-scale renewable energy solutions. The strong performance in this segment underscores the effectiveness of our product development and marketing strategies in catering to commercial clients' needs."),
          h("h4", {}, "Industrial Turbines (IndTurbine)"),
          h("p", {}, h("mark", {}, "The IndTurbine line achieved $1.03 million in revenue from 13 units sold, with a weekly growth rate of 8.5%."), " Although this segment is smaller compared to residential and commercial turbines, the growth rate indicates a positive trend in the industrial sector. The increase in sales reflects growing interest in our industrial solutions, driven by the need for large-scale, efficient energy solutions in industrial applications."),
          h("p", {}, "The industrial sector's growth is indicative of the broader market trend towards sustainable energy solutions and the effectiveness of EcoWind’s product offerings in meeting industrial energy needs."))), cmt));
  };

  const mailView = () => h("div", { class: "cu-mail" },
    h("div", { class: "hd" }, img("av-email-cameron.png", "av"), h("div", {}, h("b", {}, "Cameron Evans"),
      h("div", { class: "to" }, "To:", h("span", {}, ic("email-icon2"), "You"), h("span", {}, ic("email-icon3"), "Vikram Jassal"))), h("span", { class: "dt" }, "Fri 3/15/2024 3:25 PM")),
    h("div", { class: "bd" },
      h("p", {}, b("Kat,")),
      h("p", {}, "Hope you’re doing well. I wanted to check in on the DA++ progress and any key updates. I understand that the upgrade schedule has been revised due to supplier delays, pushing some installations to May instead of late May."),
      h("p", {}, "John has raised the question of whether we should prioritize certain labs over others in the new timeline. The affected teams have been notified, but Sarah suggests a leadership discussion to avoid further disruptions. Let me know your thoughts, should we set up a quick sync to align?"),
      h("p", {}, "Looking forward to your update."),
      h("p", {}, "Best,", h("br"), "John")));

  const teamsView = () => {
    const react = list => h("div", { class: "cu-react" }, ...list.map(([e, n]) => h("span", {}, img(`emoji-${e}.png`), String(n))));
    const msg = (who, text, opts = {}) => h("div", { class: `cu-tm-m${who === "me" ? " me" : ""}` }, who === "me" ? null : img(who === "k" ? "av-teams-woman.png" : "av-teams-serena.png", "av"),
      h("div", { class: "col" }, who === "me" ? null : h("span", { class: "nm" }, `${who === "k" ? "Krystal McKinney" : "Serena Davis"}  5/12, 9:15 AM`),
        h("div", { class: `cu-tm-b${opts.hl ? " hl" : ""}` }, text, opts.imgs ? h("div", { class: "im" }, ...opts.imgs.map(i => img(i))) : null), opts.react ? react(opts.react) : null));
    const mine = [...S.tmExtra];
    const sc = h("div", { class: "cu-tm-sc", tabindex: "0", role: "log", "aria-label": "Biotech Design Review chat, scrollable" },
      msg("me", "We got really positive feedback after adding user reviews and ratings. Users appreciate the transparency now when comparing strategies, which makes the decision process smoother for them. We’re collaborating with several biotech companies to bring in the latest tools and methodologies for our designs.", { react: [["thumbsup", 9], ["redheart", 8], ["grinningfacewithsmilingeyes", 7]] }),
      msg("me", "We’re aiming to finalize our design guidelines based on user feedback and collaboration with external partners.", { react: [["redheart", 2], ["grinningfacewithsmilingeyes", 1]] }),
      msg("k", "Just wanted to research on your progress with the Biotech design review."),
      msg("s", "Thanks everyone! Let’s keep the momentum going!"),
      msg("s", "Let's dive into the details of your biotech project and how we can support you further! What is the thinking behind the brand identity?", { react: [["thumbsup", 9], ["redheart", 8], ["hearnoevilmonkey", 7]] }),
      msg("me", "For brand identity, I went with a green and nature-themed approach. The logo uses a leaf-like icon on a dark gradient background to convey sustainability. The brand name is simple and easy to read, using a clean sans-serif font."),
      msg("me", "Looks like everything is shaping up nicely. I think it’s time to wrap this up for now, but feel free to reach out if you need anything else from me."),
      h("div", { class: "cu-tm-dv" }, h("span", {}, "Today")),
      msg("s", "Aesthetic integration looks great! Moving on to wireframes. Did you have any major changes since last week?"),
      msg("s", "The visual style combines minimalistic lines with subtle natural imagery in the background of product cards. Each car card features an image of nature elements."),
      msg("s", h("span", {}, "We need a follow-up with you ", h("span", { class: "mn" }, "Erika"), " about the latest design changes in this view how was the user feedback regarding the 3 designs we presented?"), { hl: true, imgs: ["teams-photo1.jpg", "teams-photo2.jpg", "teams-photo3.jpg"] }),
      ...mine.map(t => msg("me", t)));
    later(() => { sc.scrollTop = sc.scrollHeight; }, 20);
    const box = h("input", { type: "text", placeholder: "Type a message", "aria-label": "Type a message", "data-k": "tmsg" });
    return h("form", { class: "cu-tm", onsubmit: e => { e.preventDefault(); if (box.value.trim()) { S.tmExtra.push(box.value.trim()); renderArt(); } } }, sc,
      h("div", { class: "cu-tm-c" }, box, h("button", { type: "button", "aria-label": "Emoji", onclick: () => toast("Emoji are not part of this prototype") }, ic("teams-icon2")), h("button", { type: "submit", "aria-label": "Send" }, ic("teams-icon6"))));
  };

  const pptView = () => {
    const n = 7;
    const src = i => (i === 0 ? "ppt-preview.jpg" : `ppt-s${13 + i}.jpg`);
    const prev = h("button", { type: "button", "aria-label": "Previous slide", disabled: S.slide === 0, onclick: () => { S.slide -= 1; renderArt(); } }, ic("ppt-chevron"));
    const next = h("button", { type: "button", "aria-label": "Next slide", disabled: S.slide === n - 1, onclick: () => { S.slide += 1; renderArt(); } }, ic("ppt-chevron1"));
    return h("div", { class: "cu-pp" },
      h("div", { class: "pv" }, img(src(S.slide)), h("div", { class: "nv" }, prev, h("span", {}, `${S.slide + 1}/16`), next)),
      h("div", { class: "th", "aria-label": "Slides, scrollable" }, ...Array.from({ length: n }, (_, i) => h("button", { type: "button", "aria-current": String(i === S.slide), "aria-label": `Slide ${i + 1}`, onclick: () => { S.slide = i; renderArt(); } }, h("span", {}, String(i + 1)), img(`ppt-s${13 + i}.jpg`)))));
  };

  const excelView = () => {
    const cols = Object.keys(EXCEL);
    const data = cols.map(c => (Array.isArray(EXCEL[c]) ? EXCEL[c].map(String) : EXCEL[c].split("|")));
    const rows = data[0].length;
    const tr = [h("tr", { class: "hd" }, h("td", { class: "rn" }, "1"), ...cols.map(c => h("td", {}, c)))];
    for (let r = 0; r < rows; r += 1) tr.push(h("tr", { class: (r + 2) % 2 === 0 ? "ev" : "" }, h("td", { class: "rn" }, String(r + 2)), ...data.map((col, ci) => h("td", { class: ci >= 1 && ci <= 3 || ci >= 6 ? "" : "" }, col[r]))));
    return h("div", { class: "cu-xl", tabindex: "0", role: "region", "aria-label": "Spreadsheet, scrollable" },
      h("table", {}, h("colgroup", {}, h("col", { style: { width: "36px" } }), ...cols.map(() => h("col"))),
        h("thead", {}, h("tr", {}, h("th", { class: "rn" }, ic("excel-selectall")), ...["A", "B", "C", "D", "E", "F", "G", "H"].map(l => h("th", {}, l)))), h("tbody", {}, ...tr)));
  };

  const profileView = () => {
    const tabs = [["overview", "Overview"], ["copilot", "Copilot"], ["contact", "Contact"], ["organization", "Organization"]];
    const prompts = [["av", "Tell me about Cameron"], ["profile-history", "Recap my last meeting with Cameron"], ["profile-prompticons", "Summarize recent messages where I was..."], ["profile-prompticons1", "When is my next meeting with Cameron?"], ["profile-prompticons2", "Show me the files from Cameron about..."]];
    const ico = (name, label) => h("button", { type: "button", "aria-label": label, onclick: () => toast(`${label} is not part of this prototype`) }, ic(name));
    const top = h("div", { class: "cu-pf-top" }, img("f-cameron-large.jpg", "ph"), h("span", { class: "st" }, ic("peocomp-icon3")),
      h("h3", {}, "Cameron Evans", ic("profile-speaker")),
      h("p", { class: "sub" }, h("em", {}, "He/Him"), "Principal Product Designer • Oslo, Norway"),
      h("div", { class: "acts" }, ico("profile-chat", "Chat"), ico("profile-mail", "Email"), ico("profile-call", "Call"), ico("profile-organization", "Organization"), ico("profile-morehorizontal", "More")));
    const tabRow = h("div", { class: "cu-pf-tabs", role: "tablist" }, ...tabs.map(([k, l]) => h("button", { type: "button", role: "tab", "data-k": `pf-${k}`, "aria-selected": String(S.pf === k), onclick: () => { S.pf = k; renderArt(); } },
      k === "copilot" ? ic("profile-size20themecolor") : null, l, k === "copilot" ? h("em", {}, "Preview") : null)));
    let body;
    if (S.pf !== "copilot") body = h("div", { class: "cu-pf-body" }, h("p", { class: "cu-pf-note" }, `${tabs.find(t => t[0] === S.pf)[1]} is not part of this prototype.`));
    else {
      const li = (head, text, tm, extras = []) => h("li", {}, b(head), " ", text, " ", h("small", {}, tm), ...extras);
      body = h("div", { class: "cu-pf-body" },
        h("div", { class: "cu-pf-card" }, h("h4", {}, "Conversation recap"), h("p", { class: "ai" }, "AI-generated every 24 hours. Check for mistakes. Only you can see this."),
          h("button", { class: "dots", type: "button", "aria-label": "More", onclick: () => toast("More options are not part of this prototype") }, ic("profile-morehorizontal1")),
          h("ul", {}, li("Rock climbing:", "Cameron is interested in rock climbing and is knowledgeable about the environmental impact of climbing practices.", "2:32 p.m.", [ic("profile-chat1")]),
            li("Rocksteady plan:", "Clarify and finalize the scope of AI notes for Rocksteady, including whether editing and saving will be included. (Cameron)", "11:02 a.m.", [ic("profile-video")]),
            li("Glean compete:", "Cameron is actively trying to get a test account for the Glean People app to better understand its functionalities and has reached out to Alex for test credentials.", "Yesterday", [ic("profile-mail1"), h("small", {}, "2"), ic("profile-chat2")]),
            li("Rocksteady planning:", "Cameron is focused on tactical planning for the Rocksteady project, emphasizing the need to adjust UX and design concepts based on capabilities and agreements.", "Monday", [ic("profile-chat2")]),
            li("Revised UX:", "Update and share latest design mocks for MVP in Loop page. (Peter)", "3 days ago", [ic("profile-chat2")])),
          h("button", { class: "more", type: "button", onclick: () => toast("The full recap is not part of this prototype") }, "Show 2 more")),
        h("div", { class: "cu-pf-card" }, h("h4", {}, "Recommended prompts"),
          h("div", { class: "cu-prompts", role: "list" }, ...prompts.map(([i, t], k) => h("button", { class: "cu-prompt", type: "button", "data-k": `prompt-${k}`, "aria-pressed": String(S.prompt === k), onclick: () => { S.prompt = k; renderArt(); } }, i === "av" ? img("av-cameron.png") : ic(i), t))),
          h("div", { class: "cu-cpl" }, h("div", { class: "hd" }, ic("profile-size20themecolor"), "Copilot"),
            S.prompt >= 0 ? h("div", {}, h("p", { class: "tx" }, "Getting relevant information about Cameron Evans..."), h("div", { class: "cu-load", style: { marginTop: "14px" } }, h("i"), h("i"), h("i"), h("i"), h("i"), h("i"))) : h("p", { class: "tx" }, "Select a prompt to ask about Cameron."),
            h("div", { class: "rowb" }, h("button", { class: "view", type: "button", "data-k": "view-chat", onclick: () => viewAnswer(prompts[Math.max(0, S.prompt)][1]) }, ic("profile-chatsparkle"), "View answer in chat"),
              h("button", { class: "t", type: "button", "aria-label": "Like", onclick: () => toast("Thanks for the feedback") }, ic("profile-icon2")),
              h("button", { class: "t", type: "button", "aria-label": "Dislike", onclick: () => toast("Thanks for the feedback") }, ic("profile-icon3"))))));
    }
    return h("div", { class: "cu-pf", tabindex: "-1" }, top, tabRow, body);
  };

  const renderArt = () => {
    const keepWordScroll = art.querySelector(".cu-doc")?.scrollTop;
    const pfScroll = art.querySelector(".cu-pf")?.scrollTop;
    art.textContent = "";
    const it = S.item;
    if (!it) return;
    const m = metaOf(it);
    art.append(h("div", { class: "cu-art-h" },
      h("span", { class: "ic" }, ic(m.icon)), h("div", { class: "tt" }, h("b", {}, m.title), m.sub ? h("span", {}, m.sub) : null),
      h("button", { class: "cu-open", type: "button", onclick: () => toast(`${m.open} is not part of this prototype`) }, ic("email-icon1"), m.open),
      h("button", { class: "cu-xbtn", type: "button", "data-k": "close", "aria-label": "Close and return to the chat", onclick: () => closeItem() }, ic("email-dismiss"))));
    if (S.loadingArt) { art.append(h("div", { class: "cu-art-load", "aria-busy": "true" }, ic(logoOf(it)))); return; }
    const view = { meeting: recapView, word: wordView, mail: mailView, teams: teamsView, ppt: pptView, excel: excelView, person: profileView }[it.kind];
    const body = h("div", { class: "cu-art-b" }, view(it));
    art.append(body);
    if (keepWordScroll) { const d = art.querySelector(".cu-doc"); if (d) d.scrollTop = keepWordScroll; }
    if (pfScroll) { const d = art.querySelector(".cu-pf"); if (d) d.scrollTop = pfScroll; }
  };

  /* ---------- Behaviour ---------- */
  const refreshChrome = () => {
    page.classList.toggle("is-sxs", S.sxs);
    page.classList.toggle("is-full", !S.sxs);
    refreshTabs();
    renderChip();
    scroll.setAttribute("aria-label", S.sxs ? "Chat output, scrollable, beside the item" : "Chat output, scrollable");
  };
  const chipFor = it => {
    if (it.kind === "meeting") return { label: MEET[it.mid].title, icon: "peochat-teams.svg" };
    if (it.kind === "person") return { label: "Cameron Evans", photo: "av-cameron.png" };
    const x = ITEMS[it.key];
    return { label: x.chip, icon: `${x.icon}.svg` };
  };
  const openItem = key => {
    const it = key.startsWith("meet-") ? { key, kind: "meeting", mid: key.slice(5) } : key.startsWith("person-") ? { key, kind: "person", pid: key.slice(7) } : { key, kind: ITEMS[key].kind };
    S.item = it;
    S.chip = chipFor(it);
    S.sxs = true;
    S.loadingArt = true;
    S.view = "recap"; S.speaker = false; S.vt = 23; S.playing = false; clearInterval(playTimer); S.pf = "copilot"; S.prompt = 0; S.slide = 0; S.docReply = ""; S.menu = false;
    refreshChrome();
    renderChat();
    renderArt();
    later(() => { if (S.item !== it) return; S.loadingArt = false; renderArt(); art.querySelector('[data-k="close"]')?.focus({ preventScroll: true }); }, 650);
    art.querySelector('[data-k="close"]')?.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      const card = out.querySelector(`[data-k="card-${key}"]`);
      if (card) scroll.scrollTop = Math.max(0, card.offsetTop - 150);
    });
  };
  const closeItem = () => {
    if (!S.sxs) return;
    const key = S.item?.key;
    S.sxs = false; S.item = null; S.playing = false; clearInterval(playTimer);
    refreshChrome();
    renderChat();
    art.textContent = "";
    const card = out.querySelector(`[data-k="card-${key}"]`);
    if (card) { scroll.scrollTop = Math.max(0, card.offsetTop - 150); card.focus({ preventScroll: true }); }
  };

  const finish = (entry, ms = 1500, end = true) => later(() => { entry.loading = false; renderChat(); if (end) toEnd(); }, ms);
  const startLens = lens => {
    S.lens = lens;
    S.comp = lens === "meetings" ? "cal" : "ppl";
    S.menu = false;
    if (lens === "meetings") S.chat = [{ t: "meet" }];
    else { const e = { t: "catch", variant: lens, loading: true }; S.chat = [e]; finish(e, 1300, false); }
    buildComp();
    refreshChrome();
    renderChat(false);
    scroll.scrollTop = 0;
  };
  const switchLens = k => {
    if (k === "files") { toast("Files is not part of this prototype"); return; }
    if (k === S.lens) { refreshChrome(); return; }
    startLens(k);
  };

  const link = t => h("span", { class: "cu-lnk-u" }, t);
  const chipForPerson = p => (FB[p.av] ? { label: p.n, fb: p.av } : { label: p.n, photo: p.av });
  const pickPerson = p => {
    S.chat.push({ t: "prompt", parts: ["What's the latest from ", link(p.n), ", organized by emails, chats, and files?"] });
    const e = { t: "person", pid: p.id, loading: true };
    S.chat.push(e);
    S.chip = chipForPerson(p);
    refreshChrome();
    renderChat();
    toEnd();
    finish(e, 1500);
  };
  const pickMeeting = ev => {
    S.chat.push({ t: "prompt", parts: ["Recap ", link(ev.t), " summarizing key takeaways and action items as separate sections, including who's responsible for each."] });
    const e = { t: "recap", mid: ev.id, title: ev.t, loading: true };
    S.chat.push(e);
    S.chip = { label: ev.t, icon: "peochat-teams.svg" };
    refreshChrome();
    renderChat();
    toEnd();
    finish(e, 1500);
    document.querySelectorAll(".cu-ev").forEach(n => n.classList.toggle("is-sel", n.dataset.k === `ev-${ev.id}`));
  };
  const viewAnswer = text => {
    S.chat.push({ t: "prompt", parts: [text] });
    if (/about Cameron/i.test(text) && !/files/i.test(text)) { const e = { t: "person", pid: "evans", loading: true }; S.chat.push(e); finish(e, 900); }
    else { const e = { t: "text", text: "There is nothing for that in the sample data yet.", loading: false }; S.chat.push(e); }
    renderChat();
    toEnd();
  };
  const ask = raw => {
    const text = raw.trim();
    if (!text) return;
    const q = text.toLowerCase();
    const person = PEOPLE_ALL.find(p => q.includes(p.n.toLowerCase())) || PEOPLE_ALL.find(p => q.includes(p.n.split(" ")[0].toLowerCase()) && p.n.split(" ")[0].length > 3);
    const meeting = EVENTS.flatMap(g => g.ev).find(ev => q.includes(ev.t.toLowerCase().slice(0, 14)) || (ev.t.length > 4 && q.includes(ev.t.toLowerCase())));
    if (person) { S.chat.push({ t: "prompt", parts: [text] }); const e = { t: "person", pid: person.id, loading: true }; S.chat.push(e); S.chip = chipForPerson(person); finish(e, 1200); }
    else if (meeting) { S.chat.push({ t: "prompt", parts: [text] }); const e = { t: "recap", mid: meeting.id, title: meeting.t, loading: true }; S.chat.push(e); S.chip = { label: meeting.t, icon: "peochat-teams.svg" }; finish(e, 1200); }
    else if (/mention/.test(q)) { S.chat.push({ t: "prompt", parts: [text] }); const e = { t: "catch", variant: "mentions", loading: true }; S.chat.push(e); finish(e, 1200); }
    else if (/meeting|calendar|recap/.test(q)) { S.chat.push({ t: "prompt", parts: [text] }, { t: "meet" }); }
    else if (/people|collaborator|update|catch/.test(q)) { S.chat.push({ t: "prompt", parts: [text] }); const e = { t: "catch", variant: "people", loading: true }; S.chat.push(e); finish(e, 1200); }
    else S.chat.push({ t: "prompt", parts: [text] }, { t: "text", text: "I can catch you up on your meetings, mentions and the people you work with. Pick one in the panel, or ask about a person or a meeting." });
    refreshChrome();
    renderChat();
    toEnd();
  };

  function reset() {
    S.item = null; S.sxs = false; S.chip = null; S.q = ""; S.calQ = ""; S.sres = "idle"; S.docReply = ""; S.tmExtra = []; S.playing = false; clearInterval(playTimer);
    startLens("mentions");
  }

  canvas.append(chrome, page);
  page.append(nav, head, comp, sxTop, chat, art);
  stage.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (S.menu) { S.menu = false; const m = comp.querySelector(".cu-menu"); if (m) m.hidden = true; comp.querySelector('[data-k="comp-menu"]')?.setAttribute("aria-expanded", "false"); comp.querySelector('[data-k="comp-menu"]')?.focus(); return; }
    if (S.sxs) closeItem();
  });
  stage.addEventListener("pointerdown", e => {
    if (!S.menu || comp.contains(e.target)) return;
    S.menu = false;
    const m = comp.querySelector(".cu-menu");
    if (m) m.hidden = true;
  });
  reset();
});

WP.registerDemo("catchup", async d => {
  const card = key => d.el(`[data-k="card-${key}"]`);
  await d.say("Catch-up starts in Copilot chat, with the People panel beside it", 1600);
  await d.wait(1500);
  await d.say("Scroll through the latest from your collaborators");
  await d.scroll(".cu-scroll", Math.max(0, card("mail").offsetTop - 300), 1700);
  await d.wait(500);
  await d.say("Open a card to see it beside Copilot");
  await d.click('[data-k="card-mail"]', 800);
  await d.wait(1700);
  await d.say("Close it to return to the chat");
  await d.click('[data-k="close"]', 700);
  await d.wait(900);
  await d.say("Search the panel for a person");
  await d.type('[data-k="search"]', "Cameron", 12);
  await d.wait(1300);
  await d.say("Pick a result and Catch-up summarizes emails, chats and files");
  await d.click('[data-k="row-evans"]', 600);
  await d.wait(2500);
  await d.say("Open the person card beside Copilot");
  await d.click('[data-k="card-person-evans"]', 700);
  await d.wait(1800);
  await d.say("Choose a recommended prompt and view the answer in chat");
  await d.click('[data-k="prompt-1"]', 700);
  await d.wait(700);
  await d.click('[data-k="view-chat"]', 600);
  await d.wait(1400);
  await d.say("Switch the panel to Calendar and pick a meeting");
  await d.click('[data-k="close"]', 600);
  await d.wait(800);
  await d.click('[data-k="comp-menu"]', 700);
  await d.wait(500);
  await d.click('[data-k="menu-meetings"]', 500);
  await d.wait(1300);
  await d.click('[data-k="ev-ai"]', 800);
  await d.wait(2400);
  await d.say("Open the recap and jump to where you were mentioned");
  await d.click('[data-k="card-meet-ai"]', 800);
  await d.wait(1800);
  await d.click('[data-k="mchip-0"]', 800);
  await d.wait(1500);
  await d.say("");
});
