/* Trsyat form feedback: one pattern for every form and message.
 *
 *  1. Field problem   -> text under the field. Shown on submit, cleared while typing.
 *  2. Blocked action  -> note beside the button that was pressed, with a way to fix it.
 *  3. Page condition  -> note at the top of the page (subscription, session, connection).
 *  4. Success         -> short toast. Errors never use a toast.
 *
 * HTML:  <form data-validate data-success="تم حفظ التعديلات.">
 *        <input required data-msg="...">      custom "required" text (optional)
 *        <input data-match="NewPassword">     must equal the field with that id
 * After a server redirect: <div data-toast hidden>تم حفظ التعديلات.</div>
 * JS:    TrsyatFeedback.error(input, text) / clear(input) / note(el, {...}) / toast(text) / busy(form, on)
 */
(function () {
  const WRAPPERS = ".password-wrapper, .search-wrapper, .search-box, .iti, .input-group, .upg-cc";
  let count = 0;
  const RELOAD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.500 12a8.500 8.500 0 1 1-2.500-6l2.500 2.500"/><path d="M20.500 3.500v5h-5"/></svg>';
  const UPGRADE = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><g opacity="0.4"><path d="M15.8333 13.3333V5.41667C15.8333 4.5 15.0833 3.75 14.1666 3.75H10.4166" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 1.66675L10 3.75008L12.5 5.83341" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><path opacity="0.4" d="M4.16663 7.5V13.3333" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.37496 7.08342C5.87073 7.08342 7.08329 5.87085 7.08329 4.37508C7.08329 2.87931 5.87073 1.66675 4.37496 1.66675C2.87919 1.66675 1.66663 2.87931 1.66663 4.37508C1.66663 5.87085 2.87919 7.08342 4.37496 7.08342Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.16663 18.3333C5.54734 18.3333 6.66663 17.214 6.66663 15.8333C6.66663 14.4525 5.54734 13.3333 4.16663 13.3333C2.78591 13.3333 1.66663 14.4525 1.66663 15.8333C1.66663 17.214 2.78591 18.3333 4.16663 18.3333Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.8334 18.3333C17.2141 18.3333 18.3334 17.214 18.3334 15.8333C18.3334 14.4525 17.2141 13.3333 15.8334 13.3333C14.4527 13.3333 13.3334 14.4525 13.3334 15.8333C13.3334 17.214 14.4527 18.3333 15.8334 18.3333Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- Fields ---------- */
  const labelOf = (input) => {
    const label = input.labels?.[0] || input.closest("div:has(> .form-label)")?.querySelector(".form-label");
    return label ? label.textContent.replace(/\(.*?\)|\*/g, "").replace(/\s+/g, " ").trim() : "";
  };

  function slot(input) {
    const known = (input.getAttribute("aria-describedby") || "").split(" ").filter(Boolean).map((id) => document.getElementById(id));
    const found = known.find((el) => el?.classList.contains("invalid-feedback"));
    if (found) return found;
    let after = input.type === "checkbox" ? input.closest(".form-check") || input : input;
    for (let w = after.parentElement?.closest(WRAPPERS); w; w = w.parentElement?.closest(WRAPPERS)) after = w;
    const el = document.createElement("div");
    el.className = "invalid-feedback";
    el.id = `fb-${++count}`;
    after.after(el);
    input.setAttribute("aria-describedby", [input.getAttribute("aria-describedby"), el.id].filter(Boolean).join(" "));
    return el;
  }

  function problem(input) {
    const v = input.validity;
    const value = input.value.trim();
    const label = labelOf(input);
    if (input.type === "checkbox") return input.required && !input.checked ? input.dataset.msg || "يلزم تحديد هذا الخيار للمتابعة." : "";
    if (input.required && !value) return input.dataset.msg || (label ? `${input.tagName === "SELECT" ? "اختر" : "أدخل"} ${label}.` : "هذا الحقل مطلوب.");
    if (input.dataset.match && value !== document.getElementById(input.dataset.match).value) return "كلمتا المرور غير متطابقتين.";
    if (!value) return v.badInput ? "أدخل رقمًا صحيحًا." : "";
    if (v.typeMismatch && input.type === "email") return "اكتب البريد كاملًا، مثل name@company.com.";
    if (input.type === "tel" && value.replace(/\D/g, "").length < 8) return "رقم الجوال غير مكتمل.";
    if (v.patternMismatch && input.dataset.format) return input.dataset.format;
    if (v.rangeUnderflow) return `أدخل ${input.min} أو أكثر.`;
    return "";
  }

  function error(input, text) {
    slot(input).textContent = text;
    input.classList.add("is-invalid");
    sync(input);
  }
  function clear(input) {
    input.classList.remove("is-invalid");
    sync(input);
  }

  /** Keeps text and screen-reader state in step with .is-invalid, whichever script sets it. */
  function sync(input) {
    const bad = input.classList.contains("is-invalid");
    if (!bad && !input.hasAttribute("aria-invalid")) return;
    const wants = input.required || input.dataset.msg || (input.getAttribute("aria-describedby") || "");
    if (bad) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    if (!wants) return;
    const el = slot(input);
    if (bad && !el.textContent) el.textContent = problem(input) || "راجع هذا الحقل.";
    el.classList.toggle("d-block", bad);
  }

  function check(input) {
    const text = problem(input);
    if (text) error(input, text);
    else clear(input);
    return !text;
  }

  /* ---------- Notes ---------- */
  /** type: error | warning | info | success. action: { label, href } or { label, onClick }; retry: true adds the reload icon. */
  function note(el, { type = "error", title = "", text = "", action = null } = {}) {
    el.classList.add("info-note");
    ["error", "warning", "info", "success"].forEach((t) => el.classList.toggle(t, t === type));
    el.setAttribute("role", type === "error" || type === "warning" ? "alert" : "status");
    el.classList.toggle("d-none", !title && !text);
    const body = document.createElement("div");
    body.className = "info-note-body";
    if (title) body.append(Object.assign(document.createElement("strong"), { textContent: title }));
    if (text) body.append(Object.assign(document.createElement("span"), { textContent: text }));
    el.replaceChildren(body);
    if (action) {
      const button = document.createElement(action.href ? "a" : "button");
      if (action.href) button.href = action.href;
      else button.type = "button";
      // a link to the plans is always the upgrade button of the top bar
      const upgrade = /upgrade/.test(action.href || "");
      button.className = `t-btn t-btn--${upgrade ? "upgrade" : "secondary"} t-btn--sm`;
      button.textContent = action.label;
      if (upgrade) button.insertAdjacentHTML("afterbegin", UPGRADE);
      if (/login/.test(action.href || "")) button.insertAdjacentHTML("afterbegin", '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M7.41667 6.3C7.675 3.3 9.21667 2.075 12.5917 2.075H12.7C16.425 2.075 17.9167 3.56667 17.9167 7.29167V12.725C17.9167 16.45 16.425 17.9417 12.7 17.9417H12.5917C9.24167 17.9417 7.7 16.7333 7.425 13.7833" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path opacity="0.5" d="M1.66667 10H12.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5417 7.20833L13.3333 10L10.5417 12.7917" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      if (action.retry) button.insertAdjacentHTML("afterbegin", RELOAD);
      if (action.onClick) button.addEventListener("click", action.onClick);
      el.append(button);
    }
  }

  /** "حقل واحد يحتاج", "حقلان يحتاجان", "5 حقول تحتاج", "12 حقلًا يحتاج" */
  function needs(n, [one, two, few, many]) {
    if (n === 1) return `${one} واحد يحتاج`;
    if (n === 2) return `${two} يحتاجان`;
    return n <= 10 ? `${n} ${few} تحتاج` : `${n} ${many} يحتاج`;
  }

  /* Long forms also say how many fields are left. Dialogs do not: every field is in view. */
  function summary(form, opening) {
    const left = form.querySelectorAll(".is-invalid").length;
    let el = form.querySelector("[data-form-summary]");
    if (!el && (!opening || left < 3 || form.closest(".modal, .offcanvas"))) return;
    if (!el) {
      el = document.createElement("div");
      el.dataset.formSummary = "";
      el.className = "mb-4";
      form.prepend(el);
    }
    if (left) note(el, { title: `${needs(left, ["حقل", "حقلان", "حقول", "حقلًا"])} إلى مراجعة`, text: "التوضيح مكتوب تحت كل حقل." });
    else el.remove();
  }

  /* ---------- Toast ---------- */
  let toastEl, timer;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "bank-copy-toast feedback-toast";
      toastEl.setAttribute("role", "status");
      toastEl.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
      document.body.append(toastEl);
      const hide = () => (timer = setTimeout(() => toastEl.classList.remove("show"), 4000));
      toastEl.addEventListener("mouseenter", () => clearTimeout(timer));
      toastEl.addEventListener("mouseleave", hide);
      toastEl.start = hide;
    }
    clearTimeout(timer);
    setTimeout(() => {
      toastEl.lastElementChild.textContent = text;
      toastEl.classList.add("show");
      toastEl.start();
    }, 30);
  }

  // it never covers the buttons of a pop-up that opens after it
  document.addEventListener("show.bs.modal", () => {
    clearTimeout(timer);
    toastEl?.classList.remove("show");
  });

  /* ---------- Submit ---------- */
  function busy(form, on) {
    const button = form.querySelector('[type="submit"]');
    if (!button) return;
    button.disabled = on;
    button.toggleAttribute("aria-busy", on);
    button.querySelector(".spinner-border")?.remove();
    if (on) button.insertAdjacentHTML("afterbegin", '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>');
  }

  const fields = (form) => [...form.querySelectorAll("input, select, textarea")].filter((i) => i.willValidate && i.type !== "file" && !i.closest(".d-none:not(input)"));

  document.addEventListener(
    "submit",
    (e) => {
      const form = e.target;
      if (!form.matches("[data-validate]")) return;
      const bad = fields(form).filter((i) => !check(i));
      if (!bad.length) return;
      e.preventDefault();
      e.stopPropagation();
      summary(form, true);
      bad[0].focus({ preventScroll: true });
      reveal(bad[0]);
    },
    true
  );
  /* A form that really leaves the page cannot be sent twice. */
  window.addEventListener("submit", (e) => {
    if (e.target.matches("[data-validate]")) setTimeout(() => e.defaultPrevented || busy(e.target, true));
  });
  window.addEventListener("pageshow", (e) => e.persisted && document.querySelectorAll("form[data-validate]").forEach((f) => busy(f, false)));

  /** Scrolls only when the element is not already in view. */
  function reveal(el) {
    const { top, bottom } = el.getBoundingClientRect();
    if (top > 90 && bottom < innerHeight - 24) return;
    el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  /* An error goes away as soon as the value is right. */
  function recheck(e) {
    const input = e.target;
    if (!input.classList?.contains("is-invalid")) return;
    const form = input.closest("form[data-validate]");
    if (form ? !problem(input) : input.value.trim()) clear(input);
    if (form) summary(form);
  }
  document.addEventListener("input", recheck);
  document.addEventListener("change", recheck);
  /* A filled field with a wrong format is flagged on leaving it; an empty one waits for submit. */
  document.addEventListener("focusout", (e) => {
    const input = e.target;
    if (input.matches?.("[data-validate] input") && input.type !== "checkbox" && input.type !== "file" && input.value.trim()) check(input);
  });

  /** Verification code boxes: true when all are filled, otherwise explains and focuses the first empty one. */
  function code(button) {
    const group = button.parentElement.querySelector(".verification-inputs");
    const inputs = [...group.querySelectorAll("input")];
    const empty = inputs.find((i) => !i.value);
    let el = group.nextElementSibling;
    if (!el?.matches(".invalid-feedback")) {
      el = Object.assign(document.createElement("div"), { className: "invalid-feedback verification-error", textContent: `أدخل الرمز كاملًا، وهو ${inputs.length} أرقام.` });
      el.setAttribute("role", "alert");
      group.after(el);
      group.addEventListener("input", () => {
        if (inputs.every((i) => i.value)) mark(false);
      });
    }
    const mark = (on) => {
      group.classList.toggle("has-error", on);
      el.classList.toggle("d-block", on);
    };
    mark(Boolean(empty));
    empty?.focus();
    return !empty;
  }

  function start() {
    document.querySelectorAll("form[data-validate]").forEach((f) => (f.noValidate = true));
    const el = document.querySelector("[data-toast]");
    if (el) toast(el.textContent.trim());
    new MutationObserver((list) => list.forEach((m) => m.target.matches("input, select, textarea") && sync(m.target))).observe(document.body, {
      subtree: true,
      attributeFilter: ["class"],
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  window.TrsyatFeedback = { error, clear, note, toast, busy, reveal, needs, code };
})();
