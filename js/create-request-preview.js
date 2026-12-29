/* Preview only: sample answers for the "إنشاء طلب" pop-up, example numbers inside it, and the new request in the list.
   For production, delete this file and its <script> tag, and set TrsyatRequest.lookup to the real request. */
(function () {
  const en = document.documentElement.lang.startsWith("en");
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const STATUS = en ? "Available" : "متاحة";
  const OFFLINE = "261239009999";
  const base = en
    ? { platform: "Etimad Platform", activity: "Security and safety", documentPrice: "500.00", status: STATUS, publishedOn: day(-4), deadline: day(18), resultsOn: day(32) }
    : { platform: "منصة اعتماد", activity: "أنشطة الأمن و السلامة", documentPrice: "500.00", status: STATUS, publishedOn: day(-4), deadline: day(18), resultsOn: day(32) };
  const samples = [
    { ...base, reference: "261239005230", title: en ? "Maintenance and operation of fire alarm and firefighting systems" : "صيانة وتشغيل أنظمة الإنذار ومكافحة الحريق", agency: en ? "Ministry of Health" : "وزارة الصحة" },
    { ...base, reference: "261239005118", title: en ? "Supply of safety equipment" : "توريد معدات السلامة", agency: en ? "Riyadh Municipality" : "أمانة منطقة الرياض", publishedOn: day(-20), deadline: day(1), resultsOn: day(15) },
    { ...base, reference: "261239004871", title: en ? "Operation of security control rooms" : "تشغيل غرف التحكم الأمني", agency: en ? "Ministry of Education" : "وزارة التعليم", available: false },
  ];
  const api = window.TrsyatRequest;
  api.lookup = async (reference) => {
    await wait(900);
    if (reference === OFFLINE) throw new Error("offline");
    return samples.find((t) => t.reference === reference) || null;
  };
  api.send = () => wait(900);

  /* ---------- Example numbers ---------- */
  const input = document.getElementById("create-reference");
  const row = document.createElement("div");
  row.className = "add-tender-samples mt-3";
  row.append(Object.assign(document.createElement("span"), { textContent: en ? "Prototype examples:" : "أمثلة للتجربة في النموذج:" }));
  [
    [en ? "Found" : "مناقصة موجودة", samples[0].reference],
    [en ? "Not found" : "غير موجودة", "261239000001"],
    [en ? "Not in the plan" : "غير متاحة للباقة", samples[2].reference],
    [en ? "Less than 72 hours" : "أقل من 72 ساعة", samples[1].reference],
    [en ? "Connection problem" : "تعذر الاتصال", OFFLINE],
  ].forEach(([label, reference]) => {
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: label });
    button.addEventListener("click", () => {
      input.value = reference;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      document.getElementById("lookup-tender").click();
    });
    row.append(button);
  });
  document.getElementById("lookup-status").after(row);

  /* ---------- After sending: the page as the backend would show it ---------- */
  document.addEventListener("request:sent", (e) => {
    const { kind, type, tender } = e.detail;
    const table = document.querySelector(".competition-table");
    const tr = table.tBodies[0].rows[0].cloneNode(true);
    const cell = tr.cells;
    const names = en
      ? { Both: "Technical and financial proposal", Financial: "Financial proposal", Technical: "Technical proposal", consultation: "Consultation", status: "Under review" }
      : { Both: "عرض فني ومالي", Financial: "عرض مالي", Technical: "عرض فني", consultation: "طلب استشارة", status: "قيد المراجعة" };
    cell[0].querySelector("span").textContent = tender.reference;
    const title = cell[1].querySelector(".fw-medium") || cell[1].querySelector(".sm-logo + span");
    title.textContent = tender.title;
    title.classList.add("text-wrap");
    if (title.nextElementSibling) title.nextElementSibling.textContent = tender.agency;
    cell[2].querySelector(".black-text").textContent = tender.activity;
    cell[3].querySelector(".fw-medium").firstChild.textContent = tender.documentPrice + " ";
    cell[4].querySelector(".prim-sec").textContent = names[kind === "proposal" ? type : "consultation"];
    const badge = cell[5].querySelector("span");
    badge.className = badge.className.replace(/badge-success|badge-rejected|badge-draft|prim-opacity-outlined/, "badge-reviewed");
    badge.textContent = names.status;
    const link = cell[6].querySelector("a");
    link.removeAttribute("onclick");
    if (en) link.href = "proposals-consultations-details-ltr.html";
    if (window.jQuery?.fn.DataTable?.isDataTable(table)) jQuery(table).DataTable().row.add(tr).draw(false);
    table.tBodies[0].prepend(tr);
    tr.classList.add("is-new");
    setTimeout(() => tr.classList.remove("is-new"), 2400);
    setTimeout(() => window.scrollTo({ top: tr.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: "smooth" }), 350);

    const radio = document.getElementById(kind === "proposal" ? "type1" : "type2");
    if (radio.dataset.today) radio.dataset.today = Number(radio.dataset.today) - 1;
    radio.dispatchEvent(new Event("change", { bubbles: true }));
    
    const add = (el, n) => (el.textContent = el.textContent.replace(/\d+/, (v) => Number(v) + n));
    const card = document.querySelectorAll(".cd-quota-card")[kind === "proposal" ? 0 : 1];
    add(card.querySelector(".cd-legend-reserved"), 1);
    add(card.querySelectorAll("dd")[2], 1);
    add(card.querySelector(".cd-quota-daily strong"), -1);
    const tabs = document.querySelectorAll("#sub-nav-tab .nav-link"), tab = tabs[kind === "proposal" ? 1 : 2];
    [tabs[0], tab].forEach((el) => (el.firstChild.textContent = el.firstChild.textContent.replace(/\d+/, (v) => Number(v) + 1)));
    const counts = document.querySelectorAll(".filter-btns [data-count]"); // all, under review
    add(counts[0], 1);
    add(counts[1], 1);
    const left = tab.querySelector("span");
    left.textContent = left.textContent.replace(/\d+$/, radio.dataset.today);
    if (kind !== "proposal") return;
    add(card.querySelector(".cd-quota-main strong"), -1);
    add(card.querySelector(".cd-meter-legend .ms-auto"), -1);
    card.querySelector(".cd-meter-reserved").style.width = parseFloat(card.querySelector(".cd-meter-reserved").style.width) + 20 + "%";
    left.textContent = left.textContent.replace(/\d+/, card.querySelector(".cd-quota-main strong").textContent);
  });
})();
