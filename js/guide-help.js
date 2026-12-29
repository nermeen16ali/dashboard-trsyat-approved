/* Guide button at the bottom corner of every dashboard page: a journey through the dashboard, one page after the other.
   Each stop opens its page, lights the part it explains and offers its video. "Next" moves the customer to the following page.
   Styles: "Guide button" in css/main.css. Load js/user-guide-data.js first.

   Backend
   - Keep the finished stops per account instead of localStorage: replace read() and save().
   - Print the customer's plan on <body data-plan="none | alerts | smart | full">.
   - A stop is finished with "Next", or when the customer does what it explains. The pages send these events:
       form:saved on #customerNotificationPreferencesForm, tender:added, request:sent, spg:proposal-ready, upgrade:pay
     After a full page load, call TrsyatSteps.complete("home" | "nominated" | "manage" | "results" | "writer" | "team" | "profile" | "plans"). */
(function () {
  "use strict";
  const { en, sections, videos } = window.TrsyatGuide;
  const page = (name) => `${name}${en ? "-ltr" : ""}.html`;
  const $ = (s, r = document) => r.querySelector(s);
  const video = (id) => videos.find((v) => v.id === id);
  const home = $(".customer-dashboard[data-plan]"), isHome = Boolean($(".home-row"));
  const phone = matchMedia("(max-width: 600px)");
  const svg = (p, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const CHECK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>', DOWN = '<path d="m6 9 6 6 6-6"/>', RETRY = '<path d="M20.500 12a8.500 8.500 0 1 1-2.500-6l2.500 2.500"/><path d="M20.500 3.500v5h-5"/>', LATER = '<circle cx="12" cy="12" r="9" opacity=".5"/><path d="M12 7.500V12l3 2"/>', X = '<path d="m6 6 12 12M18 6 6 18"/>', PLAY = '<path d="M8 5.500v13l10.500-6.500L8 5.500Z" fill="currentColor"/>', BACK = '<path d="M5 12h14M13 6l6 6-6 6"/>',
    // these two follow the reading direction
    LEFTWARD = '<path d="M19 12H5M11 6l-6 6 6 6"/>', LTR = document.documentElement.dir === "ltr", FORWARD = LTR ? BACK : LEFTWARD, PREVIOUS = LTR ? LEFTWARD : BACK,
    // the icon of every upgrade button in the dashboard, drawn on a 20px grid
    UPGRADE = '<g transform="scale(1.2)" stroke-width="1.5"><g opacity="0.4"><path d="M15.8333 13.3333V5.41667C15.8333 4.5 15.0833 3.75 14.1666 3.75H10.4166"/><path d="M12.5 1.66675L10 3.75008L12.5 5.83341"/></g><path opacity="0.4" d="M4.16663 7.5V13.3333"/><path d="M4.37496 7.08342C5.87073 7.08342 7.08329 5.87085 7.08329 4.37508C7.08329 2.87931 5.87073 1.66675 4.37496 1.66675C2.87919 1.66675 1.66663 2.87931 1.66663 4.37508C1.66663 5.87085 2.87919 7.08342 4.37496 7.08342Z"/><path d="M4.16663 18.3333C5.54734 18.3333 6.66663 17.214 6.66663 15.8333C6.66663 14.4525 5.54734 13.3333 4.16663 13.3333C2.78591 13.3333 1.66663 14.4525 1.66663 15.8333C1.66663 17.214 2.78591 18.3333 4.16663 18.3333Z"/><path d="M15.8334 18.3333C17.2141 18.3333 18.3334 17.214 18.3334 15.8333C18.3334 14.4525 17.2141 13.3333 15.8334 13.3333C14.4527 13.3333 13.3334 14.4525 13.3334 15.8333C13.3334 17.214 14.4527 18.3333 15.8334 18.3333Z"/></g>',
    BOOK = '<path d="M12 6.5C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500Z"/><path d="M12 6.500V20" opacity=".5"/>';

  // same check as the plan features in upgrade.html
  const BADGE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.12"/><path d="M7.750 12l2.830 2.830 5.670-5.660" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const T = en ? {
    guide: "User guide", title: "Get started with Trsyat", lead: "A tour that moves with you, page by page.", minimise: "Close the guide",
    count: (a, b) => `${a} of ${b}`, label: (a, b) => `User guide, ${a} of ${b} steps done`, doneMark: " (done)",
    again: "Show it again", start: "Start the tour", hideVideo: "Hide video", watch: "Watch the how-to video", skip: "Skip the tour", frame: "Video", back: "Back to the tour", nextVideo: "Next video",
    doneTitle: "You finished the tour", doneText: "Everything you saw has a video in the user guide, with more on every page, including:", goGuide: "Go to the user guide", later: "Later",
    here: "The guide is always here", hereText: "Open the user guide from the top of the page whenever you need it, or from the button in the bottom corner.", ok: "Got it", openGuide: "Open the guide",
    inPage: (s) => `In ${s}:`, go: "Go to it", return: "Back", previous: "Previous", next: "Next", nextIs: (s) => `Next: ${s}`, end: "Finish the tour", close: "Close", tip: "About this step",
    said: (t) => `Done. Next: ${t}`, startSteps: "Start the tour", goOn: "Continue the tour", restart: "Take the tour again", progress: (a, b) => `${a} of ${b} steps done`,
    stops: {
      home: ["Get to know the home page", "Home", "Follow your services in one place: nominated tenders, the tenders you follow, your requests and your notifications. Select a card to open its page."],
      nominated: ["Nominated tenders", "Nominated tenders", "The tenders nominated for your establishment reach you here. Set your establishment’s activities, regions and keywords to receive new tenders as they are published."],
      manage: ["Tender organizer", "Tender organizer", "Add a tender by its reference number, and move its card between the stages from review to award."],
      writer: ["Smart Proposal Generator", "Smart Proposal Generator", "Prepare your technical and financial proposals yourself through chat, based on the tender documents and your establishment’s details."],
      team: ["Tender management by the Trsyat team", "Tender management by the Trsyat team", "In the Trsyat Comprehensive Plan, our specialists prepare your proposals, advise you and follow up with you until delivery."],
      profile: ["Complete your profile", "Your profile", "Add your establishment’s details, logo and commercial registration. They are used in your proposals and in suggesting what suits you."],
      plans: ["Choose your plan", "Plans", "Compare the plans and choose the one that suits your establishment."]
    },
    results: { title: "Tender results", mine: "Study the market before you set your price. See past tender results, the bidding establishments, their proposal values and the award values, and get to know the establishments competing in your activity.", locked: "Study the market and the competing establishments, and see proposal and award values in past tenders before you set your price.", from: "Available from the Trsyat Smart Plan", upgrade: "Upgrade plan", browse: "View plans" },
    writerFull: "The Smart Proposal Generator is part of the Trsyat Smart Plan. In your plan, the specialized Trsyat team prepares your technical and financial proposals.",
    plansFull: ["Get to know your plan", "See your plan’s features and the renewal options available."]
  } : {
    guide: "دليل الاستخدام", title: "ابدأ مع ترسيات", lead: "جولة قصيرة تنتقل معك من صفحة إلى أخرى.", minimise: "تصغير الدليل",
    count: (a, b) => `${a} من ${b}`, label: (a, b) => `دليل الاستخدام، أكملت ${a} من ${b} خطوات`, doneMark: " (مكتملة)",
    again: "اعرضها مجددًا", start: "ابدأ الجولة", hideVideo: "إخفاء الفيديو", watch: "مشاهدة الفيديو التوضيحي", skip: "تخطَّ الجولة", frame: "فيديو", back: "العودة إلى الجولة", nextVideo: "الفيديو التالي",
    doneTitle: "أكملت الجولة", doneText: "لكل ما شاهدته فيديو في صفحة دليل الاستخدام، ومعها بقية صفحات المنصة، ومنها:", goGuide: "انتقل إلى دليل الاستخدام", later: "لاحقًا",
    here: "الدليل هنا دائمًا", hereText: "افتح «دليل الاستخدام» من أعلى الصفحة متى احتجت، أو من الأيقونة أسفل اليسار.", ok: "فهمت", openGuide: "افتح الدليل",
    inPage: (s) => `في صفحة «${s}»:`, go: "انتقل إليها", return: "رجوع", previous: "السابق", next: "التالي", nextIs: (s) => `التالي: ${s}`, end: "إنهاء الجولة", close: "إغلاق", tip: "شرح الخطوة",
    said: (t) => `اكتملت الخطوة. التالية: ${t}`, startSteps: "ابدأ الجولة", goOn: "تابع الجولة", restart: "أعد الجولة", progress: (a, b) => `أكملت ${a} من ${b} خطوات`,
    stops: {
      home: ["تعرّف على الرئيسية", "الرئيسية", "تابع خدماتك في مكان واحد: المناقصات المرشحة، والمناقصات التي تتابعها، وطلباتك، وإشعاراتك. اضغط أي بطاقة لفتح صفحتها."],
      nominated: ["المناقصات المرشحة", "المناقصات المرشحة", "تصلك هنا المناقصات المرشحة لمنشأتك. حدّد أنشطة منشأتك والمناطق والكلمات المفتاحية، لتصلك المناقصات الجديدة أولًا بأول."],
      manage: ["تنظيم المناقصات", "تنظيم المناقصات", "أضف المناقصة برقمها المرجعي، ثم انقل بطاقتها بين المراحل من الاطّلاع حتى الترسية."],
      writer: ["كاتب العروض الذكي", "كاتب العروض الذكي", "أعدّ عرضك الفني والمالي بنفسك عبر المحادثة، بناءً على مستندات المناقصة وبيانات منشأتك."],
      team: ["إدارة مناقصاتك بواسطة فريق ترسيات", "إدارة مناقصاتك بواسطة فريق ترسيات", "في باقة ترسيات الشاملة، يجهّز مختصو ترسيات عروضك ويقدّمون لك الاستشارة، ويتابعون معك حتى التسليم."],
      profile: ["أكمل ملفك الشخصي", "ملفك الشخصي", "أضف بيانات منشأتك وشعارها وسجلها التجاري، لنستخدمها في عروضك وفي ترشيح ما يناسبك."],
      plans: ["اختر باقتك", "الباقات", "قارن بين الباقات، واختر الباقة التي تناسب احتياجات منشأتك."]
    },
    results: { title: "نتائج المناقصات", mine: "ادرس السوق قبل تحديد قيمة عرضك. اطّلع على نتائج المناقصات السابقة والمنشآت المتقدمة وقيم عروضها وقيم الترسيات، وتعرّف على المنشآت المنافسة في نشاطك.", locked: "ادرس السوق والمنشآت المنافسة، واطّلع على قيم العروض والترسيات في المناقصات السابقة قبل تحديد قيمة عرضك.", from: "متاحة ابتداءً من باقة ترسيات الذكية", upgrade: "ترقية الباقة", browse: "استعراض الباقات" },
    writerFull: "كاتب العروض الذكي متاح ضمن باقة ترسيات الذكية. وفي باقتك، يتولى فريق ترسيات المتخصص إعداد عروضك الفنية والمالية.",
    plansFull: ["تعرّف على باقتك", "اطّلع على مزايا باقتك وخيارات التجديد المتاحة."]
  };
  // the video of each stop, and the part of the page it lights: the first one that shows. A locked page lights its introduction
  const STOPS = [
    ["home", "tour", ".home-row"],
    ["nominated", "preferences", '.cn-prefs, .cn-empty-state, .main-content [data-bs-target="#customerNotificationPreferencesModal"]'],
    ["manage", "add-tender", ".tm-add"],
    ["results", "results", "#tr-welcome .row, .sv-hero"],
    ["writer", "create-proposal", "#spgViewLanding .spg-path-card"],
    ["team", "request", '.main-content [data-bs-target="#CreateModal"]'],
    ["profile", "profile", ".pf-sec[aria-labelledby=pfCompany]"],
    ["plans", "plans", ".upg-pkgs, .upg-plans, .billing-hero"]
  ];
  const MORE = { full: ["stages", "follow-up", "nominated"], smart: ["stages", "edit-proposal", "nominated"], alerts: ["nominated", "stages"], none: ["nominated", "stages"] };

  /* ---------- State ---------- */
  const KEY = "trsyat-first-steps", WATCHED = "trsyat-guide-watched";
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* kept until the page closes */ }
  }
  let state = { done: [], small: false, seen: false, plan: "", going: "", ...read() };
  let open = false, expanded = null, playing = null;
  const plan = () => {
    const now = document.body.dataset.plan || home?.dataset.plan || state.plan;
    return MORE[now] ? now : "full";
  };
  // the words of a stop follow the plan: a service outside the plan says so, and offers the plans instead
  const words = (id) => {
    const now = plan(), stop = T.stops[id];
    if (id === "results") return now === "smart" || now === "full"
      ? { title: T.results.title, short: T.results.title, text: T.results.mine }
      : { title: T.results.title, short: T.results.title, text: T.results.locked, from: T.results.from, offer: now === "alerts" ? T.results.upgrade : T.results.browse };
    if (id === "plans" && now === "full") return { title: T.plansFull[0], short: T.plansFull[0], text: T.plansFull[1] };
    return { title: stop[0], short: stop[1], text: id === "writer" && now === "full" ? T.writerFull : stop[2] };
  };
  const steps = () => STOPS.map(([id, film, at]) => ({ ...video(film), id, film, at, ...words(id) }));
  const offer = (s) => `<a class="t-btn t-btn--upgrade t-btn--sm" href="${page("upgrade")}" data-gs-offer="${s.id}">${svg(UPGRADE, 16)}${s.offer}</a>`;
  const isDone = (s) => state.done.includes(s.id);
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
        <div class="gs-progress"><span aria-hidden="true"><i style="width:${(n / list.length) * 100}%"></i></span><span>${T.progress(n, list.length)}</span></div>
      </header>
      <ol class="gs-body">${list.map((s, i) => {
        const done = isDone(s), on = s.id === openId;
        return `<li class="gs-step${done ? " is-done" : ""}${s.id === up.id ? " is-next" : ""}${on ? " is-open" : ""}">
          <button type="button" data-gs-step="${s.id}" aria-expanded="${on}"><span class="gs-no ff-onest">${done ? svg(CHECK, 14) : i + 1}</span><span>${s.title}${done ? `<span class="visually-hidden">${T.doneMark}</span>` : ""}</span>${svg(DOWN, 18)}</button>
          ${on ? `<div class="gs-more"><p>${s.text}</p>${s.from ? `<p class="gs-from">${s.from}</p>` : ""}
            <div class="gs-actions">${s.offer ? offer(s) : `<button type="button" class="t-btn ${done ? "t-btn--secondary" : "t-btn--primary"} t-btn--sm" data-gs-go="${s.id}">${done ? svg(RETRY, 16) + T.again : (n || i ? T.go : T.start) + svg(FORWARD, 16)}</button>`}
            <button type="button" class="t-btn t-btn--secondary t-btn--sm" data-gs-video="${s.film}">${svg(PLAY, 16)}${T.watch}</button></div></div>` : ""}</li>`;
      }).join("")}</ol>
      <footer class="gs-foot"><a class="t-btn t-btn--strong t-btn--sm" href="${page("user-guide")}">${svg(BOOK, 16)}${T.guide}</a><button type="button" class="t-btn t-btn--quiet t-btn--sm" data-gs-do="hide">${svg(X, 16)}${T.skip}</button></footer>`;
  }
  const thumb = (v) => `<span class="gs-thumb"><img src="${v.image}" alt="">${svg(PLAY, 16)}</span>`;
  // the videos that follow each other: the stops, or the ones offered after them
  const playlist = () => (next() ? steps().map((s) => video(s.film)) : MORE[plan()].map(video));
  function player(v) {
    const list = playlist(), after = list[list.findIndex((x) => x.id === v.id) + 1];
    return `<header class="gs-head"><div class="gs-head-row"><h3>${T.title}</h3>
        <button type="button" class="gs-x" data-gs-do="close" aria-label="${T.minimise}">${svg(X)}</button></div></header>
      <div class="gs-body gs-player"><button type="button" class="gs-back" data-gs-do="steps">${svg(BACK, 18)}<span>${T.back}</span></button>
        <div class="gs-video"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&rel=0&enablejsapi=1" title="${T.frame}: ${v.title}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>
        <h3>${v.title}</h3><p>${v.text}</p>
        ${after ? `<button type="button" class="gs-watch gs-watch--next" data-gs-video="${after.id}">${thumb(after)}<span><small>${T.nextVideo}</small>${after.title}</span></button>` : ""}
        <a class="t-btn t-btn--primary t-btn--block" href="${page("user-guide")}">${svg(BOOK, 16)}${T.goGuide}</a></div>`;
  }
  function finished() {
    return `<div class="gs-body"><div class="gs-done">
      <span class="gs-done-mark">${svg(CHECK, 28)}</span><h3>${T.doneTitle}</h3><p>${T.doneText}</p>
      <ul class="gs-topics">${MORE[plan()].map(video).map((v) => `<li><button type="button" class="gs-watch" data-gs-video="${v.id}">${thumb(v)}<span>${v.title}</span></button></li>`).join("")}</ul>
      <a class="t-btn t-btn--primary" href="${page("user-guide")}" data-gs-do="guide">${svg(BOOK, 16)}${T.goGuide}</a>
      <button type="button" class="t-btn t-btn--quiet" data-gs-do="hide">${svg(LATER, 16)}${T.later}</button></div></div>`;
  }
  // "Start here" on the guide page shows the same progress
  function drawGuidePage(list, n, up) {
    const box = document.getElementById("ugStartList");
    if (!box) return;
    document.getElementById("ugStartCount").textContent = T.progress(n, list.length);
    document.getElementById("ugStartBar").style.width = `${(n / list.length) * 100}%`;
    document.getElementById("ugStartGo").lastElementChild.textContent = !up ? T.restart : n ? T.goOn : T.startSteps;
    box.innerHTML = list.map((s, i) => `<li><a class="ug-step${isDone(s) ? " is-watched" : ""}${up && s.id === up.id ? " is-next" : ""}" href="${s.page}" data-gs-go="${s.id}">
      <span class="ug-step-no ff-onest">${isDone(s) ? svg(CHECK, 18) : i + 1}</span><span class="ug-step-text"><span class="ug-step-title">${s.title}</span>${sections[s.section] === s.title ? "" : `<span class="ug-meta">${sections[s.section]}</span>`}</span>${isDone(s) ? `<span class="visually-hidden">${T.doneMark}</span>` : ""}</a></li>`).join("");
  }

  /* ---------- Spotlight ---------- */
  let spotAt = null, spotEnd = null, back = null;
  function light(el, html, onClose) {
    if (!spotAt) back = document.activeElement;
    spotAt = el || root;
    spotEnd = onClose;
    spot.innerHTML = `<div class="gs-shade"></div><div class="gs-hole"></div><div class="gs-tip" tabindex="-1" role="dialog" aria-modal="true" aria-label="${T.tip}"><i class="gs-arrow" aria-hidden="true"></i><button type="button" class="gs-tip-x" data-gs-do="stop" aria-label="${T.close}">${svg(X, 18)}</button>${html}</div>`;
    if (el?.offsetParent) { // near the top of the page, so the explanation has room under it
      el.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
      window.scrollBy({ top: el.getBoundingClientRect().top - (phone.matches ? 84 : 120), behavior: "instant" });
    }
    place();
    $(".gs-tip", spot).focus({ preventScroll: true });
  }
  function place() {
    if (!spotAt) return;
    const hole = $(".gs-hole", spot), tip = $(".gs-tip", spot), shade = $(".gs-shade", spot).getBoundingClientRect(), box = spotAt.getBoundingClientRect();
    // inside a frame, an Arabic page has its scrollbar on the left: measure from the shade, which starts where "left: 0" starts
    const r = new DOMRect(box.left - shade.left, box.top - shade.top, box.width, box.height);
    const W = document.documentElement.clientWidth, H = innerHeight, w = tip.offsetWidth, h = tip.offsetHeight;
    if (!r.width || !r.height || r.right < 0 || r.left > W) { // inside a closed menu on phones
      Object.assign(hole.style, { left: `${W / 2}px`, top: `${H / 2}px`, width: 0, height: 0 });
      Object.assign(tip.style, { left: `${(W - w) / 2}px`, top: `${(H - h) / 2}px` });
      tip.dataset.side = "";
      return;
    }
    const L = Math.max(4, r.left - 8), R = Math.min(W - 4, r.right + 8);
    Object.assign(hole.style, { left: `${L}px`, top: `${r.top - 8}px`, width: `${R - L}px`, height: `${r.height + 16}px` });
    if (phone.matches) { // docked at the bottom, away from the lit part
      Object.assign(tip.style, { left: `${(W - w) / 2}px`, top: `${H - h - 16}px` });
      tip.dataset.side = "";
      return;
    }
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
  // the page can still move after it opens: fonts, pictures, a scrollbar
  (function follow(last) {
    const now = spotAt ? Object.values(spotAt.getBoundingClientRect().toJSON()).join() : "";
    if (now && now !== last) place();
    requestAnimationFrame(() => follow(now));
  })("");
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
  const here = (s) => (s.id === "home" ? isHome : location.pathname.endsWith(`/${s.page}`));
  /** Opens a stop: on its page, or after moving to it. */
  function run(id) {
    const s = steps().find((x) => x.id === id);
    toggle(false);
    if (here(s)) return explain(s);
    state.going = id;
    save();
    location.href = s.page;
  }
  function explain(s, film = false) {
    const list = steps(), i = list.findIndex((x) => x.id === s.id), after = list[i + 1];
    const at = shown(".sv-page:not(.is-locked) .sv-hero, .sv-intro .sv-hero") || shown(s.at) || $("#tabsContainer .active");
    light(at, `<p class="gs-tip-count">${T.count(i + 1, list.length)}</p><h3>${s.title}</h3>
      ${film ? `<div class="gs-video"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(s.youtube)}?autoplay=1&rel=0&enablejsapi=1" title="${T.frame}: ${s.title}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>` : ""}<p>${s.text}</p>${s.from ? `<p class="gs-from">${s.from}</p><p>${offer(s)}</p>` : ""}
      <button type="button" class="gs-film" data-gs-film="${film ? "" : s.id}">${film ? svg(X, 16) : svg(PLAY, 16)}<span>${film ? T.hideVideo : T.watch}</span></button>
      <div class="gs-tip-foot is-tour">${i ? `<button type="button" class="t-btn t-btn--secondary t-btn--sm" data-gs-go="${list[i - 1].id}">${svg(PREVIOUS, 16)}${T.previous}</button>` : ""}
      <button type="button" class="t-btn t-btn--primary t-btn--sm" data-gs-next="${s.id}">${after ? T.nextIs(after.short) + svg(FORWARD, 16) : svg(CHECK, 16) + T.end}</button></div>`, reopen);
    playing = null;
    if (film) playing = video(s.film);
  }
  /** "Next": this stop is finished, and the customer moves to the following page. */
  function onward(id) {
    const list = steps(), after = list[list.findIndex((x) => x.id === id) + 1];
    if (!state.done.includes(id)) state.done.push(id);
    expanded = null;
    dark();
    if (after) run(after.id);
    else toggle(true);
  }
  /** Marks a step as finished and shows the next one. On phones, and after "skip", only the button changes. */
  function complete(id) {
    if (!steps().some((s) => s.id === id) || state.done.includes(id)) return;
    state.done.push(id);
    expanded = null;
    if (spotAt) dark();
    if (!phone.matches && !state.small) toggle(true); else draw();
    const up = next();
    say.textContent = up ? T.said(up.title) : T.doneTitle;
  }
  // after "later" or "skip": show where the guide always is
  function hide() {
    state.small = true;
    toggle(false);
    light($(`.top-navbar a[href="${page("user-guide")}"]`), `<h3>${T.here}</h3><p>${T.hereText}</p>
      <div class="gs-tip-foot"><button type="button" class="t-btn t-btn--primary t-btn--sm" data-gs-do="dark">${svg(CHECK, 16)}${T.ok}</button><a class="t-btn t-btn--secondary t-btn--sm" href="${page("user-guide")}">${svg(BOOK, 16)}${T.openGuide}</a></div>`);
  }

  const DO = {
    close: () => { toggle(false); launch.focus(); },
    steps: () => { toggle(true); $("[data-gs-step][aria-expanded=true], .gs-watch", panel)?.focus(); },
    guide: () => { state.small = true; save(); },
    hide, stop, dark
  };
  document.addEventListener("click", (e) => {
    // leaving for the plans finishes the stop, so the tour goes on from the next one
    const plans = e.target.closest("[data-gs-offer]");
    if (plans && !state.done.includes(plans.dataset.gsOffer)) { state.done.push(plans.dataset.gsOffer); save(); }
    const b = e.target.closest("[data-gs-step], [data-gs-go], [data-gs-video], [data-gs-film], [data-gs-next], [data-gs-do], #ugStartGo");
    if (!b) return;
    const d = b.dataset;
    if (d.gsStep) {
      expanded = b.getAttribute("aria-expanded") === "true" ? "" : d.gsStep;
      draw();
      $(`[data-gs-step="${d.gsStep}"]`, panel).focus();
    } else if (d.gsVideo) {
      playing = video(d.gsVideo);
      if (next()) expanded = steps().find((s) => s.film === playing.id)?.id ?? expanded;
      draw();
      $(".gs-back", panel).focus();
    } else if (d.gsGo) {
      e.preventDefault();
      if (spotAt) dark();
      run(d.gsGo);
    } else if (d.gsNext) onward(d.gsNext);
    else if ("gsFilm" in d) {
      explain(steps().find((s) => (d.gsFilm ? s.id === d.gsFilm : s.film === playing?.id)), Boolean(d.gsFilm));
      $(".gs-film", spot).focus({ preventScroll: true });
    } else if (b.id === "ugStartGo") {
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
      if (window.TrsyatPreferences?.state().groups.length) complete("nominated");
    } else if (form.elements?.RequestedOrderType && !form.closest(".modal")?.querySelector("#proposalTypeChoices.d-none, #generalProposalTypeChoices.d-none")) complete("team");
    else if (form.closest(".pf")) complete("profile");
  });
  document.addEventListener("tender:added", () => complete("manage"));
  document.addEventListener("request:sent", (e) => { if (e.detail.kind === "proposal") complete("team"); });
  document.addEventListener("spg:proposal-ready", () => complete("writer"));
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
  // the journey moved the customer here: explain this page. Otherwise it opens by itself once, on the first visit, and not on phones
  const arrived = steps().find((s) => s.id === state.going && here(s));
  state.going = "";
  save();
  if (arrived) {
    draw();
    setTimeout(() => explain(arrived), 350); // after the page has drawn its own parts
  } else toggle(isHome && !state.seen && !state.small && Boolean(next()) && !phone.matches);
})();
