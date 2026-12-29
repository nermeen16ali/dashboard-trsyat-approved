/* Support page: search for an answer, support requests with their conversations, new request, common questions.
   Content and server functions: js/support-data.js. Styles: css/support.css.
   Links: support.html?new=plan opens the new request form on a topic, support.html?request=1048 opens a request. */
(function () {
  "use strict";
  const S = window.TrsyatSupport, { en, topics, faqs, contact, hours, api } = S;
  const videos = window.TrsyatGuide.videos, F = window.TrsyatFeedback;
  const $ = (id) => document.getElementById(id);
    const still = matchMedia("(prefers-reduced-motion: reduce)");
  const MAX_MB = 20, MAX_FILES = 5;

  const T = en ? {
    status: { open: "In progress", waiting: "Waiting for you", solved: "Solved" },
    active: "Active", you: "You", team: "Trsyat team", number: "Request number", requests: "Technical support requests", noMatch: "No request matches your search.", noneYet: "Your requests will appear here.", topic: "Topic", tender: "Tender reference",  today: "Today", yesterday: "Yesterday",
    question: "Question", video: "Video", found: (n) => (n === 1 ? "1 result" : `${n} results`),
    none: (q) => `No answer matches “${q}”`, askNone: "Send it to the technical support team and they will reply here.", askMore: "Did not find your answer?", ask: "Send your question",
    remove: (n) => `Remove ${n}`, type: (n) => `${n} cannot be attached. Accepted: PDF, Word, Excel, JPG, PNG and ZIP.`, big: (n) => `${n} is larger than ${MAX_MB} MB.`, many: `You can attach up to ${MAX_FILES} files.`,
    failed: "Your message was not sent", failedText: "Your text is still here. Check your connection and try again.", failedNew: "Your request was not sent", again: "Try again",
    sent: (id) => `Your request was sent. Its number is ${id}.`, solved: "The request is marked as solved.", reopened: "The request is open again.",
    openNow: "Available now", closed: "Outside working hours",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], range: (a, b, c, d) => `${a} to ${b}, ${c} to ${d}`,
    rateAsk: "How was the support on this request?", good: "Good", bad: "Could be better", rated: "Thank you, your rating was recorded.", reopen: "Reopen the request", allTopics: "All questions"
  } : {
    status: { open: "قيد المعالجة", waiting: "بانتظار ردك", solved: "تم الحل" },
    active: "مفتوحة", you: "أنت", team: "فريق ترسيات", number: "رقم الطلب", requests: "طلبات الدعم الفني", noMatch: "لا يوجد طلب يطابق بحثك.", noneYet: "ستظهر طلباتك هنا.", topic: "الموضوع", tender: "الرقم المرجعي للمناقصة",  today: "اليوم", yesterday: "أمس",
    question: "سؤال", video: "فيديو", found: (n) => (n === 1 ? "نتيجة واحدة" : n === 2 ? "نتيجتان" : `${n} نتائج`),
    none: (q) => `لا توجد إجابة تطابق «${q}»`, askNone: "أرسل سؤالك إلى فريق الدعم الفني وسيصلك الرد هنا.", askMore: "لم تجد إجابتك؟", ask: "أرسل سؤالك",
    remove: (n) => `إزالة ${n}`, type: (n) => `لا يمكن إرفاق ⁨${n}⁩. الصيغ المقبولة: PDF وWord وExcel وJPG وPNG وZIP.`, big: (n) => `حجم ⁨${n}⁩ أكبر من ${MAX_MB} ميغابايت.`, many: `يمكنك إرفاق ${MAX_FILES} ملفات كحد أقصى.`,
    failed: "لم تُرسل رسالتك", failedText: "النص محفوظ هنا. تأكد من اتصالك وحاول مرة أخرى.", failedNew: "لم يُرسل طلبك", again: "إعادة المحاولة",
    sent: (id) => `تم إرسال طلبك، ورقمه ${id}.`, solved: "تم تحديد الطلب كمحلول.", reopened: "أُعيد فتح الطلب.",
    openNow: "متاح الآن", closed: "خارج أوقات العمل",
    days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], range: (a, b, c, d) => `من ${a} إلى ${b}، ${c} حتى ${d}`,
    rateAsk: "كيف كان الدعم في هذا الطلب؟", good: "جيد", bad: "يحتاج إلى تحسين", rated: "شكرًا لك، سجّلنا تقييمك.", reopen: "إعادة فتح الطلب", allTopics: "جميع الأسئلة"
  };

  const icon = (path, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
  const I = {
    file: '<path d="M20 10.500V8.500L14.500 3H8C5 3 4 4 4 7v10c0 3 1 4 4 4h8c3 0 4-1 4-4v-6.500Z"/><path opacity=".5" d="M14.500 3v3c0 2 1 3 3 3H20"/>',
    send: '<path d="M20.500 3.500 14 20.500l-3.800-6.700L3.500 10l17-6.500Z"/><path opacity=".5" d="m10.200 13.800 4-4"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>', down: '<path d="m6 9 6 6 6-6"/>', play: '<circle cx="12" cy="12" r="9" opacity=".5"/><path d="M10 8.500v7l5.500-3.500L10 8.500Z"/>',
    ask: '<circle cx="12" cy="12" r="9" opacity=".5"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.500 2.200c-.8.400-1.200.900-1.200 1.800M12 16.500h.01"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', go: en ? '<path d="M5 12h14M13 6l6 6-6 6"/>' : '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    card: '<path d="M3 9.500h18" opacity=".5"/><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15h3"/>',
    user: '<circle cx="12" cy="8" r="4" opacity=".5"/><path d="M5 20c.500-3.500 3.200-5.500 7-5.500s6.500 2 7 5.500"/>',
    reopen: '<path d="M20.500 12a8.500 8.500 0 1 1-2.500-6l2.500 2.500"/><path d="M20.500 3.500v5h-5"/>',
    up: '<path d="M7 10.500 11 3c1.700 0 2.800 1.200 2.500 3l-.6 3.500h5a2 2 0 0 1 2 2.400l-1.300 6.500a2 2 0 0 1-2 1.600H7"/><path opacity=".5" d="M7 10.500v9.500H4v-9.500h3Z"/>',
  };
  I.thumbDown = `<g transform="rotate(180 12 12)">${I.up}</g>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const loc = en ? "en-GB" : "ar-EG-u-nu-latn";
  const clock = (d) => d.toLocaleTimeString(en ? "en-US" : loc, { hour: "numeric", minute: "2-digit" });
  function day(d) {
    const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
    return days === 0 ? T.today : days === 1 ? T.yesterday : [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, "0")).join("/");
  }
  const brief = (d) => (day(d) === T.today ? clock(d) : day(d));
  // the badges of the requests pages
  const badge = (s) => `<span class="request-status-badge ${{ open: "badge-ended", waiting: "badge-reviewed sup-wait", solved: "badge-success" }[s]}">${T.status[s]}</span>`;

  /* ---------- Attached files: a list with a remove button, kept in the field so they are sent with the form ---------- */
  function files(input, box, note) {
    let list = [];
    const draw = () => {
      const all = new DataTransfer();
      list.forEach((f) => all.items.add(f));
      input.files = all.files;
      box.innerHTML = list.map((f, i) => `<li>${icon(I.file, 16)}<bdi>${esc(f.name)}</bdi><button type="button" data-i="${i}" aria-label="${esc(T.remove(f.name))}">${icon(I.x, 14)}</button></li>`).join("");
      box.hidden = !list.length;
    };
    const say = (text) => { note.textContent = text; note.hidden = !text; };
    const types = (input.accept || "").split(",").map((x) => x.trim()).filter(Boolean);
    const add = (more) => {
      say("");
      for (const f of more) {
        if (types.length && !types.some((x) => f.name.toLowerCase().endsWith(x))) say(T.type(f.name));
        else if (f.size > MAX_MB * 1048576) say(T.big(f.name));
        else if (list.length >= MAX_FILES) say(T.many);
        else list.push(f);
      }
      draw();
    };
    input.addEventListener("change", () => add([...input.files]));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      list.splice(+b.dataset.i, 1);
      say("");
      draw();
      (box.querySelector("button") || input.labels[0]).focus();
    });
    return { add, clear: () => ((list = []), say(""), draw()), names: () => list.map((f) => f.name) };
  }
  /* A label that opens a file field also works from the keyboard. */
  document.querySelectorAll(".sup label[tabindex], #supRequestModal label[tabindex]").forEach((l) =>
    l.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), l.click())));

  /* ---------- Search ---------- */
  // the same word typed in different ways still matches
  const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[؟?.,،«»“”"!:]/g, " ").trim();
  const COMMON = new Set(plain("كيف ما ماذا لماذا متى اين هل في من الى على عن لا لم مع او و انا لي هذا هذه عند بعد قبل كل ان يمكن يمكنني اريد how what why when where can do does i my the a an to of in on is not it and or for with me").split(/\s+/));
  const SAME = Object.entries(en
    ? { "sign login log passcode": "password", "bill receipt billing": "invoice", "excel upload pdf attachment": "document", "price prices competitor": "bidders", "stuck stopped limit quota": "limit", "downgrade cancel cheaper": "lower", "pay payment transfer bank": "transfer", "credit": "balance" }
    : { "السر باسورد الباسورد الرقم السري": "كلمه المرور", "فاتوره الفاتوره فاتورتي": "فواتير", "رفع ملف ملفات اكسل": "مستندات", "منافس المنافسين سعر": "اسعار", "واقف معلق حد": "حدك اليومي", "تخفيض الغاء ارخص": "اقل", "دفع حواله تحويل بنك": "التحويل البنكي", "ايميل بريد": "البريد الإلكتروني", "رصيد حصه": "رصيد" });
  function stems(text) {
    return plain(text).split(/\s+/).filter((w) => w.length > 1 && !COMMON.has(w)).map((w) => {
      const same = SAME.filter(([k]) => k.split(" ").includes(w)).map(([, v]) => v);
      return [w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, "") : w, ...same];
    });
  }
  const index = [
    ...faqs.map((f) => ({ kind: "question", item: f, title: f.q, where: topics[f.topic], strong: plain(f.q), rest: plain(`${f.a} ${topics[f.topic]}`) })),
    ...videos.map((v) => ({ kind: "video", item: v, title: v.title, where: window.TrsyatGuide.sections[v.section], strong: plain(v.title), rest: plain(`${v.text} ${v.points.join(" ")}`) }))
  ];
  function find(text) {
    const words = stems(text);
    if (!words.length) return [];
    return index.map((x) => {
      let hits = 0, score = x.kind === "question" ? 0.5 : 0;
      words.forEach((forms) => {
        const strong = forms.some((w) => x.strong.includes(w)), rest = !strong && forms.some((w) => x.rest.includes(w));
        if (strong || rest) hits++;
        score += strong ? 3 : rest ? 1 : 0;
      });
      return { ...x, hits, score };
    }).filter((x) => x.hits >= Math.ceil(words.length / 2)).sort((a, b) => b.score - a.score);
  }

  const search = $("supSearch"), results = $("supResults");
  function showResults() {
    const text = search.value.trim();
    const list = text.length > 1 ? find(text).slice(0, 5) : [];
    results.hidden = text.length < 2;
    $("supClear").hidden = !search.value;
    if (results.hidden) return ($("supFound").textContent = "");
    results.innerHTML = (list.length ? `<ul>${list.map((x) => `<li><a href="${x.kind === "video" ? `user-guide-details${en ? "-ltr" : ""}.html?v=${x.item.id}` : `#${x.item.id}`}"${x.kind === "question" ? ` data-faq="${x.item.id}"` : ""}>
        <span class="sup-result-icon">${icon(x.kind === "video" ? I.play : I.ask, 20)}</span>
        <span><span class="sup-result-title">${esc(x.title)}</span><span class="sup-result-where">${T[x.kind]}${en ? ", " : "، "}${esc(x.where)}</span></span></a></li>`).join("")}</ul>` : "") +
      `<div class="sup-results-ask"><p>${list.length ? T.askMore : `<strong>${esc(T.none(text))}</strong>${T.askNone}`}</p><button type="button" class="t-btn t-btn--${list.length ? "quiet" : "primary"} t-btn--sm" data-sup-new data-from-search>${T.ask}</button></div>`;
    $("supFound").textContent = list.length ? T.found(list.length) : T.none(text);
  }
  search.addEventListener("input", showResults);
  search.addEventListener("focus", showResults);
  $("supClear").addEventListener("click", () => { search.value = ""; showResults(); search.focus(); });
  $("supFind").addEventListener("submit", (e) => { e.preventDefault(); showResults(); results.querySelector("a, button")?.focus(); });
  $("supFind").addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !results.hidden) { search.focus(); results.hidden = true; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const stops = [search, ...results.querySelectorAll("a, button")], next = stops[stops.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1)];
    if (results.hidden || !next) return;
    e.preventDefault();
    next.focus();
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#supFind")) results.hidden = true; });
  $("supFind").addEventListener("focusout", (e) => { if (e.relatedTarget && !e.relatedTarget.closest("#supFind")) results.hidden = true; });

  /* ---------- Common questions ---------- */
  let topic = "", every = false;
  // before "show all": the most asked, and the first question of each topic
  const picked = faqs.filter((f, i) => f.top || faqs.findIndex((x) => x.topic === f.topic) === i);
  // each topic has the icon of its page in the main menu
  const menu = (page) => document.querySelector(`#tabsContainer a[href="${page}${en ? "-ltr" : ""}.html"] svg`)?.outerHTML || icon(I.ask, 20);
  const topicIcon = {
    nominated: menu("nominated-tenders"), manage: menu("tenders-management"), results: menu("tenders-results"), generator: menu("smart-proposal-generator"), team: menu("proposals-consultations"),
    plan: icon(I.card, 20), account: icon(I.user, 20)
  };
  function faqTopics() {
    const used = Object.keys(topics).filter((t) => faqs.some((f) => f.topic === t));
    $("supTopics").innerHTML = ["", ...used].map((t) => `<button type="button" data-topic="${t}" class="${t === topic ? "active" : ""}" aria-pressed="${t === topic}">${t ? esc(topics[t]) : T.allTopics}</button>`).join("");
  }
  function faqList() {
    $("supMore").hidden = Boolean(topic) || every;
    const list = topic ? faqs.filter((f) => f.topic === topic) : every ? faqs : picked, half = Math.ceil(list.length / 2);
    // two separate columns, so opening an answer moves only the questions under it
    $("supFaq").innerHTML = [list.slice(0, half), list.slice(half)].map((side) => `<div>${side.map((f) => `<details class="sup-faq" id="${f.id}"><summary><span class="pf-icon" aria-hidden="true">${topicIcon[f.topic] || icon(I.ask, 20)}</span><span class="sup-q">${esc(f.q)}${topic ? "" : `<small>${esc(topics[f.topic])}</small>`}</span>${icon(I.down, 20)}</summary>
      <div class="sup-answer"><p>${esc(f.a)}</p>
        <div class="sup-answer-foot">${f.href.startsWith("#new:")
          ? `<button type="button" class="t-btn t-btn--strong t-btn--sm" data-sup-new="${f.href.slice(5)}">${icon(I.send)}${esc(f.action)}</button>`
          : f.href.startsWith("user-guide")
            ? `<a class="t-btn t-btn--strong t-btn--sm" href="${f.href}">${icon(I.play)}${esc(f.action)}</a>`
            : `<a class="t-btn t-btn--strong t-btn--sm t-btn--next" href="${f.href}">${esc(f.action)}${icon(I.go)}</a>`}
        </div></div></details>`).join("")}</div>`).join("");
  }
  $("supTopics").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    topic = b.dataset.topic;
    $("supTopics").querySelectorAll("button").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    faqList();
  });
  $("supMore").addEventListener("click", () => {
    const seen = new Set(picked), next = faqs.find((f) => !seen.has(f));
    every = true;
    faqList();
    $(next.id).querySelector("summary").focus();
  });
  function openFaq(id) {
    if (!$(id)) { topic = ""; every = !picked.some((f) => f.id === id); faqTopics(); faqList(); }
    const el = $(id);
    el.open = true;
    el.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" });
    el.querySelector("summary").focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-faq]");
    if (!a) return;
    e.preventDefault();
    results.hidden = true;
    openFaq(a.dataset.faq);
  });

  /* ---------- Guide videos: how to start with the main services ---------- */
  $("supVideos").innerHTML = ["preferences", "add-tender", "create-proposal", "request"].map((id) => videos.find((v) => v.id === id)).filter(Boolean).map((v) =>
    `<li><a class="ug-card" href="user-guide-details${en ? "-ltr" : ""}.html?v=${v.id}"><span class="ug-thumb"><img src="${v.image}" alt="" loading="lazy" width="1120" height="630"><span class="ug-play"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.500v13l10.500-6.500L8 5.500Z"/></svg></span></span>
      <span class="ug-card-title">${esc(v.title)}</span><span class="ug-card-text">${esc(v.text)}</span></a></li>`).join("");

  /* ---------- Contact ---------- */
  function hour(h) {
    return en ? `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}` : `${h % 12 || 12} ${h < 12 ? "صباحًا" : "مساءً"}`;
  }
  // open or closed by the team hours and official holidays, checked again every minute. S.team(true | false) from the server wins over the hours
  let teamOpen = null;
  function drawTeam() {
    const now = new Date(Date.now() + 3 * 36e5), today = now.getUTCDay(), h = now.getUTCHours(); // Saudi time, UTC+3
    const off = (hours.holidays || []).includes(now.toISOString().slice(0, 10));
    const open = teamOpen ?? (!off && hours.days.includes(today) && h >= hours.from && h < hours.to);
    const badge = $("supTeam"), text = open ? T.openNow : T.closed;
    if (badge.textContent === text) return;
    badge.className = `request-status-badge ${open ? "badge-success" : "badge-ended"}`;
    badge.textContent = text;
  }
  S.team = (open = null) => { teamOpen = open; drawTeam(); };
  drawTeam();
  setInterval(drawTeam, 60000);
  (function reach() {
    $("supHours").textContent = T.range(T.days[hours.days[0]], T.days[hours.days.at(-1)], hour(hours.from), hour(hours.to));
    const real = (n) => !/X/.test(n);
    [["Whatsapp", contact.whatsapp, `https://wa.me/${contact.whatsapp.replace(/\D/g, "").replace(/^0/, "966")}`], ["Phone", contact.phone, `tel:${contact.phone}`], ["Email", contact.email, `mailto:${contact.email}`]].forEach(([k, v, href]) => {
      const el = $(`sup${k}`);
      el.querySelector("bdi").textContent = v;
      if (real(v)) el.href = href; // a placeholder is not a link
    });
  })();

  /* ---------- Requests ---------- */
  const talk = $("supTalk"), form = $("supportForm"), body = $("supportBody"), reply = files($("supportAttachment"), $("supReplyFiles"), $("supReplyFilesNote"));
  const drafts = {};
  let requests = S.requests, state = "", current = null;
  const at = (r) => r.messages.at(-1).at;
  // what waits for the customer comes first, then the newest
  const sorted = () => [...requests].sort((a, b) => (b.status === "waiting") - (a.status === "waiting") || at(b) - at(a));
  const note = (text) => `<p class="fz-12 text-gray text-center py-3 mb-0">${text}</p>`;

  function drawList() {
    const query = plain($("supListSearch").value), list = state ? [] : sorted().filter((r) => plain(`${r.title} ${r.id} ${r.tender || ""}`).includes(query));
    $("supList").innerHTML = [[T.active, false], [T.status.solved, true]].map(([name, solved]) => {
      const rows = list.filter((r) => (r.status === "solved") === solved);
      return rows.length ? `<h6 class="fz-12 black-text mb-2">${name}</h6><div class="chat-list d-flex flex-column gap-2 mb-3">${rows.map((r) => `<button type="button" class="chat-item w-100 text-start${r === current ? " active" : ""}" data-id="${r.id}" title="${esc(r.title)}"${r === current ? ' aria-current="true"' : ""}>
        <span class="ticket-id text-truncate fz-14 black-text d-block mb-2">${esc(r.title)}</span>
        <span class="sup-item-foot"><time class="fz-12 text-gray" datetime="${at(r).toISOString()}">${brief(at(r))}</time>${r.status === "waiting" ? badge(r.status) : ""}</span></button>`).join("")}</div>` : "";
    }).join("") || (state ? "" : note(requests.length ? T.noMatch : T.noneYet));
    // the closed list on a phone shows the open request
    document.querySelector("#supRequests [data-history-label]").textContent = current ? current.title : T.requests;
  }

  function bubble(m) {
    return `<div class="message-group ${m.from === "me" ? "sent" : "received"}">${m.from === "team" ? `<span class="fz-12 text-gray mb-1">${esc(m.name)}${en ? ", " : "، "}${T.team}</span>` : `<span class="visually-hidden">${T.you}</span>`}
      <div class="message-bubble" dir="auto">${m.text ? esc(m.text) : ""}${m.files?.length ? `<ul class="sup-files">${m.files.map((f) => `<li>${icon(I.file, 16)}<bdi>${esc(f)}</bdi></li>`).join("")}</ul>` : ""}</div>
      <span class="message-time">${clock(m.at)}</span></div>`;
  }
  function drawTalk() {
    const r = current;
    if (!r) return;
    $("supTalkTitle").textContent = r.title;
    $("supTalkMeta").innerHTML = [[T.number, r.id], [T.topic, esc(topics[r.topic])], ...(r.tender ? [[T.tender, esc(r.tender)]] : [])].map(([k, v]) => `<span class="tender-number">${k} <bdi class="fz-14 black-text">${v}</bdi></span>`).join("");
    $("supTalkStatus").innerHTML = badge(r.status);
    let last = "";
    $("supportMessages").innerHTML = r.messages.map((m) => {
      const d = day(m.at), head = d === last ? "" : `<div class="align-self-center fz-12 text-gray">${d}</div>`;
      last = d;
      return head + bubble(m);
    }).join("");
    $("supportMessages").scrollTop = $("supportMessages").scrollHeight;
    const done = r.status === "solved";
    $("supSolve").hidden = done;
    form.hidden = done;
    $("supDone").hidden = !done;
    if (done) $("supDone").innerHTML = `<div class="sup-rate" role="group" aria-label="${T.rateAsk}">${r.rated ? `<p role="status" tabindex="-1">${T.rated}</p>` : `<p>${T.rateAsk}</p><button type="button" class="t-btn t-btn--secondary t-btn--sm" data-rate="good">${icon(I.up)}${T.good}</button><button type="button" class="t-btn t-btn--secondary t-btn--sm" data-rate="bad">${icon(I.thumbDown)}${T.bad}</button>`}</div>
      <button type="button" class="t-btn t-btn--quiet t-btn--sm" data-reopen>${icon(I.reopen)}${T.reopen}</button>`;
  }
  function pick(r) {
    if (current && current !== r) drafts[current.id] = body.value;
    if (current !== r) { reply.clear(); body.value = (r && drafts[r.id]) || ""; $("supReplyNote").classList.add("d-none"); grow(); }
    current = r;
    drawList();
    drawTalk();
  }
  function draw(now = "") {
    state = now;
    const none = Boolean(state) || !requests.length;
    talk.classList.toggle("d-none", none);
    $("supNone").hidden = !none;
    if (none) {
      $("supNoneText").textContent = $("supNoneText").dataset[state || "empty"];
      $("supNoneNew").hidden = Boolean(state);
      $("supRetry").hidden = state !== "error";
    }
    pick(none ? null : requests.includes(current) ? current : sorted()[0]);
  }
  $("supListSearch").addEventListener("input", drawList);
  $("supList").addEventListener("click", (e) => {
    const b = e.target.closest(".chat-item");
    if (!b) return;
    pick(requests.find((r) => r.id === b.dataset.id));
    $("supList").querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
  });
  function setStatus(status, text) {
    const r = current;
    api.status(r.id, status).then(() => {
      r.status = status;
      if (status === "solved") r.solvedAt = new Date();
      pick(r);
      F.toast(text);
      if (status === "open") body.focus();
      else $("supDone").querySelector("button")?.focus();
    });
  }
  // closing a request asks first; it can be reopened after that
  const solveModal = $("supSolveModal");
  $("supSolve").addEventListener("click", () => bootstrap.Modal.getOrCreateInstance(solveModal).show());
  $("supSolveYes").addEventListener("click", () => {
    solveModal.addEventListener("hidden.bs.modal", () => setStatus("solved", T.solved), { once: true });
    bootstrap.Modal.getInstance(solveModal).hide();
  });
  $("supDone").addEventListener("click", (e) => {
    const rate = e.target.closest("[data-rate]");
    if (e.target.closest("[data-reopen]")) return setStatus("open", T.reopened);
    if (!rate) return;
    current.rated = rate.dataset.rate;
    api.rate(current.id, current.rated);
    drawTalk();
    $("supDone").querySelector("[role=status]").focus();
  });

  /* ---------- Reply ---------- */
  function grow() {
    body.style.height = "auto";
    if (body.scrollHeight) body.style.height = `${Math.min(body.scrollHeight + 2, 140)}px`;
  }
  body.addEventListener("input", grow);
  body.addEventListener("keydown", (e) => {
    // Enter sends with a keyboard; on a phone it adds a line
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(hover: hover)").matches) { e.preventDefault(); form.requestSubmit(); }
  });
  let sending = false;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = current, text = body.value.trim(), names = reply.names(), note = $("supReplyNote");
    if (sending || (!text && !names.length)) return body.focus();
    sending = true;
    F.busy(form, true);
    note.classList.add("d-none");
    api.reply(r.id, new FormData(form)).then(() => {
      r.messages.push({ from: "me", at: new Date(), text, files: names });
      r.status = "open";
      drafts[r.id] = "";
      if (current === r) { body.value = ""; reply.clear(); grow(); drawTalk(); body.focus(); }
      drawList();
    }).catch(() => F.note(note, { title: T.failed, text: T.failedText, action: { label: T.again, retry: true, onClick: () => form.requestSubmit() } }))
      .finally(() => { sending = false; F.busy(form, false); });
  });

  /* ---------- New request ---------- */
  const modal = $("supRequestModal"), ask = $("supRequestForm"), title = $("supTitle"), attach = files($("supFiles"), $("supFilesList"), $("supFilesNote"));
  $("supTopic").insertAdjacentHTML("beforeend", Object.entries(topics).map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join(""));
  const showNew = () => bootstrap.Modal.getOrCreateInstance(modal).show();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sup-new]");
    if (!b) return;
    if (b.dataset.supNew) $("supTopic").value = b.dataset.supNew;
    if ("fromSearch" in b.dataset) { title.value = search.value.trim(); results.hidden = true; }
    suggest();
    showNew();
  });
  modal.addEventListener("shown.bs.modal", () => ($("supTopic").value ? (title.value ? $("supDetails") : title) : $("supTopic")).focus());
  $("supBlocks").addEventListener("change", (e) => $("supTenderBox").classList.toggle("d-none", !e.target.checked));
  // answers that match the title, read here without leaving the form
  function suggest() {
    const list = title.value.trim().length > 2 ? find(title.value).filter((x) => x.kind === "question" && x.score >= 3).slice(0, 2) : [];
    const key = list.map((x) => x.item.id).join();
    if ($("supSuggest").dataset.key === key) return;
    $("supSuggest").dataset.key = key;
    $("supSuggest").hidden = !list.length;
    $("supSuggestList").innerHTML = list.map((x) => `<details class="sup-faq"><summary>${esc(x.title)}${icon(I.down, 18)}</summary><div class="sup-answer"><p>${esc(x.item.a)}</p></div></details>`).join("");
  }
  let typing;
  title.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(suggest, 250); });
  const drop = $("supDrop");
  ["dragover", "dragleave", "drop"].forEach((n) => drop.addEventListener(n, (e) => {
    e.preventDefault();
    drop.classList.toggle("dragover", n === "dragover");
    if (n === "drop") attach.add([...e.dataTransfer.files]);
  }));
  // js/feedback.js checks the fields first; this runs only when they are right
  ask.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = $("supRequestNote"), names = attach.names();
    const made = { topic: $("supTopic").value, title: title.value.trim(), tender: $("supBlocks").checked ? $("supTender").value.trim() : "", text: $("supDetails").value.trim() };
    F.busy(ask, true);
    note.classList.add("d-none");
    api.create(new FormData(ask)).then(({ id }) => {
      const r = { id, topic: made.topic, title: made.title, tender: made.tender, status: "open", messages: [{ from: "me", at: new Date(), text: made.text, files: names }] };
      requests.push(r);
      $("supListSearch").value = "";
      ask.reset();
      attach.clear();
      $("supTenderBox").classList.add("d-none");
      suggest();
      modal.addEventListener("hidden.bs.modal", () => {
        draw();
        pick(r);
        F.toast(T.sent(id));
        $("supRequests").scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
        $("supTalkTitle").focus({ preventScroll: true });
      }, { once: true });
      bootstrap.Modal.getInstance(modal).hide();
    }).catch(() => { F.note(note, { title: T.failedNew, text: T.failedText }); F.reveal(note); })
      .finally(() => F.busy(ask, false));
  });

  /* ---------- Start ---------- */
  faqTopics();
  faqList();
  draw();
  const params = new URLSearchParams(location.search), asked = requests.find((r) => r.id === params.get("request"));
  if (asked) { pick(asked); $("supRequests").scrollIntoView(); }
  if (topics[params.get("new")]) { $("supTopic").value = params.get("new"); showNew(); }
  if (faqs.some((f) => `#${f.id}` === location.hash)) openFaq(location.hash.slice(1));

  /* For the server: S.show("loading" | "error" | "") while the list loads, S.set(requests) when it arrives. */
  S.show = draw;
  S.set = (list) => { requests = list; current = null; $("supListSearch").value = ""; draw(); };
  $("supRetry").addEventListener("click", () => document.dispatchEvent(new CustomEvent("support:retry")));
})();
