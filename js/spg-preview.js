/* =====================================================================
   spg-preview.js — FRONTEND PREVIEW ONLY. Remove this file and its <script> tag in production.
   Without a backend, it lets you walk the whole Smart Proposal Generator flow locally:
   - the "جارٍ إعداد عرضك" screen moves on to the ready workspace after 4 seconds
     (the backend calls TrsyatSPG.showReady() when the proposal is really ready);
   - #ready in the address opens the ready workspace directly;
   - a "حالات الرصيد في النموذج" bar under the page opens each balance state;
   - the chat answers with sample text, and activating the additional balance succeeds after a second.
   ===================================================================== */
(function () {
  var style = document.createElement("style");
  style.textContent = '.pv-states{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;border:1px dashed #d9dde2;border-radius:14px;padding:12px 16px;margin-top:16px;background:transparent} .pv-states-label{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:#0c2030;white-space:nowrap} .pv-states-list{display:flex;flex-wrap:wrap;gap:8px} .pv-states button{border:1px solid #e3e6ea;background:#f1f3f4;border-radius:999px;padding:7px 16px;font:inherit;font-size:14px;color:#6b7785;line-height:1.4} .pv-states button:hover{color:#0c2030} .pv-states button[aria-pressed="true"]{background:#fff;color:#0c2030;border-color:#d9dde2}';
  document.head.appendChild(style);
})();
  /* Preview-site only (not in the project): the backend normally calls TrsyatSPG.showReady().
     Here, the generating screen moves on after 4 seconds, and #ready opens the ready screen directly. */
  (function () {
    // Wait until the generator script has set up window.TrsyatSPG, then watch for the generating screen.
    var shownAt = 0;
    var timer = setInterval(function () {
      var spg = window.TrsyatSPG, gen = document.getElementById("spgViewGenerating");
      if (!spg || !spg.showReady || !gen) return;
      if (location.hash === "#ready" && !shownAt) { shownAt = -1; spg.showReady(); }
      var visible = !gen.classList.contains("d-none");
      if (!visible) { if (shownAt > 0) shownAt = 0; return; }
      if (!shownAt || shownAt < 0) shownAt = Date.now();
      else if (Date.now() - shownAt > 4000) {
        shownAt = 0;
        document.dispatchEvent(new CustomEvent("spg-preview:done")); // opens the new project below
        if (!gen.classList.contains("d-none")) spg.showReady();
      }
    }, 250);
    window.addEventListener("hashchange", function () {
      if (location.hash === "#ready" && window.TrsyatSPG) window.TrsyatSPG.showReady();
    });
  })();
  /* Preview-site only: show balance states without a backend.
     #limit  #limit-plan  #topped-up  #extra-active  #extra-none */
  (function () {
    function apply() {
      var t = window.TrsyatSPG && window.TrsyatSPG.tokens; if (!t) return;
      var h = location.hash;
      if (h === "#limit") t.showLimit("daily", { plan: "monthly", hasExtra: true });
      else if (h === "#limit-plan") t.showLimit("plan", { plan: "monthly", hasExtra: false });
      else if (h === "#topped-up") t.showPurchased();
      else if (h === "#extra-active") { t.setExtraState("active"); t.setSource("extra"); }
      else if (h === "#extra-none") { t.setExtraState("none"); t.setSource("plan"); }
    }
    window.addEventListener("load", function () { setTimeout(apply, 50); });
    window.addEventListener("hashchange", apply);
  })();
  /* Preview-site only: model states for the usage balance (the backend does this in the real dashboard). */
  (function () {
    function build() {
      var t = window.TrsyatSPG && window.TrsyatSPG.tokens, bar = document.getElementById("tknBar");
      if (!t || !bar) return;
      var ar = document.documentElement.dir === "rtl";
      var normal = function(){ t.setExtra({ left: 80 }); t.setSource("plan"); t.setExtraState("available"); };
      var none = function(){ t.setSource("plan"); t.setExtraState("none"); };
      var items = ar ? [
        ["الوضع الطبيعي", normal, true],
        ["لا يوجد رصيد إضافي", none, true],
        ["العمل على الرصيد الإضافي", function(){ t.setExtraState("active"); t.setSource("extra"); }, true],
        ["وصلت إلى حدك اليومي", function(){ normal(); t.showLimit("daily",{plan:"monthly",hasExtra:true}); }],
        ["نفد رصيد باقتك", function(){ normal(); t.setExtraState("none"); t.showLimit("plan",{plan:"monthly",hasExtra:false}); }],
        ["نفد الرصيد الإضافي", function(){ normal(); t.setExtraState("none"); t.showLimit("extra",{plan:"monthly",hasExtra:false}); }],
        ["دفع الشحن", function(){ normal(); t.showTopup(); }],
        ["تعذر الدفع", function(){ normal(); t.showTopup(); setTimeout(function(){ t.paymentFailed(); }, 500); }],
        ["تم شحن رصيدك الإضافي", function(){ normal(); t.setExtra({ left: 100 }); t.showPurchased(); }]
      ] : [
        ["Normal", normal, true],
        ["No additional balance", none, true],
        ["Working on additional", function(){ t.setExtraState("active"); t.setSource("extra"); }, true],
        ["Daily limit reached", function(){ normal(); t.showLimit("daily",{plan:"monthly",hasExtra:true}); }],
        ["Plan balance used up", function(){ normal(); t.setExtraState("none"); t.showLimit("plan",{plan:"monthly",hasExtra:false}); }],
        ["Additional used up", function(){ normal(); t.setExtraState("none"); t.showLimit("extra",{plan:"monthly",hasExtra:false}); }],
        ["Top-up payment", function(){ normal(); t.showTopup(); }],
        ["Payment failed", function(){ normal(); t.showTopup(); setTimeout(function(){ t.paymentFailed(); }, 500); }],
        ["Top-up confirmed", function(){ normal(); t.setExtra({ left: 100 }); t.showPurchased(); }]
      ];
      var icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0c2030" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5" opacity=".6"/><path d="m3 16 9 5 9-5" opacity=".4"/></svg>';
      var d = document.createElement("div"); d.className = "pv-states";
      d.innerHTML = '<span class="pv-states-label">' + icon + (ar ? "حالات الرصيد في النموذج:" : "Balance states in this prototype:") + '</span><div class="pv-states-list" role="group"></div>';
      var list = d.querySelector(".pv-states-list"), btns = [];
      items.forEach(function (it, i) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = it[0];
        b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        b.onclick = function () {
          it[1]();
          if (it[2]) btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          else btns.forEach(function (x, j) { x.setAttribute("aria-pressed", j === 0 ? "true" : "false"); });
        };
        btns.push(b); list.appendChild(b);
      });
      document.querySelector(".spg-root").after(d);
    }
    window.addEventListener("load", function () { setTimeout(build, 60); });
  })();

  /* Preview-site only: sample answers in the chat (the backend connects the AI model here, see js/spg-chat.js). */
  document.addEventListener("DOMContentLoaded", function () {
    var en = document.documentElement.lang.indexOf("en") === 0;
    var timers = [], chat = function () { return window.TrsyatSPG.chat; };
    var after = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    var S = en ? {
      read: "Reading the tender documents…", write: { tech: "Working on the technical proposal…", fin: "Working on the financial proposal…", cons: "Checking the proposal against the tender…" },
      finNew: "<p>I prepared the financial proposal from the bill of quantities, and checked the totals and VAT.</p><p>Open the file to review it, or tell me what to change.</p>",
      cons: "<p>I checked your proposal against the tender requirements and found 9 points to review before you submit.</p><p>Open the file to see them. You can ask me to fix any of them.</p>",
      tech: "<p>I updated the technical proposal as you asked, and kept the rest of its sections as they were.</p><p>Open the file to review the change, or tell me what else to adjust.</p>",
      fin: "<p>I updated the financial proposal as you asked, and checked the totals and VAT again.</p><p>Open the file to review the change, or tell me what else to adjust.</p>",
      talk: "<p>This is a sample answer in the prototype. In the live dashboard, the assistant answers from your tender documents and your establishment’s data.</p><p>To see a file being updated here, ask me to prepare the financial proposal, change the technical one, or review the proposal.</p>",
      dl: "The prototype has no real files to download."
    } : {
      read: "يقرأ مستندات المناقصة…", write: { tech: "يعمل على العرض الفني…", fin: "يعمل على العرض المالي…", cons: "يراجع العرض على متطلبات الكراسة…" },
      finNew: "<p>أعددتُ العرض المالي من جدول الكميات، وراجعتُ الإجمالي وضريبة القيمة المضافة.</p><p>افتح الملف لمراجعته، أو أخبرني بما تريد تغييره.</p>",
      cons: "<p>راجعتُ عرضك على متطلبات الكراسة، ووجدتُ 9 ملاحظات تستحق المراجعة قبل التقديم.</p><p>افتح الملف للاطلاع عليها، ويمكنك أن تطلب مني معالجة أي منها.</p>",
      tech: "<p>حدّثتُ العرض الفني كما طلبت، وأبقيتُ بقية أقسامه كما هي.</p><p>افتح الملف لمراجعة التعديل، أو أخبرني بما تريد تغييره.</p>",
      fin: "<p>حدّثتُ العرض المالي كما طلبت، وراجعتُ الإجمالي وضريبة القيمة المضافة مرة أخرى.</p><p>افتح الملف لمراجعة التعديل، أو أخبرني بما تريد تغييره.</p>",
      talk: "<p>هذا رد توضيحي في النموذج. في اللوحة الفعلية يجيب المساعد من مستندات المناقصة وبيانات منشأتك.</p><p>لترى كيف يُحدَّث ملف هنا، اطلب إعداد العرض المالي، أو تعديل العرض الفني، أو مراجعة العرض.</p>",
      dl: "لا توجد ملفات فعلية للتحميل في النموذج."
    };
    /* Consultations: written in the chat, no file */
    var C = en ? {
      status: "Going over your question…",
      apply: "<p><strong>Yes, I advise you to apply, on two conditions.</strong></p><p>In your favour:</p><ul><li>The activity matches your establishment’s classification.</li><li>You have two similar contracts, and the document asks for one.</li></ul><p>To settle first:</p><ul><li>A certified safety engineer in the team. This is a mandatory term.</li><li>The preliminary guarantee, 2% of the proposal value.</li></ul><p>Is the safety engineer available in your team now?</p>",
      risk: "<p>These are the points to watch, most important first:</p><ol><li><strong>Late penalties:</strong> up to 10% of the contract value.</li><li><strong>Response time:</strong> 4 hours for urgent faults, which needs a team on call.</li><li><strong>Spare parts:</strong> on the contractor, with no separate item in the bill of quantities.</li></ol><p>The third one affects your price directly. Do you want me to estimate its cost?</p>",
      score: "<p>The quickest gains are in three places:</p><ul><li><strong>Methodology:</strong> tie each phase to an output and a date, not a general description.</li><li><strong>Team:</strong> add certificates and years of experience for each member.</li><li><strong>Similar projects:</strong> put the closest ones in size first, with completion certificates.</li></ul><p>Which one do you want to start with?</p>",
      price: "<p>I suggest building the price in this order:</p><ol><li>Work out the direct cost of each item in the bill of quantities.</li><li>Add running costs and guarantees.</li><li>Set the margin after comparing with award results of similar tenders.</li></ol><p>You can find those in <strong>Tender Results</strong>. Attach your cost list and I will review it with you.</p>",
      review: "<p>I went over your proposal against the tender document. Three points come first:</p><ol><li><strong>Preliminary guarantee:</strong> it is not mentioned in the financial proposal.</li><li><strong>Safety engineer:</strong> the certificate is missing from the team section.</li><li><strong>Schedule:</strong> the handover phase has no acceptance report.</li></ol><p>Do you want me to fix them in the proposal, or go through them one by one?</p>",
      more: "<p>This is a sample answer in the prototype. In the live dashboard, the assistant answers from the tender document and your establishment’s data, and asks you when something is missing.</p>",
      doc: "<p>To answer about your tender itself, attach the tender document or type the reference number. Meanwhile, this is how I would look at it:</p>"
    } : {
      status: "يدرس سؤالك…",
      apply: "<p><strong>نعم، أنصحك بالتقديم، بشرطين.</strong></p><p>ما يدعم فرصتك:</p><ul><li>نشاط المناقصة ضمن تصنيف منشأتك.</li><li>لديك عقدان مشابهان، والكراسة تطلب عقدًا واحدًا.</li></ul><p>ما يجب حسمه أولًا:</p><ul><li>مهندس سلامة معتمد ضمن الفريق، وهو شرط إلزامي.</li><li>الضمان الابتدائي بنسبة 2% من قيمة العرض.</li></ul><p>هل مهندس السلامة متوفر لديكم الآن؟</p>",
      risk: "<p>هذه أهم النقاط التي تنتبه لها، من الأهم إلى الأقل:</p><ol><li><strong>غرامات التأخير:</strong> تصل إلى 10% من قيمة العقد.</li><li><strong>زمن الاستجابة:</strong> 4 ساعات للأعطال الطارئة، ويحتاج فريقًا مناوبًا.</li><li><strong>قطع الغيار:</strong> على المتعاقد، ولا يوجد لها بند مستقل في جدول الكميات.</li></ol><p>النقطة الثالثة تؤثر على سعرك مباشرة. هل تريد أن أقدّر تكلفتها؟</p>",
      score: "<p>أسرع تحسين لدرجتك في ثلاثة مواضع:</p><ul><li><strong>المنهجية:</strong> اربط كل مرحلة بمخرج وموعد، بدل الوصف العام.</li><li><strong>الفريق:</strong> أضف الشهادات وسنوات الخبرة لكل عضو.</li><li><strong>المشاريع المشابهة:</strong> قدّم الأقرب حجمًا أولًا مع شهادات الإنجاز.</li></ul><p>بأيها تريد أن نبدأ؟</p>",
      price: "<p>أقترح أن تبني السعر بهذا الترتيب:</p><ol><li>احسب التكلفة المباشرة لكل بند في جدول الكميات.</li><li>أضف المصاريف التشغيلية والضمانات.</li><li>حدد هامش الربح بعد مقارنته بأسعار الترسية في مناقصات مشابهة.</li></ol><p>تجد هذه الأسعار في <strong>نتائج المناقصات</strong>. أرفق قائمة تكاليفك وسأراجعها معك.</p>",
      review: "<p>راجعتُ عرضك على متطلبات الكراسة، وهذه أهم ثلاث ملاحظات:</p><ol><li><strong>الضمان الابتدائي:</strong> غير مذكور في العرض المالي.</li><li><strong>مهندس السلامة:</strong> شهادته غير مرفقة في قسم الفريق.</li><li><strong>الجدول الزمني:</strong> مرحلة التسليم بلا محضر استلام.</li></ol><p>هل تريد أن أعالجها في العرض، أم نناقشها واحدة واحدة؟</p>",
      more: "<p>هذا رد توضيحي في النموذج. في اللوحة الفعلية يجيب المساعد من كراسة المناقصة وبيانات منشأتك، ويسألك عند نقص أي معلومة.</p>",
      doc: "<p>لأجيبك عن مناقصتك نفسها، أرفق كراسة الشروط أو اكتب الرقم المرجعي. وحتى ذلك الحين، هذا مثال لما ستحصل عليه:</p>"
    };
    var asks = [["review", /راجع|مراجعة|ملاحظات|review|findings/i], ["apply", /تنصح|أتقدم|بالتقديم|advise|should i|apply/i], ["risk", /مخاطر|شروط|غرام|risk|terms|penalt/i], ["score", /درجة|أرفع|أحسّ?ن|score|raise|improve/i], ["price", /سعر.*منافس|أحدد سعر|competitive price|set a.*price/i]];
    /** The consultation a message asks for, or null when it asks for work on a file. */
    function consultation(message) {
      if (/ملف|تقرير|pdf|\bfile|report/i.test(message)) return null;
      var hit = asks.filter(function (a) { return a[1].test(message); })[0];
      if (hit) return hit[0];
      return /^consult/.test((document.querySelector("#spcConvs .active") || { dataset: { project: "" } }).dataset.project) && !/أعد|أعدّ|حدّ?ث|عدّ?ل|prepare|update/i.test(message) ? "more" : null;
    }
    function write(reply, html, end) {
      var parts = html.split(/(<[^>]+>|\s+)/).filter(Boolean), n = 0;
      (function next() {
        n += 2;
        reply.html(parts.slice(0, n).join(""));
        if (n < parts.length) return after(45, next);
        if (end) end();
        reply.done();
      })();
    }
    function answer(message) {
      var reply = window.TrsyatSPG.chat.startReply(), ask = consultation(message);
      if (ask) {
        timers = [];
        after(900, function () { reply.status(C.status); });
        var known = document.querySelector("#spcLog .spc-chip") || /\d{9,}/.test(document.getElementById("spcLog").textContent);
        after(2400, function () { write(reply, (known || ask === "more" ? "" : C.doc) + C[ask]); });
        return;
      }
      var fin = /مالي|سعر|أسعار|كميات|ضريب|financ|pric|vat/i.test(message);
      var tech = /فني|منهجي|خطة|فريق|أضف|عدّ?ل|عالج|قسم|technical|plan|team|add|fix|section|update/i.test(message);
      var cons = /استشار|ملاحظات|راجع|مراجعة|review|consult|findings/i.test(message);
      var id = cons ? "cons" : fin ? "fin" : tech ? "tech" : null;
      var card = (id === "fin" || id === "tech") && chat().versionOf("full") ? "full" : id; // both proposals are in one file
      timers = [];
      after(900, function () { reply.status(S.read); });
      if (id) after(2200, function () { reply.status(S.write[id]); });
      after(id ? 3800 : 2200, function () {
        // words appear one after another, like a streamed answer
        write(reply, S[id === "fin" && !chat().versionOf(card) ? "finNew" : id || "talk"], function () {
          if (card) reply.file(card, { version: chat().versionOf(card) + 1 });
        });
      });
    }
    document.addEventListener("spg:chat-send", function (e) { answer(e.detail.message); });
    document.addEventListener("spg:chat-retry", function (e) { answer(e.detail.message); });
    document.addEventListener("spg:chat-stop", function () { timers.forEach(clearTimeout); });
    // Two more sample projects. The first one is written in the page.
    var P = en ? {
      furniture: { title: "Office furniture supply", reference: "250839004412", messages: [
        { role: "user", text: "Prepare the financial proposal from the attached bill of quantities.", attachments: [{ name: "Furniture tender document.pdf", size: "1.8 MB" }, { name: "Furniture bill of quantities.xlsx", size: "96 KB" }] },
        { role: "assistant", html: "<p>I prepared the financial proposal from the bill of quantities, and checked the totals and VAT.</p>", files: [{ id: "fin", version: 1 }] },
        { role: "user", text: "Add supply and installation as a separate item.", attachments: [{ name: "Supplier price list.pdf", size: "640 KB" }] },
        { role: "assistant", html: "<p>I added supply and installation as a separate item, and updated the total and VAT to match.</p>", files: [{ id: "fin", version: 2 }] } ] },
      consult: { title: "Alarm and firefighting maintenance", reference: "261239005230", messages: [
        { role: "user", text: "Do you advise me to apply for this tender?", attachments: [{ name: "Tender document.pdf", size: "2.2 MB" }] },
        { role: "assistant", html: C.apply },
        { role: "user", text: "Yes, he is. What are the main risks in the document?" },
        { role: "assistant", html: C.risk } ] },
      events: { title: "Event services", reference: "251039008815", messages: [
        { role: "user", text: "Prepare the technical proposal for the annual forum.", attachments: [{ name: "Forum scope of work.pdf", size: "2.1 MB" }] },
        { role: "assistant", html: "<p>I prepared the technical proposal from the scope of work and your team’s data. It covers the event programme, the team and similar contracts.</p>", files: [{ id: "tech", version: 1 }] } ] }
    } : {
      furniture: { title: "تأمين أثاث مكتبي", reference: "250839004412", messages: [
        { role: "user", text: "أعدّ العرض المالي من جدول الكميات المرفق.", attachments: [{ name: "كراسة مناقصة الأثاث.pdf", size: "1.8 MB" }, { name: "جدول كميات الأثاث.xlsx", size: "96 KB" }] },
        { role: "assistant", html: "<p>أعددتُ العرض المالي من جدول الكميات، وراجعتُ الإجمالي وضريبة القيمة المضافة.</p>", files: [{ id: "fin", version: 1 }] },
        { role: "user", text: "أضف التوريد والتركيب كبند مستقل.", attachments: [{ name: "قائمة أسعار المورد.pdf", size: "640 KB" }] },
        { role: "assistant", html: "<p>أضفتُ التوريد والتركيب كبند مستقل، وحدّثتُ الإجمالي وضريبة القيمة المضافة وفقًا له.</p>", files: [{ id: "fin", version: 2 }] } ] },
      consult: { title: "صيانة أنظمة الإنذار ومكافحة الحريق", reference: "261239005230", messages: [
        { role: "user", text: "هل تنصحني بالتقديم على هذه المناقصة؟", attachments: [{ name: "كراسة الشروط والمواصفات.pdf", size: "2.2 MB" }] },
        { role: "assistant", html: C.apply },
        { role: "user", text: "نعم، متوفر. ما أهم المخاطر في الكراسة؟" },
        { role: "assistant", html: C.risk } ] },
      events: { title: "خدمات المناسبات", reference: "251039008815", messages: [
        { role: "user", text: "أعدّ العرض الفني لتنظيم الملتقى السنوي.", attachments: [{ name: "نطاق عمل الملتقى.pdf", size: "2.1 MB" }] },
        { role: "assistant", html: "<p>أعددتُ العرض الفني من نطاق العمل وبيانات فريقك. يغطي برنامج الفعالية وفريق العمل والعقود المشابهة.</p>", files: [{ id: "tech", version: 1 }] } ] }
    };
    // The proposal asked for in the five steps opens as a new project, with the file or files that were chosen.
    var N = en ? {
      technical: ["Prepare the technical proposal from the attached documents.", "<p>I prepared the technical proposal from your documents, team and past contracts.</p><p>Open the file to review it, or tell me what to change.</p>", ["tech"]],
      financial: ["Prepare the financial proposal from the attached documents.", "<p>I prepared the financial proposal from your documents, and checked the totals and VAT.</p><p>Open the file to review it, or tell me what to change.</p>", ["fin"]],
      merged: ["Prepare the technical and financial proposals in one file.", "<p>I prepared the technical and financial proposals in one file: the technical part first, then the financial part.</p><p>Open the file to review it, or tell me what to change.</p>", ["full"]],
      separate: ["Prepare the technical and financial proposals in two separate files.", "<p>I prepared each proposal in its own file, from the documents you set for it.</p><p>Open each file to review it, or tell me what to change.</p>", ["tech", "fin"]]
    } : {
      technical: ["أعدّ العرض الفني من المستندات المرفقة.", "<p>أعددتُ العرض الفني من مستنداتك وبيانات فريقك وعقودك السابقة.</p><p>افتح الملف لمراجعته، أو أخبرني بما تريد تغييره.</p>", ["tech"]],
      financial: ["أعدّ العرض المالي من المستندات المرفقة.", "<p>أعددتُ العرض المالي من مستنداتك، وراجعتُ الإجمالي وضريبة القيمة المضافة.</p><p>افتح الملف لمراجعته، أو أخبرني بما تريد تغييره.</p>", ["fin"]],
      merged: ["أعدّ العرض الفني والمالي في ملف واحد.", "<p>أعددتُ العرضين في ملف واحد: العرض الفني أولًا، ثم العرض المالي.</p><p>افتح الملف لمراجعته، أو أخبرني بما تريد تغييره.</p>", ["full"]],
      separate: ["أعدّ العرض الفني والعرض المالي في ملفين منفصلين.", "<p>أعددتُ كل عرض في ملف مستقل، من المستندات التي حددتها له.</p><p>افتح كل ملف لمراجعته، أو أخبرني بما تريد تغييره.</p>", ["tech", "fin"]]
    };
    document.addEventListener("spg-preview:done", function () {
      var asked = window.TrsyatSPG.request(), text = N[asked.kind];
      if (!text) return;
      var id = "new-" + Date.now();
      P[id] = { title: asked.name, reference: asked.reference, messages: [
        { role: "user", text: text[0], attachments: asked.documents.map(function (d) { return { name: d.fileName }; }) },
        { role: "assistant", html: text[1], files: text[2].map(function (f) { return { id: f, version: 1 }; }) } ] };
      ["#spgProjectList", "#spcConvs"].forEach(function (list) {
        var box = document.querySelector(list), item = box.querySelector("[data-project]").cloneNode(true);
        item.dataset.project = id;
        item.classList.remove("active");
        item.removeAttribute("aria-current");
        item.querySelector(".ticket-id").textContent = asked.name;
        box.prepend(item);
      });
      document.querySelector('#spcConvs [data-project="' + id + '"]').click();
    });
    // The saved documents in the page have no real file, so the view button shows a sample page with their name.
    window.TrsyatSPG.sampleFile = function (doc) {
      var make = function (tag, cls, text) { var el = document.createElement(tag); el.className = cls; if (text) el.textContent = text; return el; };
      var sheet = make("div", "spg-page-sheet"), page = make("div", "spg-page"), all = document.createElement("div");
      sheet.append(make("h3", "spg-p-h", doc.name));
      if (doc.description) sheet.append(make("p", "mb-0", doc.description));
      if (/\.xlsx?$/i.test(doc.fileName)) sheet.append(document.querySelector('[data-spc-doc="fin"] .spg-p-table').cloneNode(true));
      else [96, 88, 92, 60, 0, 94, 86, 90, 72, 0, 95, 84, 91, 48, 0, 93, 89, 66].forEach(function (w) {
        var line = make("span", "spg-ln"); line.style.width = w + "%"; if (!w) line.style.visibility = "hidden"; sheet.append(line);
      });
      page.append(sheet);
      all.append(make("p", "spg-doc-sample", en ? "Sample content. The dashboard shows the real file here." : "محتوى توضيحي. تعرض اللوحة الملف الفعلي هنا."), page);
      return all;
    };
    // One file with both proposals: the technical pages, then the financial ones
    (function () {
      var full = document.querySelector('[data-spc-doc="full"] .spg-doc-pages');
      var all = document.querySelectorAll('[data-spc-doc="tech"] .spg-page, [data-spc-doc="fin"] .spg-page');
      all.forEach(function (page, i) {
        var copy = page.cloneNode(true);
        copy.removeAttribute("id");
        copy.dataset.spgPage = i + 1;
        copy.setAttribute("aria-label", en ? "Page " + (i + 1) + " of " + all.length : "صفحة " + (i + 1) + " من " + all.length);
        copy.querySelector(".spg-page-num").textContent = i + 1;
        full.append(copy);
      });
    })();
    // The sample pages belong to the first project, so their words change with the project.
    var W = en ? {
      furniture: { "Fire pumps": "Office desks", "4": "160", "Pipe network": "Office chairs", "m": "No.", "1,200": "600", "Control panels": "Meeting tables", "6": "30", "Sprinklers": "Filing cabinets", "Install and commission": "Supply and installation" },
      events: { "Study and design": "Planning", "Approved drawings": "Approved programme", "Supply": "Preparation", "Compliant materials, receipts": "Equipment ready", "Installation": "Delivery", "Installed network": "Event held", "Test and handover": "Closing", "Running system, handover": "Final report", "Safety engineer": "Safety supervisor", "NFPA": "NEBOSH", "Electrical engineer": "Hospitality lead", "SCE": "HACCP", "Suppression for admin buildings": "Annual forum", "Alarm system upgrade": "Graduation ceremony", "Updated in version 2": "" }
    } : {
      furniture: { "مضخات إطفاء": "مكاتب إدارية", "4": "160", "شبكة مواسير": "كراسي مكتبية", "متر": "عدد", "1,200": "600", "لوحات تحكم": "طاولات اجتماعات", "6": "30", "رشاشات مياه": "خزائن ملفات", "التركيب والتشغيل": "التوريد والتركيب" },
      events: { "الدراسة والتصميم": "التخطيط", "مخططات معتمدة": "برنامج معتمد", "التوريد": "التجهيز", "مواد مطابقة ومحاضر استلام": "تجهيزات جاهزة", "التركيب": "التنفيذ", "شبكة مركّبة": "فعالية منفّذة", "الاختبار والتسليم": "الإغلاق", "نظام مشغّل وشهادة تسليم": "تقرير ختامي", "مهندس سلامة": "مشرف سلامة", "NFPA": "NEBOSH", "مهندس كهرباء": "مسؤول ضيافة", "SCE": "HACCP", "أنظمة إطفاء لمبانٍ إدارية": "تنظيم ملتقى سنوي", "تحديث أنظمة الإنذار": "حفل التخرج", "محدّث في الإصدار 2": "" }
    };
    var pages = Array.prototype.map.call(document.querySelectorAll("#spcPanel .spg-doc-pages"), function (el) { return { el: el, html: el.innerHTML }; });
    var first = { title: document.getElementById("spcTitle").textContent, reference: document.getElementById("spcReference").textContent };
    document.addEventListener("spg:chat-opened", function (e) {
      var id = e.detail.id, project = P[id], words = {};
      if (project) {
        for (var k in W[id]) words[k] = W[id][k];
        words[first.title] = project.title;
        words[first.reference] = project.reference;
      }
      pages.forEach(function (p) {
        p.el.innerHTML = p.html;
        if (!project) return;
        var walk = document.createTreeWalker(p.el, NodeFilter.SHOW_TEXT), node;
        while ((node = walk.nextNode())) {
          var text = node.nodeValue.trim();
          if (!(text in words) || node.parentNode.closest(".spg-page-num")) continue;
          if (words[text]) node.nodeValue = words[text]; else node.parentNode.hidden = true;
        }
      });
    });
    document.addEventListener("spg:chat-open", function (e) {
      var project = P[e.detail.id];
      setTimeout(function () {
        if (project) chat().openProject({ id: e.detail.id, title: project.title, reference: project.reference, messages: project.messages });
        else chat().openFailed();
      }, 500);
    });
    document.addEventListener("click", function (e) {
      if (e.target.closest('[data-spc-download], #spgFileViewDownload[href$="#"]')) { e.preventDefault(); window.TrsyatFeedback && window.TrsyatFeedback.toast(S.dl); }
    });
    document.addEventListener("spg:tokens-activate", function () {
      setTimeout(function () { window.TrsyatSPG.tokens.setSource("extra"); window.TrsyatSPG.tokens.setExtraState("active"); }, 900);
    });
    document.addEventListener("spg:topup-pay", function () {
      setTimeout(function () { var t = window.TrsyatSPG.tokens; t.setExtra({ left: 100 }); t.setExtraState("available"); t.showPurchased(); }, 1200);
    });
    document.addEventListener("spg:tokens-deactivate", function () {
      setTimeout(function () { window.TrsyatSPG.tokens.setSource("plan"); window.TrsyatSPG.tokens.setExtraState("available"); }, 900);
    });
  });
