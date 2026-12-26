/* Preview only: sample answers for the "إضافة منافسة" pop-up, and a row of example numbers inside it.
   For production, delete this file and its <script> tag, and set TrsyatAddTender.lookup / .add to the real requests. */
(function () {
  const en = document.documentElement.lang.startsWith("en");
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const STATUS = en ? "Available" : "متاحة";
  const OFFLINE = "261239009999";
  const samples = [
    en
      ? { reference: "261239005230", title: "Maintenance and operation of fire alarm and firefighting systems", agency: "Ministry of Health", platform: "Etimad Platform", activity: "Security and safety", documentPrice: "500.00", status: STATUS, publishedOn: day(-4), deadline: day(18), resultsOn: day(32) }
      : { reference: "261239005230", title: "صيانة وتشغيل أنظمة الإنذار ومكافحة الحريق", agency: "وزارة الصحة", platform: "منصة اعتماد", activity: "أنشطة الأمن و السلامة", documentPrice: "500.00", status: STATUS, publishedOn: day(-4), deadline: day(18), resultsOn: day(32) },
  ];

  window.TrsyatAddTender.lookup = async (reference) => {
    await wait(900);
    if (reference === OFFLINE) throw new Error("offline");
    return samples.find((t) => t.reference === reference) || null;
  };
  window.TrsyatAddTender.add = () => wait(900);
  window.TrsyatAddTender.remove = () => wait(700);

  const input = document.getElementById("managedTenderReference");
  const board = document.querySelector(".kanban-column [data-reference]");
  const row = document.createElement("div");
  row.className = "add-tender-samples";
  row.append(Object.assign(document.createElement("span"), { textContent: en ? "Prototype examples:" : "أمثلة للتجربة في النموذج:" }));
  [
    [en ? "Found" : "منافسة موجودة", samples[0].reference],
    [en ? "Already added" : "مضافة بالفعل", board?.dataset.reference],
    [en ? "Not found" : "غير موجودة", "261239000001"],
    [en ? "Connection problem" : "تعذر الاتصال", OFFLINE],
  ].forEach(([label, reference]) => {
    if (!reference) return;
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: label });
    button.addEventListener("click", () => {
      input.value = reference;
      input.form.requestSubmit();
    });
    row.append(button);
  });
  document.querySelector("#addTenderModal .modal-body").append(row);
})();
