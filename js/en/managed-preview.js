/* Preview only, tender management: keeps the sample tender's dates ahead of today, and shows the tenders added
   from the nominated tenders. For production, delete this file and its <script> tags. */
(function () {
  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const show = (iso) => iso.split("-").reverse().join("-");
  const sample = { reference: "261239004117", title: "Supply and installation of a fire hose cabinet reel", agency: "Ministry of Human Resources and Social Development", activity: "Security and safety activities", type: "Direct purchase", region: "Riyadh", documentPrice: "200.00", status: "Approved", publishedOn: day(-3), deadline: day(12) };
  const card = document.querySelector(`[data-reference="${sample.reference}"]`);
  const root = card || document.querySelector("#Sub-nav-tabContent").closest(".dash-widget");
  root.dataset.tender = JSON.stringify(sample);
  const dates = { "17-12-2026": show(sample.publishedOn), "21-12-2026": show(sample.deadline), "21-12-2026 09:59": `${show(sample.deadline)} 09:59`, "2 days": "12 days" };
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
