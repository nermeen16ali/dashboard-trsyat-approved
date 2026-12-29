/**
 * Tender results (ذكاء المناقصات).
 * TENDERS is sample data standing in for the API; every total, ranking and profile is calculated from it.
 * Row and card markup lives in the page's <template> elements.
 */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  if (!$("tr-panels")) return;

  /* ---------- Sample data ---------- */
  const [HULUL, HADITHA, KHADAMAT, SHABAKAT, RAQMIA, MUTAQADIMA, MUKHTABARAT, ATHATH, SHAMIL, DAWRIA, TAKYEEF] = [
    "Advanced Digital Solutions Company", "Modern Technology Company", "Integrated Services Establishment", "Smart Networks Company",
    "Digital Services Group", "Advanced Technology Establishment", "Laboratory Supply Company", "Office Furniture Establishment",
    "Total Operations Company", "Periodic Maintenance Establishment", "Central Air Conditioning Company",
  ];
  const IT = "Information technology";
  const OM = "Operation, maintenance and cleaning of facilities";
  const GEAR = "Trade in tools, machines and devices";
  const BUILD = "Trade in building materials, electrical and sanitary supplies";
  const OK = "Compliant";
  const NO = "Not compliant";
  const tender = (ref, title, agency, type, acts, region, city, dates, extra, bids, awards) => {
    const [submit, open, expected] = dates;
    const [no, months, fee, exec] = extra;
    return { ref, title, agency, type, acts, region, city, submit, open, expected, no, months, fee, exec, bids, awards };
  };
  const PUBLIC = "Public tender";
  const DIRECT = "Direct purchase";
  const TENDERS = [
    tender("250739020801", "Operation and maintenance of IT systems", "King Faisal University", PUBLIC, [IT, OM], "Eastern Province", "Al Ahsa",
      ["2025-04-15", "2025-04-17", "2025-07-19"], ["IT-014-2025", 36, 2000, "Data centers, networks and electronic systems at the head office and university branches."],
      [[HULUL, 4830000, OK], [HADITHA, 5150000, OK], [KHADAMAT, 4950000, OK], [SHABAKAT, null, NO], [RAQMIA, null, NO]], [[HULUL, 4830000]]),
    tender("250739020802", "Development of the digital services platform", "Ministry of Communications and Information Technology", PUBLIC, [IT], "Riyadh", "Riyadh",
      ["2025-05-20", "2025-05-21", "2025-08-10"], ["DS-207-2025", 24, 5000, "Execution at the entity’s offices in Riyadh."],
      [[HADITHA, 8300000, OK], [HULUL, 8720000, OK], [MUTAQADIMA, 9100000, OK]], [[HADITHA, 8300000]]),
    tender("250839004117", "Central air conditioning systems maintenance", "Ministry of Education", PUBLIC, [OM, BUILD], "Makkah", "Jeddah",
      ["2025-06-02", "2025-06-02", "2025-07-30"], ["AC-031-2025", 12, 500, "Educational buildings in Jeddah Governorate."],
      [[TAKYEEF, 640000, OK], [DAWRIA, 598500, OK], [SHAMIL, 712000, OK]], [[DAWRIA, 598500]]),
    tender("250839005230", "Supply of laboratory materials and supplies", "King Faisal University", DIRECT, [GEAR], "Eastern Province", "Al Ahsa",
      ["2025-06-11", "2025-06-12", "2025-07-05"], ["LB-118-2025", 3, 200, "Delivery to the university warehouses."],
      [[MUKHTABARAT, 218400, OK], [KHADAMAT, 241000, OK]], [[MUKHTABARAT, 218400]]),
    tender("250839007741", "Supply of office furniture and fittings", "Riyadh Region Municipality", PUBLIC, [BUILD], "Riyadh", "Riyadh",
      ["2025-07-08", "2025-07-09", "2025-09-01"], ["FR-052-2025", 6, 1000, "Supply and installation in the municipality buildings."],
      [[ATHATH, 1265000, OK], [KHADAMAT, 1340000, OK], [SHAMIL, 1410000, NO]], [[ATHATH, 1265000]]),
    tender("250939001107", "Operation and maintenance of networks and infrastructure", "Ministry of Communications and Information Technology", PUBLIC, [IT, OM], "Riyadh", "Riyadh",
      ["2025-08-14", "2025-08-14", "2025-10-20"], ["NW-009-2025", 36, 5000, "The entity’s sites in Riyadh, with round-the-clock support."],
      [[SHABAKAT, 6420000, OK], [HULUL, 6890000, OK], [HADITHA, 7015000, OK], [RAQMIA, 7300000, NO]], [[SHABAKAT, 6420000]]),
    tender("250939003318", "Cleaning and hospitality services", "Ministry of Health", PUBLIC, [OM], "Riyadh", "Riyadh",
      ["2025-08-25", "2025-08-26", "2025-10-30"], ["CL-077-2025", 24, 1000, "Head office and affiliated centers in Riyadh."],
      [[SHAMIL, 1783700, OK], [KHADAMAT, 1849000, OK], [DAWRIA, 1920000, OK]], [[SHAMIL, 1783700]]),
    tender("250939006452", "Supply of spare parts for medical devices", "Ministry of Health", DIRECT, [GEAR], "Makkah", "Makkah",
      ["2025-09-03", "2025-09-03", "2025-09-28"], ["MD-340-2025", 2, 200, "Delivery to the medical warehouse."],
      [[MUKHTABARAT, null, OK], [MUTAQADIMA, 101200, OK]], [[MUKHTABARAT, null]]),
    tender("251039002290", "Renewal of software licenses and technical support services", "Ministry of Education", DIRECT, [IT], "Riyadh", "Riyadh",
      ["2025-10-05", "2025-10-06", "2025-11-02"], ["SW-066-2025", 12, 500, "Remote execution with support visits when needed."],
      [[MUTAQADIMA, 586500, OK], [HADITHA, 604000, OK]], [[MUTAQADIMA, 586500]]),
    tender("251039008815", "Data center maintenance", "King Faisal University", PUBLIC, [IT, OM], "Eastern Province", "Al Ahsa",
      ["2025-10-19", "2025-10-20", "2025-12-15"], ["DC-021-2025", 24, 2000, "The main data center and the backup site."],
      [[HULUL, 3850000, OK], [SHABAKAT, 3990000, OK], [HADITHA, 4120000, OK]], [[HULUL, 3850000]]),
    tender("251139001964", "Supply of air conditioning units and accessories", "Riyadh Region Municipality", PUBLIC, [GEAR, BUILD], "Riyadh", "Al Kharj",
      ["2025-11-10", "2025-11-11", "2026-01-12"], ["AC-090-2025", 4, 500, "Supply to the municipality buildings in Al Kharj, in two batches."],
      [[TAKYEEF, 772800, OK], [DAWRIA, 801000, OK], [SHAMIL, 835500, OK]], [[TAKYEEF, 455000], [DAWRIA, 322000]]),
    tender("251239000573", "Human resources management system", "Ministry of Health", PUBLIC, [IT], "Riyadh", "Riyadh",
      ["2025-12-07", "2025-12-08", "2026-02-15"], ["HR-012-2025", 18, 3000, "Execution at the entity’s offices in Riyadh."],
      [[RAQMIA, 2140000, OK], [MUTAQADIMA, 2275000, OK], [HULUL, 2390000, OK]], [[RAQMIA, 2140000]]),
  ].reverse();
  const SEEN = "2026-10-24";

  const NOTE_ORDER = "Results are sorted by the latest data update, not by award date.";
  const NOTE_RATE = "The win rate is calculated from the participations available on the platform only.";
  const NOTE_WINNERS = "An establishment can win with more than one entity, so the column total may differ from the total number of winning establishments.";
  const NOTE_ACTS = "A tender may appear under more than one activity, so activity rows do not add up to a unique total.";
  const NOTE_PRIOR = "Matching relies on the tender name and reference number in the available data. Similarity does not always mean the same tender was published again.";
    const NOTE_SIMILAR = "Similarity between tenders does not always mean the same tender was published again.";
  /** Why a tender is in the results: [badge text, badge class, explanation]. */
  const MATCH = {
    ref: ["Reference number match", "prim-opacity-outlined"],
    name: ["Name match", "badge-reviewed"],
    similar: ["Similar tender", "badge-similar", "The tender name includes the search phrase. This does not mean it was published again."],
  };
  const WINNERS_TITLE = { wins: "Top winning establishments", value: "Establishments with the highest awards value", rate: "Establishments with the highest win rate" };
  const NO_RESULTS = "We found no tenders that match your search. Try other words or change the search criteria.";
  const ERROR = "Could not reach the results service. Try again.";

  /* ---------- Helpers ---------- */
  const num = (n) => n.toLocaleString("en-US");

  const has = (text, part) => text.toLowerCase().includes(String(part).trim().toLowerCase()); // capital letters do not matter in English
  const money = (n) => (n == null ? "Not available" : `⃁ ${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`);
  const percent = (n) => `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
  const date = (iso) => iso.split("-").reverse().join("/");
  const show = (el, on) => el.classList.toggle("d-none", !on);
  const uniq = (list) => [...new Set(list)];
  const el = (tag, className, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });

  /** Clone a template and fill its slots; empty slots are removed. */
  function make(id, values = {}) {
    const node = $(id).content.firstElementChild.cloneNode(true);
    node.querySelectorAll("[data-f]").forEach((slot) => {
      const v = values[slot.dataset.f];
      if (v === "" || v == null) slot.remove();
      else slot.textContent = v;
    });
    return node;
  }
  /** Sum known amounts and count the unknown ones. */
  function sumAwards(awards) {
    const known = awards.filter((a) => a[1] != null);
    return { value: known.length ? known.reduce((s, a) => s + a[1], 0) : null, known: known.length, missing: awards.length - known.length };
  }
  const partial = (t) => (t.missing && t.value != null ? `${money(t.value)} (some values are not available)` : money(t.value));

  /* ---------- Queries ---------- */
  function apply(f) {
    return TENDERS.filter((t) => {
      const day = t[f.basis || "expected"];
      return (
        (!f.q || has(t.title, f.q) || t.ref.includes(f.q)) &&
        (!f.type || t.type === f.type) &&
        (!f.agency || t.agency === f.agency) &&
        (!f.activity || t.acts.includes(f.activity)) &&
        (!f.sub || t.acts.some((a) => has(a, f.sub))) &&
        (!f.region || t.region === f.region) &&
        (!f.city || t.city === f.city) &&
        (!f.from || day >= f.from) &&
        (!f.to || day <= f.to)
      );
    });
  }
  function prior({ name, ref, mode }) {
    return TENDERS.flatMap((t) => {
      if (ref && t.ref === ref && mode !== "exactName" && mode !== "similar") return [{ ...t, match: "ref" }];
      if (mode === "exactReference" || !name) return [];
      if (t.title === name && mode !== "similar") return [{ ...t, match: "name" }];
      if (mode === "exactName") return [];
      return has(t.title, name) ? [{ ...t, match: "similar" }] : [];
    });
  }
  const takesPart = (t, s) => t.bids.some((b) => b[0] === s) || t.awards.some((a) => a[0] === s);
  function supplierStats(list, name) {
    const joined = list.filter((t) => takesPart(t, name));
    const won = joined.filter((t) => t.awards.some((a) => a[0] === name));
    const total = sumAwards(won.flatMap((t) => t.awards.filter((a) => a[0] === name)));
    return { name, joined, won, total, rate: joined.length ? (won.length / joined.length) * 100 : 0 };
  }
  const SORT = { wins: (s) => s.won.length, value: (s) => s.total.value || 0, rate: (s) => s.rate };
  const suppliers = (list, metric) =>
    uniq(list.flatMap((t) => t.awards.map((a) => a[0])))
      .map((n) => supplierStats(list, n))
      .sort((a, b) => SORT[metric](b) - SORT[metric](a));
  function group(list, keysOf) {
    return uniq(list.flatMap(keysOf))
      .map((name) => {
        const rows = list.filter((t) => keysOf(t).includes(name));
        return {
          name,
          count: rows.length,
          awarded: rows.filter((t) => t.awards.length).length,
          winners: uniq(rows.flatMap((t) => t.awards.map((a) => a[0]))).length,
          agencies: uniq(rows.map((t) => t.agency)).length,
          total: sumAwards(rows.flatMap((t) => t.awards)),
        };
      })
      .sort((a, b) => b.count - a.count || (b.total.value || 0) - (a.total.value || 0));
  }

  /* ---------- Building blocks ---------- */
  function stats(list) {
    const awards = list.flatMap((t) => t.awards);
    const t = sumAwards(awards);
    return make("trStatsTpl", {
      total: num(list.length),
      awarded: num(list.filter((x) => x.awards.length).length),
      winners: num(uniq(awards.map((a) => a[0])).length),
      sum: money(t.value),
      avg: money(t.known ? t.value / t.known : null),
      partial: t.missing ? `The total leaves out ${t.missing === 1 ? "one award value that is" : `${num(t.missing)} award values that are`} not available.` : "",
    });
  }
  /** "How are these results calculated?" help; note = the line specific to this view. */
  function notes(note) {
    const box = make("trNotesTpl", { note });
    if (!note) box.querySelector(".cd-how-note").remove();
    return box;
  }
  function empty(text, retry) {
    const node = make("trEmptyTpl", { text });
    const btn = node.querySelector('[data-act="retry"]');
    if (retry) btn.addEventListener("click", retry);
    else btn.remove();
    return node;
  }
  function link(text, onClick, className = "colored fw-medium") {
    const a = Object.assign(el("a", className, text), { href: "#" });
    a.addEventListener("click", (e) => {
      e.preventDefault();
      onClick();
    });
    return a;
  }

  /** columns: [title, cell(row) → string | Node, isName]. */
  function table(columns, rows) {
    const wrap = el("div", "table-container mb-4");
    const scroll = el("div", "table-responsive");
    const t = el("table", "table table-bordered align-middle competition-table");
    const headRow = t.createTHead().insertRow();
    columns.forEach(([title]) => headRow.append(el("th", "", title)));
    const body = t.createTBody();
    rows.forEach((r) => {
      const tr = body.insertRow();
      columns.forEach(([title, cell, isName]) => {
        const td = tr.insertCell();
        td.dataset.label = title;
        if (!isName) td.className = "ff-onest";
        td.append(cell(r));
      });
    });
    scroll.append(t);
    wrap.append(scroll);
    return wrap;
  }
  function chart(title, rows) {
    const box = el("div", "");
    const list = el("div", "tr-activity-value-chart tr-supplier-win-chart mb-2");
    list.setAttribute("role", "list");
    list.setAttribute("aria-label", title);
    const max = Math.max(...rows.map((r) => r[1] || 0), 1);
    rows.forEach(([label, value, text]) => {
      const bar = make("trBarTpl", { label, value: text });
      bar.querySelector(".tr-activity-value-fill").style.width = `${((value || 0) / max) * 100}%`;
      list.append(bar);
    });
    box.append(el("h6", "black-text fw-medium mb-3", title), list);
    return box;
  }
  /** Draw one page of rows with Previous/Next under it. */
  function paged(rows, size, draw) {
    const box = el("div", "");
    const pages = Math.ceil(rows.length / size);
    const go = (page, focus) => {
      const pager = make("trPagerTpl", { text: `Page ${num(page)} of ${num(pages)} · ${rows.length === 1 ? "1 result" : `${num(rows.length)} results`}` });
      [["prev", -1, page === 1], ["next", 1, page === pages]].forEach(([act, step, off]) => {
        const b = pager.querySelector(`[data-act="${act}"]`);
        b.disabled = off;
        b.addEventListener("click", () => go(page + step, true));
      });
      box.replaceChildren(draw(rows.slice((page - 1) * size, page * size)), pager);
      if (focus) box.scrollIntoView({ block: "start" });
    };
    go(1);
    return box;
  }

  function cards(list, size = 10) {
    return paged(list, size, (rows) => {
      const grid = el("div", "row g-3 tr-award-card-grid");
      rows.forEach((t) => {
        const total = sumAwards(t.awards);
        const node = make("trCardTpl", {
          ref: t.ref, title: t.title, agency: t.agency, agency2: t.agency, value: partial(total), match: MATCH[t.match]?.[0], why: MATCH[t.match]?.[2],
          acts: t.acts.join(",  "), bids: t.bids.length ? num(t.bids.length) : "Not available", winner: t.awards[0]?.[0] || "Establishment details are not available",
          more: t.awards.length > 1 ? "The other awards are in the details" : "",
        });
        if (t.match) node.querySelector('[data-f="match"]').classList.add(MATCH[t.match][1]);
        node.querySelector('[data-act="detail"]').addEventListener("click", () => (state.tender = t));
        const winner = node.querySelector('[data-act="supplier"]');
        if (t.awards.length) winner.addEventListener("click", () => (state.supplier = t.awards[0][0]));
        else winner.removeAttribute("href");
        grid.append(node);
      });
      return grid;
    });
  }
  const METRICS = {
    wins: ["Number of wins", (s) => num(s.won.length)],
    value: ["Total awards value", (s) => partial(s.total)],
    rate: ["Win rate", (s) => percent(s.rate)],
  };
  function supplierRanking(list, size, metric = "wins") {
    return paged(suppliers(list, metric), size, (rows) => {
      const box = el("div", "");
      box.append(
        table(
          [
            ["Establishment", (s) => link(s.name, () => openSupplier(s.name)), true],
            ["Participations", (s) => num(s.joined.length)],
            ["Number of wins", (s) => num(s.won.length)],
            ["Win rate", (s) => percent(s.rate)],
            ["Total of available award values", (s) => partial(s.total)],
          ],
          rows
        ),
        chart(METRICS[metric][0], rows.map((s) => [s.name, SORT[metric](s), METRICS[metric][1](s)]))
      );
      return box;
    });
  }
  /** The order of a table, chosen by the user. */
  function sorter(rows, draw) {
    const box = el("div", "");
    const label = el("label", "form-label mb-0", "Sort by");
    const select = el("select", "form-select tr-sort-select");
    select.id = "trAgencySort";
    label.htmlFor = select.id;
    select.append(new Option("Number of tenders", "count"), new Option("Total awards value", "value"));
    select.value = state.agencySort;
    const bar = el("div", "tr-sort d-flex align-items-center gap-2 mb-3");
    bar.append(label, select);
    const slot = el("div", "");
    const run = () => {
      const by = { count: (r) => r.count, value: (r) => r.total.value || 0 };
      const [first, second] = state.agencySort === "value" ? [by.value, by.count] : [by.count, by.value];
      slot.replaceChildren(draw([...rows].sort((a, b) => first(b) - first(a) || second(b) - second(a))));
    };
    select.addEventListener("change", () => {
      state.agencySort = select.value;
      run();
    });
    run();
    box.append(bar, slot);
    return box;
  }
  function ranking(rows, size, columns, title) {
    return paged(rows, size, (page) => {
      const box = el("div", "");
      box.append(table(columns, page), chart(title, [...page].sort((a, b) => (b.total.value || 0) - (a.total.value || 0)).map((r) => [r.name, r.total.value, partial(r.total)])));
      return box;
    });
  }

  /* ---------- State, history ---------- */
  const state = { filters: {}, query: "", prior: null, agency: null, mode: "tenders", metric: "wins", agencySort: "count", tender: TENDERS[0], supplier: HULUL };
  const requests = [
    { title: "Maintenance", today: true, date: "22/12/2026", view: "tr-results", data: { query: "Maintenance" } },
    { title: "King Faisal University", today: true, date: "22/12/2026", view: "tr-entity-kfu", data: { agency: "King Faisal University", mode: "tenders" } },
    { title: "Sector and activity analysis", date: "21/12/2026", view: "tr-sector-analysis", data: {} },
    { title: "Top winning establishments", date: "20/12/2026", view: "tr-top-winners", data: {} },
    { title: "Operation and maintenance of networks and infrastructure", date: "18/12/2026", view: "tr-history-list", data: { prior: { name: "Operation and maintenance of networks and infrastructure", ref: "", mode: "all" } } },
  ];
  let active = null;
  let opening = false;
  let historyState = ""; // "" | "empty" | "error"

  function renderHistory() {
    const query = $("tr-history-search").value.trim();
    const box = $("tr-history");
    box.replaceChildren();
    if (historyState === "error") {
      const retry = el("button", "t-btn t-btn--secondary t-btn--sm d-flex mx-auto", "Reload the history");
      retry.type = "button";
      retry.addEventListener("click", () => {
        historyState = "";
        renderHistory();
      });
      return box.append(el("p", "fz-12 text-gray text-center pt-3 mb-3", "The search history did not load."), retry);
    }
    if (historyState === "empty") return box.append(el("p", "fz-12 text-gray text-center py-3 mb-0", "The searches you save will appear here."));
    [["Today", true], ["Previous searches", false]].forEach(([label, today]) => {
      const rows = requests.filter((r) => Boolean(r.today) === today && has(r.title, query));
      if (!rows.length) return;
      const list = el("div", "chat-list d-flex flex-column gap-2 mb-3");
      rows.forEach((r) => {
        const a = make("trRequestTpl", { title: r.title, date: r.date });
        a.title = r.title;
        if (r === active) {
          a.classList.add("active");
          a.setAttribute("aria-current", "true");
        }
        a.addEventListener("click", (e) => {
          e.preventDefault();
          Object.assign(state, r.data);
          if (r.filters) state.filters[r.view] = { ...r.filters };
          else delete state.filters[r.view];
          active = r;
          opening = true;
          go(r.view);
        });
        list.append(a);
      });
      box.append(el("div", "black-text fw-medium fz-12 mb-2", label), list);
    });
    if (!box.children.length)
      box.append(el("p", "fz-12 text-gray text-center py-3 mb-0", requests.length ? "No matching searches." : "The searches you save will appear here."));
  }
  function save(title, view, data = {}) {
    historyState = "";
    const today = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh" }).format(new Date());
    active = { title, today: true, date: today, view, data, filters: state.filters[view] && { ...state.filters[view] } };
    requests.unshift(active);
    opening = true;
    document.dispatchEvent(new CustomEvent("results:searched", { detail: { title, view } }));
  }
  $("tr-history-search").addEventListener("input", renderHistory);

  /* ---------- Views ---------- */
  const agencyColumns = [
    ["Government entity", (r) => link(r.name, () => openAgency(r.name)), true],
    ["Number of tenders", (r) => num(r.count)],
    ["Awarded tenders", (r) => num(r.awarded)],
    ["Winning establishments", (r) => num(r.winners)],
    ["Total of available award values", (r) => partial(r.total)],
  ];
  const activityColumns = [
    ["Main activity", (r) => el("span", "black-text fw-medium", r.name), true],
    ...agencyColumns.slice(1, 4),
    ["Government entities", (r) => num(r.agencies)],
    agencyColumns[4],
  ];
  const listing = (list, size, note) => [stats(list), notes(note), cards(list, size)];
  const VIEWS = {
    "tr-results": {
      title: () => state.query,
      find: (f) => apply(f).filter((t) => has(t.title, state.query) || t.ref.includes(state.query)),
      draw: (list, size) => listing(list, size),
    },
    "tr-history-list": {
      title: () => state.prior.name || state.prior.ref,
      find: () => prior(state.prior),
      draw: (list, size) => [el("p", "tr-similar-note fz-14 text-gray mb-4", NOTE_SIMILAR), ...listing(list, size, NOTE_PRIOR)],
    },
    "tr-sector": { find: apply, draw: (list, size) => listing(list, size, NOTE_ORDER) },
    "tr-latest-awards": { find: apply, draw: (list, size) => listing(list, size) },
    "tr-top-winners": { find: apply, draw: (list, size) => [stats(list), notes(NOTE_RATE), supplierRanking(list, size, state.metric)] },
    "tr-largest-agencies": {
      find: apply,
      draw: (list, size) => [stats(list), notes(NOTE_WINNERS), sorter(group(list, (t) => [t.agency]), (rows) => ranking(rows, size, agencyColumns, "Total awards value by government entity"))],
    },
    "tr-sector-analysis": {
      find: apply,
      draw: (list, size) => [stats(list), notes(NOTE_ACTS), ranking(group(list, (t) => t.acts), size, activityColumns, "Total awards value by activity")],
    },
    "tr-entity-kfu": {
      title: () => state.agency,
      find: (f) => apply(f).filter((t) => t.agency === state.agency),
      draw: (list, size) => (state.mode === "suppliers" ? [stats(list), notes(NOTE_RATE), supplierRanking(list, size)] : listing(list, size)),
    },
  };

  /* ---------- Filters ---------- */
  const options = (select, values, first) => select.replaceChildren(new Option(first, ""), ...uniq(values).sort((a, b) => a.localeCompare(b, "ar")).map((v) => new Option(v, v)));
  function searchable(select) {
    if (typeof Choices === "undefined") return null;
    return new Choices(select, {
      searchEnabled: true, searchPlaceholderValue: "Search options", noResultsText: "No results", noChoicesText: "No options", itemSelectText: "",
      shouldSort: false, allowHTML: false, direction: "rtl", searchResultLimit: 50, fuseOptions: { threshold: 0.3 },
    });
  }
  function mountFilter(id) {
    const slot = $(id).querySelector("[data-tr-filter]");
    if (!slot || slot.form) return;
    const form = $("trFilterTpl").content.firstElementChild.cloneNode(true);
    form.querySelectorAll("label").forEach((label) => {
      const field = label.parentElement.querySelector("input, select");
      field.id = `${id}-${field.name}`;
      label.htmlFor = field.id;
    });
    const f = form.elements;
    options(f.type, TENDERS.map((t) => t.type), "All");
    options(f.agency, TENDERS.map((t) => t.agency), "All");
    options(f.activity, TENDERS.flatMap((t) => t.acts), "All");
    options(f.region, TENDERS.map((t) => t.region), "All");
    options(f.city, TENDERS.map((t) => t.city), "All");
    if (id === "tr-entity-kfu") f.agency.closest('[class*="col-"]').remove();
    slot.append(form);
    slot.form = form;
    slot.choices = {};
    window.TrsyatDate?.mount(form);
    form.querySelectorAll("[data-tr-search-select]").forEach((s) => (slot.choices[s.name] = searchable(s)));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      const wrong = data.from && data.to && data.from > data.to;
      show(form.querySelector("[data-tr-date-error]"), wrong);
      form.querySelectorAll("[data-tr-date] input").forEach((i) => i.classList.toggle("is-invalid", Boolean(wrong)));
      if (wrong) return;
      state.filters[id] = data;
      renderView(id);
    });
    form.querySelector("[data-tr-reset]").addEventListener("click", () => {
      delete state.filters[id];
      show(form.querySelector("[data-tr-date-error]"), false);
      form.querySelectorAll(".is-invalid").forEach((i) => i.classList.remove("is-invalid"));
      syncFilter(id);
      renderView(id);
    });
  }
  /** Put the view's saved filters back into its form. */
  function syncFilter(id) {
    const slot = $(id).querySelector("[data-tr-filter]");
    if (!slot?.form) return;
    const saved = state.filters[id] || {};
    [...slot.form.elements].forEach((field) => {
      if (!field.name) return;
      const value = saved[field.name] || (field.name === "size" ? "10" : field.name === "basis" ? "expected" : "");
      if (slot.choices[field.name]) slot.choices[field.name].setChoiceByValue(value);
      else if (field.name === "from" || field.name === "to") window.TrsyatDate ? TrsyatDate.set(field, value) : (field.value = value);
      else field.value = value;
    });
  }

  /* ---------- Rendering ---------- */
  let run = 0;
  let forced = ""; // "loading" | "error" | "empty": shown once instead of the results
  function renderView(id) {
    const force = forced;
    forced = "";
    const view = VIEWS[id];
    const out = $(id).querySelector("[data-tr-out]");
    if (view.title) $(id).querySelector("[data-tr-sub]").textContent = view.title();
    const mine = ++run;
    out.setAttribute("aria-busy", "true");
    out.replaceChildren(el("div", "spg-collection-empty p-5 text-center fz-14 text-gray", "Loading data…"));
    if (force === "loading") return;
    setTimeout(() => {
      if (mine !== run) return;
      out.removeAttribute("aria-busy");
      if (force) return out.replaceChildren(force === "error" ? empty(ERROR, () => renderView(id)) : empty(NO_RESULTS));
      try {
        const f = state.filters[id] || {};
        const list = view.find(f);
        out.replaceChildren(...(list.length ? view.draw(list, Number(f.size) || 10) : [empty(NO_RESULTS)]));
      } catch (err) {
        console.error(err);
        out.replaceChildren(empty(ERROR, () => renderView(id)));
      }
    }, 250);
  }

  const tiles = (id, rows) => $(id).replaceChildren(...rows.map(([label, value]) => make("trTileTpl", { label, value })));
  const badge = (text, className) => el("span", `sm-ele fz-10 bordered-8 text-nowrap ${className}`, text);
  const firstTab = (id) => bootstrap.Tab.getOrCreateInstance($(id)).show();

  /** Long source text shows three lines, with a button to read the rest. */
  function clamp(p, text) {
    p.textContent = text;
    p.classList.remove("is-open");
    if (p.nextElementSibling?.matches(".tr-more")) p.nextElementSibling.remove();
    requestAnimationFrame(() => {
      if (p.scrollHeight <= p.clientHeight + 2) return;
      const more = el("button", "tr-more colored fz-14 mt-2", "View more");
      more.type = "button";
      more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", () => {
        const open = p.classList.toggle("is-open");
        more.textContent = open ? "Show less" : "View more";
        more.setAttribute("aria-expanded", String(open));
      });
      p.after(more);
    });
  }

  function renderDetail() {
    const t = state.tender;
    const total = sumAwards(t.awards);
    $("trDetailTitle").textContent = t.title;
    $("trDetailAgency").textContent = t.agency;
    $("trDetailRef").textContent = t.ref;
    $("trDetailValue").textContent = money(total.value);
    show($("trDetailPartial"), total.missing && total.value != null);
    $("trDetailWinners").replaceChildren(...t.awards.map(([name]) => link(name, () => openSupplier(name), "colored fw-medium fz-16")));
    show($("trDetailMore"), t.awards.length > 1);
    show($("trDetailBadge"), t.awards.length);
    $("trBidCount").textContent = t.bids.length ? ` (${num(t.bids.length)})` : "";
    $("trAwardCount").textContent = t.awards.length ? ` (${num(t.awards.length)})` : "";
    tiles("trDetailTiles", [
      ["Government entity", t.agency], ["Tender type", t.type], ["Reference number", t.ref], ["Tender number", t.no], ["Main activity", t.acts.join(",  ")],
      ["Execution location", `${t.region} — ${t.city}`], ["Tender status on Etimad", "Award approved"], ["Contract duration", t.months === 1 ? "1 month" : `${t.months} months`],
      ["Booklet price", money(t.fee)],
    ]);
    $("trDetailDates").replaceChildren(
      ...[["Bid submission deadline", t.submit], ["Bid opening date", t.open], ["Expected award date", t.expected], ["Data last seen", SEEN]].map(
        ([label, value]) => make("trFieldTpl", { label, value: value ? date(value) : "Not available" })
      )
    );
    const cities = t.cities || [t.city];
    show($("trDetailCitiesBox"), cities.length);
    $("trDetailCities").replaceChildren(...cities.map((c) => badge(c, "prim-opacity-outlined")));
    firstTab("tr-overview-tab");
    clamp($("trDetailPurpose"), t.purpose || t.title);
    clamp($("trDetailExec"), t.exec || "Not available");
    const name = ["Establishment", (b) => link(b[0], () => openSupplier(b[0])), true];
    if (!t.awards.length) $("trDetailWinners").append(el("span", "fz-14 text-gray", "Establishment details are not available"));
    $("trBids").replaceChildren(
      !t.bids.length ? empty("Data on the bidding establishments is not available at the moment.") : paged(t.bids, 10, (rows) =>
        table(
          [
            name,
            ["Financial proposal value", (b) => money(b[1])],
            ["Technical evaluation result", (b) => badge(b[2], b[2] === OK ? "badge-success" : "badge-ended"), true],
            ["Award status", (b) => (t.awards.some((a) => a[0] === b[0]) ? badge("Awarded", "badge-success") : el("span", "fz-12 text-gray", "No recorded award")), true],
          ],
          rows
        )
      )
    );
    $("trAwards").replaceChildren(
      !t.awards.length ? empty("Award data is not available at the moment.") : paged(t.awards, 10, (rows) =>
        table(
          [
            ["Winning establishment", name[1], true],
            ["Award value", (a) => money(a[1])],
            ["Financial proposal value", (a) => money(t.bids.find((b) => b[0] === a[0])?.[1])],
            ["Award type", () => (t.awards.length > 1 ? "Partial award" : "Full award"), true],
          ],
          rows
        )
      )
    );
  }

  function renderSupplier() {
    const s = supplierStats(TENDERS, state.supplier);
    $("trSupplierName").textContent = s.name;
    tiles("trSupplierTiles", [
      ["Participations", num(s.joined.length)], ["Number of wins", num(s.won.length)], ["Total of available award values", partial(s.total)],
      ["Win rate", percent(s.rate)], ["Tenders the establishment bid on", num(s.joined.filter((t) => t.bids.some((b) => b[0] === s.name)).length)],
      ["Awards without an available value", num(s.total.missing)],
    ]);
    $("trSupplierAliases").textContent = `Other names of the establishment:  ${s.name}`;
    $("tr-sup-wins").replaceChildren(s.won.length ? cards(s.won) : empty("No recorded awards of this establishment match the filters."));
    const won = (t, n) => t.awards.some((a) => a[0] === n);
    const rivals = uniq(s.joined.flatMap((t) => [...t.bids, ...t.awards].map((x) => x[0])))
      .filter((n) => n !== s.name)
      .map((n) => {
        const shared = s.joined.filter((t) => takesPart(t, n));
        return { n, shared: shared.length, mine: shared.filter((t) => won(t, s.name)).length, theirs: shared.filter((t) => won(t, n)).length };
      })
      .sort((a, b) => b.shared - a.shared);
    $("trRivals").replaceChildren(
      rivals.length
        ? paged(rivals, 10, (rows) =>
            table(
              [
                ["Establishment", (r) => link(r.n, () => openSupplier(r.n)), true],
                ["Shared tenders", (r) => num(r.shared)],
                ["Establishment wins", (r) => num(r.mine)],
                ["Competitor wins", (r) => num(r.theirs)],
              ],
              rows
            )
          )
        : empty("No shared participations in the recorded data.")
    );
    firstTab("tr-sup-wins-tab");
  }

  /* ---------- Navigation ---------- */
  function go(id) {
    if (location.hash === `#${id}`) route();
    else location.hash = id;
  }
  function openSupplier(name) {
    state.supplier = name;
    go("tr-supplier");
  }
  function openAgency(name, mode = "tenders") {
    state.agency = name;
    state.mode = mode;
    save(name, "tr-entity-kfu", { agency: name, mode });
    go("tr-entity-kfu");
  }
  function syncTabs(selector, key, value) {
    document.querySelectorAll(selector).forEach((b) => {
      const on = b.dataset[key] === value;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
    });
  }
  function route() {
    const id = location.hash.slice(1) || "tr-welcome";
    run += 1;
    if (!opening && !["tr-detail-full", "tr-supplier"].includes(id)) active = null;
    opening = false;
    state.query ||= "Maintenance";
    state.prior ||= { name: "Maintenance", ref: "", mode: "all" };
    state.agency ||= "King Faisal University";
    if (VIEWS[id]) {
      mountFilter(id);
      syncFilter(id);
      renderView(id);
    }
    if (id === "tr-detail-full") renderDetail();
    if (id === "tr-supplier") renderSupplier();
    syncTabs("[data-tr-entity-mode]", "trEntityMode", state.mode);
    syncTabs("[data-tr-supplier-metric]", "trSupplierMetric", state.metric);
    $("trWinnersTitle").textContent = WINNERS_TITLE[state.metric];
    renderHistory();
  }

  document.querySelectorAll("[data-tr-back]").forEach((b) => b.addEventListener("click", () => (history.length > 1 ? history.back() : go("tr-welcome"))));
  document.querySelectorAll("[data-tr-source]").forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
  $("trDetailAgency").addEventListener("click", (e) => {
    e.preventDefault();
    openAgency(state.tender.agency);
  });
  document.querySelectorAll("[data-tr-entity-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      state.mode = b.dataset.trEntityMode;
      syncTabs("[data-tr-entity-mode]", "trEntityMode", state.mode);
      renderView("tr-entity-kfu");
    })
  );
  document.querySelectorAll("[data-tr-supplier-metric]").forEach((b) =>
    b.addEventListener("click", () => {
      state.metric = b.dataset.trSupplierMetric;
      syncTabs("[data-tr-supplier-metric]", "trSupplierMetric", state.metric);
    $("trWinnersTitle").textContent = WINNERS_TITLE[state.metric];
      renderView("tr-top-winners");
    })
  );

  /* ---------- Search forms ---------- */
  document.querySelectorAll("#tr-panels .form-control").forEach((i) => i.addEventListener("input", () => i.closest("form")?.querySelectorAll(".is-invalid").forEach((f) => f.classList.remove("is-invalid"))));
  $("tr-direct-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("trSearchQuery");
    const query = input.value.trim();
    input.classList.toggle("is-invalid", !query);
    if (!query) return input.focus();
    state.query = query;
    delete state.filters["tr-results"];
    save(query, "tr-results", { query });
    go("tr-results");
  });
  $("trSearchPriorForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const [nameInput, refInput] = [$("trCompetitionName"), $("trReferenceNumber")];
    const data = { name: nameInput.value.trim(), ref: refInput.value.trim(), mode: $("tr-match").value };
    // One field is enough. The error shows only when both are empty.
    const none = !data.name && !data.ref;
    $("trNameError").textContent = "Enter the tender name or its reference number.";
    nameInput.classList.toggle("is-invalid", none);
    refInput.classList.toggle("is-invalid", none);
    if (none) return nameInput.focus();
    if (data.mode === "exactReference" ? !data.ref : data.mode !== "all" && !data.name) data.mode = "all"; // the chosen match needs the empty field
    state.prior = data;
    save(data.name || data.ref, "tr-history-list", { prior: data });
    go("tr-history-list");
  });
  options($("tr-agency-select"), TENDERS.map((t) => t.agency), "Choose the government entity");
  searchable($("tr-agency-select"));
  $("tr-agency-select").addEventListener("change", () => show($("trAgencyError"), false));
  $("tr-agency-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const agency = $("tr-agency-select").value;
    show($("trAgencyError"), !agency);
    if (agency) openAgency(agency, $("tr-agency-mode").value);
  });

  window.addEventListener("hashchange", route);
  route();

  /* ---------- Hooks: put the page in a given state ---------- */
  window.TrsyatResults = {
    tenders: TENDERS,
    show(view, data = {}, force = "") {
      state.filters = {};
      Object.assign(state, { mode: "tenders", metric: "wins" }, data);
      forced = force;
      opening = true;
      active = null;
      go(view);
    },
    history(value) {
      historyState = value;
      renderHistory();
    },
    /** Page notice. options: { type, action }, see js/feedback.js. */
    notice(text, options) {
      TrsyatFeedback.note($("tr-notice"), { type: "warning", text, ...options });
    },
  };
});
