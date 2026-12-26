/* Preview only: a row that switches the main page between the plans.
   For production, delete this file and its <script> tag, and write the customer's plan in data-plan. */
(function () {
  const page = document.querySelector(".customer-dashboard[data-plan]"), KEY = "trsyat-plan";
  const plans = [["full", "باقة ترسيات الشاملة"], ["smart", "باقة ترسيات الذكية"], ["alerts", "باقة الإشعارات"]];
  const row = document.createElement("div");
  row.className = "add-tender-samples plan-samples mb-4";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "عرض النموذج حسب الباقة");
  row.append(Object.assign(document.createElement("span"), { textContent: "للتجربة في النموذج:" }));
  function show(plan) {
    page.dataset.plan = plan;
    row.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.show === plan)));
    try { sessionStorage.setItem(KEY, plan); } catch {}
    window.dispatchEvent(new Event("resize")); // the charts take their new width
  }
  plans.forEach(([plan, name]) => {
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: name });
    button.dataset.show = plan;
    button.addEventListener("click", () => show(plan));
    row.append(button);
  });
  page.querySelector(".cd-page-header").after(row);
  let saved;
  try { saved = sessionStorage.getItem(KEY); } catch {}
  show(plans.some(([plan]) => plan === saved) ? saved : page.dataset.plan);
})();
