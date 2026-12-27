/* Preview only: does in the browser what the backend does on this page: draws the cards, and answers the tabs,
   the search, the filter and the saved preferences. For production, delete this file and its <script> tag. */
document.addEventListener("DOMContentLoaded", () => {
  const { tenders, managed } = window.TrsyatNominatedSample;
  const $ = (q) => document.querySelector(q);
  const results = $(".cn-results"), tpl = $("#nominatedCard"), found = $("[data-cn-found]");
  const search = $(".cn-search-form"), filter = $("#filterModal form"), prefs = $("#customerNotificationPreferencesForm");
  const tabs = [...document.querySelectorAll(".sub-nav-tabs .nav-link")];
  const FIELDS = ["referenceNumber", "status", "region", "mainActivity", "competitionType"];
  let bucket = Math.max(0, ["all", "today", "previous"].indexOf(new URLSearchParams(location.search).get("bucket"))), saved;

  const plain = (text) => text.toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\s+/g, " ").trim();
  const bare = (text) => plain(text).replace(/^ال/, "");
  const has = (t, words) => plain(`${t.title} ${t.agency} ${t.reference}`).includes(plain(words));

  function readPreferences() {
    const form = new FormData(prefs);
    saved = { ...window.TrsyatPreferences.state(), mode: form.get("RecommendationMode"), regions: form.getAll("SelectedRegions"), types: form.getAll("SelectedTenderTypes") };
  }
  const inActivity = (t) => saved.groups.some((g) => g.main === t.main && (!g.subs.length || g.subs.includes(t.activity)));
  function nominated(t) {
    // the samples cover three activities; with any other one, all of them show so the flow can still be tried
    const any = saved.groups.length && saved.mode !== "Keywords" && !tenders.some(inActivity);
    const group = any ? { subs: [] } : saved.groups.find((g) => g.main === t.main);
    if (!group || (saved.regions.length && !saved.regions.includes(t.region)) || (saved.types.length && !saved.types.includes(t.type))) return false;
    const byActivity = !group.subs.length || group.subs.includes(t.activity);
    const byWord = saved.keywords.some((k) => plain(t.title).includes(bare(k)));
    return saved.mode === "Basic" ? byActivity : saved.mode === "Keywords" ? byWord : byActivity || byWord;
  }

  function card(t) {
    const el = tpl.content.firstElementChild.cloneNode(true);
    window.TrsyatTenderCard.fill(el, t);
    el.firstElementChild.dataset.tender = JSON.stringify(t);
    el.querySelector("[data-mt-link]").href += `?referenceNumber=${t.reference}`;
    if (managed.has(t.reference)) mark(el.querySelector(".fav-btn"), true);
    return el;
  }
  function mark(button, on) {
    const label = on ? "Remove from tender management" : "Add to tender management";
    button.classList.toggle("is-favorited", on);
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", label);
    button.title = label;
  }

  function draw() {
    const list = tenders.filter(nominated), lists = [list, list.filter((t) => t.sent === 0), list.filter((t) => t.sent < 0)];
    tabs.forEach((tab, i) => {
      tab.querySelector("span").textContent = lists[i].length;
      tab.classList.toggle("active", i === bucket);
      i === bucket ? tab.setAttribute("aria-current", "page") : tab.removeAttribute("aria-current");
    });
    const words = search.elements.search.value.trim(), f = Object.fromEntries(FIELDS.map((k) => [k, filter.elements[k].value.trim()]));
    const used = FIELDS.filter((k) => f[k]).length;
    const shown = lists[bucket].filter((t) => (!words || has(t, words)) && (!f.referenceNumber || t.reference.includes(plain(f.referenceNumber))) && (!f.status || t.status === f.status)
      && (!f.region || t.region === f.region) && (!f.mainActivity || t.activity === f.mainActivity) && (!f.competitionType || t.type === f.competitionType));
    results.replaceChildren(...shown.map(card));
    const state = !saved.groups.length ? "setup" : !lists[bucket].length ? "none" : !shown.length ? "search" : "";
    document.querySelectorAll("[data-cn-state]").forEach((el) => el.classList.toggle("d-none", el.dataset.cnState !== state));
    found.classList.toggle("d-none", Boolean(state) || !(words || used));
    found.firstElementChild.textContent = `Results: ${shown.length} of ${lists[bucket].length}`;
    const button = search.querySelector('[data-bs-target="#filterModal"] span');
    button.textContent = used ? `Filter (${used})` : "Filter";
    row.classList.toggle("d-none", state === "setup");
  }
  function clear() {
    search.reset();
    filter.reset();
  }

  tabs.forEach((tab, i) => tab.addEventListener("click", (e) => { e.preventDefault(); bucket = i; draw(); }));
  search.addEventListener("submit", (e) => { e.preventDefault(); draw(); });
  search.elements.search.addEventListener("input", (e) => e.target.value || draw()); // the field's clear button
  filter.addEventListener("submit", (e) => {
    e.preventDefault();
    bootstrap.Modal.getOrCreateInstance($("#filterModal")).hide();
    draw();
  });
  filter.querySelector(".modal-footer a").addEventListener("click", (e) => {
    e.preventDefault();
    filter.reset();
    bootstrap.Modal.getOrCreateInstance($("#filterModal")).hide();
    draw();
  });
  document.querySelectorAll("[data-cn-clear]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); clear(); draw(); }));

  results.addEventListener("click", (e) => {
    const button = e.target.closest(".fav-btn");
    if (!button) return;
    const { reference } = JSON.parse(button.closest("[data-tender]").dataset.tender), on = !managed.has(reference);
    managed.set(reference, on);
    setTimeout(() => mark(button, on)); // after js/main.js has played the heart
    window.TrsyatFeedback.toast(on ? "The tender was added to tender management." : "The tender was removed from tender management.");
  });

  /* The page starts with no activity chosen; what is saved stays while the prototype is open */
  const KEY = "trsyat-preferences";
  const keep = (value) => { try { value ? sessionStorage.setItem(KEY, value) : sessionStorage.removeItem(KEY); } catch {} };
  const first = window.TrsyatPreferences.state();
  const row = document.createElement("div");
  row.className = "add-tender-samples mt-2 d-none";
  row.append(Object.assign(document.createElement("span"), { textContent: "To try in the prototype:" }));
  const restart = Object.assign(document.createElement("button"), { type: "button", textContent: "Start again as a customer with no activities set" });
  restart.addEventListener("click", () => {
    bucket = 0;
    apply(first);
    keep(null);
    window.scrollTo({ top: 0 });
  });
  row.append(restart);
  results.after(row);

  function apply(state) {
    window.TrsyatPreferences.set(state);
    prefs.dispatchEvent(new CustomEvent("form:saved", { bubbles: true }));
  }
  prefs.addEventListener("form:saved", () => {
    keep(JSON.stringify(window.TrsyatPreferences.state()));
    readPreferences();
    clear();
    draw();
  });
  let before = null;
  try { before = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (before) apply(before);
  else { readPreferences(); draw(); }
});
