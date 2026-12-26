/* Fills a tender card (the card of the tender lists) from data. Used by the "add tender" and "create request" pop-ups and the nominated tenders.
 *   TrsyatTenderCard.fill(card, tender)
 * [data-mt="title"]   text of that field; its [data-mt-row] is hidden when the field is empty
 * [data-mt-ring], [data-mt-days], [data-mt-days-label]   days left circle, from publishedOn and deadline ("YYYY-MM-DD") */
(function () {
  const en = document.documentElement.lang.startsWith("en");
  const label = en ? (n) => (n === 1 ? "Day" : "Days") : (n) => (n >= 3 && n <= 10 ? "أيام" : "يوم");
  const date = (iso) => (iso ? iso.slice(0, 10).split("-").reverse().join("-") : "");
  const DAY = 86400000;

  function fill(card, tender) {
    const values = { ...tender, publishedOn: date(tender.publishedOn), deadline: date(tender.deadline), resultsOn: date(tender.resultsOn) };
    card.querySelectorAll("[data-mt]").forEach((el) => {
      const value = values[el.dataset.mt];
      el.textContent = value ?? "";
      el.closest("[data-mt-row]")?.classList.toggle("d-none", !value);
    });
    const ring = card.querySelector("[data-mt-ring]");
    if (!ring) return;
    const left = Math.max(0, Math.ceil((new Date(tender.deadline) - Date.now()) / DAY));
    const total = Math.max(1, Math.round((new Date(tender.deadline) - new Date(tender.publishedOn)) / DAY));
    const length = 2 * Math.PI * 42;
    card.querySelector("[data-mt-days]").textContent = left;
    card.querySelector("[data-mt-days-label]").textContent = label(left);
    ring.setAttribute("stroke-dasharray", `${(length * Math.min(1, left / total)).toFixed(1)} ${length.toFixed(1)}`);
  }
  window.TrsyatTenderCard = { fill };
})();
