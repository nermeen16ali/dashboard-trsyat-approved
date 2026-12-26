/* Smart proposal generator: chat page. Works like Claude; the answers come from the backend.
 *
 * EVENTS (on #spgViewReady, they bubble to document)
 *   spg:chat-send      { message, files: File[], replacesFrom }  replacesFrom = index of the edited message, or null
 *   spg:chat-retry     { message }        answer the last message again
 *   spg:chat-stop      {}                 stop writing the answer
 *   spg:chat-rename    { title }
 *   spg:chat-open      { id }             a project was chosen in the list (start page or chat); answer with
 *                                         TrsyatSPG.chat.openProject(project), or openFailed() when it cannot load
 *   spg:chat-new       { id, kind: "consultation", title }   the first question of a new consultation was sent
 *                                         (its spg:chat-send follows)
 *
 * CONSULTATIONS are answered as text in the chat. A file card is added only when the customer asks for a file.
 *   Links: ?project=<id> opens a project or consultation, ?new=consultation starts one.
 *
 * ANSWERING
 *   const reply = TrsyatSPG.chat.startReply();       // shows the working line
 *   reply.status("يقرأ كراسة الشروط…");               // optional: what it is doing now
 *   reply.html(html);                                // call again as the text streams in (sanitised by the backend)
 *   reply.file("tech", { version: 3, href: "…" });   // only the file the user asked for: tech | fin | cons
 *   reply.done();                                    // or reply.fail(): error line with "retry"
 *   TrsyatSPG.chat.addAssistantMessage(html, ["tech"]) does it in one step.
 *
 * PROJECT
 *   TrsyatSPG.chat.openProject({ id, title, reference, messages: [
 *     { role: "user", text, attachments: [{ name, size: "2.4 MB", href }] },
 *     { role: "assistant", html, files: [{ id: "tech", version: 1, href }] } ] })
 *   The "project files" list is built from the attachments and files in these messages.
 *
 * OTHER
 *   TrsyatSPG.chat.openFile("tech", page)   TrsyatSPG.chat.closeFile()
 *   TrsyatSPG.chat.setUsageLine(percent)    line above the message box and the share in the side list; 0 hides the line
 *   TrsyatSPG.tokens.showLimit(reason, …)   while the chat is open: a line above the message box, sending is paused
 */
