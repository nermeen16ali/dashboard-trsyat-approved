/* "طلب إعداد عرض / طلب استشارة" pop-up opened from a tender: shows that tender, and checks the time left before sending.
 *
 * Backend: write the tender on the card (or on the details block) that holds the two buttons:
 *   data-tender='{"reference":"261239003826","title":"…","agency":"…","activity":"…","type":"…","region":"…",
 *                 "documentPrice":"4500.00","status":"معتمدة","publishedOn":"2026-12-25","deadline":"2027-01-24T09:59"}'
 * The form then posts as before: ReferenceNumber, RequestedOrderType, CustomerNotes. */
(function () {
  const HOURS = 72;
  const en = document.documentElement.lang.startsWith("en");
  const T = en
    ? { titles: ["Request a proposal", "Request a consultation"], send: ["Send proposal request", "Send consultation request"], late: ["You cannot send this request", `Less than ${HOURS} hours are left before the tender closes.`] }
    : { titles: ["طلب إعداد عرض", "طلب استشارة"], send: ["إرسال طلب العرض", "إرسال طلب الاستشارة"], late: ["لا يمكن تقديم الطلب", `الوقت المتبقي على إغلاق المناقصة أقل من ${HOURS} ساعة.`] };

  document.querySelectorAll("[data-request-card]").forEach((card) => {
    const modal = card.closest(".modal"), form = card.closest("form"), note = modal.querySelector("[data-request-note]");
    const modes = modal.querySelectorAll(".js-order-mode, .js-general-order-mode"), submit = form.querySelector('[type="submit"]');

    function name(i) {
      modal.querySelector(".modal-title").textContent = T.titles[i];
      submit.lastChild.textContent = T.send[i]; // after the icon
      window.TrsyatRequestNotes(form.elements.CustomerNotes, i === 1);
    }
    modes.forEach((button, i) => button.addEventListener("click", () => name(i)));

    modal.addEventListener("show.bs.modal", (e) => {
      const source = e.relatedTarget?.closest("[data-tender]");
      if (!source) return;
      const tender = JSON.parse(source.dataset.tender);
      window.TrsyatTenderCard.fill(card, tender);
      form.elements.ReferenceNumber.value = tender.reference;
      name(e.relatedTarget.dataset.proposalType === "consultation" ? 1 : 0);
      // a date without a time means the end of that day
      const end = new Date(tender.deadline.length > 10 ? tender.deadline : `${tender.deadline}T23:59:59`);
      const late = end - Date.now() < HOURS * 36e5;
      note.className = "d-none";
      note.replaceChildren();
      if (late) {
        window.TrsyatFeedback.note(note, { type: "warning", title: T.late[0], text: T.late[1] });
        note.classList.add("mb-20");
      }
      submit.disabled = late;
      submit.setAttribute("aria-disabled", String(late));
    });
    modal.addEventListener("hidden.bs.modal", () => form.reset());
  });
})();
