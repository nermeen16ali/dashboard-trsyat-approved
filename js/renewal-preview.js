/* Preview only: after auto-renewal is saved, shows the page as the backend would print it.
   For production, delete this file and its <script> tag. */
(function () {
  const en = document.documentElement.lang.startsWith("en");
  const T = en
    ? { on: ["On", "Turn off", "Your subscription renews automatically on "], off: ["Paused", "On", "Your subscription stays active until ", ", and will not renew automatically."] }
    : { on: ["مفعّل", "إيقاف", "يُجدَّد اشتراكك تلقائيًا في "], off: ["متوقف", "تفعيل", "اشتراكك مستمر حتى ", "، ولن يُجدَّد تلقائيًا."] };
  const form = document.querySelector('form[action$="/SetAutoRenew"]'), next = document.querySelector("[data-renewal]");
  if (!form || !next) return;
  let on = false;
  form.addEventListener("form:saved", () => {
    on = !on;
    const [state, button, before, after = "."] = on ? T.on : T.off;
    const badge = form.querySelector(".sm-ele"), note = form.querySelector("p");
    badge.textContent = state;
    badge.classList.toggle("badge-ended", !on);
    badge.classList.toggle("badge-success", on);
    form.querySelector('[type="submit"]').lastChild.textContent = button;
    note.firstChild.textContent = before;
    note.lastChild.textContent = after;
    next.dataset.renewal = on ? "on" : "off";
    next.querySelectorAll("select, button").forEach((el) => (el.disabled = !on));
  });
})();
