/* Preview only, tender management: keeps the sample tender's dates ahead of today, and shows the tenders added
   from the nominated tenders. For production, delete this file and its <script> tags. */
(function () {
  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const show = (iso) => iso.split("-").reverse().join("/");
  const sample = { reference: "261239004117", title: "توريد وتركيب بكرة صندوق خراطيم إطفاء حريق", agency: "وزارة الموارد البشرية والتنمية الاجتماعية", activity: "أنشطة الأمن و السلامة", type: "شراء مباشر", region: "الرياض", documentPrice: "200.00", status: "معتمدة", publishedOn: day(-3), deadline: day(12) };
  const card = document.querySelector(`[data-reference="${sample.reference}"]`);
  const root = card || document.querySelector("#Sub-nav-tabContent").closest(".dash-widget");
  root.dataset.tender = JSON.stringify(sample);
  const dates = { "17/12/2026": show(sample.publishedOn), "21/12/2026": show(sample.deadline), "21/12/2026 09:59": `${show(sample.deadline)} 09:59`, "يومان": "12 يومًا" };
  root.querySelectorAll("span, strong").forEach((el) => { const text = el.textContent.trim(); if (dates[text]) el.textContent = dates[text]; });
  if (!card) return;
  const ring = card.querySelector(".progress-svg");
  ring.lastElementChild.setAttribute("stroke-dasharray", "211.1 263.9");
  ring.nextElementSibling.firstElementChild.textContent = "12";

  const { tenders, managed } = window.TrsyatNominatedSample;
  tenders.filter((t) => managed.has(t.reference)).forEach(window.TrsyatAddTender.place);
  const remove = window.TrsyatAddTender.remove;
  window.TrsyatAddTender.remove = async (reference) => { await remove(reference); managed.set(reference, false); };
})();
