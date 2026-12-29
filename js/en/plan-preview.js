/* Preview only: a row that shows the page as the customer of each plan sees it. The choice stays while the prototype is open.
   For production, delete this file and its <script> tags, and print the plan on <body data-plan>. */
(function () {
  const KEY = "trsyat-plan", home = document.querySelector(".customer-dashboard[data-plan]");
  const ALL = [["none", "No subscription"], ["alerts", "Notifications Plan"], ["smart", "Trsyat Smart Plan"], ["full", "Trsyat Comprehensive Plan"]];
  let saved;
  try { saved = sessionStorage.getItem(KEY); } catch {}
  // <body data-from-plan="alerts" data-service-page="…">: a page inside a service, so only the plans that open the service see it
  const { fromPlan, servicePage } = document.body.dataset;
  const PLANS = fromPlan ? ALL.slice(ALL.findIndex(([plan]) => plan === fromPlan)) : ALL;
  if (servicePage && ALL.some(([plan]) => plan === saved) && !PLANS.some(([plan]) => plan === saved)) return location.replace(servicePage);
  const row = document.createElement("div"), quiet = document.currentScript?.dataset.quiet !== undefined; // quiet: takes the saved plan, without the row
  function show(plan) {
    document.body.dataset.plan = plan;
    if (home) home.dataset.plan = plan;
    row.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.show === plan)));
    try { sessionStorage.setItem(KEY, plan); } catch {}
    document.dispatchEvent(new CustomEvent("plan:changed", { detail: { plan } }));
    window.dispatchEvent(new Event("resize")); // the charts take their new width
  }
  const header = document.querySelector(".main-content .page-header");
  if (header && !quiet && !document.querySelector("[data-upg-overview]")) {
    row.className = "add-tender-samples plan-samples mb-4";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Show the prototype by plan");
    row.append(Object.assign(document.createElement("span"), { textContent: "The page as seen by a customer with:" }));
    PLANS.forEach(([plan, name]) => {
      const button = Object.assign(document.createElement("button"), { type: "button", textContent: name });
      button.dataset.show = plan;
      button.addEventListener("click", () => show(plan));
      row.append(button);
    });
    header.after(row);
  }
  show(PLANS.some(([plan]) => plan === saved) ? saved : home?.dataset.plan || "full");
})();
