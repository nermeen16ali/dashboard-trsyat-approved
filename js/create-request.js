/* "إنشاء طلب" pop-up (proposals and consultations):
 * type -> reference number -> search -> check the tender -> confirm -> notes -> send.
 *
 * Backend: set before the page is used (js/create-request-preview.js shows sample answers).
 *   TrsyatRequest.lookup = async (reference) => tender | null    null = no tender with this number; throw = connection problem
 *   TrsyatRequest.send   = async (request) => void               optional; throw = not sent.
 *                          Without it the form is posted to its action as before (ReferenceNumber, RequestedOrderType, CustomerNotes).
 * tender:  { reference, title, agency, platform, activity, documentPrice, status, publishedOn, deadline, resultsOn, available }
 *          dates "YYYY-MM-DD"; deadline may also carry a time; available: false = not covered by the customer's plan
 * request: { kind: "proposal" | "consultation", type, notes, tender }
 * data-today on the two kinds (#type1, #type2) = how many can still be sent today. Leave it out when there is no limit.
 */
(function () {
  const modal = document.getElementById("CreateModal");
  const form = document.getElementById("create-request-form");
  if (!modal || !form) return;

  const $ = (id) => document.getElementById(id);
  const input = $("create-reference"), find = $("lookup-tender"), status = $("lookup-status"), note = $("tender-lookup-message");
  const result = $("tender-lookup-result"), ask = $("lookup-ask"), chosen = $("lookup-chosen"), submit = $("submit-request");
  const feedback = window.TrsyatFeedback;
  const HOURS = 72;

  const T = document.documentElement.lang.startsWith("en")
    ? {
        searching: "Searching for the tender…",
        required: "Enter the reference number.",
        digits: "Use numbers only for the reference number.",
        missing: ["We did not find a tender with this number", "Check the reference number and try again."],
        offline: ["Could not connect", "Check your internet connection and try again.", "Try again"],
        plan: ["This tender is not covered by your plan", "Upgrade your plan to request it.", "Upgrade plan"],
        late: ["You cannot send this request", `Less than ${HOURS} hours are left before the tender closes.`],
        today: { proposal: ["You have used today’s proposal request", "You can send a new one tomorrow."], consultation: ["You have used today’s consultation request", "You can send a new one tomorrow."] },
        unsent: ["Your request was not sent", "Check your connection, then press send again."],
        why: { check: "Check the reference number and confirm the tender to send the request.", subject: "Write the subject of the consultation to send the request.", today: "You have used today’s request." },
      }
    : {
        searching: "جارٍ البحث عن المناقصة…",
        required: "أدخل الرقم المرجعي.",
        digits: "اكتب الرقم المرجعي بالأرقام فقط.",
        missing: ["لم نجد مناقصة بهذا الرقم", "تحقّق من الرقم المرجعي وحاول مرة أخرى."],
        offline: ["تعذّر الاتصال", "تحقّق من اتصالك بالإنترنت وحاول مرة أخرى.", "إعادة المحاولة"],
        plan: ["المناقصة غير متاحة لباقتك", "رقِّ باقتك لتتمكن من طلبها.", "ترقية الباقة"],
        late: ["لا يمكن تقديم الطلب", `الوقت المتبقي على إغلاق المناقصة أقل من ${HOURS} ساعة.`],
        today: { proposal: ["استخدمت طلب العروض المتاح اليوم", "يمكنك إرسال طلب جديد غدًا."], consultation: ["استخدمت طلب الاستشارة المتاح اليوم", "يمكنك إرسال طلب جديد غدًا."] },
        unsent: ["لم يُرسل طلبك", "تحقق من اتصالك ثم اضغط إرسال الطلب مرة أخرى."],
        why: { check: "لإرسال الطلب، تحقّق من الرقم المرجعي وأكّد المناقصة.", subject: "لإرسال الطلب، اكتب موضوع الاستشارة.", today: "استخدمت الطلب المتاح اليوم." },
      };

  let tender = null, confirmed = false, sending = false;
  let turn = 0; // a newer search, an edit or closing the pop-up cancels the older answer

  const digits = (text) => text.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\s+/g, "");
  const kind = () => form.elements["request-kind"].value;
  const show = (el, on) => el.classList.toggle("d-none", !on);
  const into = (el) => el.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  function spin(button, on) {
    button.toggleAttribute("aria-busy", on);
    button.querySelector(".spinner-border")?.remove();
    if (on) button.insertAdjacentHTML("afterbegin", '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>');
  }
  function warn(el, [title, text, label], options) {
    feedback.note(el, { title, text, ...options, action: label ? { label, onClick: options.onClick, href: options.href, retry: options.retry } : null });
    into(el);
  }
  function hush(el) {
    el.className = "d-none";
    el.replaceChildren();
  }

  /** The send button follows three things: a confirmed tender, a request left for today, and the subject of a consultation. */
  function refresh() {
    const left = form.querySelector('[name="request-kind"]:checked').dataset.today;
    const none = left !== undefined && Number(left) < 1;
    if (none) feedback.note($("today-note"), { type: "warning", title: T.today[kind()][0], text: T.today[kind()][1] });
    else hush($("today-note"));
    window.TrsyatRequestNotes($("create-notes"), kind() === "consultation");
    const reason = none ? "today" : !confirmed ? "check" : kind() === "consultation" && !$("create-notes").value.trim() ? "subject" : "";
    $("send-why").textContent = reason && !sending ? T.why[reason] : "";
    submit.disabled = Boolean(reason) || sending;
    submit.setAttribute("aria-disabled", String(submit.disabled));
  }

  /** Back to the search step; keeps what is typed in the field. */
  function reset() {
    turn++;
    tender = null;
    confirmed = false;
    feedback.clear(input);
    spin(find, false);
    input.readOnly = false;
    status.textContent = "";
    show(result, false);
    hush(note);
    refresh();
  }

  /* ---------- 1. Search ---------- */
  async function search() {
    if (find.hasAttribute("aria-busy") || sending) return;
    const reference = digits(input.value);
    reset();
    if (!reference || /\D/.test(reference)) {
      feedback.error(input, reference ? T.digits : T.required);
      input.focus();
      return;
    }
    input.value = reference;
    const mine = ++turn;
    spin(find, true);
    status.textContent = T.searching;
    let found, failed;
    try {
      found = await window.TrsyatRequest.lookup(reference);
    } catch {
      failed = true;
    }
    if (mine !== turn) return;
    spin(find, false);
    status.textContent = "";
    if (failed) return warn(note, T.offline, { type: "error", onClick: search, retry: true });
    if (!found) return warn(note, T.missing, { type: "warning" });

    /* ---------- 2. Check ---------- */
    window.TrsyatTenderCard.fill(result, found);
    show(result, true);
    // a date without a time means the end of that day
    const end = new Date(found.deadline.length > 10 ? found.deadline : `${found.deadline}T23:59:59`);
    const problem = found.available === false ? "plan" : end - Date.now() < HOURS * 36e5 ? "late" : "";
    show(ask, !problem);
    show(chosen, false);
    if (problem) return warn(note, T[problem], { type: "warning", href: problem === "plan" ? form.dataset.upgrade : undefined });
    tender = found;
    into(result);
    $("confirm-tender").focus({ preventScroll: true });
  }

  /* ---------- 3. Confirm, or look for another ---------- */
  function choose() {
    confirmed = true;
    input.readOnly = true;
    show(ask, false);
    show(chosen, true);
    refresh();
    $("create-notes").focus({ preventScroll: true });
    into($("create-notes"));
  }
  function another() {
    reset();
    input.value = "";
    input.focus();
  }

  /* ---------- 4. Send ---------- */
  async function send(e) {
    if (sending || !confirmed) return e.preventDefault();
    if (!window.TrsyatRequest.send) {
      sending = true;
      spin(submit, true);
      return; // the form goes to its action
    }
    e.preventDefault();
    sending = true;
    refresh();
    spin(submit, true);
    hush($("send-note"));
    const request = { kind: kind(), type: kind() === "proposal" ? form.elements.RequestedOrderType.value : "", notes: $("create-notes").value.trim(), tender };
    let failed;
    try {
      await window.TrsyatRequest.send(request);
    } catch {
      failed = true;
    }
    sending = false;
    spin(submit, false);
    refresh();
    if (failed) return warn($("send-note"), T.unsent, { type: "error" });
    bootstrap.Modal.getOrCreateInstance(modal).hide();
    feedback.toast(form.dataset.success);
    document.dispatchEvent(new CustomEvent("request:sent", { detail: request }));
  }

  find.addEventListener("click", search);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault(); // Enter searches; it does not send the request
    if (!confirmed) search();
  });
  input.addEventListener("input", reset);
  $("create-notes").addEventListener("input", refresh);
  $("confirm-tender").addEventListener("click", choose);
  $("reject-tender").addEventListener("click", another);
  $("change-tender").addEventListener("click", another);
  form.querySelectorAll('[name="request-kind"]').forEach((el) => el.addEventListener("change", refresh));
  form.addEventListener("submit", send);
  modal.addEventListener("hidden.bs.modal", () => {
    if (sending) return;
    form.reset();
    form.querySelector('[name="request-kind"]:checked').dispatchEvent(new Event("change", { bubbles: true }));
    hush($("send-note"));
    reset();
  });
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    sending = false;
    spin(submit, false);
    refresh();
  });

  window.TrsyatRequest = window.TrsyatRequest || {};
  refresh();
})();
