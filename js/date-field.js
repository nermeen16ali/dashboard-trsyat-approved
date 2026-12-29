/**
 * Date fields: the user sees and types DD/MM/YYYY, and the form sends YYYY-MM-DD.
 * Works on every <input type="date"> of the page. For fields added later, call TrsyatDate.mount(box).
 * Needs flatpickr. Without it, the browser's own date field stays.
 */
(() => {
  const ar = document.documentElement.lang === "ar" || document.documentElement.dir === "rtl";
  const parse = (text) => {
    const m = String(text).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    const iso = String(text).match(/^(\d{4})-(\d{2})-(\d{2})/);
    const [y, mo, d] = m ? [m[3], m[2], m[1]] : iso ? iso.slice(1) : [];
    const date = new Date(+y, +mo - 1, +d);
    return y && date.getDate() === +d && date.getMonth() === +mo - 1 ? date : undefined;
  };
  function mount(box = document) {
    if (typeof flatpickr === "undefined") return;
    box.querySelectorAll('input[type="date"]').forEach((input) => {
      input.type = "text";
      const id = input.id;
      const picker = flatpickr(input, {
        dateFormat: "Y-m-d", altInput: true, altFormat: "d/m/Y", allowInput: true, disableMobile: true, parseDate: parse,
        locale: ar && flatpickr.l10ns.ar ? { ...flatpickr.l10ns.ar, firstDayOfWeek: 0 } : "default",
      });
      const shown = picker.altInput;
      shown.placeholder = "DD/MM/YYYY";
      shown.dir = "ltr";
      shown.inputMode = "numeric";
      shown.classList.add("date-field");
      if (id) { input.removeAttribute("id"); shown.id = id; } // the label opens the visible field
      shown.addEventListener("blur", () => picker.setDate(shown.value, true, "d/m/Y"));
    });
  }
  /** Set a field to a YYYY-MM-DD value ("" clears it). */
  function set(input, value) {
    if (input._flatpickr) input._flatpickr.setDate(value || null, false);
    else input.value = value;
  }
  window.TrsyatDate = { mount, set };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => mount());
  else mount();
})();
