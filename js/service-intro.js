/* The page of a service that is outside the customer's plan: what it does, a clip of how it works, and what the plan includes.
   Load js/services.js first. The page wraps its content in <div class="sv-page" data-service="nominated | manage | results | writer | team">.
   The real page stays under the explanation, faded and not usable. The backend can leave its content out.
   The clip is made of captures of the platform (images/clip) and HTML, so it has no video file. Names, numbers and dates in it are samples. */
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
  const pop = (title, body, out = 999) => win("المناقصات المرشحة", '<div class="sx-ghost"><i></i><i></i><i></i></div>')
    + `<div class="sx-over" data-in="0" data-out="${out}"><div class="sx-pop"><div class="sx-pop-head"><b>${title}</b><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></div><div class="sx-in">${body}</div></div></div>`;
  const field = (label, value, type, cls = "") => `<div class="sx-field"><span>${label}</span><b class="${cls}" data-type="${type}">${value}</b></div>`;
  const button = (text, cls, press, extra = "") => `<span class="sx-btn ${cls}" data-cls="press@${press}-${press + 0.25}${extra}">${text}</span>`;
  const toast = (text, at) => `<div class="sx-toast" data-in="${at}">${ICON.check}<span>${text}</span></div>`;
  const ring = (days, big = "") => `<span class="sx-ring ${big}" style="--p:${Math.min(100, days * 5)}"><b>${days}</b><small>يوم</small></span>`;
  const tender = (title, agency, days, at, extra = "") => `<div class="sx-tender"${at === undefined ? "" : ` data-in="${at}"`}><span><b>${title}</b><small>${agency}</small>${BADGE}</span>${extra}${ring(days)}</div>`;
  const chip = (text, at, cls = "") => `<span class="sx-chip ${cls}" data-cls="sel@${at}">${text}</span>`;
  const file = (name, note, at, side = "") => `<div class="sx-file"${at === undefined ? "" : ` data-in="${at}"`}><i>PDF</i><span><b>${name}</b><small>${note}</small></span>${side}</div>`;
  // the document reader: the page list beside the open page, which moves up so that all of it is seen
  const READ = [["tech", 0, 1.8, 4.5], ["tech", 1, 4.5, 6.900], ["tech", 2, 6.900, 9.300], ["tech", 3, 9.300, 11.700], ["tech", 4, 11.700, 14.100], ["fin", 0, 14.100, 17.200]];
  const rail = (doc, a, z) => `<div data-in="${a}" data-out="${z}">${READ.filter((p) => p[0] === doc).map(([d, i, from, to]) => `<span data-cls="sel@${from}-${to}">${paper(d, i)}</span>`).join("")}</div>`;
  const review = (name) => ({ name, text: "عرض فني بخطة تنفيذ وفريق ومطابقة للاشتراطات، وعرض مالي بالأسعار والضريبة.", len: 20.5,
    aim: [[0, ".sx-top"], [0.5, ".a1"], [2, ".sx-top"]],
    html: `<div class="sx-fill" data-in="0" data-out="1.8">${win("الملفات النهائية", file("العرض الفني", "ملف PDF", undefined, button("استعراض", "a1", 1.3)) + file("العرض المالي", "ملف PDF", undefined, '<span class="sx-btn is-line">استعراض</span>'))}</div>
      <div class="sx-fill" data-in="1.8" data-out="17.2">${app(`<div class="sx-docs"><span data-cls="sel@1.8-14.1">العرض الفني</span><span data-cls="sel@14.1">العرض المالي</span></div>
        <div class="sx-read"><div class="sx-rail">${rail("tech", 1.8, 14.1)}${rail("fin", 14.1, 17.2)}</div><div class="sx-view">${READ.map(([d, i, a, z]) => `<div data-in="${a}" data-out="${z}"><div data-cls="zoom@${a + 0.9}">${paper(d, i)}</div></div>`).join("")}</div></div>`, "is-flush")}</div>
      <div class="sx-fill" data-in="17.2">${app(`<div class="sx-final"><div><figure>${paper("tech", 0)}<figcaption>العرض الفني</figcaption></figure><figure>${paper("fin", 0)}<figcaption>العرض المالي</figcaption></figure></div><p data-in="17.9">${ICON.check}العرضان جاهزان للتقديم</p></div>`, "is-flush")}</div>` });

  /* Steps of the board, the writer and the team: captures of the platform itself, in images/clip (name-w: wide, name-n: phone).
     When one of these screens changes, capture it again at the same size (1366 x 845 and 400 x 520).
     POINT: where the pointer presses, in % of the picture: wide x, y, then phone x, y. */
  const POINT = {"m-start": [9.7,17.5,50.0,46.5], "m-add0": [50.0,48.0,50.0,66.7], "m-add1": [32.0,48.0,9.0,66.7], "m-add2": [60.0,87.7,73.8,92.7], "m-board1": [76.7,27.9,14.0,50.1], "m-board2": [52.4,31.4,73.8,92.7], "m-board4": [28.0,31.4,73.8,92.7], "m-open": [36.1,71.7,50.0,51.9], "m-page": [79.2,12.8,40.4,18.2], "w-start":[38.4,49.3,50.0,73.7], "w-data0":[38.4,52.9,50.0,69.5], "w-data1":[38.4,63.2,50.0,86.2], "w-data2":[10.1,72.9,39.2,75.7], "w-docs0":[38.4,62.3,50.0,50.1], "w-docs1":[10.1,77.7], "w-team0":[17.7,43.1,76.2,61.3], "w-contracts":[11.5,93.8,39.2,90.1], "w-chat1":[14.6,80.6,17.0,93.4], "t-list":[8.4,36.1,80.0,26.8], "t-new1":[32.0,56.2,9.0,54.6], "t-new2":[40.3,83.5,83.8,54.7], "t-new3":[60.0,92.2,73.8,92.7], "t-team0":[9.3,50.7,50.0,36.9], "t-team1":[60.0,88.6,73.8,92.7], "t-cont0":[8.7,50.7,50.0,31.5], "t-cont1":[60.0,88.6,73.8,92.7]};
  // parts: [closer to x%, y%, times, [[picture, from, to], ...]]
  const film = (name, text, len, parts) => ({ name, text, len,
    aim: parts.flatMap(([, , , shots]) => shots.map(([k, a]) => [a, POINT[k] ? `.at-${k}` : ".sx-top"])),
    html: parts.map(([x, y, by, shots], i) => `<div class="sx-cam" data-in="${shots[0][1]}" data-out="${shots.at(-1)[2]}"><div style="--at:${x}% ${y}%;--by:${by}" data-cls="near@${shots[0][1] + (i ? 0 : 0.6)}">${shots.map(([k, from, to]) => {
      const p = POINT[k];
      return `<div class="sx-shot" data-in="${from}" data-out="${to}"><img alt="" data-shot="${k}">${p ? `<i class="at-${k}" style="--x:${p[0]}%;--y:${p[1]}%;--nx:${p[2] ?? -20}%;--ny:${p[3] ?? -20}%" data-cls="press@${(to - 0.4).toFixed(2)}-${(to - 0.1).toFixed(2)}"></i>` : ""}</div>`;
    }).join("")}</div></div>`).join("") });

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
      film("أضف المناقصة برقمها", "تكتب الرقم المرجعي، ونحضر بياناتها من منصة اعتماد لتؤكد إضافتها.", 11, [
        [0, 10, 1.35, [["m-start", 0, 2]]],
        [50, 45, 1.5, [["m-add0", 2, 3.2], ["m-add1", 3.2, 4.8]]], [50, 90, 1.25, [["m-add2", 4.8, 7.4]]],
        [85, 100, 1.2, [["m-board0", 7.4, 11]]]]),
      film("انقلها بين المراحل", "تسحب المناقصة إلى مرحلتها الجديدة، من المعاينة حتى الترسية.", 10, [
        [100, 10, 1.25, [["m-board1", 0, 2], ["m-board2", 2, 3.6], ["m-board3", 3.6, 5.2], ["m-board4", 5.2, 6.8], ["m-board5", 6.8, 10]]]]),
      film("لا يفوتك موعد", "ترى الوقت المتبقي على كل مناقصة، ومواعيدها كاملة في صفحة التفاصيل.", 10, [
        [40, 45, 1.25, [["m-open", 0, 2.2]]], [100, 10, 1.25, [["m-page", 2.2, 4.8]]], [100, 60, 1.2, [["m-dates", 4.8, 10]]]])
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
      film("أدخل بيانات المنافسة ومستنداتها", "تكتب اسم المنافسة ورقمها المرجعي، ثم ترفع كراسة الشروط وجدول الكميات.", 11, [
        [5, 50, 1.3, [["w-start", 0, 2]]],
        [5, 35, 1.35, [["w-data0", 2, 2.9], ["w-data1", 2.9, 4.2], ["w-data2", 4.2, 5.8]]],
        [5, 45, 1.35, [["w-docs0", 5.8, 8.2]]], [5, 60, 1.35, [["w-docs1", 8.2, 11]]]]),
      film("أضف فريقك وعقودك", "تضيف أعضاء الفريق وعقودك السابقة لتظهر في العرض، ثم تضغط إنشاء العرض.", 10.5, [
        [5, 30, 1.35, [["w-team0", 0, 1.8]]], [5, 40, 1.35, [["w-team1", 1.8, 4.6]]], [5, 60, 1.35, [["w-team2", 4.6, 7.2]]], [5, 95, 1.35, [["w-contracts", 7.2, 10.5]]]]),
      film("استلم عرضك وعدّله في المحادثة", "يجهّز الكاتب عرضك على مراحل، ثم تطلب أي تعديل ويصلك إصدار جديد من الملف.", 13, [
        [50, 40, 1.1, [["w-make", 0, 3.2]]],
        [8, 58, 1.4, [["w-chat0", 3.2, 5.6], ["w-chat1", 5.6, 7.8], ["w-chat2", 7.8, 9.2], ["w-chat3", 9.2, 13]]]]),
      review("راجع العرض قبل التقديم")
    ],
    team: [
      film("اطلب العرض", "تكتب الرقم المرجعي، وتتأكد من بيانات المناقصة، ثم ترسل الطلب.", 13, [
        [0, 40, 1.3, [["t-list", 0, 2]]],
        [50, 35, 1.5, [["t-new0", 2, 3.4], ["t-new1", 3.4, 5]]], [50, 92, 1.4, [["t-new2", 5, 7.6], ["t-new3", 7.6, 9.6]]],
        [50, 100, 1.12, [["t-sent", 9.6, 13]]]]),
      film("ناقش المختص واتفقا على اجتماع", "يراجع الكراسة معك في محادثة خاصة بالطلب، وتتفقان فيها على موعد الاجتماع.", 13.5, [
        [50, 20, 1, [["t-req", 0, 2.4]]],
        [50, 85, 1, [["t-msg1", 2.4, 5.2], ["t-msg2", 5.2, 7], ["t-msg3", 7, 9.2], ["t-msg4", 9.2, 10.6], ["t-msg5", 10.6, 13.5]]]]),
      film("أضف فريقك وعقودك", "تضيفهم من تفاصيل الطلب، ليظهروا في العرض ويثبتوا خبرتك.", 11, [
        [0, 45, 1.25, [["t-team0", 0, 2]]], [50, 50, 1.15, [["t-team1", 2, 5.4]]],
        [0, 45, 1.25, [["t-cont0", 5.4, 7.2]]], [50, 50, 1.15, [["t-cont1", 7.2, 11]]]]),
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
  const c = COPY[service], p = PLANS[plan], clips = CLIPS[service];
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
      <div class="sv-card"><h4>ما تشمله ${p.name}</h4><ul class="sv-list" style="--n:${list.length === 6 ? 3 : list.length}">${list.map(([k, n, t]) => `<li${k === service ? ' class="is-this"' : ""}>${ICON.check}<span><b>${n}</b><small>${t}</small></span></li>`).join("")}</ul>${service === "team" ? '<p class="sv-note">يحتاج الفريق 72 ساعة على الأقل قبل موعد التقديم.</p>' : ""}</div>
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
    for (const e of $$("[data-shot]")) {
      const src = `images/clip/${e.dataset.shot}-${narrow ? "n" : "w"}.webp`;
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
