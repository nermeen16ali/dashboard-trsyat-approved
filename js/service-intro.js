/* The page of a service that is outside the customer's plan: what it does, a clip of how it works, and what the plan includes.
   Load js/services.js first. The page wraps its content in <div class="sv-page" data-service="nominated | manage | results | writer | team">.
   The real page stays under the explanation, faded and not usable. The backend can leave its content out.
   The clip is drawn with HTML, so it has no video file. Names, numbers and dates in it are samples. */
(function () {
  "use strict";
  const page = document.querySelector(".sv-page[data-service]");
  if (!page) return;
  const { current, has, PLANS, SERVICES, price } = window.TrsyatPlan, { ICON, paper, TENDER } = window.TrsyatServices;
  const service = page.dataset.service, plan = SERVICES[service];
  const REF = "261239005230", BADGE = '<span class="etimad-badge">منصة اعتماد</span>';

  /* ---------- Clips ----------
     data-in / data-out: seconds when a part appears and leaves. data-type="start,length": typed text.
     data-cls="name@from-to": a class for some seconds. aim: [second, selector] for the pointer. */
  // the clip is a small copy of the dashboard: its bar, tabs and page, taken from this page
  const HREF = { nominated: "nominated-tenders", manage: "tenders-management", results: "tenders-results", writer: "smart-proposal-generator", team: "proposals-consultations" }[service];
  const logo = document.querySelector(".top-navbar .navbar-brand img")?.getAttribute("src"), face = document.querySelector(".top-navbar .user-avatar")?.getAttribute("src");
  const TABS = [...document.querySelectorAll("#tabsContainer a.nav-link")].map((a) => `<span class="${a.getAttribute("href").startsWith(HREF) ? "is-on" : ""}">${a.querySelector("svg").outerHTML}${a.getAttribute("href").startsWith(HREF) ? `<b>${a.textContent.trim()}</b>` : ""}</span>`).join("");
  const app = (inside, cls = "") => `<div class="sx-app"><div class="sx-bar"><img src="${logo}" alt=""><i></i><u></u><u></u><img class="sx-face" src="${face}" alt=""></div><div class="sx-shell ${cls}">${inside}</div></div>`;
  const win = (title, body, side = "") => app(`<div class="sx-tabs">${TABS}</div><div class="sx-title"><b>${title}</b>${side ? `<span>${side}</span>` : ""}</div><div class="sx-in">${body}</div>`);
  // a pop-up over the page; it closes at "out"
  const pop = (title, body, out = 999) => win(service === "nominated" ? "المناقصات المرشحة" : service === "manage" ? "إدارة المناقصات" : "طلباتي", '<div class="sx-ghost"><i></i><i></i><i></i></div>')
    + `<div class="sx-over" data-in="0" data-out="${out}"><div class="sx-pop"><div class="sx-pop-head"><b>${title}</b><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></div><div class="sx-in">${body}</div></div></div>`;
  const field = (label, value, type, cls = "") => `<div class="sx-field"><span>${label}</span><b class="${cls}" data-type="${type}">${value}</b></div>`;
  const button = (text, cls, press, extra = "") => `<span class="sx-btn ${cls}" data-cls="press@${press}-${press + 0.25}${extra}">${text}</span>`;
  const toast = (text, at) => `<div class="sx-toast" data-in="${at}">${ICON.check}<span>${text}</span></div>`;
  const ring = (days, big = "") => `<span class="sx-ring ${big}" style="--p:${Math.min(100, days * 5)}"><b>${days}</b><small>يوم</small></span>`;
  const tender = (title, agency, days, at, extra = "") => `<div class="sx-tender"${at === undefined ? "" : ` data-in="${at}"`}><span><b>${title}</b><small>${agency}</small>${BADGE}</span>${extra}${ring(days)}</div>`;
  const chip = (text, at, cls = "") => `<span class="sx-chip ${cls}" data-cls="sel@${at}">${text}</span>`;
  const msg = (who, text, at) => `<div class="sx-msg${who ? "" : " me"}" data-in="${at}">${who && who !== "-" ? `<small>${who}</small>` : ""}${text}</div>`;
  const file = (name, note, at, side = "") => `<div class="sx-file"${at === undefined ? "" : ` data-in="${at}"`}><i>PDF</i><span><b>${name}</b><small>${note}</small></span>${side}</div>`;
  // the document reader: the page list beside the open page, which moves up so that all of it is seen
  const READ = [["tech", 0, 1.8, 3], ["tech", 1, 3, 5.2], ["tech", 2, 5.2, 7.4], ["tech", 3, 7.4, 8.8], ["tech", 4, 8.8, 10.6], ["fin", 0, 10.6, 11.6], ["fin", 1, 11.6, 14.2]];
  const rail = (doc, a, z) => `<div data-in="${a}" data-out="${z}">${READ.filter((p) => p[0] === doc).map(([d, i, from, to]) => `<span data-cls="sel@${from}-${to}">${paper(d, i)}</span>`).join("")}</div>`;
  const review = (name) => ({ name, text: "عرض فني بخطة تنفيذ وفريق ومطابقة للاشتراطات، وعرض مالي بالأسعار والضريبة.", len: 17.5,
    aim: [[0, ".sx-top"], [0.5, ".a1"], [2, ".sx-top"]],
    html: `<div class="sx-fill" data-in="0" data-out="1.8">${win("الملفات النهائية", file("العرض الفني", "5 صفحات", undefined, button("استعراض", "a1", 1.3)) + file("العرض المالي", "صفحتان", undefined, '<span class="sx-btn is-line">استعراض</span>'))}</div>
      <div class="sx-fill" data-in="1.8" data-out="14.2">${app(`<div class="sx-docs"><span data-cls="sel@1.8-10.6">العرض الفني</span><span data-cls="sel@10.6">العرض المالي</span></div>
        <div class="sx-read"><div class="sx-rail">${rail("tech", 1.8, 10.6)}${rail("fin", 10.6, 14.2)}</div><div class="sx-view">${READ.map(([d, i, a, z]) => `<div data-in="${a}" data-out="${z}"><div${i ? "" : ' class="is-fit"'} data-cls="${z - a > 2 ? `pan@${a + 0.9}` : "pan@999"}">${paper(d, i)}</div></div>`).join("")}</div></div>`, "is-flush")}</div>
      <div class="sx-fill" data-in="14.2">${app(`<div class="sx-final"><div><figure>${paper("tech", 0)}<figcaption>العرض الفني</figcaption></figure><figure>${paper("fin", 1)}<figcaption>العرض المالي</figcaption></figure></div><p data-in="14.9">${ICON.check}العرضان جاهزان للتقديم</p></div>`, "is-flush")}</div>` });

  const CLIPS = {
    nominated: [
      { name: "حدّد نشاط شركتك", text: "تختار أنشطتك ومناطقك وكلماتك المفتاحية مرة واحدة، وتعدّلها متى أردت.", len: 7.5,
        aim: [[0, ".a1"], [1.9, ".a2"], [3, ".a3"], [4.2, ".a4"], [5, ".a5"]],
        html: pop("تفضيلات الترشيح", field("النشاط الأساسي", "الأمن والسلامة", "0.5,0.9", "a1") + `<div class="sx-group"><span>الأنشطة الفرعية</span><div>${chip("صيانة أنظمة الإنذار", 2.6, "a2")}${chip("مكافحة الحريق", 3.7, "a3")}${chip("الحراسة", 99)}</div></div><div class="sx-group"><span>المناطق</span><div>${chip("الرياض", 4.7, "a4")}${chip("مكة المكرمة", 99)}${chip("الشرقية", 99)}</div></div>` + button("حفظ التفضيلات", "a5 is-wide", 5.7), 6.1) + toast("حُفظت تفضيلاتك، وستصلك المناقصات المناسبة", 6.2) },
      { name: "تصلك المناقصات المناسبة", text: "نرشّح لك من منصة اعتماد ما يطابق نشاطك، مع الوقت المتبقي للتقديم.", len: 7,
        aim: [[0, ".sx-top"]],
        html: win("المناقصات المرشحة", tender(TENDER, "وزارة الصحة", 18, 0.4) + tender("توريد وتركيب أنظمة إطفاء تلقائي", "جامعة الملك فيصل", 12, 1.4) + tender("صيانة مضخات الحريق للمباني الإدارية", "أمانة منطقة الرياض", 9, 2.4), "مطابقة لنشاطك") },
      { name: "يصلك إشعار بالجديد", text: "نرسل لك بريدًا عند ظهور مناقصات جديدة تناسبك، فلا تفوتك.", len: 6.5,
        aim: [[0, ".sx-top"], [3, ".a1"]],
        html: pop("البريد الإلكتروني", `<div class="sx-mail" data-in="0.6"><small>من ترسيات</small><b>مناقصتان جديدتان تناسبان نشاطك</b><ul><li data-in="1.4">${TENDER}</li><li data-in="2">توريد وتركيب أنظمة إطفاء تلقائي</li></ul>${button("عرض المناقصات", "a1", 4.2)}</div>`) },
      { name: "تابع ما يهمك منها", text: "تضيف المناقصة إلى إدارة المناقصات بضغطة، وتكمل متابعتها هناك.", len: 6,
        aim: [[0, ".sx-top"], [0.8, ".a1"]],
        html: win("المناقصات المرشحة", tender(TENDER, "وزارة الصحة", 18, undefined, `<span class="sx-heart a1" data-cls="sel@2,press@2-2.25"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20s-7.500-4.400-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.600-7.500 10-7.500 10Z"/></svg></span>`) + tender("توريد وتركيب أنظمة إطفاء تلقائي", "جامعة الملك فيصل", 12)) + toast("أُضيفت إلى إدارة المناقصات", 2.6) }
    ],
    manage: [
      { name: "أضف المناقصة برقمها", text: "تكتب الرقم المرجعي، ونحضر بياناتها من منصة اعتماد لتؤكد إضافتها.", len: 8,
        aim: [[0, ".a1"], [2, ".a2"], [3.8, ".a3"]],
        html: pop("إضافة منافسة", `<div class="sx-line">${field("الرقم المرجعي", REF, "0.6,1.2", "a1")}${button("بحث", "a2", 2.5)}</div><div data-in="3.1">${tender(TENDER, "وزارة الصحة", 18)}<div class="sx-ask"><span>هل هذه المنافسة التي تريدها؟</span>${button("نعم، أضفها", "a3", 5)}</div></div>`, 5.4) + toast("أُضيفت المنافسة إلى مرحلة المعاينة", 5.5) },
      { name: "انقلها بين المراحل", text: "من المعاينة حتى الترسية، تعرف أين وصلت كل مناقصة.", len: 8,
        aim: [[0, ".a1"], [1.4, ".a2"], [4, ".a3"]],
        html: win("إدارة المناقصات", `<div class="sx-board">${[["للمعاينة", "a1", 0, 1.8], ["تم شراء الكراسة", "a2", 1.8, 4.6], ["تم تقديم العرض", "a3", 4.6, 0]].map(([n, c, a, z], i) => `<div class="is-${i}"><h6>${n}</h6><div class="${c}"><p data-in="${a}"${z ? ` data-out="${z}"` : ""}>${TENDER}<small>وزارة الصحة</small></p>${i ? "" : "<p>توريد أنظمة إطفاء تلقائي<small>جامعة الملك فيصل</small></p>"}</div></div>`).join("")}</div>`) },
      { name: "لا يفوتك موعد", text: "ترى الوقت المتبقي وكل مواعيد المناقصة في مكان واحد.", len: 7,
        aim: [[0, ".sx-top"]],
        html: win("تفاصيل المناقصة", `<div class="sx-dates">${ring(18, "is-big")}<ol>${[["نشر المنافسة", "24-12-2026"], ["آخر موعد للاستفسارات", "04-01-2027"], ["آخر موعد لتقديم العروض", "14-01-2027"], ["فتح العروض", "17-01-2027"]].map(([n, d], i) => `<li data-in="${0.5 + i * 0.7}"><span>${n}</span><b>${d}</b></li>`).join("")}</ol></div>`) }
    ],
    results: [
      { name: "ابحث في المنافسات السابقة", text: "تبحث باسم المنافسة أو الجهة أو النشاط، وترى قيمة كل ترسية.", len: 7.5,
        aim: [[0, ".a1"], [1.9, ".a2"]],
        html: win("نتائج المناقصات", `<div class="sx-line">${field("البحث", "صيانة أنظمة الحريق", "0.5,1.2", "a1")}${button("بحث", "a2", 2.4)}</div><table class="sx-table" data-in="2.9"><tr><th>المنافسة</th><th>الجهة</th><th>قيمة الترسية</th></tr>${[["صيانة أنظمة الإنذار والإطفاء", "وزارة الصحة", "486,000"], ["تشغيل أنظمة مكافحة الحريق", "جامعة الملك فيصل", "352,500"], ["صيانة مضخات الحريق", "أمانة الرياض", "214,000"]].map((r, i) => `<tr data-in="${3 + i * 0.4}">${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`) },
      { name: "اعرف من تقدّم وبكم", text: "أسماء المتقدمين وأسعارهم، ومن فاز بالترسية.", len: 7,
        aim: [[0, ".sx-top"]],
        html: win("المتقدمون", `<table class="sx-table"><tr><th>المتقدم</th><th>السعر</th><th>النتيجة</th></tr>${[["شركة أ للصيانة", "486,000", '<em class="is-win">الترسية</em>'], ["شركة ب للمقاولات", "512,400", "<em>مؤهل</em>"], ["شركة ج لأنظمة السلامة", "548,900", "<em>مؤهل</em>"], ["شركة د للتشغيل", "601,200", '<em class="is-out">غير مؤهل</em>']].map((r, i) => `<tr data-in="${0.4 + i * 0.6}">${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`, "صيانة أنظمة الإنذار والإطفاء") },
      { name: "سعّر عرضك على بيّنة", text: "تقارن أقل سعر وأعلى سعر والمتوسط قبل أن تحدد سعرك.", len: 7,
        aim: [[0, ".sx-top"]],
        html: win("أسعار المنافسات المشابهة", `<div class="sx-bars">${[["أقل سعر", "352,500", 52], ["قيمة الترسية", "486,000", 72], ["المتوسط", "512,000", 76], ["أعلى سعر", "601,200", 90]].map(([n, v, w], i) => `<div class="${i === 1 ? "is-win" : ""}"><span>${n}</span><i><u style="--w:${w}%" data-cls="on@${0.5 + i * 0.5}"></u></i><b data-in="${0.9 + i * 0.5}">${v}</b></div>`).join("")}</div>`, "ريال") }
    ],
    writer: [
      { name: "أدخل المنافسة ومستنداتها", text: "تكتب الرقم المرجعي وترفع كراسة الشروط وجدول الكميات.", len: 8,
        aim: [[0, ".a1"], [2.2, ".a2"], [5.6, ".a3"]],
        html: win("بيانات المنافسة", field("الرقم المرجعي", REF, "0.5,1.2", "a1") + `<div class="a2">${file("كراسة الشروط والمواصفات", "12 م.ب", 2.6, '<em class="sx-ok" data-in="3.6">تم الرفع</em>')}${file("جدول الكميات", "1 م.ب", 3.4, '<em class="sx-ok" data-in="4.4">تم الرفع</em>')}</div>` + button("بدء إعداد العرض", "a3 is-wide", 6.6)) },
      { name: "يجهّز الكاتب عرضك", text: "يقرأ الكراسة ويبني منها ومن بيانات شركتك عرضًا فنيًا وعرضًا ماليًا.", len: 8,
        aim: [[0, ".sx-top"]],
        html: win("كاتب العروض الذكي", `<div class="sx-chat">${msg("", "أنشئ عرضًا لهذه المنافسة.", 0.4)}<div class="sx-dots" data-in="1.2" data-out="2.8"><i></i><i></i><i></i></div>${msg("-", "قرأت الكراسة، وراعيت اشتراطاتها الفنية وجدول الكميات. هذا عرضك:", 2.8)}<div class="sx-pair">${file("العرض الفني", "5 صفحات", 3.8)}${file("العرض المالي", "صفحتان", 4.4)}</div></div>`) },
      { name: "عدّل في المحادثة", text: "تطلب التعديل بكلامك، ويصلك إصدار جديد من الملف.", len: 7.5,
        aim: [[0, ".sx-top"]],
        html: win("كاتب العروض الذكي", `<div class="sx-chat">${msg("", "أضف خطة صيانة شهرية بتفاصيل أكثر.", 0.5)}<div class="sx-dots" data-in="1.3" data-out="2.8"><i></i><i></i><i></i></div>${msg("-", "أضفت زيارة شهرية لكل موقع، وتقريرًا بعد كل زيارة، ومؤشرات أداء.", 2.8)}${file("العرض الفني", "الإصدار 2", 3.8)}</div>`) },
      review("راجع العرض قبل التقديم")
    ],
    team: [
      { name: "اطلب العرض", text: "تكتب الرقم المرجعي، وتتأكد من بيانات المناقصة، ثم ترسل الطلب.", len: 8.5,
        aim: [[0, ".a0"], [1.2, ".a1"], [3.6, ".a2"], [5.2, ".a3"]],
        html: pop("إنشاء طلب", `<div class="sx-seg"><span class="sel a0">عرض جديد</span><span>استشارة</span></div>${field("الرقم المرجعي", REF, "1.5,1.2", "a1")}<div data-in="3.2">${tender(TENDER, "وزارة الصحة", 18, undefined, "")}</div>` + button("إرسال الطلب", "a3 is-wide", 6.2), 6.6) + toast("وصل طلبك إلى فريق ترسيات", 6.7) },
      { name: "ناقش المختص واجتمع معه", text: "يراجع الكراسة معك، وتختار موعد الاجتماع من المحادثة، ثم تصلك خلاصته مكتوبة.", len: 13.5,
        aim: [[0, ".sx-top"], [5.4, ".a1"], [8, ".sx-top"]],
        html: win("المحادثة", `<div class="sx-chat">${msg("فهد من فريق ترسيات", "راجعت الكراسة، ونشاطكم مطابق. نحتاج عقدين مشابهين ومهندس سلامة.", 0.4)}${msg("", "لدينا ثلاثة عقود مشابهة، وسأرفعها الآن.", 2.4)}${msg("فهد من فريق ترسيات", `ممتاز. أي موعد يناسبك للاجتماع؟<div class="sx-slots"><span class="sx-chip">الاثنين 10:00 ص</span><span class="sx-chip a1" data-cls="press@6.4-6.65,sel@6.6">الثلاثاء 11:00 ص</span></div>`, 4.2)}<div class="sx-day" data-in="7.4">تأكد الاجتماع: الثلاثاء 11:00 ص</div>${msg("خلاصة الاجتماع", "اعتمدنا خطة صيانة شهرية. ترسل أسعارك قبل الخميس، ونسلّمك العرضين يوم الأحد.", 9.2)}</div>`, "مختص العروض") },
      { name: "أضف فريقك وعقودك", text: "تظهر في العرض لإثبات خبرتك ورفع فرص القبول الفني.", len: 8.5,
        aim: [[0, ".a1"], [2.2, ".a2"], [4, ".a3"], [6, ".a4"]],
        html: win("بيانات العرض", `<div class="sx-seg"><span data-cls="sel@0-4">فريق العمل</span><span data-cls="sel@4">العقود السابقة</span></div><div data-in="0" data-out="4">${field("اسم الموظف", "م. خالد العمري", "0.4,0.8", "a1")}${field("المسمى الوظيفي", "مهندس سلامة", "1.3,0.8")}<div class="sx-line">${button("حفظ", "a2", 2.9)}<em class="sx-ok" data-in="3.2">أُضيف الموظف</em></div></div><div data-in="4">${field("اسم المشروع", "صيانة أنظمة إنذار مستشفى", "4.4,0.9", "a3")}${field("قيمة المشروع", "850,000 ريال", "5.4,0.6")}<div class="sx-line">${button("حفظ", "a4", 6.7)}<em class="sx-ok" data-in="7">أُضيف العقد</em></div></div>`) },
      review("استلم العرضين وراجعهما")
    ]
  };

  /* ---------- Words ---------- */
  const COPY = {
    nominated: { title: "المناقصات المناسبة لنشاطك تصلك أولًا بأول", text: "تحدد نشاطك مرة واحدة، ونرشّح لك ما يطابقه من منصة اعتماد، ونرسل لك إشعارًا بالجديد." },
    manage: { title: "كل مناقصاتك في لوحة متابعة واحدة", text: "تضيف المناقصة برقمها المرجعي، وتتابعها من المعاينة حتى الترسية." },
    results: { title: "اعرف أسعار المنافسات السابقة قبل أن تقدّم عرضك", text: "تبحث في النتائج، وتطّلع على المتقدمين وأسعارهم وقيمة الترسية." },
    writer: { title: "أنشئ عرضك الفني والمالي بنفسك", text: "تدخل رقم المنافسة وترفع مستنداتها، ويجهّز الكاتب الذكي عرضك لتراجعه وتعدّله في محادثة." },
    team: { title: "فريق ترسيات ينشئ عرضك الفني والمالي", text: "ترسل المناقصة، ومختصو ترسيات ينشئون عرضك ويتابعون معك حتى التسليم." }
  };
  // what each plan includes; the service of this page comes first
  const INCLUDES = {
    alerts: [["nominated", "مناقصات مرشحة لنشاطك", "من منصة اعتماد حسب نشاطك ومنطقتك"], ["manage", "إدارة المناقصات", "لوحة تتابع كل مناقصة من المعاينة حتى الترسية"], ["", "إشعارات بالبريد", "بكل مناقصة جديدة تناسبك"], ["", "تقارير الإشعارات", "تقارير دورية عن المنافسات المتاحة"]],
    smart: [["writer", "كاتب العروض الذكي", "تنشئ عرضك وتعدّله في محادثة"], ["writer", "عرض فني وعرض مالي", "بصيغة PDF، من مستندات المنافسة وبيانات شركتك"], ["results", "نتائج المنافسات السابقة", "المتقدمون وأسعارهم وقيمة الترسية"], ["", "استشارات في المحادثة", "تسأل عن أي منافسة قبل التقديم"], ["", "كل ما في باقة الإشعارات", "الترشيحات والإشعارات وإدارة المناقصات"]],
    full: [["team", "عرض فني وعرض مالي", "يعدّهما فريق ترسيات ويدققهما"], ["team", "مطابقة اشتراطات الكراسة", "لرفع فرص القبول الفني قبل التقديم"], ["team", "محادثة واجتماع مع المختص", "محادثة خاصة لكل مناقصة، وأنت تختار الموعد"], ["", "استشارة قبل شراء الكراسة", "نراجعها ونوضح مدى مناسبتها لك"], ["", "مدير حساب مخصص", "يتابع طلباتك وحسابك في منصة اعتماد"], ["", "كل ما في باقة ترسيات الذكية", "الكاتب الذكي والنتائج والترشيحات"]]
  };

  /* ---------- Page ---------- */
  const c = COPY[service], p = PLANS[plan], clips = CLIPS[service], docs = service === "team" || service === "writer";
  const list = [...INCLUDES[plan]].sort((a, b) => (b[0] === service) - (a[0] === service));
  const intro = document.createElement("section");
  intro.className = "sv-intro";
  intro.setAttribute("aria-labelledby", "svTitle");
  intro.innerHTML = `
    <header class="cd-quota-hero sv-hero">
      <div class="sv-hero-text"><p class="sv-plan"><b>ضمن ${p.name}</b><span>${price(plan)}</span></p><h3 class="cd-quota-title" id="svTitle">${c.title}</h3><p class="cd-quota-sub">${c.text}</p></div>
      <div class="cd-quota-hero-actions"><a href="upgrade.html" class="t-btn t-btn--on-dark"><svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.500" y="3.333" width="6.250" height="13.333" rx="2"/><g opacity=".5"><rect x="11.250" y="3.333" width="6.250" height="13.333" rx="2"/></g><path d="M4.800 7h1.650M4.800 10h1.650"/><path opacity=".5" d="M13.550 7h1.650M13.550 10h1.650M13.550 13h1.650"/></svg>قارن الباقات</a><a href="${p.link}" class="t-btn t-btn--upgrade">${ICON.upgrade(20)}<span data-sv-cta></span></a></div>
    </header>
    <div class="sv-body">
      <div class="sv-card sv-demo">
        <div class="sv-side"><h4>كيف تعمل الخدمة</h4><ol class="sv-steps">${clips.map((s, i) => `<li><button type="button" data-clip="${i}"><span class="sv-no ff-onest"><i>${i + 1}</i><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></span><span><b>${s.name}</b><small>${s.text}</small></span></button></li>`).join("")}</ol></div>
        <div class="sv-player"><div class="sv-screen"><div class="sv-stage" aria-hidden="true">${clips.map((s) => `<div class="sx">${s.html}</div>`).join("")}<span class="sx-cur"><i></i><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="#fff" stroke-width="1.500"><path d="M5 2.500 19.500 13l-6.300 1 3.300 6.200-3 1.500-3.200-6.300L5 20Z"/></svg></span></div></div>
          <div class="sv-controls"><button type="button" data-clip-play></button><div class="sv-track">${clips.map((s) => `<i style="flex:${s.len}"><u></u></i>`).join("")}<input type="range" min="0" step="0.1" value="0" aria-label="موضع الشرح"></div></div></div>
      </div>
      <div class="sv-more${docs ? " has-docs" : ""}">
        ${docs ? `<div class="sv-card sv-docs"><div><h4>${service === "team" ? "هكذا يصلك العرض" : "هكذا يخرج عرضك"}</h4><p>عرض فني وعرض مالي مرتبان وجاهزان للتقديم: منهجية وخطة تنفيذ وفريق عمل ومطابقة للاشتراطات، ثم الأسعار مع الضريبة.</p><button type="button" class="t-btn t-btn--secondary" data-sv-sample>تصفّح نموذجًا من العرض</button></div><button type="button" class="sv-fan" data-sv-sample aria-label="تصفّح نموذجًا من العرض">${paper("fin", 1)}${paper("tech", 2)}${paper("tech", 0)}</button></div>` : ""}
        <div class="sv-card"><h4>ما تشمله ${p.name}</h4><ul class="sv-list">${list.map(([k, n, t]) => `<li${k === service ? ' class="is-this"' : ""}>${ICON.check}<span><b>${n}</b><small>${t}</small></span></li>`).join("")}</ul>${service === "team" ? '<p class="sv-note">يحتاج الفريق 72 ساعة على الأقل قبل موعد التقديم.</p>' : ""}</div>
      </div>
    </div>
    <p class="sv-under">الصفحة بعد الاشتراك</p>`;

  /* ---------- Player ---------- */
  const $ = (s, r = intro) => r.querySelector(s), $$ = (s, r = intro) => [...r.querySelectorAll(s)];
  let at = 0;
  for (const s of clips) { s.at = at; at += s.len; }
  const TOTAL = at, stage = $(".sv-stage"), cursor = $(".sx-cur"), scenes = $$(".sx"), seek = $("[type=range]"), playButton = $("[data-clip-play]"), bars = $$(".sv-track u");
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
    for (const e of $$("[data-cls]", scene)) for (const rule of e.dataset.cls.split(",")) {
      const [name, when] = rule.split("@"), [a, b = 999] = when.split("-").map(Number);
      e.classList.toggle(name, now >= a && now < b);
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
    seek.value = t;
    bars.forEach((u, i) => (u.style.width = `${(i < k ? 1 : i > k ? 0 : Math.min(1, now / s.len)) * 100}%`));
    seek.setAttribute("aria-valuetext", s.name);
  }
  function drawButton() {
    const end = t >= TOTAL;
    playButton.innerHTML = playing ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M8.500 6v12M15.500 6v12"/></svg>' : ICON.play(18);
    playButton.setAttribute("aria-label", playing ? "إيقاف مؤقت" : end ? "إعادة الشرح" : "تشغيل الشرح");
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
  seek.addEventListener("input", () => { used = true; t = +seek.value; render(); drawButton(); });
  new ResizeObserver(([e]) => {
    const w = e.contentRect.width;
    if (!w) return;
    const narrow = w < 560, width = narrow ? 400 : 760, height = narrow ? 520 : 470;
    stage.classList.toggle("is-narrow", narrow);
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
    page.inert = locked;
    if (locked) {
      $("[data-sv-cta]").textContent = current() === "none" ? "اشترك في الباقة" : "ترقية الباقة";
      if (!intro.isConnected) page.before(intro);
      drawButton();
    } else { play(false); intro.remove(); }
  }
  document.addEventListener("plan:changed", lock);
  lock();
})();
