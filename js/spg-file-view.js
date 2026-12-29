/* Smart proposal generator: window that shows an uploaded file.
 *
 *   TrsyatSPG.viewFile({ name, fileName, file, url, viewUrl })
 *     file     a File chosen in this browser, or
 *     url      address of the saved file (data-spg-file-url on the row)
 *     viewUrl  optional PDF copy for a file that browsers cannot show, such as Word and Excel (data-spg-view-url)
 *
 * PDF, images, text and web pages show in the window. Other types show a note with the download button.
 */
document.addEventListener("DOMContentLoaded", () => {
  const en = document.documentElement.lang.startsWith("en");
  const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
  const T = en
    ? { close: "Close", download: "Download", loading: "Opening the file…", pages: (n) => `${n} ${n === 1 ? "page" : "pages"}`, page: (i, n) => `Page ${i} of ${n}`,
        type: "This file type cannot be shown here", typeText: "Download it to open it on your device.", failed: "The file could not be opened", failedText: "Download it to open it on your device, or upload it again." }
    : { close: "إغلاق", download: "تحميل", loading: "جارٍ فتح الملف…", pages: (n) => `عدد الصفحات ${n}`, page: (i, n) => `صفحة ${i} من ${n}`,
        type: "لا يمكن عرض هذا النوع من الملفات هنا", typeText: "حمّل الملف لفتحه على جهازك.", failed: "تعذر فتح الملف", failedText: "حمّل الملف لفتحه على جهازك، أو ارفعه مرة أخرى." };
  const icon = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const KIND = { pdf: "pdf", png: "image", jpg: "image", jpeg: "image", gif: "image", webp: "image", svg: "image", bmp: "image", txt: "text", csv: "text", html: "page", htm: "page" };
  const typeOf = (name) => (/\.([^.]+)$/.exec(name || "")?.[1] || "").toLowerCase();
  const make = (tag, props = {}, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };

  const box = make("div", { className: "modal fade spg-view-modal", id: "spgFileViewModal", tabIndex: -1 });
  box.setAttribute("aria-labelledby", "spgFileViewTitle");
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<div class="modal-dialog modal-dialog-centered modal-xl modal-fullscreen-sm-down"><div class="modal-content">
      <div class="modal-header brd-btm"><div class="spg-view-head"><h6 class="modal-title" id="spgFileViewTitle"></h6><p id="spgFileViewMeta"></p></div><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${T.close}"></button></div>
      <div class="modal-body"><div class="spg-view-body" id="spgFileViewBody" tabindex="0" aria-live="polite"></div></div>
      <div class="modal-footer gap-3 flex-nowrap"><a class="t-btn t-btn--primary t-btn--block" id="spgFileViewDownload" download>${icon("M12 4v11M7.500 10.500 12 15l4.500-4.500M4 16v1.500A2.500 2.500 0 0 0 6.500 20h11a2.500 2.500 0 0 0 2.500-2.500V16")}${T.download}</a><button type="button" class="t-btn t-btn--secondary t-btn--block" data-bs-dismiss="modal">${icon("m6 6 12 12M18 6 6 18")}${T.close}</button></div>
    </div></div>`;
  document.body.append(box);
  const body = box.querySelector("#spgFileViewBody"), meta = box.querySelector("#spgFileViewMeta"), link = box.querySelector("#spgFileViewDownload");
  let clean = []; // what to release when the window closes
  let turn = 0; // a file that finishes loading after the window closed is ignored

  const note = (title, text) => body.replaceChildren(make("div", { className: "spg-view-note" }, make("b", { textContent: title }), make("p", { textContent: text })));

  let library;
  const pdfLibrary = () => (library ||= new Promise((resolve, reject) => {
    if (window.pdfjsLib) return resolve(window.pdfjsLib);
    const script = make("script", { src: PDFJS + "pdf.min.js" });
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
      resolve(window.pdfjsLib);
    };
    script.onerror = () => {
      library = null;
      reject(new Error("pdf library"));
    };
    document.head.append(script);
  }));

  /** Each page is drawn when it is about to be seen, so long files open quickly. */
  async function showPdf(data, mine) {
    const lib = await pdfLibrary();
    const task = lib.getDocument({ data, isEvalSupported: false });
    clean.push(() => task.destroy());
    const pdf = await task.promise, first = await pdf.getPage(1);
    if (mine !== turn) return;
    const size = first.getViewport({ scale: 1 });
    meta.textContent += (en ? ", " : "، ") + T.pages(pdf.numPages);
    const pages = Array.from({ length: pdf.numPages }, (_, i) => {
      const el = make("div", { className: "spg-view-page" });
      el.style.aspectRatio = `${size.width} / ${size.height}`;
      el.dataset.page = i + 1;
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", T.page(i + 1, pdf.numPages));
      return el;
    });
    body.replaceChildren(...pages);
    const seen = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach(async ({ target }) => {
      seen.unobserve(target);
      const page = await pdf.getPage(Number(target.dataset.page)), base = page.getViewport({ scale: 1 });
      target.style.aspectRatio = `${base.width} / ${base.height}`;
      const viewport = page.getViewport({ scale: (target.clientWidth / base.width) * Math.min(window.devicePixelRatio || 1, 2) });
      const canvas = make("canvas", { width: viewport.width, height: viewport.height });
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      target.replaceChildren(canvas);
    }), { root: body, rootMargin: "400px" });
    pages.forEach((el) => seen.observe(el));
    clean.push(() => seen.disconnect());
  }

  async function show({ fileName, file, url, viewUrl }, mine) {
    const source = file ? URL.createObjectURL(file) : viewUrl || url;
    if (file) clean.push(() => URL.revokeObjectURL(source));
    link.hidden = !(file || url);
    link.href = file ? source : url || "#";
    link.download = fileName;
    const kind = KIND[viewUrl && !file ? typeOf(viewUrl.split(/[?#]/)[0]) || "pdf" : typeOf(fileName)];
    if (!kind) return note(T.type, T.typeText);
    const read = async () => {
      if (file) return file;
      const answer = await fetch(source);
      if (!answer.ok) throw new Error(answer.status);
      return answer;
    };
    if (kind === "pdf") return showPdf(await (await read()).arrayBuffer(), mine);
    if (kind === "image") {
      const img = make("img", { src: source, alt: fileName });
      await img.decode();
      if (mine === turn) body.replaceChildren(img);
      return;
    }
    const text = await (await read()).text();
    if (mine !== turn) return;
    if (kind === "text") return body.replaceChildren(make("pre", { dir: "auto", textContent: text }));
    // an uploaded web page is shown without its scripts
    const frame = make("iframe", { title: fileName, srcdoc: text });
    frame.setAttribute("sandbox", "");
    body.replaceChildren(frame);
  }

  function release() {
    turn += 1;
    clean.forEach((fn) => fn());
    clean = [];
  }

  function viewFile(doc) {
    release();
    const mine = turn, size = doc.file?.size;
    box.querySelector("#spgFileViewTitle").textContent = doc.name || doc.fileName;
    const amount = !size ? "" : size < 1048576 ? `${Math.max(1, Math.round(size / 1024))} ${en ? "KB" : "كيلوبايت"}` : `${(size / 1048576).toFixed(1)} ${en ? "MB" : "ميغابايت"}`;
    meta.textContent = [typeOf(doc.fileName).toUpperCase(), amount].filter(Boolean).map((part) => `\u2068${part}\u2069`).join(en ? ", " : "، ");
    body.scrollTop = 0;
    body.replaceChildren(make("p", { className: "spg-view-loading", textContent: T.loading }));
    bootstrap.Modal.getOrCreateInstance(box).show();
    const sample = !doc.file && !doc.url && !doc.viewUrl && window.TrsyatSPG.sampleFile?.(doc); // prototype only
    if (sample) {
      link.hidden = false;
      link.href = "#";
      body.replaceChildren(sample);
      return;
    }
    const ready = box.classList.contains("show") ? Promise.resolve() : new Promise((done) => box.addEventListener("shown.bs.modal", done, { once: true }));
    if (!doc.file && !doc.url && !doc.viewUrl) {
      link.hidden = true;
      return note(T.failed, T.failedText);
    }
    ready.then(() => (mine === turn ? show(doc, mine) : null)).catch(() => mine === turn && note(T.failed, T.failedText));
  }
  box.addEventListener("hidden.bs.modal", () => {
    release();
    body.replaceChildren();
  });

  window.TrsyatSPG = Object.assign(window.TrsyatSPG || {}, { viewFile });
});
