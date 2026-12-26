/* Guide: library page (#ugLibrary) and video page (#ugVideo). Videos come from js/user-guide-data.js.
   Watched videos are kept in this browser; when the backend stores them per account,
   replace read() and save(). Events on document: guide:watched { id, watched }. */
(function () {
  "use strict";
  const { en, sections, videos } = window.TrsyatGuide;
  const $ = (id) => document.getElementById(id);
  const T = en
    ? { watched: "Watched", open: "Watch", start: "Start watching", next: "Continue watching", again: "Watch again", progress: (a, b) => `Watched ${a} of ${b}`, count: (n) => (n === 1 ? "1 video" : `${n} videos`), all: "All", mark: "Mark as watched", marked: "Watched", play: "Play the video", now: "Now playing", frame: "Video" }
    : { watched: "تمت المشاهدة", open: "مشاهدة", start: "ابدأ المشاهدة", next: "تابع المشاهدة", again: "شاهدها من جديد", progress: (a, b) => `شاهدت ${a} من ${b}`, count: (n) => (n === 1 ? "فيديو واحد" : n === 2 ? "فيديوهان" : n > 10 ? `${n} فيديو` : `${n} فيديوهات`), all: "الكل", mark: "تمييز كمُشاهَد", marked: "تمت المشاهدة", play: "تشغيل الفيديو", now: "يُعرض الآن", frame: "فيديو" };
  const icon = (path, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
  const CHECK = '<path d="m5 12.500 4.500 4.500L19 7.500"/>', PLAY = '<path d="M8 5.500v13l10.500-6.500L8 5.500Z" fill="currentColor"/>';
  // same check as the plan features in upgrade.html
  const BADGE = '<svg class="ug-badge" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.12"/><path d="M7.750 12l2.830 2.830 5.670-5.660" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const link = (v) => `user-guide-details${en ? "-ltr" : ""}.html?v=${encodeURIComponent(v.id)}`;

  /* ---------- Watched ---------- */
  const KEY = "trsyat-guide-watched";
  let watched = read();
  function read() {
    try { return new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { return new Set(); }
  }
  function save(id, on) {
    on ? watched.add(id) : watched.delete(id);
    try { localStorage.setItem(KEY, JSON.stringify([...watched])); } catch { /* kept until the page closes */ }
    document.dispatchEvent(new CustomEvent("guide:watched", { detail: { id, watched: on } }));
  }
  const path = videos.filter((v) => v.start).sort((a, b) => a.start - b.start);

  /* ---------- Library ---------- */
  function library() {
    const params = new URLSearchParams(location.search);
    let section = sections[params.get("section")] ? params.get("section") : "";
    const search = $("ugSearch");
    // the same word typed in different ways still matches
    const plain = (s) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();

    function start() {
      const done = path.filter((v) => watched.has(v.id)).length, next = path.find((v) => !watched.has(v.id));
      $("ugStartCount").textContent = T.progress(done, path.length);
      $("ugStartBar").style.width = (done / path.length) * 100 + "%";
      $("ugStartGo").href = link(next || path[0]);
      $("ugStartGo").lastElementChild.textContent = !next ? T.again : done ? T.next : T.start;
      $("ugStartList").innerHTML = path.map((v) => {
        const seen = watched.has(v.id);
        return `<li><a class="ug-step${seen ? " is-watched" : ""}${v === next ? " is-next" : ""}" href="${link(v)}">
          <span class="ug-step-no ff-onest">${seen ? icon(CHECK) : v.start}</span>
          <span class="ug-step-text"><span class="ug-step-title">${esc(v.title)}</span><span class="ug-meta">${esc(sections[v.section])}</span></span>${seen ? `<span class="visually-hidden">${T.watched}</span>` : ""}</a></li>`;
      }).join("");
    }
    function filters() {
      $("ugFilters").innerHTML = [["", T.all], ...Object.entries(sections)].map(([id, name]) =>
        `<button type="button" data-section="${id}" class="${id === section ? "active" : ""}" aria-pressed="${id === section}">${esc(name)}</button>`).join("");
    }
    function grid() {
      const words = plain(search.value).split(/\s+/).filter(Boolean);
      const list = videos.filter((v) => (!section || v.section === section) && words.every((w) => plain([v.title, v.text, sections[v.section], ...v.points].join(" ")).includes(w)));
      $("ugCount").textContent = T.count(list.length);
      $("ugCount").hidden = !list.length;
      $("ugNone").hidden = Boolean(list.length);
      $("ugGrid").innerHTML = list.map((v) => {
        const seen = watched.has(v.id);
        return `<li><a class="ug-card" href="${link(v)}">
          <span class="ug-thumb"><img src="${v.image}" alt="" loading="lazy" width="1120" height="630"><span class="ug-play">${icon(PLAY, 20)}</span></span>
          <span class="ug-card-title">${esc(v.title)}</span><span class="ug-card-text">${esc(v.text)}</span>
          <span class="ug-meta">${esc(sections[v.section])}${seen ? `<span class="ug-seen">${BADGE}${T.watched}</span>` : ""}</span></a></li>`;
      }).join("");
    }
    function choose(id) {
      section = id;
      const url = new URL(location.href);
      id ? url.searchParams.set("section", id) : url.searchParams.delete("section");
      try { history.replaceState(null, "", url); } catch { /* previews may block it */ }
      $("ugFilters").querySelectorAll("button").forEach((b) => {
        b.classList.toggle("active", b.dataset.section === id);
        b.setAttribute("aria-pressed", String(b.dataset.section === id));
      });
      grid();
    }
    $("ugFilters").addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (button) choose(button.dataset.section);
    });
    search.addEventListener("input", grid);
    $("ugClear").addEventListener("click", () => {
      search.value = "";
      choose("");
      search.focus();
    });
    // coming back with the browser's back button
    window.addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      watched = read();
      start();
      grid();
    });
    start();
    filters();
    grid();
  }

  /* ---------- Video ---------- */
  function video() {
    const v = videos.find((x) => x.id === new URLSearchParams(location.search).get("v")) || videos[0];
    // "Start here" goes on in its own order, then the rest of the library
    const order = [...path, ...videos.filter((x) => !x.start)];
    const next = order[order.indexOf(v) + 1];
    const player = $("ugPlayer"), mark = $("ugMark");
    document.title = v.title;
    document.querySelectorAll("[data-ug-title]").forEach((el) => (el.textContent = v.title));
    $("ugSection").textContent = sections[v.section];
    $("ugSection").href = `user-guide${en ? "-ltr" : ""}.html?section=${v.section}`;
    $("ugText").textContent = v.text;
    $("ugPoints").innerHTML = v.points.map((p) => `<li>${BADGE}<span>${esc(p)}</span></li>`).join("");
    $("ugTry").href = v.page;
    $("ugPoster").src = v.image;
    $("ugNext").hidden = !next;
    if (next) {
      $("ugNext").querySelector("a").href = link(next);
      $("ugNextTitle").textContent = next.title;
    }
    function drawMark() {
      const on = watched.has(v.id);
      mark.setAttribute("aria-pressed", String(on));
      mark.lastElementChild.textContent = on ? T.marked : T.mark;
    }
    function list() {
      $("ugList").innerHTML = order.map((x) => {
        const seen = watched.has(x.id), here = x === v;
        return `<li><a class="ug-row" href="${link(x)}"${here ? ' aria-current="page"' : ""}>
          <span class="ug-row-thumb"><img src="${x.image}" alt="" loading="lazy" width="1120" height="630"></span>
          <span class="ug-row-text"><span class="ug-row-title">${esc(x.title)}</span><span class="ug-meta">${here ? T.now : esc(sections[x.section])}${seen ? `<span class="ug-seen">${BADGE}<span class="visually-hidden">${T.watched}</span></span>` : ""}</span></span></a></li>`;
      }).join("");
    }
    mark.addEventListener("click", () => {
      save(v.id, !watched.has(v.id));
      drawMark();
      list();
    });
    $("ugPlay").addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&rel=0&enablejsapi=1`;
      frame.title = `${T.frame}: ${v.title}`;
      frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      frame.allowFullscreen = true;
      frame.addEventListener("load", () => frame.contentWindow.postMessage('{"event":"listening"}', "https://www.youtube.com"));
      player.replaceChildren(frame);
      frame.focus();
    });
    // YouTube tells the page when the video ends: it counts as watched and the next one is offered
    window.addEventListener("message", (e) => {
      if (e.origin !== "https://www.youtube.com" || typeof e.data !== "string") return;
      let data;
      try { data = JSON.parse(e.data); } catch { return; }
      const state = data.event === "onStateChange" ? data.info : data.info?.playerState;
      if (state !== 0 || watched.has(v.id)) return;
      save(v.id, true);
      drawMark();
      list();
      $("ugNext").classList.add("is-ready");
      $("ugNext").scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    drawMark();
    list();
    const box = $("ugList"), here = box.querySelector('[aria-current="page"]');
    box.scrollTop = here.offsetTop - 8;
  }

  if ($("ugLibrary")) library();
  if ($("ugVideo")) video();
})();
