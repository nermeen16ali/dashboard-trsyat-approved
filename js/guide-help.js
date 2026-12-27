/* Guide button at the bottom corner of every dashboard page, with the customer's first four steps.
   Styles: "Guide button" in css/main.css. Load js/user-guide-data.js first.

   Backend
   - Keep the finished steps per account instead of localStorage: replace read() and save().
   - Print the customer's plan on <body data-plan="none | alerts | smart | full">. Step 4 depends on it.
   - A step is finished when the customer really does it, not when the page opens. The pages send these events:
       form:saved on #customerNotificationPreferencesForm, tender:added, request:sent, spg:proposal-ready, tender:moved, upgrade:pay
     After a full page load, call TrsyatSteps.complete("preferences" | "add-tender" | "create-proposal" | "request" | "stages" | "plans"). */
(function () {
  "use strict";
  const { en, sections, videos } = window.TrsyatGuide;
  const page = (name) => `${name}${en ? "-ltr" : ""}.html`;
  const $ = (s, r = document) => r.querySelector(s);
  const video = (id) => videos.find((v) => v.id === id);
  const home = $(".customer-dashboard[data-plan]"), isHome = Boolean($(".home-row"));
  const phone = matchMedia("(max-width: 600px)");
  const svg = (p, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const CHECK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>', DOWN = '<path d="m6 9 6 6 6-6"/>', X = '<path d="m6 6 12 12M18 6 6 18"/>', PLAY = '<path d="M8 5.500v13l10.500-6.500L8 5.500Z" fill="currentColor"/>', BACK = '<path d="M5 12h14M13 6l6 6-6 6"/>',
    BOOK = '<path d="M12 6.5C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500Z"/><path d="M12 6.500V20" opacity=".5"/>';

  // same check as the plan features in upgrade.html
  const BADGE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.12"/><path d="M7.750 12l2.830 2.830 5.670-5.660" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const T = en ? {
    guide: "User guide", title: "Get started with Trsyat", lead: "Four short steps to get your account ready.", minimise: "Close the guide",
    count: (a, b) => `${a} of ${b}`, label: (a, b) => `User guide, ${a} of ${b} steps done`, doneMark: " (done)",
    again: "Do it again", watch: "Watch video", skip: "Skip the steps", frame: "Video", back: "Back to the steps", nextVideo: "Next video",
    doneTitle: "You finished the four steps", doneText: "To get to know the rest of the platform, go to the user guide. It has a video for every page, including:", goGuide: "Go to the user guide", later: "Later",
    here: "The guide is always here", hereText: "Open the user guide from the top of the page whenever you need it, or from the button in the bottom corner.", ok: "Got it", openGuide: "Open the guide",
    inPage: (s) => `In ${s}:`, go: "Go to the page", return: "Back", previous: "Previous", next: "Next", end: "Finish the tour", close: "Close", tip: "About this step",
    said: (t) => `Step done. Next: ${t}`, startSteps: "Start the steps", goOn: "Continue the steps", restart: "Do the steps again", progress: (a, b) => `${a} of ${b} done`,
    steps: { preferences: "Choose activities", tour: "Start the tour", "add-tender": "Add a tender" },
    fourth: { none: { id: "plans", go: "Choose a plan" }, smart: { id: "create-proposal", go: "Open generator" }, full: { id: "request", go: "Request a proposal", title: "Request your technical and financial proposal", text: "Send your request to the Trsyat team to prepare your proposal, and follow what is left of your quota." }, alerts: { id: "stages", go: "Move a tender" } },
    tour: [["The dashboard sections", "Move from here between tender management, nominated tenders, proposals and results."], ["Your account summary", "Your numbers in one place. Select a card to open its page."], ["Your plan and what is left", "See what your plan covers and when it ends, and upgrade whenever you need."]]
  } : {
    guide: "دليل الاستخدام", title: "ابدأ مع ترسيات", lead: "أربع خطوات قصيرة لتجهيز حسابك.", minimise: "تصغير الدليل",
    count: (a, b) => `${a} من ${b}`, label: (a, b) => `دليل الاستخدام، أكملت ${a} من ${b}`, doneMark: " (مكتملة)",
    again: "أعد الخطوة", watch: "شاهد الفيديو", skip: "تخطَّ الخطوات", frame: "فيديو", back: "العودة إلى الخطوات", nextVideo: "الفيديو التالي",
    doneTitle: "أكملت الخطوات الأربع", doneText: "لتفهم بقية المنصة، انتقل إلى صفحة دليل الاستخدام. فيها فيديو لكل صفحة، ومنها:", goGuide: "انتقل إلى دليل الاستخدام", later: "لاحقًا",
    here: "الدليل هنا دائمًا", hereText: "افتح «دليل الاستخدام» من أعلى الصفحة متى احتجت، أو من الأيقونة أسفل اليسار.", ok: "فهمت", openGuide: "افتح الدليل",
    inPage: (s) => `في صفحة «${s}»:`, go: "انتقل إلى الصفحة", return: "رجوع", previous: "السابق", next: "التالي", end: "إنهاء الجولة", close: "إغلاق", tip: "شرح الخطوة",
    said: (t) => `اكتملت الخطوة. التالية: ${t}`, startSteps: "ابدأ الخطوات", goOn: "تابع الخطوات", restart: "أعد الخطوات", progress: (a, b) => `أكملت ${a} من ${b}`,
    steps: { preferences: "اختر أنشطتك", tour: "ابدأ الجولة", "add-tender": "أضف مناقصة" },
    fourth: { none: { id: "plans", go: "اختر باقتك" }, smart: { id: "create-proposal", go: "افتح الكاتب الذكي" }, full: { id: "request", go: "اطلب عرضك", title: "اطلب عرضك من فريق ترسيات", text: "أرسل طلبك إلى فريق ترسيات ليجهز عرضك، وتابع المتبقي من حصتك." }, alerts: { id: "stages", go: "انقل مناقصة" } },
    tour: [["أقسام اللوحة", "من هنا تنتقل بين إدارة مناقصاتك والمناقصات المرشحة والعروض والنتائج."], ["ملخص حسابك", "أرقامك في مكان واحد. اضغط أي بطاقة لتفتح صفحتها."], ["باقتك والمتبقي منها", "تابع ما تشمله باقتك وتاريخ انتهائها، ورقِّ حسابك متى احتجت."]]
  };
  const TOUR = ["#tabsContainer", ".home-row", ".cd-quota-hero"].map((at, i) => ({ at, title: T.tour[i][0], text: T.tour[i][1] })).filter((t) => !isHome || $(t.at));
  // where each step is done, once the customer is on its page
  const PLACE = {
    preferences: '.main-content [data-bs-target="#customerNotificationPreferencesModal"]',
    "add-tender": '.main-content [data-bs-target="#addTenderModal"]',
    "create-proposal": "#spgViewLanding .spg-path-card",
    request: '.main-content [data-bs-target="#CreateModal"]',
    stages: ".kanban-column .managed-tender-card, .kanban-column > .tender-card"
  };
  const MORE = { full: ["stages", "follow-up", "results"], smart: ["stages", "edit-proposal", "results"], alerts: ["nominated", "profile", "plans"], none: ["nominated", "create-proposal", "request"] };

  /* ---------- State ---------- */
  const KEY = "trsyat-first-steps", WATCHED = "trsyat-guide-watched";
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* kept until the page closes */ }
  }
  let state = { done: [], small: false, seen: false, plan: "", ...read() };
  let open = false, expanded = null, playing = null;
  const plan = () => {
    const now = document.body.dataset.plan || home?.dataset.plan || state.plan;
    return T.fourth[now] ? now : "full";
  };
  // without a subscription, choosing the plan comes first
  const steps = () => (plan() === "none" ? [T.fourth.none, ...own()] : [...own(), T.fourth[plan()]]).map((s) => ({ ...video(s.id), ...s }));
  const own = () => Object.entries(T.steps).map(([id, go]) => ({ id, go }));
  // step 4 counts by its place, so the progress stays when the plan changes
  const slot = (id) => (T.steps[id] || id === "plans" ? id : "fourth");
  const isDone = (s) => state.done.includes(slot(s.id));
  const next = () => steps().find((s) => !isDone(s));

  /* ---------- Elements ---------- */
  const root = document.createElement("div");
  root.className = "gs";
  root.innerHTML = `
    <button type="button" class="gs-launch" aria-controls="gsPanel" title="${T.guide}">
      <span class="gs-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><circle class="gs-ring-value" cx="22" cy="22" r="20" stroke-dasharray="125.7"/></svg>${svg(BOOK, 22)}</span>
    </button>
    <section class="gs-panel" id="gsPanel" role="dialog" aria-label="${T.guide}" hidden></section>
    <div data-gs-spot></div>
    <span class="visually-hidden" role="status"></span>`;
  document.body.append(root);
  document.body.classList.add("has-guide-help");
  const launch = $(".gs-launch", root), panel = $(".gs-panel", root), spot = $("[data-gs-spot]", root), say = $('[role="status"]', root);

  /* ---------- Drawing ---------- */
  function draw() {
    const list = steps(), n = list.filter(isDone).length, all = n === list.length, up = next();
    launch.classList.toggle("is-small", state.small);
    launch.setAttribute("aria-expanded", String(open));
    launch.setAttribute("aria-label", all ? T.guide : T.label(n, list.length));
    $(".gs-ring-value", launch).style.strokeDashoffset = 125.7 * (1 - n / list.length);
    panel.hidden = !open;
    panel.classList.toggle("is-playing", open && Boolean(playing));
    panel.innerHTML = !open ? "" : playing ? player(playing) : all ? finished() : checklist(list, n, up);
    drawGuidePage(list, n, up);
    if (home) state.plan = plan();
    save();
  }
  function checklist(list, n, up) {
    const openId = expanded ?? up.id;
    return `<header class="gs-head">
        <div class="gs-head-row"><div><h3>${T.title}</h3><p>${T.lead}</p></div>
        <button type="button" class="gs-x" data-gs-do="close" aria-label="${T.minimise}">${svg(X)}</button></div>
        <div class="gs-progress"><span aria-hidden="true"><i style="width:${(n / list.length) * 100}%"></i></span><span>${T.count(n, list.length)}</span></div>
      </header>
      <ol class="gs-body">${list.map((s, i) => {
        const done = isDone(s), on = s.id === openId;
        return `<li class="gs-step${done ? " is-done" : ""}${s.id === up.id ? " is-next" : ""}${on ? " is-open" : ""}">
          <button type="button" data-gs-step="${s.id}" aria-expanded="${on}"><span class="gs-no ff-onest">${done ? svg(CHECK, 14) : i + 1}</span><span>${s.title}${done ? `<span class="visually-hidden">${T.doneMark}</span>` : ""}</span>${svg(DOWN, 18)}</button>
          ${on ? `<div class="gs-more"><p>${s.text}</p>
            <div class="gs-actions"><button type="button" class="t-btn ${done ? "t-btn--secondary" : "t-btn--primary"} t-btn--sm" data-gs-go="${s.id}">${done ? T.again : s.go}</button>
            <button type="button" class="t-btn t-btn--secondary t-btn--sm" data-gs-video="${s.id}">${svg(PLAY, 16)}${T.watch}</button></div></div>` : ""}</li>`;
      }).join("")}</ol>
      <footer class="gs-foot"><a class="t-btn t-btn--strong t-btn--sm" href="${page("user-guide")}">${svg(BOOK, 16)}${T.guide}</a><button type="button" class="t-btn t-btn--quiet t-btn--sm" data-gs-do="hide">${T.skip}</button></footer>`;
  }
  const thumb = (v) => `<span class="gs-thumb"><img src="${v.image}" alt="">${svg(PLAY, 16)}</span>`;
  // the videos that follow each other: the four steps, or the ones offered after them
  const playlist = () => (next() ? steps() : MORE[plan()].map(video));
  function player(v) {
    const list = playlist(), after = list[list.findIndex((x) => x.id === v.id) + 1];
    return `<header class="gs-head"><div class="gs-head-row"><h3>${T.title}</h3>
        <button type="button" class="gs-x" data-gs-do="close" aria-label="${T.minimise}">${svg(X)}</button></div></header>
      <div class="gs-body gs-player"><button type="button" class="gs-back" data-gs-do="steps">${svg(BACK, 18)}<span>${T.back}</span></button>
        <div class="gs-video"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&rel=0&enablejsapi=1" title="${T.frame}: ${v.title}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>
        <h3>${v.title}</h3><p>${v.text}</p>
        ${after ? `<button type="button" class="gs-watch gs-watch--next" data-gs-video="${after.id}">${thumb(after)}<span><small>${T.nextVideo}</small>${after.title}</span></button>` : ""}
        <a class="t-btn t-btn--primary t-btn--block" href="${page("user-guide")}">${T.goGuide}</a></div>`;
  }
  function finished() {
    return `<div class="gs-body"><div class="gs-done">
      <span class="gs-done-mark">${svg(CHECK, 28)}</span><h3>${T.doneTitle}</h3><p>${T.doneText}</p>
      <ul class="gs-topics">${MORE[plan()].map(video).map((v) => `<li><button type="button" class="gs-watch" data-gs-video="${v.id}">${thumb(v)}<span>${v.title}</span></button></li>`).join("")}</ul>
      <a class="t-btn t-btn--primary" href="${page("user-guide")}" data-gs-do="guide">${T.goGuide}</a>
      <button type="button" class="t-btn t-btn--quiet" data-gs-do="hide">${T.later}</button></div></div>`;
  }
  // "Start here" on the guide page shows the same progress
  function drawGuidePage(list, n, up) {
    const box = document.getElementById("ugStartList");
    if (!box) return;
    document.getElementById("ugStartCount").textContent = T.progress(n, list.length);
    document.getElementById("ugStartBar").style.width = `${(n / list.length) * 100}%`;
    document.getElementById("ugStartGo").lastElementChild.textContent = !up ? T.restart : n ? T.goOn : T.startSteps;
    box.innerHTML = list.map((s, i) => `<li><a class="ug-step${isDone(s) ? " is-watched" : ""}${up && s.id === up.id ? " is-next" : ""}" href="${s.page}" data-gs-go="${s.id}">
      <span class="ug-step-no ff-onest">${isDone(s) ? svg(CHECK, 18) : i + 1}</span><span class="ug-step-text"><span class="ug-step-title">${s.title}</span><span class="ug-meta">${sections[s.section]}</span></span>${isDone(s) ? `<span class="visually-hidden">${T.doneMark}</span>` : ""}</a></li>`).join("");
  }

  /* ---------- Spotlight ---------- */
  let spotAt = null, spotEnd = null, back = null;
  function light(el, html, onClose) {
    if (!spotAt) back = document.activeElement;
    spotAt = el || root;
    spotEnd = onClose;
    spot.innerHTML = `<div class="gs-shade"></div><div class="gs-hole"></div><div class="gs-tip" role="dialog" aria-modal="true" aria-label="${T.tip}"><i class="gs-arrow" aria-hidden="true"></i><button type="button" class="gs-tip-x" data-gs-do="stop" aria-label="${T.close}">${svg(X, 18)}</button>${html}</div>`;
    if (el?.offsetParent) el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    place();
    $(".gs-tip .t-btn--primary", spot).focus({ preventScroll: true });
  }
  function place() {
    if (!spotAt) return;
    const hole = $(".gs-hole", spot), tip = $(".gs-tip", spot), r = spotAt.getBoundingClientRect();
    const W = document.documentElement.clientWidth, H = innerHeight, w = tip.offsetWidth, h = tip.offsetHeight;
    if (!r.width || !r.height || r.right < 0 || r.left > W) { // inside a closed menu on phones
      Object.assign(hole.style, { left: `${W / 2}px`, top: `${H / 2}px`, width: 0, height: 0 });
      Object.assign(tip.style, { left: `${(W - w) / 2}px`, top: `${(H - h) / 2}px` });
      tip.dataset.side = "";
      return;
    }
    const L = Math.max(4, r.left - 8), R = Math.min(W - 4, r.right + 8);
    Object.assign(hole.style, { left: `${L}px`, top: `${r.top - 8}px`, width: `${R - L}px`, height: `${r.height + 16}px` });
    const below = r.bottom + 24 + h < H, y = below ? r.bottom + 24 : r.top - h - 24, top = Math.max(16, Math.min(y, H - h - 16));
    const middle = r.left + r.width / 2, left = Math.max(16, Math.min(middle - w / 2, W - w - 16));
    tip.style.top = `${top}px`;
    tip.style.left = `${left}px`;
    // the arrow points at the lit part, when there is room beside it
    tip.dataset.side = top !== y ? "" : below ? "below" : "above";
    tip.style.setProperty("--gs-arrow", `${Math.max(24, Math.min(middle - left, w - 24))}px`);
  }
  function dark() {
    spotAt = spotEnd = null;
    spot.innerHTML = "";
    if (back?.isConnected) back.focus({ preventScroll: true });
  }
  function stop() {
    const end = spotEnd;
    dark();
    end?.();
  }
  window.addEventListener("resize", place);
  window.addEventListener("scroll", place, true);

  /* ---------- Steps ---------- */
  function toggle(on) {
    open = on;
    playing = null;
    if (on) state.seen = true;
    draw();
  }
  const reopen = () => toggle(true);
  const shown = (selector) => [...document.querySelectorAll(selector)].find((el) => el.offsetParent && !el.closest("[inert]"));
  function run(id) {
    toggle(false);
    if (id === "tour") {
      if (isHome) tour(0);
      else location.href = `${page("index")}?step=tour`;
      return;
    }
    const s = steps().find((x) => x.id === id), spotHere = shown(PLACE[id]) || (location.pathname.endsWith(`/${s.page}`) && $("#tabsContainer .active"));
    const points = `<ul>${s.points.map((p) => `<li>${BADGE}<span>${p}</span></li>`).join("")}</ul>`;
    // already on the page: show the control itself
    if (spotHere) return light(spotHere, `<h3>${s.title}</h3>${points}<div class="gs-tip-foot"><button type="button" class="t-btn t-btn--primary t-btn--sm" data-gs-do="dark">${T.ok}</button></div>`);
    light($(`#tabsContainer a[href="${s.page}"]`) || $(`.top-navbar a[href="${s.page}"]`), `<h3>${s.title}</h3><p>${T.inPage(sections[s.section])}</p>${points}
      <div class="gs-tip-foot"><a class="t-btn t-btn--primary t-btn--sm" href="${s.page}">${T.go}</a><button type="button" class="t-btn t-btn--secondary t-btn--sm" data-gs-do="stop">${T.return}</button></div>`, reopen);
  }
  function tour(i) {
    const t = TOUR[i], last = i === TOUR.length - 1;
    light($(t.at), `<h3>${t.title}</h3><p>${t.text}</p><div class="gs-tip-foot is-tour">
      <span class="gs-dots" role="img" aria-label="${T.count(i + 1, TOUR.length)}">${TOUR.map((_, n) => `<i${n === i ? ' class="is-on"' : ""}></i>`).join("")}</span>
      ${i ? `<button type="button" class="t-btn t-btn--secondary t-btn--sm" data-gs-tour="${i - 1}">${T.previous}</button>` : ""}
      <button type="button" class="t-btn t-btn--primary t-btn--sm" ${last ? 'data-gs-do="toured"' : `data-gs-tour="${i + 1}"`}>${last ? T.end : T.next}</button></div>`, reopen);
  }
  /** Marks a step as finished and shows the next one. On phones, and after "skip", only the button changes. */
  function complete(id) {
    // a request finishes step 4 only in the plan that asks for it, and so on
    if (!steps().some((s) => s.id === id) || state.done.includes(slot(id))) {
      if (id === "tour") reopen();
      return;
    }
    state.done.push(slot(id));
    expanded = null;
    if (spotAt) dark();
    if ((!phone.matches && !state.small) || id === "tour") toggle(true); else draw();
    const up = next();
    say.textContent = up ? T.said(up.title) : T.doneTitle;
  }
  // after "later" or "skip": show where the guide always is
  function hide() {
    state.small = true;
    toggle(false);
    light($(`.top-navbar a[href="${page("user-guide")}"]`), `<h3>${T.here}</h3><p>${T.hereText}</p>
      <div class="gs-tip-foot"><button type="button" class="t-btn t-btn--primary t-btn--sm" data-gs-do="dark">${T.ok}</button><a class="t-btn t-btn--secondary t-btn--sm" href="${page("user-guide")}">${T.openGuide}</a></div>`);
  }

  const DO = {
    close: () => { toggle(false); launch.focus(); },
    steps: () => { toggle(true); $("[data-gs-step][aria-expanded=true], .gs-watch", panel)?.focus(); },
    guide: () => { state.small = true; save(); },
    toured: () => { dark(); complete("tour"); },
    hide, stop, dark
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-gs-step], [data-gs-go], [data-gs-video], [data-gs-tour], [data-gs-do], #ugStartGo");
    if (!b) return;
    const d = b.dataset;
    if (d.gsStep) {
      expanded = b.getAttribute("aria-expanded") === "true" ? "" : d.gsStep;
      draw();
      $(`[data-gs-step="${d.gsStep}"]`, panel).focus();
    } else if (d.gsVideo) {
      playing = steps().find((s) => s.id === d.gsVideo) || video(d.gsVideo);
      if (next()) expanded = playing.id;
      draw();
      $(".gs-back", panel).focus();
    } else if (d.gsGo) {
      e.preventDefault();
      run(d.gsGo);
    } else if (d.gsTour) tour(+d.gsTour);
    else if (b.id === "ugStartGo") {
      e.preventDefault();
      run((next() || steps()[0]).id);
    } else DO[d.gsDo]();
  });
  launch.addEventListener("click", () => {
    // all steps done: the button opens the guide page
    if (!next() && state.small && !document.getElementById("ugLibrary")) return void (location.href = page("user-guide"));
    expanded = null;
    state.small = false;
    toggle(!open);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && spotAt) { // the focus stays in the explanation
      const f = [...spot.querySelectorAll("button, a")], i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
    if (e.key !== "Escape") return;
    if (spotAt) stop();
    else if (open && root.contains(document.activeElement)) DO.close();
  });

  /* ---------- What the customer does on the pages ---------- */
  document.addEventListener("form:saved", (e) => {
    const form = e.target;
    if (form.id === "customerNotificationPreferencesForm") {
      if (window.TrsyatPreferences?.state().groups.length) complete("preferences");
    } else if (form.elements?.RequestedOrderType && !form.closest(".modal")?.querySelector("#proposalTypeChoices.d-none, #generalProposalTypeChoices.d-none")) complete("request");
  });
  document.addEventListener("tender:added", () => complete("add-tender"));
  document.addEventListener("request:sent", (e) => { if (e.detail.kind === "proposal") complete("request"); });
  document.addEventListener("spg:proposal-ready", () => complete("create-proposal"));
  document.addEventListener("tender:moved", () => complete("stages"));
  document.addEventListener("upgrade:pay", () => complete("plans"));
  // YouTube tells the page when the video ends: it counts as watched in the guide
  root.addEventListener("load", (e) => e.target.matches("iframe") && e.target.contentWindow.postMessage('{"event":"listening"}', "https://www.youtube.com"), true);
  window.addEventListener("message", (e) => {
    if (!playing || e.origin !== "https://www.youtube.com" || typeof e.data !== "string") return;
    let data;
    try { data = JSON.parse(e.data); } catch { return; }
    if ((data.event === "onStateChange" ? data.info : data.info?.playerState) !== 0) return;
    try { localStorage.setItem(WATCHED, JSON.stringify([...new Set([...(JSON.parse(localStorage.getItem(WATCHED)) || []), playing.id])])); } catch { /* not kept */ }
    document.dispatchEvent(new CustomEvent("guide:watched", { detail: { id: playing.id, watched: true } }));
  });

  /* ---------- Never on top of a message box: the button moves above it, then back to the corner ---------- */
  const boxes = document.querySelectorAll(".spc-foot, .chat-input-area, .pf-bar");
  if (boxes.length) {
    let waiting = false;
    const lift = () => {
      waiting = false;
      root.style.removeProperty("--gs-bottom");
      const b = launch.getBoundingClientRect();
      const hit = [...boxes].map((el) => el.getBoundingClientRect()).find((r) => r.width && r.left < b.right && r.right > b.left && r.top < b.bottom + 8 && r.bottom > b.top - 8);
      if (hit) root.style.setProperty("--gs-bottom", `${Math.min(innerHeight - hit.top + 12, innerHeight / 2)}px`);
    };
    const later = () => { if (!waiting) { waiting = true; requestAnimationFrame(lift); } };
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    const watch = new ResizeObserver(later);
    [...boxes, launch, document.body].forEach((el) => watch.observe(el));
    later();
  }

  /* ---------- Start ---------- */
  document.addEventListener("plan:changed", () => { expanded = null; draw(); });
  window.TrsyatSteps = {
    complete,
    set({ open: on, ...value }) { state = { ...state, ...value }; expanded = null; if (spotAt) dark(); toggle(Boolean(on)); }
  };
  // coming back with the browser's back button
  window.addEventListener("pageshow", (e) => { if (e.persisted) { state = { ...state, ...read() }; draw(); } });
  // opens by itself once, on the customer's first visit, and not on phones
  if (isHome && new URLSearchParams(location.search).get("step") === "tour") {
    try { history.replaceState(null, "", location.pathname); } catch { /* previews may block it */ }
    draw();
    tour(0);
  } else toggle(isHome && !state.seen && !state.small && Boolean(next()) && !phone.matches);
})();
