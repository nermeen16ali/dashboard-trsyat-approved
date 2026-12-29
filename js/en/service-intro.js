/* The page of a service that is outside the customer's plan: what it does, a clip of how it works, and what the plan includes.
   Load js/services.js first. The page wraps its content in <div class="sv-page" data-service="nominated | manage | results | writer | team">.
   The real page is hidden until the plan includes it. The backend can leave its content out.
   The clip is made of captures of the platform (images/clip) and HTML, so it has no video file. Names, numbers and dates in it are samples. */
(function () {
  "use strict";
  const page = document.querySelector(".sv-page[data-service]");
  if (!page) return;
  const { has, cta, PLANS, SERVICES, price } = window.TrsyatPlan, { ICON, DOCS, paper } = window.TrsyatServices;
  const service = page.dataset.service, plan = SERVICES[service];

  /* ---------- Clips ----------
     data-in / data-out: seconds when a part appears and leaves. data-type="start,length": typed text.
     data-cls="name@from-to": a class for some seconds. aim: [second, selector] for the pointer. */
  // the clip is a small copy of the dashboard: its bar, tabs and page, taken from this page
  const HREF = { nominated: "nominated-tenders", manage: "tenders-management", results: "tenders-results", writer: "smart-proposal-generator", team: "proposals-consultations" }[service];
  const logo = document.querySelector(".top-navbar .navbar-brand img")?.getAttribute("src"), face = document.querySelector(".top-navbar .user-avatar")?.getAttribute("src");
  const TABS = [...document.querySelectorAll("#tabsContainer a.nav-link")].map((a) => `<span class="${a.getAttribute("href").startsWith(HREF) ? "is-on" : ""}">${a.querySelector("svg").outerHTML}${a.getAttribute("href").startsWith(HREF) ? `<b>${a.textContent.trim()}</b>` : ""}</span>`).join("");
  const app = (inside, cls = "") => `<div class="sx-app"><div class="sx-bar"><img src="${logo}" alt=""><i></i><u></u><u></u><img class="sx-face" src="${face}" alt=""></div><div class="sx-shell ${cls}">${inside}</div></div>`;
  const win = (title, body, side = "") => app(`<div class="sx-tabs">${TABS}</div><div class="sx-title"><b>${title}</b>${side ? `<span>${side}</span>` : ""}</div><div class="sx-in">${body}</div>`);
  const button = (text, cls, press, extra = "") => `<span class="sx-btn ${cls}" data-cls="press@${press}-${press + 0.25}${extra}">${text}</span>`;
  const file = (name, note, at, side = "") => `<div class="sx-file"${at === undefined ? "" : ` data-in="${at}"`}><i>PDF</i><span><b>${name}</b><small>${note}</small></span>${side}</div>`;
  // sheets of different proposals: one comes forward, complete, with the one before it and the one after it behind
  const SHOW = {
    writer: { each: 2, pages: ["tech-1", "tech-19", "tech-9", "tech-18", "tech-11", "tech-13", "fin-6", "tech-24", "tech-87", "tech-25", "tech-88", "tech-4", "tech-16", "tech-113", "tech-89", "fin-5", "tech-110", "tech-89b", "tech-3", "tech-3b"] },
    team: { each: 2, pages: ["fin-1", "tech-10", "tech-45", "tech-24", "tech-17", "fin-32", "tech-44", "tech-15", "tech-49", "tech-7", "fin-4", "tech-22", "tech-27", "tech-39", "tech-5", "tech-3", "tech-4"] }
  };
  const review = (name, kind) => {
    const start = 1.8, each = SHOW[kind].each, order = SHOW[kind].pages.map((x) => {
      const [doc, n] = x.split("-");
      return [doc, DOCS[kind][doc].pages.findIndex((p) => String(p.n) === n)];
    }), at = (k) => +(start + k * each).toFixed(1), end = at(order.length);
    const sheets = order.map(([doc, i], k) => `<div data-cls="next@${at(k - 1)}-${at(k)},now@${at(k)}-${at(k + 1)},prev@${at(k + 1)}-${at(k + 2)},past@${at(k + 2)}${k ? "" : `-${at(order.length - 1)},next@${at(order.length - 1)}`}${k === order.length - 1 ? `,prev@${start}-${at(1)}` : ""}">${paper(kind, doc, i)}</div>`).join("");
    const names = order.map(([doc, i], k) => `<p data-in="${at(k)}" data-out="${at(k + 1)}"><b>${DOCS[kind][doc].pages[i].name}</b><span>${DOCS[kind][doc].name}</span></p>`).join("");
    return { name, text: "Check the execution plan, the team and the compliance in the technical proposal, and the prices and tax in the financial proposal.", len: end + 3.3,
      aim: [[0, ".sx-top"], [0.5, ".a1"], [2, ".sx-top"]],
      html: `<div class="sx-fill" data-in="0" data-out="${start}">${win("Final Files", file("Technical proposal", "PDF file", undefined, button("Preview", "a1", 1.3)) + file("Financial proposal", "PDF file", undefined, '<span class="sx-btn is-line">Preview</span>'))}</div>
      <div class="sx-fill" data-in="${start}" data-out="${end}"><div class="sx-read"><div class="sx-deck">${sheets}</div>${names}</div></div>
      <div class="sx-fill" data-in="${end}"><div class="sx-final"><div><figure>${paper(kind, "tech", 0)}<figcaption>Technical proposal</figcaption></figure><figure>${paper(kind, "fin", 0)}<figcaption>Financial proposal</figcaption></figure></div><p data-in="${end + 0.7}">${ICON.check}Both proposals are ready to submit</p></div></div>` };
  };

  /* The steps are captures of the platform itself, in images/clip (name-w: wide, name-n: phone).
     When one of these screens changes, capture it again at the same size (1366 x 845 and 400 x 520).
     POINT: where the pointer presses, in % of the picture: wide x, y, then phone x, y. */
  const POINT = {"m-start": [90.7, 17.5, 50.0, 46.5], "m-add0": [50.0, 48.0, 50.0, 62.7], "m-add1": [68.0, 48.0, 91.0, 62.7], "m-add2": [40.0, 88.8, 26.2, 92.7], "m-board1": [23.3, 27.9, 86.0, 50.1], "m-board2": [31.5, 31.4, 26.2, 92.7], "m-board4": [55.9, 31.4, 26.2, 92.7], "m-open": [63.9, 77.9, 50.0, 51.9], "m-page": [21.2, 12.8, 61.2, 18.2], "w-start": [61.6, 49.9, 50.0, 81.2], "w-data0": [61.6, 52.5, 50.0, 70.1], "w-data1": [61.6, 62.8, 50.0, 86.8], "w-data2": [90.1, 72.5, 61.3, 75.7], "w-docs0": [61.6, 62.3, 50.0, 50.1], "w-docs1": [90.1, 77.7], "w-team0": [82.3, 43.1, 23.8, 61.3], "w-contracts": [90.1, 93.8, 61.3, 90.1], "w-chat1": [85.4, 80.6, 83.0, 93.4], "t-list": [90.2, 36.1, 27.5, 26.8], "t-new1": [68.0, 57.9, 91.0, 54.6], "t-new2": [59.7, 83.5, 16.2, 54.7], "t-new3": [40.0, 92.2, 26.2, 92.7], "t-team0": [90.2, 53.1, 50.0, 38.5], "t-team1": [40.0, 88.6, 26.2, 92.7], "t-cont0": [90.5, 53.1, 50.0, 31.5], "t-cont1": [40.0, 88.6, 26.2, 92.7], "n-edit": [89.3, 43.8, 50.0, 46.4], "n-fav0": [46.9, 14.4, 89.2, 20.9], "n-mail0": [75.8, 22.4, 90.0, 51.2], "n-pref0": [50.0, 33.9, 50.0, 73.3], "n-pref2": [36.0, 92.2, 26.2, 92.7], "n-start": [50.0, 90.3, 50.0, 84.2], "r-detail": [61.6, 57.1, 50.0, 49.9], "r-form0": [61.6, 38.1, 50.0, 60.2], "r-form1": [87.7, 46.2, 78.0, 73.3], "r-list1": [46.2, 50.4, 50.0, 57.3], "r-start": [39.8, 44.8, 50.0, 56.4], "w-certs0": [61.6, 49.3, 50.0, 90.1], "w-certs1": [86.7, 93.8, 61.3, 90.1]};
  // parts: [closer to x%, y%, times, [[picture, from, to], ...]]
  const film = (name, text, len, parts) => ({ name, text, len,
    aim: parts.flatMap(([, , , shots]) => shots.map(([k, a]) => [a, POINT[k] ? `.at-${k}` : ".sx-top"])),
    html: parts.map(([x, y, by, shots], i) => `<div class="sx-cam" data-in="${shots[0][1]}" data-out="${shots.at(-1)[2] < len ? shots.at(-1)[2] : 999}"><div style="--at:${100 - x}% ${y}%;--by:${by}" data-cls="near@${shots[0][1] + (i ? 0.35 : 0.6)}">${shots.map(([k, from, to]) => {
      const p = POINT[k];
      return `<div class="sx-shot" data-in="${from}" data-out="${to < len ? to : 999}"><img alt="" data-shot="${k}">${p ? `<i class="at-${k}" style="--x:${p[0]}%;--y:${p[1]}%;--nx:${p[2] ?? -20}%;--ny:${p[3] ?? -20}%" data-cls="press@${(to - 0.4).toFixed(2)}-${(to - 0.1).toFixed(2)}"></i>` : ""}</div>`;
    }).join("")}</div></div>`).join("") });

  const CLIPS = {
    nominated: [
      film("Set your establishment’s activities", "Set your establishment’s activities, regions and keywords once, and change them whenever you want.", 11.5, [
        [50, 95, 1.25, [["n-start", 0, 2]]],
        [50, 25, 1.45, [["n-pref0", 2, 3.8], ["n-pref1", 3.8, 5.8]]], [50, 100, 1.3, [["n-pref2", 5.8, 8.4]]],
        [70, 60, 1.1, [["n-saved", 8.4, 11.5]]]]),
      film("Tenders nominated for your establishment reach you", "We nominate tenders from Etimad that match your preferences, with the time left to submit.", 8, [
        [100, 10, 1.3, [["n-list0", 0, 4.4]]], [100, 90, 1.2, [["n-list1", 4.4, 8]]]]),
      film("Get notified of new tenders", "Turn on email notifications in your preferences, and new tenders that suit you reach your inbox.", 8.5, [
        [0, 25, 1.35, [["n-edit", 0, 2.2]]], [50, 12, 1.5, [["n-mail0", 2.2, 4.2], ["n-mail1", 4.2, 8.5]]]]),
      film("Follow the tenders that matter to you", "Add the tenders that matter to you to your follow-up list, and follow their stages with ease.", 10, [
        [90, 15, 1.35, [["n-fav0", 0, 2.4]]], [55, 80, 1.1, [["n-fav1", 2.4, 5.4]]], [100, 15, 1.3, [["n-board", 5.4, 10]]]])
    ],
    manage: [
      film("Add the tender by its number", "Enter the reference number. We bring the details from Etimad for you to confirm.", 11, [
        [0, 10, 1.35, [["m-start", 0, 2]]],
        [50, 45, 1.5, [["m-add0", 2, 3.2], ["m-add1", 3.2, 4.8]]], [50, 90, 1.25, [["m-add2", 4.8, 7.4]]],
        [85, 100, 1.2, [["m-board0", 7.4, 11]]]]),
      film("Move it between stages", "Drag the tender to its new stage, from review to award.", 10, [
        [100, 10, 1.25, [["m-board1", 0, 2], ["m-board2", 2, 3.6], ["m-board3", 3.6, 5.2], ["m-board4", 5.2, 6.8], ["m-board5", 6.8, 10]]]]),
      film("Never miss a deadline", "See the time left on each tender, and all its dates on the details page.", 10, [
        [40, 45, 1.25, [["m-open", 0, 2.2]]], [100, 10, 1.25, [["m-page", 2.2, 4.8]]], [100, 60, 1.2, [["m-dates", 4.8, 10]]]])
    ],
    results: [
      film("Search past tenders", "Search by tender name, entity or activity, and see the value of each award.", 11.5, [
        [25, 45, 1.3, [["r-start", 0, 2]]], [10, 25, 1.4, [["r-form0", 2, 3.4], ["r-form1", 3.4, 5.6]]],
        [10, 100, 1.3, [["r-list0", 5.6, 11.5]]]]),
      film("See the bidders, the value of their proposals and the winning establishment", "You find this data on the tender details page.", 11, [
        [15, 60, 1.25, [["r-list1", 0, 2.2]]], [10, 25, 1.35, [["r-detail", 2.2, 5]]], [10, 60, 1.4, [["r-bids", 5, 11]]]]),
      film("Set your prices with more clarity", "Compare past proposal prices and award values before you set the value of your proposal.", 10, [
        [10, 50, 1.4, [["r-stats", 0, 4.6]]], [10, 45, 1.35, [["r-awards", 4.6, 10]]]])
    ],
    writer: [
      film("Enter the tender details and documents", "Write the tender name and reference number, then upload the specifications booklet and the bill of quantities.", 11, [
        [5, 50, 1.3, [["w-start", 0, 2]]],
        [5, 35, 1.35, [["w-data0", 2, 2.9], ["w-data1", 2.9, 4.2], ["w-data2", 4.2, 5.8]]],
        [5, 45, 1.35, [["w-docs0", 5.8, 8.2]]], [5, 60, 1.35, [["w-docs1", 8.2, 11]]]]),
      film("Add your team, contracts and certificates", "Add team members and past contracts, then your establishment’s certificates and licences, and select Generate proposal.", 14, [
        [5, 30, 1.35, [["w-team0", 0, 1.8]]], [5, 40, 1.35, [["w-team1", 1.8, 4.6]]], [5, 60, 1.35, [["w-team2", 4.6, 7.2]]], [5, 95, 1.35, [["w-contracts", 7.2, 9.4]]], [5, 35, 1.35, [["w-certs0", 9.4, 11.4]]], [5, 95, 1.35, [["w-certs1", 11.4, 14]]]]),
      film("Receive your proposal and edit it in chat", "The Smart Proposal Generator prepares your proposal in stages. Ask for the changes you need, and receive an updated version of the file.", 13, [
        [50, 40, 1.1, [["w-make", 0, 3.2]]],
        [8, 58, 1.4, [["w-chat0", 3.2, 5.6], ["w-chat1", 5.6, 7.8], ["w-chat2", 7.8, 9.2], ["w-chat3", 9.2, 13]]]]),
      review("Review your proposal before you submit it", "writer")
    ],
    team: [
      film("Request the proposal", "Enter the reference number, check the tender details, then send the request.", 13, [
        [0, 40, 1.3, [["t-list", 0, 2]]],
        [50, 35, 1.5, [["t-new0", 2, 3.4], ["t-new1", 3.4, 5]]], [50, 92, 1.4, [["t-new2", 5, 7.6], ["t-new3", 7.6, 9.6]]],
        [50, 100, 1.12, [["t-sent", 9.6, 13]]]]),
      film("Talk to the specialist and agree on a meeting", "The specialist goes through the tender documents with you in the request’s private chat, where you agree on a meeting time.", 13.5, [
        [50, 20, 1, [["t-req", 0, 2.4]]],
        [50, 85, 1, [["t-msg1", 2.4, 5.2], ["t-msg2", 5.2, 7], ["t-msg3", 7, 9.2], ["t-msg4", 9.2, 10.6], ["t-msg5", 10.6, 13.5]]]]),
      film("Add your team and contracts", "Add them from the request details, so they show in the proposal and prove your experience.", 11, [
        [0, 45, 1.25, [["t-team0", 0, 2]]], [50, 50, 1.15, [["t-team1", 2, 5.4]]],
        [0, 45, 1.25, [["t-cont0", 5.4, 7.2]]], [50, 50, 1.15, [["t-cont1", 7.2, 11]]]]),
      review("Receive and review both proposals", "team")
    ]
  };

  /* ---------- Words ---------- */
  const COPY = {
    nominated: { title: "Tenders nominated for your establishment, as soon as they come out", text: "Set your establishment’s activities, and get notified of tenders published on Etimad that match your interests." },
    manage: { title: "All your tenders on one board", text: "Add the tender by its reference number and follow it from review to award." },
    results: { title: "See past tender prices before you submit your proposal", text: "See competitors’ proposals and past award values to make more competitive decisions." },
    writer: { title: "Prepare your technical and financial proposal yourself", text: "Enter the tender reference number and upload its documents. The Smart Proposal Generator prepares your proposal, then you review it and edit it in the chat." },
    team: { title: "The Trsyat team prepares your technical and financial proposal", text: "A specialized team prepares your technical and financial proposals and gives you consultations." }
  };
    const OFFER = {
    nominated: "Available from the Notifications Plan", manage: "Available from the Notifications Plan", results: "Available from the Trsyat Smart Plan",
    writer: "Available in the Trsyat Smart Plan", team: "Available in the Trsyat Comprehensive Plan"
  };
  // what each plan includes; the service of this page comes first
  const INCLUDES = {
    alerts: [["nominated", "Nominated Tenders", "Nominations from Etimad by your establishment’s activities and preferences."], ["manage", "Tender Organizer", "Follow the stages of your tenders from review to award."], ["", "Email notifications", "Notifications of new tenders that suit your activity."], ["", "Tender reports", "Regular reports on available tenders."]],
    smart: [["writer", "Smart Proposal Generator", "Prepare your proposal yourself with Trsyat’s smart tools."], ["writer", "Technical and financial proposal preparation", "In PDF, based on the tender documents and your establishment’s details."], ["results", "Past tender results", "See the bidders, the value of their proposals and the award values."], ["", "Smart consultations", "Ask about the tender and its requirements before you submit."], ["", "All the features of the Notifications Plan", "Nominations, notifications and the tender organizer"]],
    full: [["team", "Technical and financial proposals", "Prepared and checked by the Trsyat team"], ["team", "Checked against the tender requirements", "To raise the chance of technical acceptance before you submit"], ["team", "A chat and a meeting with the specialist", "A private chat for each tender, at the time you choose"], ["", "Consultation before buying the tender documents", "We review it and explain how well it suits you"], ["", "A dedicated account manager", "Follows your requests and your Etimad account"], ["", "Tender results and all the features of the Notifications Plan", "Bidders' prices and award values, nominations and the tender organizer"]]
  };

  /* ---------- Page ---------- */
  const c = COPY[service], p = PLANS[plan], clips = CLIPS[service];
  const list = [...INCLUDES[plan]].sort((a, b) => (b[0] === service) - (a[0] === service));
  const intro = document.createElement("section");
  intro.className = "sv-intro";
  intro.setAttribute("aria-labelledby", "svTitle");
  intro.innerHTML = `
    <header class="cd-quota-hero sv-hero">
      <div class="sv-hero-text"><p class="sv-plan"><b>${OFFER[service]}</b><span${service === "writer" ? ' data-plans="none alerts smart"' : ""}>${service === "writer" ? price(plan, true) : price(plan)}</span></p><h3 class="cd-quota-title" id="svTitle">${c.title}</h3><p class="cd-quota-sub">${c.text}</p></div>
      <div class="cd-quota-hero-actions"><a href="upgrade-ltr.html" class="t-btn t-btn--on-dark"><svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.500" y="3.333" width="6.250" height="13.333" rx="2"/><g opacity=".5"><rect x="11.250" y="3.333" width="6.250" height="13.333" rx="2"/></g><path d="M4.800 7h1.650M4.800 10h1.650"/><path opacity=".5" d="M13.550 7h1.650M13.550 10h1.650M13.550 13h1.650"/></svg>Compare plans</a><a href="${p.link}" class="t-btn t-btn--upgrade"${service === "writer" ? ' data-plans="none alerts smart"' : ""}>${ICON.upgrade(20)}<span data-sv-cta></span></a></div>
    </header>
    <div class="sv-body">
      <div class="sv-card sv-demo">
        <div class="sv-side"><h4>How does the service work?</h4><ol class="sv-steps">${clips.map((s, i) => `<li><button type="button" data-clip="${i}"><span class="sv-no ff-onest"><i>${i + 1}</i><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></span><span><b>${s.name}</b><small>${s.text}</small></span></button></li>`).join("")}</ol></div>
        <div class="sv-player"><div class="sv-screen"><div class="sv-stage" aria-hidden="true">${clips.map((s) => `<div class="sx">${s.html}</div>`).join("")}<span class="sx-cur"><i></i><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="#fff" stroke-width="1.500"><path d="M5 2.500 19.500 13l-6.300 1 3.300 6.200-3 1.500-3.200-6.300L5 20Z"/></svg></span></div><span class="sv-big" aria-hidden="true"></span></div>
          <p class="sv-now" aria-hidden="true"></p>
          <div class="sv-controls"><button type="button" class="sv-play" data-clip-play></button><div class="sv-track">${clips.map((s) => `<i style="flex:${s.len}"><u></u></i>`).join("")}<input type="range" min="0" step="0.1" value="0" aria-label="Position in the video"></div><span class="sv-count ff-onest" dir="ltr" aria-hidden="true"></span><button type="button" class="sv-size" data-clip-size></button></div></div>
      </div>
      <div class="sv-card"><h4>Features of the ${p.name}</h4><ul class="sv-list" style="--n:${list.length === 6 ? 3 : list.length}">${list.map(([k, n, t]) => `<li${k === service ? ' class="is-this"' : ""}>${ICON.check}<span><b>${n}</b><small>${t}</small></span></li>`).join("")}</ul>${service === "team" ? '<p class="sv-note">To send a new request, at least 72 hours must be left before the tender closes.</p>' : service === "writer" ? `<p class="sv-note" data-plans="none alerts smart">Would you rather have a specialized team prepare your proposals? <a class="colored fw-medium" href="${PLANS.full.link}">Discover the Trsyat Comprehensive Plan.</a></p>` : ""}</div>
    </div>`;

  /* ---------- Player ---------- */
  const $ = (s, r = intro) => r.querySelector(s), $$ = (s, r = intro) => [...r.querySelectorAll(s)];
  let at = 0;
  for (const s of clips) { s.at = at; at += s.len; }
  const TOTAL = at, stage = $(".sv-stage"), cursor = $(".sx-cur"), scenes = $$(".sx"), seek = $("[type=range]"), playButton = $("[data-clip-play]"), bars = $$(".sv-track u"),
    player = $(".sv-player"), big = $(".sv-big"), title = $(".sv-now"), count = $(".sv-count"), sizeButton = $("[data-clip-size]");
  $$("[data-type]").forEach((e) => (e.dataset.full = e.textContent));
  seek.max = TOTAL;
  let t = 0, playing = false, last = 0, scale = 1, used = false;
  function render() {
    let k = clips.length - 1;
    while (k && t < clips[k].at) k--;
    const s = clips[k], now = t - s.at, scene = scenes[k];
    scenes.forEach((e, i) => e.classList.toggle("on", i === k));
    for (const e of $$("[data-in]", scene)) e.classList.toggle("on", now >= +e.dataset.in && now < +(e.dataset.out ?? 999));
    for (const e of $$("[data-type]", scene)) {
      const [a, d] = e.dataset.type.split(",").map(Number), full = e.dataset.full;
      e.textContent = full.slice(0, Math.round(full.length * Math.min(1, Math.max(0, (now - a) / d)))) || "\u00a0";
    }
    for (const e of $$("[data-cls]", scene)) {
      const on = {};   // a state can have more than one time
      for (const rule of e.dataset.cls.split(",")) {
        const [name, when] = rule.split("@"), [a, b = 999] = when.split("-").map(Number);
        on[name] = on[name] || (now >= a && now < b);
      }
      for (const name in on) e.classList.toggle(name, on[name]);
    }
    const aim = s.aim.filter(([a]) => now >= a).pop(), target = aim && $(aim[1], scene), box = stage.getBoundingClientRect();
    cursor.classList.toggle("tap", Boolean($(".press", scene)?.offsetParent));
    cursor.classList.toggle("on", Boolean(target?.offsetParent) && aim[1] !== ".sx-top" && !$(".sx-read, .sx-final", scene)?.offsetParent);
    if (target?.offsetParent) {
      const r = target.getBoundingClientRect();
      cursor.style.transform = `translate(${(r.left + r.width / 2 - box.left) / scale}px, ${(r.top + r.height * 0.6 - box.top) / scale}px)`;
    }
    $$("[data-clip]").forEach((b, i) => {
      b.setAttribute("aria-current", String(i === k));
      b.classList.toggle("is-done", i < k || t >= TOTAL);
      b.style.setProperty("--done", i < k ? 1 : i > k ? 0 : now / s.len);
    });
    if (title.textContent !== s.name) title.textContent = s.name;
    count.textContent = `${k + 1} / ${clips.length}`;
    seek.value = t;
    bars.forEach((u, i) => (u.style.width = `${(i < k ? 1 : i > k ? 0 : Math.min(1, now / s.len)) * 100}%`));
    seek.setAttribute("aria-valuetext", s.name);
  }
  function drawButton() {
    const end = t >= TOTAL;
    const again = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500L4.500 8.700"/><path d="M4.500 4v4.700h4.700"/></svg>';
    player.classList.toggle("is-paused", !playing);
    player.classList.toggle("is-end", end && !playing);
    big.innerHTML = `<i>${end ? again : ICON.play(28)}</i>${end ? "<b>Replay</b>" : ""}`;
    playButton.innerHTML = playing ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M8.500 6v12M15.500 6v12"/></svg>' : end ? again : ICON.play(18);
    playButton.setAttribute("aria-label", playing ? "Pause" : end ? "Replay" : "Play");
  }
  function tick(now) {
    if (!playing) return;
    t = Math.min(TOTAL, t + Math.min(0.1, Math.max(0, (now - last) / 1000)));
    last = now;
    render();
    if (t >= TOTAL) { playing = false; drawButton(); } else requestAnimationFrame(tick);
  }
  function play(on) {
    if (on === playing) return;
    if (on && t >= TOTAL) t = 0;
    playing = on;
    last = performance.now();
    drawButton();
    if (on) requestAnimationFrame(tick);
  }
  intro.addEventListener("click", (e) => {
    const step = e.target.closest("[data-clip]");
    if (step) { used = true; t = clips[step.dataset.clip].at + 0.01; render(); play(true); }
    else if (e.target.closest("[data-clip-play], .sv-screen")) { used = true; play(!playing); }
  });
  // larger view: the player covers the window, Escape brings it back
  function size(on) {
    player.classList.toggle("is-big", on);
    document.documentElement.classList.toggle("sv-big-open", on);
    sizeButton.setAttribute("aria-label", on ? "Exit large view" : "Enlarge");
    sizeButton.title = on ? "Exit large view" : "Enlarge";
    sizeButton.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${on ? "M20 9.500h-5.500V4M4 14.500h5.500V20" : "M14.500 4H20v5.500M9.500 20H4v-5.500"}"/><path opacity="0.5" d="${on ? "m14.500 9.500 6-6M9.500 14.500l-6 6" : "m20 4-6.500 6.500M4 20l6.500-6.500"}"/></svg>`;
  }
  sizeButton.addEventListener("click", () => size(!player.classList.contains("is-big")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && player.classList.contains("is-big")) { size(false); sizeButton.focus(); } });
  size(false);
  seek.addEventListener("input", () => { used = true; t = +seek.value; render(); drawButton(); });
  new ResizeObserver(([e]) => {
    const w = e.contentRect.width;
    if (!w) return;
    const narrow = w < 560, width = narrow ? 400 : 760, height = narrow ? 520 : 470;
    stage.classList.toggle("is-narrow", narrow);
    for (const e of $$("[data-shot]")) {
      const src = `images/clip/en/${e.dataset.shot}-${narrow ? "n" : "w"}.webp`;
      if (e.getAttribute("src") !== src) e.src = src;
    }
    scale = w / width;
    Object.assign(stage.style, { width: `${width}px`, height: `${height}px`, transform: `scale(${scale})` });
    e.target.style.height = `${height * scale}px`;
    render();
  }).observe($(".sv-screen"));
  // starts by itself when it is on the screen, and stops when it leaves
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) play(false); else if (!used && !calm && t < TOTAL) play(true); }, { threshold: 0.5 }).observe($(".sv-screen"));

  /* ---------- Locked or open ---------- */
  function lock() {
    const locked = !has(service);
    page.classList.toggle("is-locked", locked);
    if (locked) {
      $("[data-sv-cta]").textContent = cta(service);
      if (!intro.isConnected) page.before(intro);
      drawButton();
    } else { play(false); size(false); intro.remove(); }
  }
  document.addEventListener("plan:changed", lock);
  lock();
})();