document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("spgViewReady");
  if (!root || !root.classList.contains("spc")) return;
  const $ = (id) => document.getElementById(id);
  const en = document.documentElement.lang.startsWith("en");
  const T = en
    ? {
        opening: "Opening the project…", openFailed: "The project could not be opened. Check your connection and try again.", files: (a, b) => `${a} ${a === 1 ? "attachment" : "attachments"}, ${b} ${b === 1 ? "file" : "files"}`, download: "Download ", thinking: "Thinking…", stopped: "Stopped.", failed: "The answer could not be completed. Check your connection and try again.", retry: "Try again",
        used: (n) => `You have used ${n}% of today’s limit. `, renews: "It renews in ", seeUsage: "View usage", close: "Close", remove: "Remove ",
        limit: { daily: "You reached your daily limit. It renews in ", plan: "Your plan balance is used up.", extra: "Your additional balance is used up. Your daily limit renews in " },
        options: "See options", onExtra: "You are working on your additional balance until your daily limit renews.", cancel: "Cancel", send: "Send", version: "Version ", title: "Conversation name",
      }
    : {
        opening: "جارٍ فتح المشروع…", openFailed: "تعذر فتح المشروع. تحقق من اتصالك ثم حاول مرة أخرى.", files: (a, b) => `المرفقات ${a}، الملفات ${b}`, download: "تحميل ", thinking: "يفكّر…", stopped: "أوقفتَ الرد.", failed: "تعذر إكمال الرد. تحقق من اتصالك ثم حاول مرة أخرى.", retry: "إعادة المحاولة",
        used: (n) => `استخدمت ${n}% من حدك اليومي. `, renews: "يتجدد بعد ", seeUsage: "عرض الاستخدام", close: "إغلاق", remove: "إزالة ",
        limit: { daily: "وصلت إلى حدك اليومي. يتجدد بعد ", plan: "نفد رصيد باقتك.", extra: "نفد رصيدك الإضافي. يتجدد حدك اليومي بعد " },
        options: "خيارات المتابعة", onExtra: "تعمل الآن على الرصيد الإضافي حتى يتجدد حدك اليومي.", cancel: "إلغاء", send: "إرسال", version: "الإصدار ", title: "اسم المحادثة",
      };
  const X = root.querySelector(".spc-side-close").innerHTML;
  const log = $("spcLog"), scroll = $("spcScroll"), form = $("spcForm"), input = $("spcInput"), send = $("spcSend"), notice = $("spcNotice");
  const small = window.matchMedia("(max-width: 991.98px)");
  const visible = () => !root.classList.contains("d-none");
  const emit = (name, detail = {}) => root.dispatchEvent(new CustomEvent("spg:chat-" + name, { bubbles: true, detail }));
  const make = (tag, props = {}, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };

  /* ---------- Frame: fill the screen under the header and tabs ---------- */
  function fit() {
    if (!visible()) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    root.style.setProperty("--spc-h", Math.max(460, window.innerHeight - top - (small.matches ? 8 : 20)) + "px");
  }
  function sync() {
    document.body.classList.toggle("spc-open", visible());
    if (!visible()) return;
    root.classList.toggle("is-side-closed", small.matches);
    fit();
    toEnd();
  }
  new MutationObserver((changes) => {
    if (changes.some((c) => (c.oldValue || "").includes("d-none") === visible())) sync();
  }).observe(root, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  window.addEventListener("resize", fit);
  small.addEventListener("change", () => root.classList.toggle("is-side-closed", small.matches));

  /* ---------- Scrolling: follow the answer unless the user scrolled up ---------- */
  let follow = true;
  function toEnd() {
    const start = log.querySelector(".spc-start"); // a new consultation is read from its top
    follow = !start;
    scroll.scrollTop = start ? 0 : scroll.scrollHeight;
  }
  scroll.addEventListener("scroll", () => {
    const left = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight;
    follow = left < 60;
    $("spcBottom").hidden = left < 160;
  });
  $("spcBottom").addEventListener("click", () => {
    toEnd();
    input.focus();
  });
  new ResizeObserver(() => follow && toEnd()).observe(log);

  /* ---------- Projects list ---------- */
  root.querySelectorAll("[data-spc-side]").forEach((button) =>
    button.addEventListener("click", () => {
      if (!small.matches && getComputedStyle($("spcSide")).display === "none" && root.classList.contains("is-panel-open")) {
        closeFile();
        root.classList.remove("is-side-closed");
      } else root.classList.toggle("is-side-closed");
    })
  );
  const conversations = () => [...$("spcConvs").querySelectorAll(".spc-conv")];
  // Projects already opened keep their conversation while the page is open.
  const kept = new Map();
  let current = conversations().find((item) => item.classList.contains("active"))?.dataset.project;
  const newest = (id) => Number([...log.querySelectorAll(`[data-spc-card="${id}"] [data-spc-ver]`)].pop()?.textContent) || 0;
  function mark(id) {
    current = id;
    document.querySelectorAll("[data-project]").forEach((item) => {
      const on = item.dataset.project === id && Boolean(item.closest("#spcConvs"));
      item.classList.toggle("active", on);
      on ? item.setAttribute("aria-current", "true") : item.removeAttribute("aria-current");
    });
  }
  const placeholder = input.placeholder;
  function fresh(title, reference, nodes) {
    input.placeholder = nodes[0]?.dataset?.placeholder || placeholder;
    $("spcTitle").textContent = title;
    $("spcReference").textContent = reference || "";
    $("spcReference").parentElement.hidden = !reference;
    log.replaceChildren(...nodes);
  }
  function chooseProject(item) {
    const id = item.dataset.project;
    if (small.matches) root.classList.add("is-side-closed");
    if (!visible()) window.TrsyatSPG.showReady();
    if (id !== current) {
      reply?.stop();
      kept.set(current, [$("spcTitle").textContent, $("spcReference").textContent, [...log.childNodes]]);
      closeFile();
      input.value = "";
      grow(input);
      setFiles([]);
      mark(id);
      if (kept.has(id)) fresh(...kept.get(id));
      else {
        fresh(item.querySelector(".ticket-id").textContent, "", [make("p", { className: "spc-log-note", textContent: T.opening })]);
        emit("open", { id });
        return;
      }
      root.dispatchEvent(new CustomEvent("spg:chat-opened", { bubbles: true, detail: { id } }));
    }
    shown();
  }
  /** Chat at its last message, with the project's attachments and files beside it (on phones, behind the button). */
  function shown() {
    toEnd();
    if (log.querySelector(".spc-start")) {
      closeFile();
      if (!small.matches) input.focus({ preventScroll: true }); // phones: the keyboard would cover the questions
    } else if (!small.matches) openFile("library");
  }

  /* ---------- New consultation: an empty chat with a few questions to start from ---------- */
  let made = 0;
  function newConsultation() {
    const old = conversations().find((item) => item.dataset.fresh);
    if (old) return chooseProject(old);
    const start = $("spcNewTpl").content.firstElementChild.cloneNode(true), id = `new-${++made}`;
    document.querySelectorAll("#spcConvs, #spgProjectList").forEach((list) => {
      const item = list.querySelector("[data-project]").cloneNode(true);
      item.dataset.project = id;
      item.dataset.fresh = "1";
      item.classList.remove("active", "spc-hide");
      item.removeAttribute("aria-current");
      item.querySelector(".ticket-id").textContent = start.dataset.title;
      item.querySelector(".chat-preview").textContent = start.dataset.kind;
      list.prepend(item);
    });
    kept.set(id, [start.dataset.title, "", [start]]);
    chooseProject(conversations()[0]);
  }
  /** The first question names the conversation. */
  function begin(message) {
    const start = log.querySelector(".spc-start");
    if (!start) return;
    start.remove();
    const title = message.length > 48 ? message.slice(0, 47).trimEnd() + "…" : message || start.dataset.title;
    $("spcTitle").textContent = title;
    document.querySelectorAll(`[data-project="${current}"]`).forEach((item) => {
      delete item.dataset.fresh;
      item.querySelector(".ticket-id").textContent = title;
    });
    input.placeholder = placeholder;
    emit("new", { id: current, kind: "consultation", title });
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-spc-new]")) newConsultation();
    const ask = e.target.closest("[data-spc-ask]");
    if (ask && !blocked) sendMessage(ask.textContent, []);
  });
  function openProject({ id, title, reference, messages }) {
    if (id !== current) return; // the user already moved to another project
    fresh(title, reference, messages.map((m) => {
      const user = m.role === "user";
      const node = $(user ? "spcUserTpl" : "spcReplyTpl").content.firstElementChild.cloneNode(true);
      if (user) {
        node.querySelector(".spc-attached").replaceChildren(...(m.attachments || []).map((a) => chip(a)));
        node.querySelector(".spc-bubble").textContent = m.text || "";
        node.querySelector(".spc-bubble").hidden = !m.text;
      } else {
        node.classList.remove("is-working");
        node.querySelector(".spc-text").innerHTML = m.html;
        node.querySelector(".spc-files").replaceChildren(...(m.files || []).map((file) => cardFor(file.id, file)).filter(Boolean));
      }
      return node;
    }));
    root.dispatchEvent(new CustomEvent("spg:chat-opened", { bubbles: true, detail: { id } }));
    shown();
  }
  const retryLink = () => make("button", { type: "button", className: "spc-link spc-retry", innerHTML: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.500 12a8.500 8.500 0 1 1-2.500-6l2.500 2.500"/><path d="M20.500 3.500v5h-5"/></svg>' + T.retry });
  function openFailed() {
    const again = retryLink();
    again.addEventListener("click", () => {
      log.replaceChildren(make("p", { className: "spc-log-note", textContent: T.opening }));
      emit("open", { id: current });
    });
    log.replaceChildren(make("div", { className: "spc-failed" }, make("span", { textContent: T.openFailed }), again));
  }
  document.addEventListener("click", (e) => {
    const item = e.target.closest("[data-project]");
    if (item) chooseProject(item);
  });
  $("spcSearch").addEventListener("input", (e) => {
    const text = e.target.value.trim().toLowerCase();
    let shown = 0;
    conversations().forEach((item) => {
      const match = item.textContent.toLowerCase().includes(text);
      item.classList.toggle("spc-hide", !match);
      shown += match;
    });
    $("spcConvs").hidden = !shown;
    root.querySelector(".spc-side-none").hidden = Boolean(shown);
  });
  $("spcRename").addEventListener("click", () => {
    const button = root.querySelector(".spc-title-btn"), title = $("spcTitle");
    const field = make("input", { className: "spc-title-input", value: title.textContent, maxLength: 120 });
    field.setAttribute("aria-label", T.title);
    let open = true;
    const finish = (save) => {
      if (!open) return;
      open = false;
      const text = field.value.trim();
      if (save && text && text !== title.textContent) {
        title.textContent = text;
        const active = $("spcConvs").querySelector(".active .ticket-id");
        if (active) active.textContent = text;
        emit("rename", { title: text });
      }
      field.remove();
      button.hidden = false;
    };
    button.hidden = true;
    button.before(field);
    setTimeout(() => field.select());
    field.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finish(true);
      if (e.key === "Escape") finish(false);
    });
    field.addEventListener("blur", () => finish(true));
  });

  /* ---------- File viewer ---------- */
  const panel = $("spcPanel");
  let opener = null;
  const cardOf = (id) => [...log.querySelectorAll(`[data-spc-card="${id}"]`)].pop() || root.querySelector(`[data-spc-file-tpl="${id}"]`)?.content.firstElementChild;
  /** One file card. Without a version it shows the next one this project has. */
  function cardFor(id, { version, href } = {}) {
    const tpl = root.querySelector(`[data-spc-file-tpl="${id}"]`);
    if (!tpl) return null;
    const card = tpl.content.firstElementChild.cloneNode(true);
    const label = card.querySelector("[data-spc-ver]");
    if (label) label.textContent = version || newest(id) || 1;
    if (href) card.querySelector(".spc-file-dl")?.setAttribute("href", href);
    return card;
  }
  /** Attachments the user uploaded, and the newest version of each file made in this project. */
  function fillLibrary() {
    const attachments = [...log.querySelectorAll(".spc-attached .spc-chip")].map((el) => {
      const name = el.querySelector("span").textContent;
      const type = name.includes(".") ? name.split(".").pop().toUpperCase() : "";
      const link = make("a", { className: "spc-icon", href: el.dataset.href || "#", innerHTML: $("spcPanelDl").innerHTML, download: "" });
      link.dataset.spcDownload = "attachment";
      link.title = T.download + name;
      link.setAttribute("aria-label", link.title);
      const icon = make("span", { className: "spc-lib-icon" });
      icon.append($("spcClipTpl").content.cloneNode(true));
      return make("li", { className: "spc-lib-item" }, icon,
        make("span", { className: "spc-lib-text" }, make("span", { className: "spc-lib-name", textContent: name, title: name }), make("span", { className: "spc-lib-meta", textContent: [type, el.dataset.size].filter(Boolean).join(en ? ", " : "، ") })), link);
    });
    const ids = [...new Set([...log.querySelectorAll("[data-spc-card]")].map((el) => el.dataset.spcCard))];
    const made = ids.map((id) => make("li", {}, cardOf(id).cloneNode(true)));
    made.forEach((li) => li.firstElementChild.classList.remove("is-open"));
    [["spcLibAttachments", attachments], ["spcLibFiles", made]].forEach(([list, items]) => {
      $(list).replaceChildren(...items);
      $(list).hidden = !items.length;
      $(list).nextElementSibling.hidden = Boolean(items.length);
    });
    $("spcPanelTitle").textContent = panel.querySelector('[data-spc-doc="library"]').dataset.title;
    $("spcPanelMeta").textContent = T.files(attachments.length, made.length);
  }
  const libraryOpen = () => !panel.hidden && panel.dataset.file === "library";
  $("spcLibrary").addEventListener("click", () => (libraryOpen() ? closeFile() : openFile("library")));
  $("spcPanelBack").addEventListener("click", () => openFile("library"));
  new MutationObserver(() => libraryOpen() && fillLibrary()).observe(log, { childList: true, subtree: true });

  function fillPanel(id) {
    const card = cardOf(id), link = card.querySelector(".spc-file-dl");
    $("spcPanelTitle").textContent = card.querySelector(".spc-file-name").textContent;
    $("spcPanelMeta").replaceChildren(...[...card.querySelector(".spc-file-meta").childNodes].map((n) => (n.className === "spc-sep" ? document.createTextNode(en ? ", " : "، ") : n.cloneNode(true))));
    $("spcPanelDl").hidden = !link;
    if (link) {
      $("spcPanelDl").href = link.getAttribute("href");
      $("spcPanelDl").dataset.spcDownload = id;
    }
  }
  function openFile(id, page) {
    const doc = panel.querySelector(`[data-spc-doc="${id}"]`);
    if (!doc) return;
    if (panel.hidden) opener = document.activeElement;
    const library = id === "library";
    library ? fillLibrary() : fillPanel(id);
    root.classList.toggle("is-library", library);
    $("spcLibrary").setAttribute("aria-expanded", String(library));
    $("spcPanelBack").hidden = library;
    $("spcPanelFull").hidden = library || !document.fullscreenEnabled;
    if (library) $("spcPanelDl").hidden = true;
    panel.querySelectorAll("[data-spc-doc]").forEach((d) => (d.hidden = d !== doc));
    panel.dataset.file = id;
    panel.hidden = false;
    root.classList.add("is-panel-open");
    restoreWidth();
    log.querySelectorAll("[data-spc-card]").forEach((c) => c.classList.toggle("is-open", c.dataset.spcCard === id));
    const view = doc.querySelector(".spg-doc-viewport") || doc;
    const target = page && doc.querySelector(`[data-spg-page="${page}"]`);
    view.scrollTop = target ? target.offsetTop - target.parentElement.offsetTop : 0;
    if (small.matches) $("spcPanelClose").focus();
  }
  function closeFile() {
    if (panel.hidden) return;
    if (document.fullscreenElement === panel) document.exitFullscreen();
    panel.hidden = true;
    root.classList.remove("is-panel-open", "is-library");
    $("spcLibrary").setAttribute("aria-expanded", "false");
    log.querySelectorAll(".is-open").forEach((c) => c.classList.remove("is-open"));
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  $("spcPanelClose").addEventListener("click", closeFile);
  if (document.fullscreenEnabled) {
    $("spcPanelFull").addEventListener("click", () => (document.fullscreenElement ? document.exitFullscreen() : panel.requestFullscreen().catch(() => {})));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !visible() || e.defaultPrevented || document.fullscreenElement) return;
    if (!document.querySelector(".modal.show") && !e.target.closest?.(".dropdown, .spc-edit, .spc-title-input")) closeFile();
  });

  /* ---------- Width of the file and the chat: drag the line between them ----------
     Arrow keys move it too, a double click brings back the default, and the browser remembers it. */
  const resize = $("spcResize");
  const KEY = "trsyat-spg-panel-width";
  const MIN_CHAT = 380, MIN_FILE = 340;
  const store = (value) => {
    try {
      value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY);
    } catch {}
  };
  function setWidth(px) {
    const total = root.clientWidth;
    if (!total) return;
    const width = Math.min(Math.max(px, MIN_FILE), total - MIN_CHAT);
    const percent = Math.round((width / total) * 1000) / 10;
    root.style.setProperty("--spc-panel-w", percent + "%");
    resize.setAttribute("aria-valuenow", Math.round(percent));
    return percent;
  }
  function restoreWidth() {
    let saved;
    try {
      saved = parseFloat(localStorage.getItem(KEY));
    } catch {}
    if (saved) setWidth((saved / 100) * root.clientWidth);
  }
  resize.setAttribute("aria-valuemin", 0);
  resize.setAttribute("aria-valuemax", 100);
  resize.setAttribute("aria-valuenow", 52);
  resize.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    resize.setPointerCapture(e.pointerId);
    root.classList.add("is-resizing");
    // the file's far edge stays still; its width follows the pointer
    const box = panel.getBoundingClientRect(), rtl = getComputedStyle(root).direction === "rtl";
    const grab = rtl ? box.right - e.clientX : e.clientX - box.left;
    let percent;
    const move = (ev) => (percent = setWidth(rtl ? ev.clientX + grab - box.left : box.right - ev.clientX + grab));
    const stop = () => {
      resize.removeEventListener("pointermove", move);
      root.classList.remove("is-resizing");
      if (percent) store(percent);
    };
    resize.addEventListener("pointermove", move);
    resize.addEventListener("lostpointercapture", stop, { once: true });
  });
  resize.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const rtl = getComputedStyle(root).direction === "rtl";
    const wider = (e.key === "ArrowRight") === rtl;
    store(setWidth(panel.offsetWidth + (wider ? 24 : -24)));
  });
  resize.addEventListener("dblclick", () => {
    root.style.removeProperty("--spc-panel-w");
    resize.setAttribute("aria-valuenow", 52);
    store();
  });
  window.addEventListener("resize", restoreWidth);

  /* ---------- Message box ---------- */
  let busy = false, blocked = false, files = [], reply = null;
  const grow = (el) => {
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  };
  function refresh() {
    form.classList.toggle("is-busy", busy);
    const label = busy ? send.dataset.labelStop : send.dataset.labelSend;
    send.setAttribute("aria-label", label);
    send.title = label;
    send.disabled = busy ? false : blocked || !(input.value.trim() || files.length);
  }
  const enterSends = (e, action) => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing || small.matches) return; // phones: Enter adds a line
    e.preventDefault();
    action();
  };
  input.addEventListener("input", () => {
    grow(input);
    refresh();
  });
  input.addEventListener("keydown", (e) => enterSends(e, () => !busy && form.requestSubmit()));

  const sizeOf = (file) => (typeof file.size !== "number" ? file.size || "" : file.size < 1e6 ? Math.max(1, Math.round(file.size / 1e3)) + " KB" : (file.size / 1e6).toFixed(1) + " MB");
  const chip = (file, removable) => {
    const el = make("span", { className: "spc-chip" });
    el.append($("spcClipTpl").content.cloneNode(true), make("span", { textContent: file.name, title: file.name }));
    el.dataset.size = sizeOf(file);
    if (file.href) el.dataset.href = file.href;
    if (removable) {
      const button = make("button", { type: "button", innerHTML: X });
      button.setAttribute("aria-label", T.remove + file.name);
      button.addEventListener("click", () => setFiles(files.filter((f) => f !== file)));
      el.append(button);
    }
    return el;
  };
  function setFiles(next) {
    files = next;
    $("spcChips").replaceChildren(...files.map((f) => chip(f, true)));
    refresh();
  }
  $("spcAttach").addEventListener("click", () => $("spcFiles").click());
  $("spcFiles").addEventListener("change", (e) => {
    setFiles([...files, ...e.target.files]);
    e.target.value = "";
    input.focus();
  });
  const main = root.querySelector(".spc-main");
  ["dragover", "dragleave", "drop"].forEach((type) =>
    main.addEventListener(type, (e) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      e.preventDefault();
      main.classList.toggle("is-dropping", type === "dragover");
      if (type === "drop") setFiles([...files, ...e.dataTransfer.files]);
    })
  );

  function sendMessage(message, attached, replacesFrom = null) {
    begin(message);
    const node = $("spcUserTpl").content.firstElementChild.cloneNode(true);
    node.querySelector(".spc-attached").replaceChildren(...attached.map((f) => chip(f)));
    node.querySelector(".spc-bubble").textContent = message;
    node.querySelector(".spc-bubble").hidden = !message;
    log.append(node);
    startReply();
    toEnd();
    emit("send", { message, files: attached, replacesFrom });
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) {
      reply?.stop();
      return;
    }
    const message = input.value.trim(), attached = files;
    if (blocked || !(message || attached.length)) return;
    input.value = "";
    grow(input);
    setFiles([]);
    sendMessage(message, attached);
  });

  /* ---------- Answers ---------- */
  function startReply() {
    if (reply) return reply;
    const node = $("spcReplyTpl").content.firstElementChild.cloneNode(true);
    const text = node.querySelector(".spc-text"), list = node.querySelector(".spc-files"), status = node.querySelector("[data-spc-status]");
    status.textContent = T.thinking;
    log.append(node);
    busy = true;
    refresh();
    const end = () => {
      if (reply !== api) return false;
      reply = null;
      busy = false;
      node.classList.remove("is-working");
      refresh();
      return true;
    };
    const live = () => reply === api;
    const api = {
      status: (value) => live() && (status.textContent = value),
      html: (value) => live() && (text.innerHTML = value),
      file(id, { version, href } = {}) {
        const card = live() && cardFor(id, { version, href });
        if (!card) return;
        list.append(card);
        if (panel.dataset.file === id && !panel.hidden) openFile(id);
      },
      done: end,
      stop() {
        if (!end()) return;
        text.append(make("p", { className: "spc-usage-sub", textContent: T.stopped }));
        emit("stop");
      },
      fail(message = T.failed) {
        if (!end()) return;
        const again = retryLink();
        again.dataset.spcAct = "retry";
        text.append(make("div", { className: "spc-failed" }, make("span", { textContent: message }), again));
      },
    };
    reply = api;
    return api;
  }

  /* ---------- Actions under a message ---------- */
  const lastMessage = () => [...log.querySelectorAll(".is-user .spc-bubble")].pop()?.textContent || "";
  async function copy(button, text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = make("textarea", { value: text });
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    const icon = button.innerHTML;
    button.classList.add("is-done");
    button.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
    setTimeout(() => {
      button.classList.remove("is-done");
      button.innerHTML = icon;
    }, 1500);
  }
  function edit(msg) {
    if (busy || msg.querySelector(".spc-edit")) return;
    const bubble = msg.querySelector(".spc-bubble"), acts = msg.querySelector(".spc-acts");
    const area = make("textarea", { value: bubble.textContent, rows: 1 });
    const cancel = make("button", { type: "button", className: "t-btn t-btn--secondary t-btn--sm", textContent: T.cancel });
    const save = make("button", { type: "button", className: "t-btn t-btn--primary t-btn--sm", textContent: T.send });
    const box = make("div", { className: "spc-edit" }, area, make("div", {}, cancel, save));
    const close = () => {
      box.remove();
      bubble.hidden = acts.hidden = false;
    };
    const submit = () => {
      const text = area.value.trim();
      if (!text || busy || blocked) return;
      const index = [...log.querySelectorAll(".is-user")].indexOf(msg);
      while (msg.nextElementSibling) msg.nextElementSibling.remove();
      msg.remove();
      sendMessage(text, [], index);
    };
    bubble.hidden = acts.hidden = true;
    bubble.after(box);
    grow(area);
    area.focus();
    area.addEventListener("input", () => grow(area));
    area.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      enterSends(e, submit);
    });
    cancel.addEventListener("click", close);
    save.addEventListener("click", submit);
  }
  root.addEventListener("click", (e) => {
    const open = e.target.closest("[data-spc-open], [data-spgw-open]");
    if (open) {
      e.preventDefault();
      openFile(open.dataset.spcOpen || open.dataset.spgwOpen, open.dataset.spgGoto);
      return;
    }
    const jump = e.target.closest(".spg-doc [data-spg-goto]");
    if (jump) {
      e.preventDefault();
      openFile(panel.dataset.file, jump.dataset.spgGoto);
      return;
    }
    // "Ask to fix" in the consultations file writes the request in the message box
    const ask = e.target.closest("[data-spgw-ask]");
    if (ask) {
      input.value = ask.dataset.spgwAsk;
      if (small.matches) closeFile();
      grow(input);
      refresh();
      input.focus();
      return;
    }
    const button = e.target.closest("[data-spc-act]");
    if (!button) return;
    const msg = button.closest(".spc-msg"), act = button.dataset.spcAct;
    if (act === "copy") copy(button, msg.querySelector(".spc-bubble, .spc-text").innerText.trim());
    else if (act === "edit") edit(msg);
    else if (act === "retry") {
      if (busy || blocked) return;
      msg.remove();
      startReply();
      toEnd();
      emit("retry", { message: lastMessage() });
    }
  });

  /* ---------- Usage ---------- */
  const openModal = (id) => window.bootstrap?.Modal.getOrCreateInstance($(id)).show();
  function showNotice({ text, more = "", countdown, action, onAction, limit, closable }) {
    const line = make("p", { textContent: text });
    if (countdown) {
      const clock = make("span", { className: "ff-inter", textContent: document.querySelector("[data-tkn-countdown]")?.textContent || "" });
      clock.dataset.tknCountdown = "";
      line.append(more ? make("span", { className: "spc-notice-more" }, more, clock) : clock);
    }
    const parts = [line];
    if (action) {
      const button = make("button", { type: "button", className: "spc-link", textContent: action });
      button.addEventListener("click", onAction);
      parts.push(button);
    }
    if (closable) {
      const button = make("button", { type: "button", className: "spc-icon", innerHTML: X });
      button.setAttribute("aria-label", T.close);
      button.addEventListener("click", () => (notice.hidden = true));
      parts.push(button);
    }
    notice.replaceChildren(...parts);
    notice.classList.toggle("is-limit", Boolean(limit));
    notice.hidden = false;
    blocked = Boolean(limit);
    refresh();
  }
  function setUsed(percent) {
    document.querySelectorAll("[data-spc-used]").forEach((el) => (el.textContent = percent + "%"));
    document.querySelectorAll("[data-spc-used-bar]").forEach((el) => (el.style.width = percent + "%"));
  }
  function setUsageLine(percent) {
    if (percent) setUsed(percent);
    if (!percent) {
      notice.hidden = true;
      blocked = false;
      refresh();
    } else showNotice({ text: T.used(percent), more: T.renews, countdown: true, action: T.seeUsage, onAction: () => openModal("spgUsageModal"), closable: true });
  }
  document.addEventListener("spg:tokens-limit", (e) => {
    if (e.detail.reason !== "plan") setUsed(100);
    if (!visible()) return; // other steps keep the pop-up
    e.preventDefault();
    const { reason } = e.detail;
    reply?.stop();
    showNotice({ text: T.limit[reason], countdown: reason !== "plan", action: T.options, onAction: () => openModal("tknExhaustedModal"), limit: true });
  });
  document.addEventListener("spg:tokens-state", (e) => {
    if (e.detail.state === "active") showNotice({ text: T.onExtra, action: T.seeUsage, onAction: () => openModal("spgUsageModal"), closable: true });
    else setUsageLine(Number($("tknBar").querySelector('[role="progressbar"]').getAttribute("aria-valuenow")));
  });

  window.TrsyatSPG = window.TrsyatSPG || {};
  window.TrsyatSPG.chat = {
    startReply,
    addAssistantMessage(html, cards = []) {
      const answer = startReply();
      answer.html(html);
      cards.forEach((id) => answer.file(id));
      answer.done();
    },
    openProject,
    openFailed,
    /** Newest version of a file in this project; 0 when it has not been made yet. */
    versionOf: newest,
    openFile,
    closeFile,
    setUsageLine,
  };
  setUsageLine(Number($("tknBar").querySelector('[role="progressbar"]').getAttribute("aria-valuenow")));
  refresh();
  sync();
  // after the page's other scripts are ready
  setTimeout(() => {
    const query = new URLSearchParams(location.search), item = conversations().find((c) => c.dataset.project === query.get("project"));
    if (item) chooseProject(item);
    else if (query.get("new") === "consultation") newConsultation();
  });
});
