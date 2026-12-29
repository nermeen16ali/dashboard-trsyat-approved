/* Preview only: sets the chosen plan before the page is drawn, so texts of the other plans never flash.
   Loads first in <body>, without "defer". js/plan-preview.js does the rest.
   For production, delete this file and its <script> tags, and print the plan on <body data-plan>. */
(function () {
  let plan;
  try { plan = sessionStorage.getItem("trsyat-plan"); } catch {}
  if (!["none", "alerts", "smart", "full"].includes(plan)) plan = "full";
  document.body.dataset.plan = plan;
  // the home page repeats the plan on its main part: set it as soon as the browser reads it
  const watch = new MutationObserver(() => {
    const home = document.querySelector(".customer-dashboard[data-plan]");
    if (home) { home.dataset.plan = plan; watch.disconnect(); }
  });
  watch.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => watch.disconnect());
})();
