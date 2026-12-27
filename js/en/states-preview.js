/* =====================================================================
   states-preview.js — FRONTEND PREVIEW ONLY. Remove this file and its <script> tag in production.
   Adds a "حالات … في النموذج" bar above tender results
   that opens every state without a backend. Same look as js/spg-preview.js.
   ===================================================================== */
window.addEventListener("load", () => {
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const click = (selector) => document.querySelector(selector).click();

  /* ---------- Tender results ---------- */
  function results(R) {
    const by = (ref) => R.tenders.find((t) => t.ref === ref);
    const one = by("251039008815");
    const many = by("251139001964");
    const unknown = by("250939006452");
    const search = (query, force) => R.show("tr-results", { query }, force);
    const prior = (name, ref, mode) => R.show("tr-history-list", { prior: { name, ref, mode } });
    const detail = async (tender, tab) => (R.show("tr-detail-full", { tender }), await wait(80), tab && click(tab));
    const supplier = async (name, tab) => (R.show("tr-supplier", { supplier: name }), await wait(80), tab && click(tab));
    const form = async (view, submit, before) => (R.show(view), await wait(80), before?.(), submit && click(submit));
    const filter = async (dates) => {
      search("Maintenance");
      await wait(80);
      $("tr-results").querySelector("details").open = true;
      if (!dates) return;
      $("tr-results-from").value = "2026-01-01";
      $("tr-results-to").value = "2025-01-01";
      click('#tr-results form button[type="submit"]');
    };

    return {
      title: "Tender intelligence states in the prototype:",
      anchor: $("tr-notice"),
      reset() {
        R.notice("");
        R.history("");
        document.querySelectorAll("#tr-panels details").forEach((d) => (d.open = false));
        document.querySelectorAll("[data-tr-date-error], #trAgencyError").forEach((e) => e.classList.add("d-none"));
        document.querySelectorAll("#tr-panels .is-invalid").forEach((e) => e.classList.remove("is-invalid"));
        ["tr-direct-form", "trSearchPriorForm"].forEach((id) => $(id).reset());
      },
      groups: [
        ["Start", [
          ["Normal state", () => R.show("tr-welcome")],
          ["No recent searches", () => (R.show("tr-welcome"), wait(80).then(() => R.history("empty")))],
          ["History did not load", () => (R.show("tr-welcome"), wait(80).then(() => R.history("error")))],
          ["Not in the plan", () => (R.show("tr-welcome"), R.notice("This service is not in your active subscription. Renew it, or choose a plan that includes tender results.", { action: { label: "View plans", href: "upgrade-ltr.html" } }))],
          ["Session ended", () => (R.show("tr-welcome"), R.notice("Your session ended, or your subscription no longer includes this service. Refresh the page and log in.", { action: { label: "Log in", href: "login-ltr.html" } }))],
        ]],
        ["Direct search", [
          ["Search form", () => form("tr-search")],
          ["Field required", () => form("tr-search", "#tr-direct-form button")],
          ["Loading", () => search("Maintenance", "loading")],
          ["Search results", () => search("Maintenance")],
          ["No results", () => search("Bridge construction")],
          ["Connection failed", () => search("Maintenance", "error")],
          ["Filter results", () => filter()],
          ["Invalid period", () => filter(true)],
          ["Search not saved", () => (search("Maintenance"), R.notice("The search results are available, but this search was not saved to your history."))],
        ]],
        ["Published before?", [
          ["Search form", () => form("tr-search-prior")],
          ["Name or number required", () => form("tr-search-prior", "#trSearchPriorForm button")],
          ["Reference number required", () => form("tr-search-prior", "#trSearchPriorForm button", () => ($("tr-match").value = "exactReference"))],
          ["Number match", () => prior("", one.ref, "exactReference")],
          ["Name match", () => prior(one.title, "", "exactName")],
          ["Similar tenders", () => prior("Maintenance", "", "similar")],
          ["No results", () => prior("Bridge construction", "", "all")],
        ]],
        ["Government entities", [
          ["Choose entity", () => form("tr-entity")],
          ["Entity required", () => form("tr-entity", '#tr-agency-form button[type="submit"]')],
          ["Entity tenders", () => R.show("tr-entity-kfu", { agency: "King Faisal University" })],
          ["Winning companies", () => R.show("tr-entity-kfu", { agency: "King Faisal University", mode: "suppliers" })],
          ["Largest Entities", () => R.show("tr-largest-agencies")],
        ]],
        ["Awards and analysis", [
          ["Tenders by activity", () => R.show("tr-sector")],
          ["Latest Awards", () => R.show("tr-latest-awards")],
          ["How results are worked out", async () => {
            R.show("tr-latest-awards");
            await wait(400);
            $("tr-latest-awards").querySelector(".cd-quota-explanation").open = true;
          }],
          ["Second page", async () => (R.show("tr-latest-awards"), await wait(400), click('#tr-latest-awards [data-act="next"]'))],
          ["Large amounts", async () => {
            R.show("tr-latest-awards");
            await wait(400);
            const slot = (name, text) => ($("tr-latest-awards").querySelector(`.tr-stat-grid [data-f="${name}"]`).textContent = text);
            slot("total", "66,523");
            slot("awarded", "66,523");
            slot("winners", "10,646");
            slot("sum", "135,021,114,045.25 SAR");
            slot("avg", "2,007,659.35 SAR");
          }],
          ["Most wins", () => R.show("tr-top-winners")],
          ["Highest value", () => R.show("tr-top-winners", { metric: "value" })],
          ["Highest win rate", () => R.show("tr-top-winners", { metric: "rate" })],
          ["Sector Analysis", () => R.show("tr-sector-analysis")],
        ]],
        ["Tender details", [
          ["Overview", () => detail(one)],
          ["Long execution details", () =>
            detail({
              ...one,
              purpose: "Regular and preventive maintenance of data centers and repair of urgent faults, with spare parts and technical support for the whole contract.",
              exec: "Riyadh Region: the main data center and three branch sites, with a resident team during official working hours. Eastern Province: the disaster recovery site and two communication sites, with monthly maintenance visits. Makkah Region: two sites in Jeddah and Makkah, with quarterly visits and a four-hour response to faults. Tabuk and Al Jouf regions: five remote sites covering power, cooling and network cabling, with a technical report after each visit. The supplier provides the transport and tools needed for all sites.",
              cities: ["Riyadh", "Al Kharj", "Dammam", "Al Ahsa", "Jeddah", "Makkah", "Tabuk", "Sakaka", "Tabarjal"],
            })],
          ["Bidders", () => detail(by("250739020801"), "#tr-applicants-tab")],
          ["Awards", () => detail(one, "#tr-awards-tab")],
          ["More than one winner", () => detail(many, "#tr-awards-tab")],
          ["Amount not available", () => detail(unknown)],
          ["Partial total", () => detail({ ...many, awards: [many.awards[0], [many.awards[1][0], null]] })],
          ["No bidder data", () => detail({ ...one, bids: [] }, "#tr-applicants-tab")],
          ["No award data", () => detail({ ...one, awards: [] }, "#tr-awards-tab")],
        ]],
        ["Supplier file", [
          ["Tenders won", () => supplier("Advanced Digital Solutions Company")],
          ["Competing companies", () => supplier("Advanced Digital Solutions Company", "#tr-sup-rivals-tab")],
          ["No awards", () => supplier("Integrated Services Establishment")],
          ["Amount not available", () => supplier("Laboratory Supply Company")],
        ]],
      ],
    };
  }

  /* ---------- The bar ---------- */
  const page = window.TrsyatResults ? results(window.TrsyatResults) : null;
  if (!page) return;

  const style = document.createElement("style");
  style.textContent = `
    .pv-states{border:1px dashed #d9dde2;border-radius:14px;padding:14px 16px;margin-bottom:16px;scroll-margin-top:80px}
    .pv-states-label{display:flex;align-items:center;gap:6px;font-size:14px;color:#0c2030;margin-bottom:12px}
    .pv-states-row{display:flex;align-items:baseline;gap:12px}
    .pv-states-row + .pv-states-row{margin-top:12px;padding-top:12px;border-top:1px solid #f0f1f3}
    .pv-states-name{flex:0 0 44px;font-size:12px;color:#6b7785}
    .pv-states-list{display:flex;flex-wrap:wrap;gap:8px;min-width:0}
    .pv-states button{border:1px solid #e3e6ea;background:#f1f3f4;border-radius:999px;padding:7px 16px;font:inherit;font-size:14px;color:#5b6673;line-height:1.4}
    .pv-states button:hover{color:#0c2030}
    .pv-states button[aria-pressed="true"]{background:#fff;color:#0c2030;border-color:#0c2030}
    @media (max-width:767.98px){.pv-states-row{display:block}.pv-states-name{display:block;margin-bottom:8px}.pv-states button{padding:6px 12px;font-size:12px}}`;
  document.head.append(style);

  const bar = document.createElement("div");
  bar.className = "pv-states";
  bar.innerHTML = `<div class="pv-states-label"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0c2030" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5" opacity=".6"/><path d="m3 16 9 5 9-5" opacity=".4"/></svg><span></span></div>
    <div class="pv-states-row"><span class="pv-states-name">Step</span><div class="pv-states-list" role="group" aria-label="Step"></div></div>
    <div class="pv-states-row"><span class="pv-states-name">Status</span><div class="pv-states-list" role="group" aria-label="Status"></div></div>`;
  bar.querySelector(".pv-states-label span").textContent = page.title;
  const [steps, states] = bar.querySelectorAll(".pv-states-list");
  page.anchor.before(bar);

  function pills(box, labels, onPick) {
    box.replaceChildren(
      ...labels.map((label, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => {
          press(box, i);
          onPick(i);
        });
        return b;
      })
    );
  }
  const press = (box, i) => [...box.children].forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));

  async function open(state) {
    const modal = document.querySelector(".modal.show");
    if (modal) {
      bootstrap.Modal.getInstance(modal)?.hide();
      await wait(400);
    }
    page.reset();
    await state[1]();
    await wait(60);
    // Opening a step scrolls to it; keep the bar and the state under it in view.
    const keep = () => bar.scrollIntoView({ block: "start", behavior: "instant" });
    keep();
    await wait(350);
    keep();
    // A message appears beside its button, which can be further down the page.
    const note = [...document.querySelectorAll("#tpMessage, #tr-notice")].find((n) => n.offsetParent);
    if (note) TrsyatFeedback.reveal(note);
  }
  function pickStep(i, run = true) {
    const list = page.groups[i][1];
    pills(states, list.map((s) => s[0]), (n) => open(list[n]));
    press(states, run ? 0 : -1);
    if (run) open(list[0]);
  }
  pills(steps, page.groups.map((g) => g[0]), (i) => pickStep(i));
  press(steps, 0);
  pickStep(0, false);
  if (!location.hash) press(states, 0);
  window.TrsyatStates = page.groups;
});
