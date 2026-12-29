/* Services by plan: what each plan opens, the three proposal buttons of a tender, the upgrade pop-up and the proposal pages shown in the clips.
   Styles: css/services.css. The page of a service outside the plan is drawn by js/service-intro.js.

   Backend
   - Print the customer's plan on <body data-plan="none | alerts | smart | full">  ("none" = signed in, no subscription).
   - Print what is left on <body data-writer-left="60" data-team-left="4" data-team-total="5">.
   - <proposal-ways data-request="#modalId"></proposal-ways> goes inside the element that has data-tender
     (see js/tender-request.js). Its buttons open that request pop-up.
     It is a box with a row for each way, on the tender cards and on the tender details pages. */
(function () {
  "use strict";
  const RANK = { none: 0, alerts: 1, smart: 2, full: 3 };
  const PLANS = {
    alerts: { name: "Notifications Plan", from: "125", link: "upgrade-ltr.html?package=notif" },
    smart: { name: "Trsyat Smart Plan", from: "708", yearly: "8,490", link: "upgrade-ltr.html?package=smart" },
    full: { name: "Trsyat Comprehensive Plan", from: "", link: "upgrade-ltr.html?package=shamel" }
  };
    // from: the price for each month of the yearly subscription; yearly: its one payment
  // the plan that sells each service
  const SERVICES = { nominated: "alerts", manage: "alerts", results: "smart", writer: "smart", team: "full" };
  // the services each plan opens. The smart writer is in the smart plan only; the comprehensive plan does not include it
  const OPENS = { none: [], alerts: ["nominated", "manage"], smart: ["nominated", "manage", "results", "writer"], full: ["nominated", "manage", "results", "team"] };
  const current = () => {
    const plan = document.body.dataset.plan || document.querySelector(".customer-dashboard[data-plan]")?.dataset.plan;
    return plan in RANK ? plan : "full";
  };
  const has = (service) => OPENS[current()].includes(service);
  // the button that leads to the plan of a locked service: moving from the comprehensive plan to the smart one is not an upgrade
  const cta = (service) => (current() === "none" ? "Subscribe" : RANK[current()] > RANK[SERVICES[service]] ? "View the Trsyat Smart Plan" : "Upgrade plan");
  const price = (plan, yearly = false) => (PLANS[plan].from ? `From <bdi class="ff-inter">⃁ ${PLANS[plan].from}</bdi> per month${yearly && PLANS[plan].yearly ? ` with the yearly subscription, in one payment of <bdi class="ff-inter">⃁ ${PLANS[plan].yearly}</bdi>.` : ""}` : "Priced to suit your establishment’s needs");

  /* ---------- Icons ---------- */
  const line = (paths, size = 22, box = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="${box === 24 ? 1.6 : 1.4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
  const ICON = {
    writer: (s) => line('<path d="M8.333 3.333 9.421 6.272c.229.618.344.927.562 1.145.218.219.527.334 1.146.563l3.038 1.187-3.038 1.12c-.619.23-.928.345-1.146.563-.218.218-.333.527-.562 1.146L8.333 15l-1.087-3.004c-.229-.619-.344-.928-.563-1.146-.218-.218-.527-.333-1.146-.563L2.5 9.167 5.537 7.98c.619-.229.928-.344 1.146-.563.219-.218.334-.527.563-1.145L8.333 3.333Z"/><path opacity=".5" d="M15 1.667V5M16.667 3.333h-3.334M15.833 13.333v3.334M17.5 15h-3.333"/>', s, 20),
    team: (s) => line('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.6-3.500 3.200-5.500 6.500-5.500s5.900 2 6.500 5.500"/><path opacity=".5" d="M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c1.900.8 3.100 2.500 3.500 5"/>', s),
    lock: (s) => line('<rect x="4.500" y="10.500" width="15" height="10" rx="3"/><path opacity=".5" d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', s),
    go: (s) => line('<path d="m9.500 6 6 6-6 6"/>', s),
    play: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.500v13l10.500-6.500L8 5.500Z"/></svg>`,
    // same as the upgrade button in the top bar
    upgrade: (s) => `<svg aria-hidden="true" focusable="false" width="${s}" height="${s}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g opacity=".4"><path d="M15.833 13.333V5.417c0-.917-.75-1.667-1.666-1.667h-3.75M12.500 1.667 10 3.750l2.500 2.083M4.167 7.500v5.833"/></g><circle cx="4.375" cy="4.375" r="2.708"/><circle cx="4.167" cy="15.833" r="2.500"/><circle cx="15.833" cy="15.833" r="2.500"/></svg>`,
    // same check as the plan features in upgrade-ltr.html
    check: '<svg class="sv-check" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.12"/><path d="M7.750 12l2.830 2.830 5.670-5.660" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---------- Sample proposals ----------
     Whole pages of real Trsyat proposals, in images/proposals: <service>-<document>-<page number>.webp (1600 x 1131).
     The smart writer and the Trsyat team each show their own proposals. Blur every name, logo, tender detail and total
     in the picture itself before it is saved there. n: the page number in its footer; a letter after it keeps two proposals apart. */
  const TENDER = "Maintenance and operation of alarm and firefighting systems";
  const DOCS = {
    writer: {
      tech: { name: "Technical proposal", pages: [
        { n: 19, name: "Detailed Gantt chart" },
        { n: 1, name: "Proposal cover" },
        { n: 9, name: "Executive summary" },
        { n: 18, name: "Implementation schedule" },
        { n: 11, name: "Work methodology" },
        { n: 13, name: "Work breakdown structure" },
        { n: 25, name: "Compliance matrix for the tender requirements" },
        { n: 24, name: "Daily schedule" },
        { n: 87, name: "Risk management plan" },
        { n: 16, name: "Compatibility and integration" },
        { n: 88, name: "Risk register" },
        { n: 4, name: "Evaluation criteria matrix" },
        { n: 113, name: "Quality management plan" },
        { n: 89, name: "Penalty risk matrix" },
        { n: 3, name: "Table of contents" },
        { n: 110, name: "Communication plan" },
        { n: "89b", name: "Compliance controls" },
        { n: "3b", name: "Contents" }
      ] },
      fin: { name: "Financial proposal", pages: [
        { n: 6, name: "Bill of quantities and prices" },
        { n: 5, name: "Price submission letter" }
      ] }
    },
    team: {
      tech: { name: "Technical proposal", pages: [
        { n: 45, name: "Detailed schedule" },
        { n: 3, name: "Table of contents" },
        { n: 4, name: "Technical proposal letter" },
        { n: 17, name: "Work breakdown structure" },
        { n: 49, name: "Planned progress curve" },
        { n: 10, name: "Exterior facades" },
        { n: 24, name: "Probability and impact matrix" },
        { n: 44, name: "Phases and milestones" },
        { n: 15, name: "Project management framework" },
        { n: 7, name: "Our services and strengths" },
        { n: 22, name: "Responsibility matrix (RACI)" },
        { n: 27, name: "Execution methodology" },
        { n: 39, name: "Quality control" },
        { n: 5, name: "Compliance matrix" }
      ] },
      fin: { name: "Financial proposal", pages: [
        { n: 1, name: "Financial proposal cover" },
        { n: 4, name: "Financial proposal letter" },
        { n: 32, name: "Bill of quantities and prices" }
      ] }
    }
  };
  function paper(kind, doc, i) {
    const d = DOCS[kind][doc], p = d.pages[i];
    return `<div class="pd"><img src="images/proposals/${kind}-${doc}-${p.n}.webp" width="1600" height="1131" alt="${d.name}: ${p.name}"></div>`;
  }

  /* ---------- Pop-ups ---------- */
  function modal(id, size) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.className = "modal fade";
      el.id = id;
      el.tabIndex = -1;
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("aria-labelledby", `${id}Title`);
      el.innerHTML = `<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable ${size}"><div class="modal-content"></div></div>`;
      document.body.append(el);
    }
    return el;
  }
  const head = (id, title) => `<div class="modal-header brd-btm"><h6 class="modal-title" id="${id}Title">${title}</h6><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>`;
  const tabs = (items, on, attr) => `<div class="modal-nav-tabs sv-tabs">${items.map(([k, n]) => `<button type="button" class="w-100${k === on ? " active" : ""}" aria-pressed="${k === on}" ${attr}="${k}">${n}</button>`).join("")}</div>`;
  /** Opens a pop-up after the open one has closed. */
  function open(el) {
    const now = document.querySelector(".modal.show");
    const show = () => bootstrap.Modal.getOrCreateInstance(el).show();
    if (!now || now === el) return show();
    now.addEventListener("hidden.bs.modal", show, { once: true });
    bootstrap.Modal.getInstance(now).hide();
  }

  const WAYS = {
    writer: { name: "Prepare the proposal with the Smart Proposal Generator", tab: "With the Smart Proposal Generator", page: "smart-proposal-generator-ltr.html",
      text: "Prepare your proposal yourself with Trsyat’s smart tools.",
      points: ["Technical and financial proposals in PDF", "Based on the tender documents and your establishment’s details", "Ask for changes in the chat and receive an updated version", "See past tender results and prices"] },
    team: { name: "Tender Management by the Trsyat Team", tab: "By the Trsyat team", page: "proposals-consultations-ltr.html",
      text: "A specialized team prepares your technical and financial proposals and gives you consultations.",
      points: ["Technical and financial proposals prepared and checked by the team", "Proposal checked against the tender requirements", "A chat and a meeting with the specialist", "Consultation before buying the tender documents"],
      note: "To send a new request, at least 72 hours must be left before the tender closes." }
  };
  let asked = {};
  function upgrade(kind, tender = asked.tender) {
    asked = { kind, tender };
    const el = modal("serviceUpgradeModal", ""), w = WAYS[kind], plan = PLANS[SERVICES[kind]];
    const days = tender?.deadline ? Math.ceil((new Date(tender.deadline) - Date.now()) / 864e5) : 0;
    el.querySelector(".modal-content").innerHTML = `${head(el.id, "Prepare the proposal")}

      <div class="modal-body">
        ${tender?.title ? `<div class="sv-tender"><b>${esc(tender.title)}</b><span>${esc(tender.agency)}${days > 0 ? ` <i></i> ${days} ${days === 1 ? "day" : "days"} left` : ""}</span></div>` : ""}
        ${has("writer") || has("team") ? "" : tabs(Object.entries(WAYS).map(([k, x]) => [k, x.tab]), kind, "data-sv-way")}
        <div class="sv-offer">
          <div class="sv-offer-head"><span class="sv-mark">${ICON[kind](24)}</span><div><h3>${w.name}</h3><p>${plan.name} <i></i> ${price(SERVICES[kind])}</p></div></div>
          <p class="sv-offer-text">${w.text}</p>
          <ul class="sv-points">${w.points.map((p) => `<li>${ICON.check}<span>${p}</span></li>`).join("")}</ul>
          ${w.note ? `<p class="sv-offer-note">${w.note}</p>` : ""}
        </div>
      </div>
      <div class="modal-footer gap-3 flex-nowrap"><a class="t-btn t-btn--upgrade t-btn--block" href="${plan.link}">${ICON.upgrade(20)}${cta(kind)}</a><a class="t-btn t-btn--secondary t-btn--block" href="${w.page}">${ICON.play(18)}See how it works</a></div>`;
    if (!el.classList.contains("show")) open(el);
  }

  /* ---------- Proposal buttons on a tender ---------- */
  const tenderOf = (el) => { try { return JSON.parse(el.closest("[data-tender]").dataset.tender); } catch { return {}; } };
  class ProposalWays extends HTMLElement {
    connectedCallback() {
      this.draw();
      this.redraw = () => this.draw();
      document.addEventListener("plan:changed", this.redraw);
    }
    disconnectedCallback() { document.removeEventListener("plan:changed", this.redraw); }
    // one box with a row for each way. The way that the plan opens comes first, and a locked one opens the upgrade pop-up
    draw() {
      const { writerLeft, teamLeft, teamTotal } = document.body.dataset;
      const NAME = { writer: "Prepare it with the Smart Proposal Generator", team: "Have the Trsyat team prepare it" };
      const note = (kind) => {
        if (!has(kind)) return `Available in the ${PLANS[SERVICES[kind]].name}`;
        const left = kind === "writer" ? writerLeft : teamLeft, total = teamTotal;
        if (!left || (kind === "team" && !total)) return "In your plan";
        return kind === "writer" ? `Balance left: ${left}%` : `Requests left: ${left} of ${total}`;
      };
      const inside = (kind, end) => `<span class="pw-icon">${ICON[kind](22)}</span><span class="pw-text"><b>${NAME[kind]}</b><small>${note(kind)}</small></span>${end}`;
      const row = (kind) => {
        if (!has(kind)) return `<button type="button" class="pw-row is-locked" data-sv-up="${kind}">${inside(kind, `<span class="pw-end">${ICON.lock(20)}</span><span class="visually-hidden">Not in your current plan</span>`)}</button>`;
        if (kind === "writer") return `<a class="pw-row" href="${WAYS.writer.page}?start=government" data-sv-write>${inside(kind, `<span class="pw-end">${ICON.go(20)}</span>`)}</a>`;
        const ask = (type, look, text) => `<button type="button" class="t-btn t-btn--sm ${look}" data-bs-toggle="modal" data-bs-target="${this.dataset.request}" data-proposal-type="${type}">${text}</button>`;
        return `<div class="pw-team"><div class="pw-row is-team">${inside(kind, "")}</div><div class="pw-actions">${ask("proposal", "t-btn--strong", "Request a proposal")}${ask("consultation", "t-btn--secondary", "Request a consultation")}</div></div>`;
      };
      const kinds = has("team") ? ["team", "writer"] : ["writer", "team"];
      this.innerHTML = `<p class="pw-title">Prepare the proposal</p><div class="pw-box">${kinds.map(row).join("")}</div>`;
    }
  }
  customElements.define("proposal-ways", ProposalWays);

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sv-up], [data-sv-way], [data-sv-write]");
    if (!b) return;
    const d = b.dataset;
    if (d.svUp) upgrade(d.svUp, tenderOf(b));
    else if (d.svWay) upgrade(d.svWay);
    else if ("svWrite" in d) { // the generator opens with this tender filled in
      const t = tenderOf(b);
      const url = `${WAYS.writer.page}?${new URLSearchParams({ start: "government", referenceNumber: t.reference || "", tenderName: t.title || "" })}`;
      if (e.ctrlKey || e.metaKey || e.shiftKey) { b.href = url; return; } // a new tab needs no loading screen
      e.preventDefault();
      moving(t);
      setTimeout(() => { location.href = url; }, 1600);
    }
  });

  /* ---------- Loading screen on the way to the smart writer ---------- */
  function moving(tender) {
    if (document.querySelector(".sv-moving")) return;
    const el = document.createElement("div");
    el.className = "sv-moving";
    el.setAttribute("role", "status");
    document.body.append(el);
    el.innerHTML = `<div class="sv-moving-box">
        <span class="sv-moving-page"><svg width="72" height="84" viewBox="0 0 72 84" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path class="is-sheet" d="M12 2h34l24 24v46a10 10 0 0 1-10 10H12A10 10 0 0 1 2 72V12A10 10 0 0 1 12 2Z"/><path class="is-sheet" d="M46 2v14a10 10 0 0 0 10 10h14"/><path class="is-line" pathLength="1" d="M56 40H16"/><path class="is-line" pathLength="1" d="M56 52H16"/><path class="is-line" pathLength="1" d="M56 64H32"/></svg><i>${ICON.writer(22)}</i></span>
        <h2>Taking you to the Smart Proposal Generator</h2>
        <p>We are filling in the tender details so you can start right away.</p>
        ${tender.title ? `<b>${esc(tender.title)}</b>` : ""}
        <span class="sv-moving-bar" aria-hidden="true"><i></i></span>
      </div>`;
  }
  // coming back with the browser's back button must not show the loading screen again
  window.addEventListener("pageshow", (e) => { if (e.persisted) document.querySelector(".sv-moving")?.remove(); });

  window.TrsyatPlan = { current, has, cta, PLANS, SERVICES, price };
  window.TrsyatServices = { ICON, DOCS, paper, upgrade, TENDER };
})();
