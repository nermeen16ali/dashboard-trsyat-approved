/* Preview only: fills the details page with the chosen sample tender. For production, delete this file and its <script> tag. */
(function () {
  const { tenders } = window.TrsyatNominatedSample;
  const reference = new URLSearchParams(location.search).get("referenceNumber");
  const tender = tenders.find((t) => t.reference === reference) || tenders[0];
  const page = document.getElementById("nominatedTender");
  window.TrsyatTenderCard.fill(page, tender);
  page.dataset.tender = JSON.stringify(tender);
  document.title = `${tender.title} | تفاصيل المناقصة`;
})();
