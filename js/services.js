/* Services by plan: what each plan opens, the "إعداد العرض" part of a tender, the upgrade pop-up and the sample proposal.
   Styles: css/services.css. The page of a service outside the plan is drawn by js/service-intro.js.

   Backend
   - Print the customer's plan on <body data-plan="none | alerts | smart | full">  ("none" = signed in, no subscription).
   - Print what is left on <body data-writer-left="60" data-team-left="4" data-team-total="5">.
   - <proposal-ways data-request="#modalId"></proposal-ways> goes inside the element that has data-tender
     (see js/tender-request.js). Its buttons open that request pop-up. */
(function () {
  "use strict";
  const RANK = { none: 0, alerts: 1, smart: 2, full: 3 };
  const PLANS = {
    alerts: { name: "باقة الإشعارات", from: "125", link: "upgrade.html?package=notif" },
    smart: { name: "باقة ترسيات الذكية", from: "708", link: "upgrade.html?package=smart" },
    full: { name: "باقة ترسيات الشاملة", from: "", link: "upgrade.html?package=shamel" }
  };
  // the plan that opens each service; a higher plan opens it too
  const SERVICES = { nominated: "alerts", manage: "alerts", results: "smart", writer: "smart", team: "full" };
  const current = () => {
    const plan = document.body.dataset.plan || document.querySelector(".customer-dashboard[data-plan]")?.dataset.plan;
    return plan in RANK ? plan : "full";
  };
  const has = (service) => RANK[current()] >= RANK[SERVICES[service]];
  const price = (plan) => (PLANS[plan].from ? `تبدأ من <bdi class="ff-inter">${PLANS[plan].from}</bdi> ريال شهريًا` : "السعر حسب احتياج شركتك");

  /* ---------- Icons ---------- */
  const line = (paths, size = 22, box = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="${box === 24 ? 1.6 : 1.4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
  const ICON = {
    writer: (s) => line('<path d="M8.333 3.333 9.421 6.272c.229.618.344.927.562 1.145.218.219.527.334 1.146.563l3.038 1.187-3.038 1.12c-.619.23-.928.345-1.146.563-.218.218-.333.527-.562 1.146L8.333 15l-1.087-3.004c-.229-.619-.344-.928-.563-1.146-.218-.218-.527-.333-1.146-.563L2.5 9.167 5.537 7.98c.619-.229.928-.344 1.146-.563.219-.218.334-.527.563-1.145L8.333 3.333Z"/><path opacity=".5" d="M15 1.667V5M16.667 3.333h-3.334M15.833 13.333v3.334M17.5 15h-3.333"/>', s, 20),
    team: (s) => line('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.6-3.500 3.200-5.500 6.500-5.500s5.900 2 6.500 5.500"/><path opacity=".5" d="M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c1.900.8 3.100 2.500 3.500 5"/>', s),
    lock: (s) => line('<rect x="4.500" y="10.500" width="15" height="10" rx="3"/><path opacity=".5" d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', s),
    go: (s) => line('<path d="m14.500 6-6 6 6 6"/>', s),
    play: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.500v13l10.500-6.500L8 5.500Z"/></svg>`,
    // same as the upgrade button in the top bar
    upgrade: (s) => `<svg aria-hidden="true" focusable="false" width="${s}" height="${s}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g opacity=".4"><path d="M15.833 13.333V5.417c0-.917-.75-1.667-1.666-1.667h-3.75M12.500 1.667 10 3.750l2.500 2.083M4.167 7.500v5.833"/></g><circle cx="4.375" cy="4.375" r="2.708"/><circle cx="4.167" cy="15.833" r="2.500"/><circle cx="15.833" cy="15.833" r="2.500"/></svg>`,
    // same check as the plan features in upgrade.html
    check: '<svg class="sv-check" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.12"/><path d="M7.750 12l2.830 2.830 5.670-5.660" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---------- Sample proposal: SAMPLE CONTENT until the real copy is ready ----------
     Sizes are in em, so the same page works as a small picture and in the viewer. */
  const TENDER = "صيانة وتشغيل أنظمة الإنذار ومكافحة الحريق";
  const ITEMS = [["صيانة أنظمة الإنذار", 12, 8500], ["صيانة أنظمة مكافحة الحريق", 12, 6200], ["قطع غيار ومواد استهلاكية", 1, 18000]];
  const num = (n) => n.toLocaleString("en-US"), sum = ITEMS.reduce((a, [, q, p]) => a + q * p, 0);
  const table = (head, rows, foot = "") => `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>${foot}</table>`;
  const cover = (name) => ({ cover: true, html: `<span class="pd-kind">${name}</span><h4>${TENDER}</h4><dl><div><dt>الجهة</dt><dd>وزارة الصحة</dd></div><div><dt>الرقم المرجعي</dt><dd>261239005230</dd></div><div><dt>مقدم العرض</dt><dd>شركة المثال للصيانة</dd></div></dl>` });
  const DOCS = {
    tech: { name: "العرض الفني", pages: [
      cover("العرض الفني"),
      { html: `<h4>فهم نطاق العمل</h4><p>يشمل النطاق صيانة أنظمة الإنذار ومكافحة الحريق وتشغيلها في مواقع الجهة، والاستجابة للأعطال، وتوفير قطع الغيار الأصلية.</p><h4>منهجية التنفيذ</h4><ol><li><b>زيارة وقائية شهرية</b>فحص اللوحات والكواشف والمضخات في كل موقع.</li><li><b>استجابة للأعطال</b>تسجيل البلاغ ومتابعته حتى إغلاقه.</li><li><b>تقرير بعد كل زيارة</b>حالة الأنظمة والتوصيات بالصور.</li></ol>` },
      { html: `<h4>خطة التنفيذ</h4><div class="pd-plan">${[["استلام المواقع والحصر", 0, 15], ["الصيانة الوقائية الشهرية", 12, 88], ["تدريب مشغلي الجهة", 22, 18], ["التقارير الدورية", 25, 75], ["التسليم النهائي", 88, 12]].map(([n, a, w]) => `<div><span>${n}</span><i><u style="inset-inline-start:${a}%;width:${w}%"></u></i></div>`).join("")}</div><p class="pd-note">مدة العقد 12 شهرًا</p><h4>مؤشرات الأداء</h4>${table(["المؤشر", "المستهدف"], [["تنفيذ الزيارات في موعدها", "100%"], ["زمن الاستجابة للبلاغ الطارئ", "4 ساعات"], ["جاهزية الأنظمة", "99%"]])}` },
      { html: `<h4>فريق العمل</h4>${table(["الاسم", "المسمى", "الخبرة"], [["م. خالد العمري", "مهندس سلامة", "8 سنوات"], ["سعد الحربي", "فني أنظمة إنذار", "5 سنوات"], ["ماجد الزهراني", "فني مضخات", "6 سنوات"]])}<h4>الخبرات السابقة</h4>${table(["المشروع", "القيمة"], [["صيانة أنظمة إنذار مستشفى", "850,000 ريال"], ["تشغيل أنظمة مكافحة الحريق لمجمع إداري", "620,000 ريال"]])}` },
      { html: `<h4>مطابقة اشتراطات الكراسة</h4>${table(["الاشتراط", "الحالة", "الصفحة"], [["عقدان سابقان مشابهان", "<em>مستوفى</em>", "4"], ["مهندس سلامة ضمن الفريق", "<em>مستوفى</em>", "4"], ["خطة صيانة شهرية", "<em>مستوفى</em>", "3"], ["تقارير دورية", "<em>مستوفى</em>", "2"], ["زمن استجابة لا يتجاوز 6 ساعات", "<em>مستوفى</em>", "3"]])}` }
    ] },
    fin: { name: "العرض المالي", pages: [
      cover("العرض المالي"),
      { html: `<h4>جدول الكميات والأسعار</h4>${table(["البند", "الكمية", "سعر الوحدة", "الإجمالي"], ITEMS.map(([n, q, p]) => [n, q, num(p), num(q * p)]), `<tfoot><tr><td colspan="3">المجموع</td><td>${num(sum)}</td></tr><tr><td colspan="3">ضريبة القيمة المضافة 15%</td><td>${num(sum * 0.15)}</td></tr><tr class="is-total"><td colspan="3">الإجمالي بالريال</td><td>${num(sum * 1.15)}</td></tr></tfoot>`)}<h4>شروط العرض</h4><ul><li>الأسعار شاملة قطع الغيار المذكورة.</li><li>مدة سريان العرض 90 يومًا.</li><li>الدفع حسب شروط المنافسة.</li></ul>` }
    ] }
  };
  function paper(doc, i) {
    const p = DOCS[doc].pages[i];
    return `<div class="pd"><div class="pd-page${p.cover ? " is-cover" : ""} is-${doc}">${p.cover ? "" : `<div class="pd-top"><span>شركة المثال للصيانة</span><span>${DOCS[doc].name}</span></div>`}<div class="pd-body">${p.html}</div>${p.cover ? "" : `<div class="pd-end"><span>${TENDER}</span><span>${i + 1}</span></div>`}</div></div>`;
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
  const head = (id, title) => `<div class="modal-header brd-btm"><h6 class="modal-title" id="${id}Title">${title}</h6><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="إغلاق"></button></div>`;
  const tabs = (items, on, attr) => `<div class="modal-nav-tabs sv-tabs">${items.map(([k, n]) => `<button type="button" class="w-100${k === on ? " active" : ""}" aria-pressed="${k === on}" ${attr}="${k}">${n}</button>`).join("")}</div>`;
  /** Opens a pop-up after the open one has closed. */
  function open(el) {
    const now = document.querySelector(".modal.show");
    const show = () => bootstrap.Modal.getOrCreateInstance(el).show();
    if (!now || now === el) return show();
    now.addEventListener("hidden.bs.modal", show, { once: true });
    bootstrap.Modal.getInstance(now).hide();
  }

  function sample(doc = "tech", i = 0) {
    const el = modal("sampleProposalModal", "modal-lg"), pages = DOCS[doc].pages;
    el.querySelector(".modal-content").innerHTML = `${head(el.id, "نموذج من العرض")}
      <div class="modal-body sv-sample">${tabs([["tech", "العرض الفني"], ["fin", "العرض المالي"]], doc, "data-sv-doc")}<div class="sv-sheet">${paper(doc, i)}</div></div>
      <div class="modal-footer sv-pager"><button type="button" class="t-btn t-btn--secondary t-btn--sm" data-sv-page="${i - 1}" ${i ? "" : "disabled"}>السابقة</button><span role="status">صفحة ${i + 1} من ${pages.length}</span><button type="button" class="t-btn t-btn--secondary t-btn--sm" data-sv-page="${i + 1}" ${i < pages.length - 1 ? "" : "disabled"}>التالية</button></div>`;
    Object.assign(el.dataset, { doc, page: i });
    if (!el.classList.contains("show")) open(el);
  }

  const WAYS = {
    writer: { name: "إنشاء العرض بالكاتب الذكي", tab: "بالكاتب الذكي", page: "smart-proposal-generator.html",
      text: "تنشئ عرضك بنفسك في محادثة، وتعدّله متى أردت.",
      points: ["عرض فني وعرض مالي بصيغة PDF", "يُبنى من كراسة المنافسة وبيانات شركتك", "تطلب أي تعديل في المحادثة", "تطّلع على نتائج المنافسات السابقة وأسعارها"] },
    team: { name: "إنشاء العرض بواسطة فريق ترسيات", tab: "بواسطة فريق ترسيات", page: "proposals-consultations.html",
      text: "ترسل المناقصة، ومختصو ترسيات ينشئون عرضك ويتابعون معك حتى التسليم.",
      points: ["عرض فني وعرض مالي يعدّهما الفريق ويدققهما", "مطابقة العرض مع اشتراطات الكراسة", "محادثة واجتماع مع المختص", "استشارة قبل شراء الكراسة"],
      note: "يحتاج الفريق 72 ساعة على الأقل قبل موعد التقديم." }
  };
  let asked = {};
  function upgrade(kind, tender = asked.tender) {
    asked = { kind, tender };
    const el = modal("serviceUpgradeModal", ""), w = WAYS[kind], plan = PLANS[SERVICES[kind]];
    const days = tender?.deadline ? Math.ceil((new Date(tender.deadline) - Date.now()) / 864e5) : 0;
    el.querySelector(".modal-content").innerHTML = `${head(el.id, "إعداد العرض")}
      <div class="modal-body">
        ${tender?.title ? `<div class="sv-tender"><b>${esc(tender.title)}</b><span>${esc(tender.agency)}${days > 0 ? ` <i></i> متبقٍّ ${days} ${days > 10 ? "يومًا" : "أيام"}` : ""}</span></div>` : ""}
        ${has("writer") ? "" : tabs(Object.entries(WAYS).map(([k, x]) => [k, x.tab]), kind, "data-sv-way")}
        <div class="sv-offer">
          <div class="sv-offer-head"><span class="sv-mark">${ICON[kind](24)}</span><div><h3>${w.name}</h3><p>${plan.name} <i></i> ${price(SERVICES[kind])}</p></div></div>
          <p class="sv-offer-text">${w.text}</p>
          <ul class="sv-points">${w.points.map((p) => `<li>${ICON.check}<span>${p}</span></li>`).join("")}</ul>
          <button type="button" class="sv-peek" data-sv-sample><span class="sv-peek-docs">${paper("fin", 1)}${paper("tech", 0)}</span><span><b>نموذج من العرض</b><small>تصفّح العرض الفني والعرض المالي</small></span>${ICON.go(20)}</button>
          ${w.note ? `<p class="sv-offer-note">${w.note}</p>` : ""}
        </div>
      </div>
      <div class="modal-footer gap-3 flex-nowrap"><a class="t-btn t-btn--upgrade t-btn--block" href="${plan.link}">${ICON.upgrade(20)}${current() === "none" ? "اشترك في الباقة" : "ترقية الباقة"}</a><a class="t-btn t-btn--secondary t-btn--block" href="${w.page}">${ICON.play(18)}شاهد كيف تعمل</a></div>`;
    if (!el.classList.contains("show")) open(el);
  }

  /* ---------- "إعداد العرض" on a tender ---------- */
  const tenderOf = (el) => { try { return JSON.parse(el.closest("[data-tender]").dataset.tender); } catch { return {}; } };
  const row = (kind, note, rest) => `<span class="sv-mark">${ICON[kind](22)}</span><span class="pw-text"><b>${WAYS[kind].name}</b><small>${note}</small></span>${rest}`;
  class ProposalWays extends HTMLElement {
    connectedCallback() {
      this.draw();
      this.redraw = () => this.draw();
      document.addEventListener("plan:changed", this.redraw);
    }
    disconnectedCallback() { document.removeEventListener("plan:changed", this.redraw); }
    draw() {
      const b = document.body.dataset, ask = (type) => `data-bs-toggle="modal" data-bs-target="${this.dataset.request}" data-proposal-type="${type}"`;
      const locked = (kind) => `<button type="button" class="pw-row is-locked" data-sv-up="${kind}">${row(kind, `ضمن ${PLANS[SERVICES[kind]].name}`, `${ICON.lock(20)}<span class="visually-hidden">خارج باقتك الحالية</span>`)}</button>`;
      const writer = has("writer") ? `<a class="pw-row" href="${WAYS.writer.page}?start=government" data-sv-write>${row("writer", has("team") ? "ضمن باقتك" : `متبقٍّ <bdi>${b.writerLeft || 60}%</bdi> من رصيدك`, ICON.go(20))}</a>` : locked("writer");
      const team = has("team") ? `<div class="pw-row is-open">${row("team", `متبقٍّ ${b.teamLeft || 4} من ${b.teamTotal || 5} عروض`, "")}<span class="pw-actions"><button type="button" class="t-btn t-btn--strong t-btn--sm" ${ask("proposal")}>اطلب العرض</button><button type="button" class="t-btn t-btn--secondary t-btn--sm" ${ask("consultation")}>اطلب استشارة</button></span></div>` : locked("team");
      this.innerHTML = `<p class="pw-title">إعداد العرض</p><div class="pw-list">${has("team") ? team + writer : writer + team}</div>`;
    }
  }
  customElements.define("proposal-ways", ProposalWays);

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sv-up], [data-sv-way], [data-sv-write], [data-sv-sample], [data-sv-doc], [data-sv-page]");
    if (!b) return;
    const d = b.dataset;
    if (d.svUp) upgrade(d.svUp, tenderOf(b));
    else if (d.svWay) upgrade(d.svWay);
    else if ("svWrite" in d) { // the generator opens with this tender filled in
      const t = tenderOf(b);
      e.preventDefault();
      location.href = `${WAYS.writer.page}?${new URLSearchParams({ start: "government", referenceNumber: t.reference || "", tenderName: t.title || "" })}`;
    } else if ("svSample" in d) sample();
    else if (d.svDoc) sample(d.svDoc);
    else {
      const el = document.getElementById("sampleProposalModal"), to = Number(d.svPage), next = to > Number(el.dataset.page) ? 1 : -1;
      sample(el.dataset.doc, to);
      (el.querySelector(`[data-sv-page="${to + next}"]:not(:disabled)`) || el.querySelector("[data-sv-page]:not(:disabled)")).focus();
    }
  });

  window.TrsyatPlan = { current, has, PLANS, SERVICES, price };
  window.TrsyatServices = { ICON, DOCS, paper, sample, upgrade, TENDER };
})();
