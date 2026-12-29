/* "إضافة مناقصة" pop-up (tender management): reference number -> search -> review -> confirm -> card in «للاطّلاع».
 *
 * Backend: set these two functions before the page is used (js/add-tender-preview.js shows sample answers).
 *   TrsyatAddTender.lookup = async (reference) => tender | null     null = no tender with this number; throw = connection problem
 *   TrsyatAddTender.add    = async (tender) => void                 save it in the first stage; throw = not saved
 * tender: { reference, title, agency, platform, activity, documentPrice, status, publishedOn, deadline, resultsOn }   dates: "YYYY-MM-DD"
 *   TrsyatAddTender.remove: see js/remove-tender.js
 */
(function () {
  const modal = document.getElementById("addTenderModal");
  const form = document.getElementById("addTenderForm");
  if (!modal || !form) return;

  const $ = (id) => document.getElementById(id);
  const input = $("managedTenderReference");
  const message = $("managedTenderLookupMessage");
  const note = $("managedTenderLookupNote");
  const result = $("managedTenderLookupResult");
  const confirm = $("confirmAddManagedTender");
  const column = document.querySelector('.kanban-column[data-column="0"]');
  const feedback = window.TrsyatFeedback;

  const T = document.documentElement.lang.startsWith("en")
    ? {
        idle: "You will find the reference number on the tender’s page in Etimad. Enter it here to find the tender before adding it.",
        searching: "Searching for the tender…",
        found: "Tender found. Check its details, then confirm adding it to “To Review”.",
        required: "Enter the reference number.",
        digits: "Use numbers only for the reference number.",
        missing: ["No tender has this number", "Check the reference number and search again."],
        exists: ["This tender is already on your board", (stage) => `It is in the “${stage}” stage.`, "Show it"],
        offline: ["We could not search", "Check your connection and try again.", "Try again"],
        unsaved: ["The tender was not added", "Check your connection, then press the confirm button again."],
        added: "Tender added to “To Review”.",
      }
    : {
        idle: "ستجد الرقم المرجعي في صفحة المناقصة على منصة اعتماد. اكتبه هنا للبحث عنها قبل إضافتها.",
        searching: "جارٍ البحث عن المناقصة…",
        found: "وجدنا المناقصة. راجع بياناتها ثم أكّد إضافتها إلى مرحلة «للاطّلاع».",
        required: "أدخل الرقم المرجعي.",
        digits: "اكتب الرقم المرجعي بالأرقام فقط.",
        missing: ["لم نجد مناقصة بهذا الرقم", "تحقّق من الرقم المرجعي وحاول مرة أخرى."],
        exists: ["هذه المناقصة مضافة بالفعل", (stage) => `موجودة في مرحلة «${stage}».`, "عرض المناقصة"],
        offline: ["تعذّر الاتصال", "تحقّق من اتصالك بالإنترنت وحاول مرة أخرى.", "إعادة المحاولة"],
        unsaved: ["لم تُضف المناقصة", "تحقق من اتصالك ثم اضغط تأكيد الإضافة مرة أخرى."],
        added: "أُضيفت المناقصة إلى مرحلة «للاطّلاع».",
      };

  let tender = null;
  let request = 0; // a newer search, an edit or closing the pop-up cancels the older answer

  const digits = (text) =>
    text.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\s+/g, "");
  const onBoard = (reference) => document.querySelector(`.kanban-column [data-reference="${reference}"]`);

  function spin(button, on) {
    button.toggleAttribute("aria-busy", on);
    button.querySelector(".spinner-border")?.remove();
    if (on) button.insertAdjacentHTML("afterbegin", '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>');
  }
  function ready(on) {
    confirm.disabled = !on;
    confirm.setAttribute("aria-disabled", String(!on));
  }
  function clearNote() {
    note.className = "d-none";
    note.replaceChildren();
  }
  function say(text) {
    message.textContent = text;
    message.classList.toggle("d-none", !text);
  }
  function warn([title, text, label], options) {
    say("");
    feedback.note(note, { title, text, ...options, action: label ? { label, onClick: options.onClick, retry: options.retry } : null });
  }

  /** Back to the first step; keeps what is typed in the field. */
  function reset() {
    request++;
    tender = null;
    feedback.clear(input);
    spin(form.querySelector('[type="submit"]'), false);
    spin(confirm, false);
    input.readOnly = false;
    result.classList.add("d-none");
    clearNote();
    ready(false);
    say(T.idle);
  }

  /* ---------- 1. Search ---------- */
  async function search() {
    const reference = digits(input.value);
    reset();
    if (!reference || /\D/.test(reference)) {
      say("");
      feedback.error(input, reference ? T.digits : T.required);
      input.focus();
      return;
    }
    input.value = reference;

    const card = onBoard(reference);
    if (card) {
      const stage = document.querySelector(`.kanban-header[data-column="${card.closest(".kanban-column").dataset.column}"] h6`).textContent.trim();
      warn([T.exists[0], T.exists[1](stage), T.exists[2]], { type: "info", onClick: () => leave(() => show(card)) });
      return;
    }

    const mine = ++request;
    const button = form.querySelector('[type="submit"]');
    spin(button, true);
    say(T.searching);
    let found, failed;
    try {
      found = await window.TrsyatAddTender.lookup(reference);
    } catch {
      failed = true;
    }
    if (mine !== request) return;
    spin(button, false);
    if (failed) return warn(T.offline, { type: "error", onClick: search, retry: true });
    if (!found) return warn(T.missing, { type: "warning" });

    /* ---------- 2. Review ---------- */
    tender = found;
    window.TrsyatTenderCard.fill(result, found);
    result.classList.remove("d-none");
    say(T.found);
    ready(true);
    confirm.focus();
  }

  /* ---------- 3. Confirm ---------- */
  async function add() {
    if (!tender || confirm.hasAttribute("aria-busy")) return;
    const mine = ++request;
    const saved = tender;
    clearNote();
    ready(false);
    spin(confirm, true);
    input.readOnly = true;
    let failed;
    try {
      await window.TrsyatAddTender.add(saved);
    } catch {
      failed = true;
    }
    // Closing the pop-up does not undo a saved tender, so the card is still added.
    if (failed) {
      if (mine !== request) return;
      spin(confirm, false);
      input.readOnly = false;
      ready(true);
      warn(T.unsaved, { type: "error" });
      return;
    }
    const card = build(saved);
    column.prepend(card);
    if (modal.classList.contains("show")) leave(() => show(card));
    else show(card);
    feedback.toast(T.added);
    document.dispatchEvent(new CustomEvent("tender:added", { detail: saved }));
  }

  /* ---------- 4. Card on the board ---------- */
  function build(t) {
    const card = $("managedTenderCard").content.firstElementChild.cloneNode(true);
    window.TrsyatTenderCard.fill(card, t);
    card.dataset.reference = t.reference;
    card.dataset.tender = JSON.stringify(t); // for the request pop-up

    const link = card.querySelector("[data-mt-link]");
    const href = link.getAttribute("href");
    link.href = `${href}${href.includes("?") ? "&" : "?"}referenceNumber=${encodeURIComponent(t.reference)}`;
    return card;
  }

  function show(card) {
    window.TrsyatKanban?.open(card.closest(".kanban-column").dataset.column);
    feedback.reveal(card);
    card.classList.add("is-new");
    setTimeout(() => card.classList.remove("is-new"), 2400);
  }
  /** Closes the pop-up, then runs the next step once focus and scrolling are free. */
  function leave(next) {
    modal.addEventListener("hidden.bs.modal", next, { once: true });
    bootstrap.Modal.getOrCreateInstance(modal).hide();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.querySelector('[type="submit"]').hasAttribute("aria-busy") && !confirm.hasAttribute("aria-busy")) search();
  });
  input.addEventListener("input", reset);
  confirm.addEventListener("click", add);
  modal.addEventListener("shown.bs.modal", () => input.focus());
  modal.addEventListener("hidden.bs.modal", () => {
    input.value = "";
    reset();
  });

  window.TrsyatAddTender = Object.assign(window.TrsyatAddTender || {}, { place: (t) => column.prepend(build(t)) });
})();
