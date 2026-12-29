/* Recommendation preferences pop-up (nominated tenders): main activities with their sub-activities, "all" chips, keywords.
 *
 * Backend
 *   #cnActivityGroups data-selected='[{"main":"التجارة","subs":["المواد الغذائية"]}]'   what is saved; "subs": [] = all of them
 *   #cnKeywordsText value="كلمة، كلمة"                                                  saved keywords
 *   TrsyatPreferences.subActivities = async (main) => ["…"]     sub-activities of one main activity; throw = could not load
 *   Sent with the form: SelectedMainSectorIds, SelectedSubSectorIds (none for a main activity = all of its sub-activities), KeywordsText
 * Closing the pop-up without saving brings back what was saved. */
(function () {
  "use strict";
  const form = document.getElementById("customerNotificationPreferencesForm");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const groups = $("cnActivityGroups"), tpl = $("cnActivityTpl"), add = $("cnAddActivity"), limit = $("cnActivityLimit");
  const tags = $("cnKeywordTags"), word = $("cnKeywordInput"), words = $("cnKeywordsText"), wordNote = $("cnKeywordNote");
  const feedback = window.TrsyatFeedback;
  const MAX = 4, MAX_WORDS = 30, ALL = "الكل", LONG = 12; // longer lists get a search field
  const X = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  let uid = 0;

  /* ---------- "All" or some of them ---------- */
  function chip(text, props) {
    const label = Object.assign(document.createElement("label"), { className: "cn-chip" });
    const input = Object.assign(document.createElement("input"), { type: "checkbox", className: "visually-hidden", ...props });
    label.append(input, Object.assign(document.createElement("span"), { textContent: text }));
    return label;
  }
  /** Choosing "all" clears the others; choosing one clears "all"; choosing none goes back to "all". */
  function settle(box, changed) {
    const [all, ...items] = box.querySelectorAll("input");
    if (changed === all) items.forEach((i) => (i.checked = false));
    all.checked = !items.some((i) => i.checked);
  }
  form.addEventListener("change", (e) => {
    const box = e.target.closest("[data-cn-all]");
    if (!box) return;
    settle(box, e.target);
    const group = box.closest(".cn-activity");
    if (group) count(group);
  });

  /** Search inside a long list; what is already chosen stays in view. */
  form.addEventListener("input", (e) => {
    if (!e.target.matches("[data-cn-find]")) return;
    const text = e.target.value.trim();
    e.target.parentElement.querySelectorAll("[data-cn-all] label").forEach((el, i) => {
      el.hidden = Boolean(text) && (!i || (!el.textContent.includes(text) && !el.firstElementChild.checked));
    });
  });
  form.addEventListener("keydown", (e) => e.target.matches("[data-cn-find]") && e.key === "Enter" && e.preventDefault());

  /* ---------- Main activities ---------- */
  const all = () => [...groups.querySelectorAll(".cn-activity")];
  const main = (group) => group.querySelector("select");
  const picked = (group) => [...group.querySelectorAll("[data-cn-all] input[name]:checked, [data-cn-all] input[type=hidden]")].map((i) => i.value);

  function count(group) {
    const n = picked(group).length;
    group.querySelector("[data-cn-count]").textContent = n ? `تم اختيار ${n}` : ALL;
  }

  /** Numbers, delete buttons, the add button, and no activity chosen twice. */
  function refresh() {
    const list = all(), used = list.map((g) => main(g).value);
    list.forEach((group, i) => {
      group.querySelector("[data-cn-no]").textContent = ["الأول", "الثاني", "الثالث", "الرابع"][i];
      const remove = group.querySelector("[data-cn-remove]");
      remove.hidden = list.length === 1 && !used[0];
      remove.setAttribute("aria-label", `حذف النشاط الأساسي ${["الأول", "الثاني", "الثالث", "الرابع"][i]}`);
      main(group).dataset.msg = i ? "اختر النشاط أو احذفه." : "اختر نشاطًا أساسيًا واحدًا على الأقل لتصلك ترشيحات مناسبة.";
      [...main(group).options].forEach((o) => (o.disabled = Boolean(o.value) && o.value !== used[i] && used.includes(o.value)));
    });
    add.hidden = list.length >= MAX;
    limit.hidden = !add.hidden;
    add.querySelector("[data-cn-used]").textContent = `${list.length} من ${MAX}`;
  }

  /** Shows the sub-activities of the chosen main activity. */
  async function load(group, chosen = []) {
    const value = main(group).value;
    const subs = group.querySelector("[data-cn-subs]"), box = group.querySelector("[data-cn-all]"), note = group.querySelector("[data-cn-note]"), find = group.querySelector("[data-cn-find]");
    find.hidden = true;
    note.className = "d-none";
    note.replaceChildren();
    // until the list arrives, what was saved stays in the form
    box.replaceChildren(...chosen.map((value) => Object.assign(document.createElement("input"), { type: "hidden", name: "SelectedSubSectorIds", value })));
    subs.hidden = !value;
    group.querySelector("[data-cn-hint]").hidden = Boolean(value);
    if (!value) return;
    group.querySelector("[data-cn-count]").textContent = "جارٍ التحميل…";
    let list, failed;
    try {
      list = await window.TrsyatPreferences.subActivities(value);
    } catch {
      failed = true;
    }
    if (main(group).value !== value || !group.isConnected) return; // changed or removed meanwhile
    if (failed) {
      group.querySelector("[data-cn-count]").textContent = "";
      feedback.note(note, { type: "error", title: "تعذر تحميل الأنشطة الفرعية", text: "تحقق من اتصالك ثم حاول مرة أخرى.", action: { label: "إعادة المحاولة", retry: true, onClick: () => load(group, chosen) } });
      return;
    }
    box.replaceChildren(chip(ALL, {}), ...list.map((name) => chip(name, { name: "SelectedSubSectorIds", value: name, checked: chosen.includes(name) })));
    settle(box);
    count(group);
    find.hidden = list.length <= LONG;
    find.value = "";
  }

  function create(saved) {
    const group = tpl.content.firstElementChild.cloneNode(true);
    const select = main(group);
    select.id = `cnActivity-${uid++}`;
    group.querySelector("label").htmlFor = select.id;
    if (saved) select.value = saved.main;
    groups.append(group);
    select.addEventListener("change", () => {
      load(group);
      refresh();
    });
    group.querySelector("[data-cn-remove]").addEventListener("click", () => {
      const list = all(), i = list.indexOf(group);
      group.remove();
      if (list.length === 1) create();
      refresh();
      main(all()[Math.max(0, i - 1)]).focus();
    });
    load(group, saved?.subs);
    return group;
  }

  add.addEventListener("click", () => {
    // finish the empty one before opening another
    const empty = all().find((g) => !main(g).value);
    if (empty) feedback.error(main(empty), "اختر هذا النشاط أولًا، ثم أضف نشاطًا آخر.");
    const group = empty || create();
    refresh();
    main(group).focus({ preventScroll: true });
    group.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  /* ---------- Keywords ---------- */
  let keywords = [];
  function drawWords() {
    words.value = keywords.join("، ");
    tags.replaceChildren(...keywords.map((text) => {
      const tag = Object.assign(document.createElement("span"), { className: "cn-keyword", textContent: text });
      const remove = Object.assign(document.createElement("button"), { type: "button", innerHTML: X });
      remove.setAttribute("aria-label", `حذف ${text}`);
      remove.addEventListener("click", () => {
        keywords = keywords.filter((k) => k !== text);
        drawWords();
        word.focus();
      });
      tag.append(remove);
      return tag;
    }));
    wordNote.textContent = keywords.length >= MAX_WORDS ? `وصلت إلى الحد الأقصى، ${MAX_WORDS} كلمة. احذف كلمة لتضيف غيرها.` : "";
    word.disabled = keywords.length >= MAX_WORDS;
  }
  function takeWords() {
    const typed = word.value.split(/[،,\n]/).map((k) => k.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (!typed.length) return;
    keywords = [...new Set([...keywords, ...typed])].slice(0, MAX_WORDS);
    word.value = "";
    drawWords();
  }
  word.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault(); // adds the word; it does not save the form
      takeWords();
    } else if (e.key === "Backspace" && !word.value && keywords.length) {
      keywords.pop();
      drawWords();
    }
  });
  word.addEventListener("input", () => /[،,]/.test(word.value) && takeWords());
  word.addEventListener("blur", takeWords);

  /* ---------- Saved state ---------- */
  const fixed = () => [...form.elements].filter((el) => /^(checkbox|radio)$/.test(el.type) && !el.closest(".cn-activity"));
  const state = () => ({ groups: all().filter((g) => main(g).value).map((g) => ({ main: main(g).value, subs: picked(g) })), keywords: [...keywords], checks: fixed().map((el) => el.checked) });
  function restore(saved) {
    groups.replaceChildren();
    (saved.groups.length ? saved.groups : [undefined]).forEach(create);
    refresh();
    keywords = [...saved.keywords];
    word.value = "";
    drawWords();
    if (saved.checks) fixed().forEach((el, i) => (el.checked = saved.checks[i]));
  }

  window.TrsyatPreferences = Object.assign(window.TrsyatPreferences || {}, { state, set: (next) => { restore(next); saved = state(); } });
  let saved;
  // the page's scripts have set subActivities by now
  document.addEventListener("DOMContentLoaded", () => {
    const list = JSON.parse(groups.dataset.selected || "[]").map((g) => ({ main: g.main, subs: g.subs || [] }));
    restore({ groups: list, keywords: words.value.split(/[،,]/).map((k) => k.trim()).filter(Boolean) });
    saved = state();
  });
  form.addEventListener("form:saved", () => (saved = state()));
  form.closest(".modal").addEventListener("hidden.bs.modal", () => {
    if (JSON.stringify(state()) !== JSON.stringify(saved) || form.querySelector(".is-invalid")) restore(saved);
  });
})();
