(function () {
  "use strict";

  const TOTAL_STEPS = 5;

  function spgIsEn() {
    return (
      document.documentElement.getAttribute("lang") === "en"
    );
  }

  function spgUiDir() {
    return spgIsEn() ? "ltr" : "rtl";
  }

  const STEP_HEADINGS_AR = [
    "بيانات المناقصة / المشروع",
    "مستندات المناقصة",
    "فريق العمل",
    "العقود السابقة",
    "الشهادات والتراخيص",
  ];

  const STEP_HEADINGS_EN = [
    "Tender / project details",
    "Tender documents",
    "Team",
    "Past contracts",
    "Certificates and licences",
  ];

  function spgStepHeadings() {
    return spgIsEn()
      ? STEP_HEADINGS_EN
      : STEP_HEADINGS_AR;
  }

  let view = "landing";
  let wizardStep = 1;

  let documentFormEditingId = null;
  let documentUploadBound = false;

  let teamFormEditingId = null;
  let teamCvUploadBound = false;
  let contractFormEditingId = null;
  let contractUploadBound = false;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) =>
    Array.from(root.querySelectorAll(sel));

  const SPG_SWAL_TIMER_MS = 1800;

  const SPG_SWAL_SUCCESS_ICON_HTML = `<div class="spg-swal-check-icon" aria-hidden="true">
    <img src="images/checked-green.svg" width="40" height="40" alt="">
  </div>`;

  const SPG_SWAL_DELETE_ICON_HTML = `<div class="spg-swal-trash-icon" aria-hidden="true">
    <img src="images/trash.svg" width="32" height="32" alt="">
  </div>`;

  function spgSwalAvailable() {
    return (
      typeof Swal !== "undefined" &&
      typeof Swal.fire === "function"
    );
  }

  function spgAlertSuccessCompact(title, text) {
    // A toast does not interrupt filling the form.
    if (window.TrsyatFeedback) return TrsyatFeedback.toast(text);
    if (!spgSwalAvailable()) return;

    Swal.fire({
      title,
      text,
      iconHtml: SPG_SWAL_SUCCESS_ICON_HTML,
      showConfirmButton: false,
      timer: SPG_SWAL_TIMER_MS,
      timerProgressBar: false,
      dir: spgUiDir(),
      customClass: {
        popup: "swal2-spg-success-compact",
        title: "swal2-spg-success-title",
        htmlContainer: "swal2-spg-success-text",
        icon: "swal2-spg-success-icon",
      },
      buttonsStyling: false,
    });
  }

  function spgAlertAdded() {
    spgAlertSuccessCompact(
      spgIsEn()
        ? "Added successfully"
        : "تمت الإضافة بنجاح",
      spgIsEn()
        ? "The item was added successfully."
        : "تمت إضافة العنصر بنجاح."
    );
  }

  function spgAlertSaved() {
    spgAlertSuccessCompact(
      spgIsEn()
        ? "Saved successfully"
        : "تم الحفظ بنجاح",
      spgIsEn()
        ? "Your changes were saved."
        : "تم تحديث البيانات بنجاح."
    );
  }

  function spgAlertDocumentUploaded() {
    spgAlertSuccessCompact(
      spgIsEn()
        ? "File uploaded"
        : "تم رفع الملف بنجاح",
      spgIsEn()
        ? "The file was selected and added."
        : "تم اختيار الملف وإضافته بنجاح."
    );
  }

  function spgAlertDeleted() {
    spgAlertSuccessCompact(
      spgIsEn()
        ? "Deleted successfully"
        : "تم الحذف بنجاح",
      spgIsEn()
        ? "The item was deleted."
        : "تم حذف العنصر بنجاح."
    );
  }

  function spgConfirmDelete() {
    if (!spgSwalAvailable()) {
      return Promise.resolve(
        window.confirm(
          spgIsEn()
            ? "Are you sure?"
            : "هل أنت متأكد؟"
        )
      );
    }

    return Swal.fire({
      title: spgIsEn()
        ? "Are you sure?"
        : "هل أنت متأكد؟",
      text: spgIsEn()
        ? "This item will be deleted. This action cannot be undone."
        : "سيتم حذف هذا العنصر ولا يمكن التراجع عن هذه العملية.",
      iconHtml: SPG_SWAL_DELETE_ICON_HTML,
      showCancelButton: true,
      confirmButtonText: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.500 9.500l.6 8.700C6.200 19.900 6.900 21 9 21h6c2.100 0 2.800-1.100 2.900-2.800l.6-8.700" fill="currentColor" fill-opacity="0.14"/><path d="M4 6.500c5.300-.6 10.700-.6 16 0M9 6l.3-1.600C9.500 3.500 9.900 3 11 3h2c1.100 0 1.500.5 1.700 1.400L15 6"/><path d="M9.700 12.500h4.600M10.500 16.500h3" opacity="0.55"/></svg>${spgIsEn() ? "Delete" : "حذف"}`,
      cancelButtonText: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg>${spgIsEn() ? "Cancel" : "إلغاء"}`,
      focusCancel: true,
      reverseButtons: !spgIsEn(),
      dir: spgUiDir(),
      customClass: {
        popup: "swal2-spg-confirm",
        title: "swal2-spg-confirm-title",
        htmlContainer: "swal2-spg-confirm-text",
        icon: "swal2-spg-confirm-icon",
        confirmButton:
          "t-btn t-btn--danger swal2-spg-confirm-delete",
        cancelButton:
          "t-btn t-btn--secondary swal2-spg-confirm-cancel",
        actions: "swal2-spg-confirm-actions",
      },
      buttonsStyling: false,
    }).then(
      (result) => result.isConfirmed === true
    );
  }

  function setView(nextView) {
    if (view === "generating" && nextView === "ready") document.dispatchEvent(new CustomEvent("spg:proposal-ready"));
    view = nextView;

    // landing → wizard (5 steps) → generating → ready
    [
      ["#spgViewLanding", "landing"],
      ["#spgViewWizard", "wizard"],
      ["#spgViewGenerating", "generating"],
      ["#spgViewReady", "ready"],
    ].forEach(([selector, name]) => {
      $(selector)?.classList.toggle("d-none", view !== name);
    });

    if (view === "wizard") {
      updateWizardUI();
      toggleConditionalPanels();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startWizard(proposalType) {
    document.documentElement.classList.remove("spg-direct");
    wizardStep = 1;
    setView("wizard");

    const typeLabel =
      proposalType === "government"
        ? spgIsEn()
          ? "Government tender proposal"
          : "عرض مناقصة حكومية"
        : spgIsEn()
          ? "Private project proposal"
          : "عرض مشروع خاص";

    const labelEl =
      $("#spgWizardTypeLabel");

        if (labelEl) {
      labelEl.textContent = typeLabel;
    }

    // a private project has no tender reference number
    const needed = proposalType === "government";
    const number = $("#spgTenderNumber");
    if (number) {
      number.required = needed;
      number.classList.remove("is-invalid");
      $$("[data-spg-ref]").forEach((el) => el.classList.toggle("d-none", (el.dataset.spgRef === "required") !== needed));
    }

  }

  function updateWizardUI() {
    $$(".spg-wizard-step").forEach(
      (stepEl) => {
        const step =
          Number(stepEl.dataset.step);

        stepEl.classList.toggle(
          "d-none",
          step !== wizardStep
        );
      }
    );

    const counter =
      $("#spgStepCounter");

    const heading =
      $("#spgStepHeading");

    const bar =
      $("#spgProgressBar");

    if (counter) {
      counter.textContent = spgIsEn()
        ? `Step ${wizardStep} of ${TOTAL_STEPS}`
        : `الخطوة ${wizardStep} من ${TOTAL_STEPS}`;
    }

    if (heading) {
      heading.textContent =
        spgStepHeadings()[wizardStep - 1] || "";
    }

    if (bar) {
      const pct =
        Math.round(
          (wizardStep / TOTAL_STEPS) * 100
        );

      bar.style.width =
        pct + "%";

      bar.setAttribute(
        "aria-valuenow",
        String(pct)
      );
    }

    renderStepDots();

    const nextBtn =
      $("#spgWizardNext");

    const nextArrowSvg = spgIsEn()
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 21 21" fill="none">
      <path d="M12.5251 5.44172L17.5835 10.5L12.5251 15.5583"
        stroke="#fff"
        stroke-width="1.5"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"></path>
      <path opacity="0.4"
        d="M3.417 10.5H17.442"
        stroke="#fff"
        stroke-width="1.5"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"></path>
    </svg>`
      : `<svg width="21" height="21" viewBox="0 0 20 20" fill="none" aria-hidden="true" style="color:#fff"><path d="M8.5 15.6 3.4 10.5l5.1-5.1M17.6 10.5h-14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    if (nextBtn) {
      const label =
        wizardStep === TOTAL_STEPS
          ? spgIsEn()
            ? "Generate proposal"
            : "إنشاء العرض"
          : spgIsEn()
            ? "Next"
            : "التالي";

      nextBtn.innerHTML =
        `${label} ${nextArrowSvg}`;
    }

    const prevBtn =
      $("#spgWizardPrev");

    if (prevBtn) {
      prevBtn.disabled =
        wizardStep === 1;
    }
  }

  function renderStepDots() {
    const dots =
      $("#spgStepDots");

    if (!dots) return;

    dots.innerHTML = "";

    for (
      let i = 1;
      i <= TOTAL_STEPS;
      i++
    ) {
      const dot =
        document.createElement("span");

      dot.className =
        "spg-step-dot";

      if (i < wizardStep) {
        dot.classList.add(
          "completed"
        );
      }

      if (i === wizardStep) {
        dot.classList.add(
          "current"
        );
      }

      dot.title =
        spgStepHeadings()[i - 1];

      dots.appendChild(dot);
    }
  }

  function validateStep(step) {
    if (step === 1) {
      const name =
        (
          $("#spgProjectName")
            ?.value || ""
        ).trim();

      if (!name) {
        $("#spgProjectName")
          ?.focus();

        $("#spgProjectName")
          ?.classList.add(
            "is-invalid"
          );

        return false;
      }

      $("#spgProjectName")
        ?.classList.remove(
          "is-invalid"
        );

      const number = $("#spgTenderNumber");
      const missing = Boolean(number?.required) && !number.value.trim();
      number?.classList.toggle("is-invalid", missing);
      if (missing) {
        number.focus();
        return false;
      }
    }

    if (step === 2) {
      const kindError = $("#spgKindRequired");
      kindError?.classList.toggle("d-none", Boolean(proposalKind()));
      if (!proposalKind()) {
        $('input[name="spgProposalKind"]')?.focus();
        return false;
      }
      if (!showMissingDocuments()) {
        $("#spgDocumentsRequired")?.scrollIntoView({ behavior: "smooth", block: "center" });
        $("#spgDocDraftName")?.focus({ preventScroll: true });
        return false;
      }
    }

    return true;
  }

  function wizardNext() {
    if (!validateStep(wizardStep)) {
      return;
    }

    if (wizardStep >= TOTAL_STEPS) {
      // Inputs complete: the backend starts AI generation and later
      // calls window.TrsyatSPG.showReady() when the PDF is available.
      setView("generating");
      return;
    }

    wizardStep += 1;

    updateWizardUI();
  }

  function wizardPrev() {
    if (wizardStep <= 1) {
      return;
    }

    wizardStep -= 1;

    updateWizardUI();
  }

  function toggleConditionalPanels() {
    const hasTeam =
      document.querySelector(
        'input[name="spgHasTeam"]:checked'
      )?.value === "yes";

    const hasContracts =
      document.querySelector(
        'input[name="spgHasContracts"]:checked'
      )?.value === "yes";

    $("#spgCertsPanel")
      ?.classList.toggle(
        "d-none",
        document.querySelector('input[name="spgHasCerts"]:checked')?.value !== "yes"
      );

    applyProposalKind();

    $("#spgTeamPanel")
      ?.classList.toggle(
        "d-none",
        !hasTeam
      );

    $("#spgContractsPanel")
      ?.classList.toggle(
        "d-none",
        !hasContracts
      );
  }

  /*
   * ==========================
   * PROPOSAL KIND (step 2): technical | financial | merged | separate
   * Elements with data-spg-kinds="…" show only for the kinds they name.
   * ==========================
   */

  function proposalKind() {
    return $('input[name="spgProposalKind"]:checked')?.value || "";
  }

  function applyProposalKind() {
    const kind = proposalKind();
    $("#spgDocumentsPanel")?.classList.toggle("d-none", !kind);
    $$("[data-spg-kinds]").forEach((el) =>
      el.classList.toggle("d-none", !el.dataset.spgKinds.split(" ").includes(kind || "separate"))
    );
    if (kind) $("#spgKindRequired")?.classList.add("d-none");
    $("#spgDocumentsRequired")?.classList.add("d-none");
    tagDocuments();
  }

  /*
   * ==========================
   * DOCUMENTS
   * ==========================
   */

  /*
   * Backend: post the file with its name, description, spgProposalKind and spgDocFor, then print each saved row
   * in #spgDocumentsTableBody with data-spg-entry-id, data-spg-name, data-spg-description, data-spg-file-name and data-spg-for.
   * data-spg-file-url is the saved file for the view button, and data-spg-view-url an optional PDF copy of a Word or Excel file.
   */
  let documentFileName = ""; // file chosen while a saved document is edited
  let documentFile = null;
  const documentFiles = new Map(); // files chosen in this visit, by row id, for the view button

  /** The table plugin keeps its own list of rows, so rows are added and removed through it. */
  function documentsTable() {
    const table = $("#spgDocumentsTableBody")?.closest("table");
    const dt = window.jQuery?.fn?.dataTable;
    return table && dt?.isDataTable(table) ? window.jQuery(table).DataTable() : null;
  }

  function documentRows() {
    const table = documentsTable();
    const rows = table ? table.rows().nodes().toArray() : $$("#spgDocumentsTableBody tr");
    return rows.filter((tr) => tr.dataset.spgEntryId);
  }

  function removeDocumentRow(tr) {
    const table = documentsTable();
    if (table) table.row(tr).remove().draw(false);
    else tr?.remove();
  }

  /** With two separate files, each document shows the proposal it belongs to. */
  function tagDocuments() {
    const names = spgIsEn()
      ? { technical: "Technical proposal", financial: "Financial proposal", both: "Both proposals" }
      : { technical: "العرض الفني", financial: "العرض المالي", both: "العرضين معًا" };
    documentRows().forEach((tr) => {
      tr.querySelector(".spg-doc-for")?.remove();
      if (proposalKind() !== "separate") return;
      const tag = document.createElement("span");
      tag.className = "spg-doc-for";
      tag.textContent = names[tr.dataset.spgFor] || names.both;
      tr.cells[0].append(tag);
    });
  }

  /** Shows which documents are still needed. True when nothing is missing. */
  function showMissingDocuments() {
    const en = spgIsEn();
    const rows = documentRows();
    const has = (kind) => rows.some((tr) => [kind, "both"].includes(tr.dataset.spgFor || "both"));
    let message = "";
    if (!rows.length) message = en ? "Add at least one tender document before you continue." : "أضف مستندًا واحدًا على الأقل من مستندات المناقصة قبل المتابعة.";
    else if (proposalKind() === "separate" && !has("technical")) message = en ? "Add at least one document for the technical proposal before you continue." : "أضف مستندًا واحدًا على الأقل للعرض الفني قبل المتابعة.";
    else if (proposalKind() === "separate" && !has("financial")) message = en ? "Add at least one document for the financial proposal before you continue." : "أضف مستندًا واحدًا على الأقل للعرض المالي قبل المتابعة.";
    const note = $("#spgDocumentsRequired");
    if (note && message) note.textContent = message;
    note?.classList.toggle("d-none", !message);
    return !message;
  }

  function documentsChanged() {
    tagDocuments();
    if (!$("#spgDocumentsRequired")?.classList.contains("d-none")) showMissingDocuments();
  }

  function documentRowHtml(doc) {
    const [name, desc, file, actions, view, edit, remove] = spgIsEn()
      ? ["File name", "Description", "File", "Actions", "View", "Edit", "Delete"]
      : ["اسم الملف", "الوصف", "الملف", "الإجراءات", "عرض", "تعديل", "حذف"];
    const description = doc.description.length < SPG_DESC_VIEW_MORE_MIN
      ? `<span class="text-gray fz-12">${spgEscapeHtml(doc.description)}</span>`
      : spgBuildDescriptionCellHtml(doc.description);
    return `<td data-label="${name}"><span class="black-text fw-medium">${spgEscapeHtml(doc.name)}</span></td>
      <td data-label="${desc}">${description}</td>
      <td data-label="${file}"><div class="d-flex align-items-center"><span class="sm-logo"><img src="images/document-normal.svg" alt="${file}"></span><span class="fz-12 black-text" dir="ltr">${spgEscapeHtml(doc.fileName)}</span></div></td>
      <td data-label="${actions}"><div class="d-flex align-items-center justify-content-center gap-12">
        <button type="button" class="icon-container gray-outline-btn spg-doc-view" data-id="${doc.id}" aria-label="${view}" title="${view}"><img src="images/eye.svg" alt=""></button>
        <button type="button" class="icon-container gray-outline-btn spg-doc-edit" data-id="${doc.id}" aria-label="${edit}"><img src="images/edit-pen.svg" alt=""></button>
        <button type="button" class="icon-container gray-outline-btn spg-doc-delete" data-id="${doc.id}" aria-label="${remove}"><img src="images/trash.svg" alt=""></button></div></td>`;
  }

  function writeDocumentRow(tr, doc) {
    Object.assign(tr.dataset, { spgEntryId: doc.id, spgFor: doc.for, spgName: doc.name, spgDescription: doc.description, spgFileName: doc.fileName });
    tr.innerHTML = documentRowHtml(doc);
  }

  function addDocument(file) {
    const draft = getDocumentDraftFields();
    const tr = document.createElement("tr");
    const id = `doc-${Date.now()}`;
    documentFiles.set(id, file);
    writeDocumentRow(tr, { ...draft, id, name: draft.name || file.name.replace(/\.[^.]+$/, ""), fileName: file.name });
    const table = documentsTable();
    if (table) {
      table.row.add(tr).draw(false);
      // sorted by name, so the new row may be on another page of the table: show that page
      const at = table.rows({ order: "applied" }).nodes().toArray().indexOf(tr);
      table.page(Math.floor(at / table.page.len())).draw(false);
    }
    else $("#spgDocumentsTableBody").append(tr);
    resetDocumentForm(true);
    documentsChanged();
    spgAlertDocumentUploaded();
  }

  function resolveDocument(id, tr) {
    if (!id || !tr) return null;

    return {
      id,
      name:
        tr.dataset.spgName || "",
      description:
        tr.dataset.spgDescription || "",
      fileName:
        tr.dataset.spgFileName || "",
      for: tr.dataset.spgFor || "both",
    };
  }

  function getDocumentDraftFields() {
    return {
      name:
        (
          $("#spgDocDraftName")
            ?.value || ""
        ).trim(),

      description:
        (
          $("#spgDocDraftDesc")
            ?.value || ""
        ).trim(),
      // only two separate files need it
      for: (proposalKind() === "separate" && $('input[name="spgDocFor"]:checked')?.value) || "both",
    };
  }

  /** Error text under the field itself. False when feedback.js is not on the page. */
  function spgFieldError(selector, message) {
    if (!window.TrsyatFeedback) return false;
    TrsyatFeedback.error($(selector), message);
    $(selector).focus();
    return true;
  }

  function showDocumentFormError(message) {
    const errorEl =
      $("#spgDocDraftFileError");

    if (!errorEl) return;

    if (message) {
      errorEl.textContent =
        message;

      errorEl.classList.remove(
        "d-none"
      );
    } else {
      errorEl.textContent = "";

      errorEl.classList.add(
        "d-none"
      );
    }
  }

  function updateDocumentFormEditUI() {
    const actions =
      $("#spgDocumentEditActions");

    const card =
      $("#spgDocumentFormCard");

    const isEditing =
      Boolean(
        documentFormEditingId
      );

    actions?.classList.toggle(
      "d-none",
      !isEditing
    );

    actions?.classList.toggle(
      "d-flex",
      isEditing
    );

    card?.classList.toggle(
      "spg-collection-form-editing",
      isEditing
    );
  }

  /*
   * Keeps the editing visual state
   * consistent between all collections.
   */
  function updateCollectionFormEditUI(
    activeForm
  ) {
    const forms = [
      $("#spgDocumentFormCard"),
      $("#spgTeamFormCard"),
      $("#spgContractFormCard"),
    ];

    forms.forEach(
      (form) => {
        if (!form) return;

        form.classList.toggle(
          "spg-collection-form-editing",
          form === activeForm
        );
      }
    );
  }

  function resetDocumentForm(
    clearEditing = true
  ) {
    if (clearEditing) {
      documentFormEditingId =
        null;
    }

    documentFile = null;
    documentFileName = "";

    const nameEl =
      $("#spgDocDraftName");

    const descEl =
      $("#spgDocDraftDesc");

    const fileEl =
      $("#spgDocDraftFile");

    const infoEl =
      $("#spgDocDraftFileInfo");

    if (nameEl) {
      nameEl.value = "";
    }

    if (descEl) {
      descEl.value = "";
    }

    if (fileEl) {
      fileEl.value = "";
    }

    if (infoEl) {
      infoEl.textContent = "";

      infoEl.classList.add(
        "d-none"
      );
    }

    showDocumentFormError("");

    nameEl?.classList.remove(
      "is-invalid"
    );

    updateDocumentFormEditUI();

    if (
      !teamFormEditingId &&
      !contractFormEditingId
    ) {
      updateCollectionFormEditUI(
        null
      );
    }
  }

  function setSpgFormFieldValue(
    selector,
    value
  ) {
    const el = $(selector);

    if (!el) {
      return;
    }

    const normalized =
      value == null
        ? ""
        : String(value);

    if (el.tagName === "SELECT") {
      el.value = normalized;

      if (
        el.value !== normalized &&
        normalized.trim()
      ) {
        const match = Array.from(
          el.options
        ).find(
          (opt) =>
            opt.text.trim() ===
              normalized.trim() ||
            opt.value === normalized
        );

        if (match) {
          el.value = match.value;
        }
      }

      return;
    }

    el.value = normalized;
  }

  function scrollSpgCollectionFormIntoView(
    formCard,
    focusEl
  ) {
    if (!formCard) {
      return;
    }

    requestAnimationFrame(() => {
      formCard.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      const target =
        focusEl ||
        formCard.querySelector(
          "input:not([type='hidden']):not([type='file']), textarea, select"
        );

      if (
        !target ||
        typeof target.focus !==
          "function"
      ) {
        return;
      }

      try {
        target.focus({
          preventScroll: true,
        });
      } catch (_err) {
        target.focus();
      }
    });
  }

  function loadDocumentIntoForm(
    doc
  ) {
    documentFormEditingId =
      doc.id;

    teamFormEditingId = null;
    contractFormEditingId = null;

    const nameEl =
      $("#spgDocDraftName");

    const descEl =
      $("#spgDocDraftDesc");

    const infoEl =
      $("#spgDocDraftFileInfo");

    if (nameEl) {
      nameEl.value =
        doc.name || "";
    }

    if (descEl) {
      descEl.value =
        doc.description || "";
    }

    if (infoEl) {
      if (doc.fileName) {
        infoEl.textContent = spgIsEn()
          ? `Current file: ${doc.fileName}`
          : `الملف الحالي: ${doc.fileName}`;

        infoEl.classList.remove(
          "d-none"
        );
      } else {
        infoEl.textContent = "";

        infoEl.classList.add(
          "d-none"
        );
      }
    }

    const fileEl =
      $("#spgDocDraftFile");

    if (fileEl) {
      fileEl.value = "";
    }

    documentFileName = doc.fileName || "";
    documentFile = null;
    const target = $(`input[name="spgDocFor"][value="${doc.for}"]`);
    if (target) target.checked = true;

    showDocumentFormError("");

    nameEl?.classList.remove(
      "is-invalid"
    );

    updateCollectionFormEditUI(
      $("#spgDocumentFormCard")
    );

    updateDocumentFormEditUI();

    scrollSpgCollectionFormIntoView(
      $("#spgDocumentFormCard"),
      nameEl
    );
  }

  function saveDocumentEditMetadata() {
    if (!documentFormEditingId) {
      return;
    }

    const { name } =
      getDocumentDraftFields();

    if (!name) {
      const message = spgIsEn() ? "Please enter a file name" : "يرجى إدخال اسم الملف";
      if (spgFieldError("#spgDocDraftName", message)) return;
      showDocumentFormError(message);

      $("#spgDocDraftName")
        ?.classList.add(
          "is-invalid"
        );

      $("#spgDocDraftName")
        ?.focus();

      return;
    }

    showDocumentFormError("");

    $("#spgDocDraftName")
      ?.classList.remove(
        "is-invalid"
      );

    const row = documentRows().find((tr) => tr.dataset.spgEntryId === documentFormEditingId);
    if (row) {
      const draft = getDocumentDraftFields();
      if (proposalKind() !== "separate") draft.for = row.dataset.spgFor || "both"; // the field is hidden, so keep what was set
      if (documentFile) {
        documentFiles.set(documentFormEditingId, documentFile);
        delete row.dataset.spgFileUrl; // the saved addresses belong to the old file
        delete row.dataset.spgViewUrl;
      }
      writeDocumentRow(row, { ...draft, id: documentFormEditingId, fileName: documentFileName });
      documentsTable()?.row(row).invalidate().draw(false);
    }

    resetDocumentForm(true);
    documentsChanged();

    spgAlertSaved();
  }

  function bindDocumentUploadForm() {
    if (documentUploadBound) {
      return;
    }

    const uploadBox =
      $("#spgDocUploadBox");

    const fileInput =
      $("#spgDocDraftFile");

    if (!uploadBox || !fileInput) {
      return;
    }

    documentUploadBound = true;

    const MAX_SIZE =
      500 * 1024 * 1024;

    const handleFile =
      (file) => {
        const infoEl =
          $("#spgDocDraftFileInfo");

        showDocumentFormError("");

        if (!file) return;

        if (file.size > MAX_SIZE) {
          showDocumentFormError(
            spgIsEn()
              ? "File size exceeds 500 MB"
              : "حجم الملف أكبر من 500 ميغابايت"
          );

          if (infoEl) {
            infoEl.classList.add(
              "d-none"
            );

            infoEl.textContent = "";
          }

          return;
        }

        if (!documentFormEditingId) {
          addDocument(file);
          return;
        }

        documentFileName = file.name;
        documentFile = file;
        if (infoEl) {
          infoEl.textContent = spgIsEn()
            ? `Selected file: ${file.name}`
            : `تم اختيار الملف: ${file.name}`;

          infoEl.classList.remove(
            "d-none"
          );
        }
      };

    uploadBox.addEventListener(
      "click",
      (e) => {
        if (e.target === fileInput) {
          return;
        }

        fileInput.click();
      }
    );

    fileInput.addEventListener(
      "click",
      (e) =>
        e.stopPropagation()
    );

    fileInput.addEventListener(
      "change",
      () =>
        handleFile(
          fileInput.files?.[0]
        )
    );

    uploadBox.addEventListener(
      "dragover",
      (e) => {
        e.preventDefault();

        uploadBox.classList.add(
          "dragover"
        );
      }
    );

    uploadBox.addEventListener(
      "dragleave",
      () =>
        uploadBox.classList.remove(
          "dragover"
        )
    );

    uploadBox.addEventListener(
      "drop",
      (e) => {
        e.preventDefault();

        uploadBox.classList.remove(
          "dragover"
        );

        handleFile(
          e.dataTransfer.files?.[0]
        );
      }
    );

    $("#spgDocEditSave")
      ?.addEventListener(
        "click",
        () =>
          saveDocumentEditMetadata()
      );

    $("#spgDocEditCancel")
      ?.addEventListener(
        "click",
        () =>
          resetDocumentForm(true)
      );
  }

  /*
   * ==========================
   * TEAM MEMBERS
   * ==========================
   */

  function resolveTeamMember(
    id,
    tr
  ) {
    if (!id || !tr) {
      return null;
    }

    return {
      id,

      name:
        tr.dataset.spgName || "",

      nationality:
        tr.dataset.spgNationality || "",

      jobTitle:
        tr.dataset.spgJobTitle || "",

      degree:
        tr.dataset.spgDegree || "",

      years:
        tr.dataset.spgYears || "",

      experiences:
        tr.dataset.spgExperiences || "",

      summary:
        tr.dataset.spgSummary || "",

      cvFileName:
        tr.dataset.spgCvFileName || "",
    };
  }

  function getTeamCvFileName() {
    const fromFile =
      $("#spgTeamDraftCvFile")
        ?.files?.[0]?.name || "";

    if (fromFile) {
      return fromFile.trim();
    }

    return (
      $("#spgTeamDraftCvFileName")
        ?.value || ""
    ).trim();
  }

  function showTeamCvFileError(message) {
    const errorEl =
      $("#spgTeamDraftCvFileError");

    if (!errorEl) {
      return;
    }

    if (message) {
      errorEl.textContent =
        message;

      errorEl.classList.remove(
        "d-none"
      );
    } else {
      errorEl.textContent = "";

      errorEl.classList.add(
        "d-none"
      );
    }
  }

  function setTeamCvFileDisplay(
    fileName,
    options = {}
  ) {
    const infoEl =
      $("#spgTeamDraftCvFileInfo");

    const hiddenEl =
      $("#spgTeamDraftCvFileName");

    const name =
      (fileName || "").trim();

    if (hiddenEl) {
      hiddenEl.value = name;
    }

    if (!infoEl) {
      return;
    }

    if (!name) {
      infoEl.textContent = "";

      infoEl.classList.add(
        "d-none"
      );

      return;
    }

    const prefix =
      options.isCurrent
        ? spgIsEn()
          ? "Current file: "
          : "الملف الحالي: "
        : spgIsEn()
          ? "Selected file: "
          : "تم اختيار الملف: ";

    infoEl.textContent =
      `${prefix}${name}`;

    infoEl.classList.remove(
      "d-none"
    );
  }

  function resetTeamCvUpload() {
    const fileEl =
      $("#spgTeamDraftCvFile");

    if (fileEl) {
      fileEl.value = "";
    }

    setTeamCvFileDisplay("");

    showTeamCvFileError("");
  }

  function bindTeamCvUploadForm() {
    if (teamCvUploadBound) {
      return;
    }

    const uploadBox =
      $("#spgTeamCvUploadBox");

    const fileInput =
      $("#spgTeamDraftCvFile");

    if (!uploadBox || !fileInput) {
      return;
    }

    teamCvUploadBound = true;

    const MAX_SIZE =
      500 * 1024 * 1024;

    const handleFile =
      (file) => {
        showTeamCvFileError("");

        if (!file) {
          return;
        }

        if (file.size > MAX_SIZE) {
          showTeamCvFileError(
            spgIsEn()
              ? "File size exceeds 500 MB"
              : "حجم الملف أكبر من 500 ميغابايت"
          );

          setTeamCvFileDisplay("");

          return;
        }

        setTeamCvFileDisplay(
          file.name
        );

        spgAlertDocumentUploaded();
      };

    uploadBox.addEventListener(
      "click",
      (e) => {
        if (e.target === fileInput) {
          return;
        }

        fileInput.click();
      }
    );

    fileInput.addEventListener(
      "click",
      (e) =>
        e.stopPropagation()
    );

    fileInput.addEventListener(
      "change",
      () =>
        handleFile(
          fileInput.files?.[0]
        )
    );

    uploadBox.addEventListener(
      "dragover",
      (e) => {
        e.preventDefault();

        uploadBox.classList.add(
          "dragover"
        );
      }
    );

    uploadBox.addEventListener(
      "dragleave",
      () =>
        uploadBox.classList.remove(
          "dragover"
        )
    );

    uploadBox.addEventListener(
      "drop",
      (e) => {
        e.preventDefault();

        uploadBox.classList.remove(
          "dragover"
        );

        handleFile(
          e.dataTransfer.files?.[0]
        );
      }
    );
  }

  function getTeamDraftFields() {
    return {
      name:
        (
          $("#spgTeamDraftName")
            ?.value || ""
        ).trim(),

      nationality:
        (
          $("#spgTeamDraftNationality")
            ?.value || ""
        ).trim(),

      jobTitle:
        (
          $("#spgTeamDraftJobTitle")
            ?.value || ""
        ).trim(),

      degree:
        (
          $("#spgTeamDraftDegree")
            ?.value || ""
        ).trim(),

      years:
        (
          $("#spgTeamDraftYears")
            ?.value || ""
        ).trim(),

      cvFileName: getTeamCvFileName(),

      summary:
        (
          $("#spgTeamDraftSummary")
            ?.value || ""
        ).trim(),
    };
  }

  function showTeamFormError(
    message
  ) {
    const errorEl =
      $("#spgTeamFormError");

    if (!errorEl) return;

    if (message) {
      errorEl.textContent =
        message;

      errorEl.classList.remove(
        "d-none"
      );
    } else {
      errorEl.textContent = "";

      errorEl.classList.add(
        "d-none"
      );
    }
  }

  function updateTeamFormEditUI() {
    const primaryActions =
      $("#spgTeamFormPrimaryActions");

    const editActions =
      $("#spgTeamEditActions");

    const card =
      $("#spgTeamFormCard");

    const isEditing =
      Boolean(teamFormEditingId);

    primaryActions?.classList.toggle(
      "d-none",
      isEditing
    );

    editActions?.classList.toggle(
      "d-none",
      !isEditing
    );

    editActions?.classList.toggle(
      "d-flex",
      isEditing
    );

    card?.classList.toggle(
      "spg-collection-form-editing",
      isEditing
    );
  }

  function resetTeamForm(
    clearEditing = true
  ) {
    if (clearEditing) {
      teamFormEditingId =
        null;
    }

    const fields = [
      "#spgTeamDraftName",
      "#spgTeamDraftNationality",
      "#spgTeamDraftJobTitle",
      "#spgTeamDraftDegree",
      "#spgTeamDraftYears",
    ];

    fields.forEach(
      (selector) => {
        const el = $(selector);

        if (el) {
          el.value = "";
        }
      }
    );

    setSpgFormFieldValue(
      "#spgTeamDraftSummary",
      ""
    );

    resetTeamCvUpload();

    showTeamFormError("");

    updateTeamFormEditUI();

    if (
      !documentFormEditingId &&
      !contractFormEditingId
    ) {
      updateCollectionFormEditUI(
        null
      );
    }
  }

  function loadTeamMemberIntoForm(
    member
  ) {
    teamFormEditingId =
      member.id;

    documentFormEditingId = null;
    contractFormEditingId = null;

    setSpgFormFieldValue(
      "#spgTeamDraftName",
      member.name || ""
    );

    setSpgFormFieldValue(
      "#spgTeamDraftNationality",
      member.nationality || ""
    );

    setSpgFormFieldValue(
      "#spgTeamDraftJobTitle",
      member.jobTitle || ""
    );

    setSpgFormFieldValue(
      "#spgTeamDraftDegree",
      member.degree || ""
    );

    const yearsRaw =
      member.years || "";

    const yearsDigits =
      yearsRaw.match(/\d+/)?.[0] ||
      yearsRaw;

    setSpgFormFieldValue(
      "#spgTeamDraftYears",
      yearsDigits
    );

    const fileEl =
      $("#spgTeamDraftCvFile");

    if (fileEl) {
      fileEl.value = "";
    }

    setTeamCvFileDisplay(
      member.cvFileName || "",
      { isCurrent: true }
    );

    setSpgFormFieldValue(
      "#spgTeamDraftSummary",
      member.summary ||
        member.experiences ||
        ""
    );

    showTeamFormError("");

    updateCollectionFormEditUI(
      $("#spgTeamFormCard")
    );

    updateTeamFormEditUI();

    scrollSpgCollectionFormIntoView(
      $("#spgTeamFormCard"),
      $("#spgTeamDraftName")
    );
  }

  function saveTeamFromForm() {
    const fields =
      getTeamDraftFields();

    if (!fields.name) {
      const message = spgIsEn() ? "Please enter the employee name" : "يرجى إدخال اسم الموظف";
      if (spgFieldError("#spgTeamDraftName", message)) return;
      showTeamFormError(message);

      $("#spgTeamDraftName")
        ?.focus();

      return;
    }

    showTeamFormError("");

    const wasEditing =
      Boolean(teamFormEditingId);

    resetTeamForm(true);

    if (wasEditing) {
      spgAlertSaved();
    } else {
      spgAlertAdded();
    }
  }

  function saveTeamEdit() {
    saveTeamFromForm();
  }

  /*
   * ==========================
   * CONTRACTS
   * ==========================
   */

  function resolveContract(
    id,
    tr
  ) {
    if (!id || !tr) {
      return null;
    }

    return {
      id,

      projectName:
        tr.dataset.spgProjectName || "",

      entity:
        tr.dataset.spgEntity || "",

      description:
        tr.dataset.spgDescription || "",

      year:
        tr.dataset.spgYear || "",

      duration:
        tr.dataset.spgDuration || "",

      cost:
        tr.dataset.spgCost || "",

      fileName:
        tr.dataset.spgContractFileName || "",
    };
  }

  function showContractFileError(message) {
    const errorEl =
      $("#spgContractDraftFileError");

    if (!errorEl) {
      return;
    }

    if (message) {
      errorEl.textContent = message;

      errorEl.classList.remove("d-none");
    } else {
      errorEl.textContent = "";

      errorEl.classList.add("d-none");
    }
  }

  function setContractFileDisplay(
    fileName,
    options = {}
  ) {
    const infoEl =
      $("#spgContractDraftFileInfo");

    const hiddenEl =
      $("#spgContractDraftFileName");

    const name =
      (fileName || "").trim();

    if (hiddenEl) {
      hiddenEl.value = name;
    }

    if (!infoEl) {
      return;
    }

    if (!name) {
      infoEl.textContent = "";

      infoEl.classList.add("d-none");

      return;
    }

    const prefix = options.isCurrent
      ? spgIsEn()
        ? "Current file: "
        : "الملف الحالي: "
      : spgIsEn()
        ? "Selected file: "
        : "تم اختيار الملف: ";

    infoEl.textContent = `${prefix}${name}`;

    infoEl.classList.remove("d-none");
  }

  function resetContractUpload() {
    const fileEl =
      $("#spgContractDraftFile");

    if (fileEl) {
      fileEl.value = "";
    }

    setContractFileDisplay("");

    showContractFileError("");
  }

  function bindContractUploadForm() {
    if (contractUploadBound) {
      return;
    }

    const uploadBox =
      $("#spgContractUploadBox");

    const fileInput =
      $("#spgContractDraftFile");

    if (!uploadBox || !fileInput) {
      return;
    }

    contractUploadBound = true;

    const MAX_SIZE =
      500 * 1024 * 1024;

    const handleFile = (file) => {
      showContractFileError("");

      if (!file) {
        return;
      }

      if (file.size > MAX_SIZE) {
        showContractFileError(
          spgIsEn()
            ? "File size exceeds 500 MB"
            : "حجم الملف أكبر من 500 ميغابايت"
        );

        setContractFileDisplay("");

        return;
      }

      setContractFileDisplay(file.name);

      spgAlertDocumentUploaded();
    };

    uploadBox.addEventListener(
      "click",
      (e) => {
        if (e.target === fileInput) {
          return;
        }

        fileInput.click();
      }
    );

    fileInput.addEventListener(
      "click",
      (e) =>
        e.stopPropagation()
    );

    fileInput.addEventListener(
      "change",
      () =>
        handleFile(
          fileInput.files?.[0]
        )
    );

    uploadBox.addEventListener(
      "dragover",
      (e) => {
        e.preventDefault();

        uploadBox.classList.add(
          "dragover"
        );
      }
    );

    uploadBox.addEventListener(
      "dragleave",
      () =>
        uploadBox.classList.remove(
          "dragover"
        )
    );

    uploadBox.addEventListener(
      "drop",
      (e) => {
        e.preventDefault();

        uploadBox.classList.remove(
          "dragover"
        );

        handleFile(
          e.dataTransfer.files?.[0]
        );
      }
    );
  }

  function getContractDraftFields() {
    return {
      projectName:
        (
          $("#spgContractDraftProjectName")
            ?.value || ""
        ).trim(),

      entity:
        (
          $("#spgContractDraftEntity")
            ?.value || ""
        ).trim(),

      description:
        (
          $("#spgContractDraftDescription")
            ?.value || ""
        ).trim(),

      year:
        (
          $("#spgContractDraftYear")
            ?.value || ""
        ).trim(),

      duration:
        (
          $("#spgContractDraftDuration")
            ?.value || ""
        ).trim(),

      cost:
        (
          $("#spgContractDraftCost")
            ?.value || ""
        ).trim(),

      fileName:
        (
          $("#spgContractDraftFileName")
            ?.value || ""
        ).trim(),
    };
  }

  function showContractFormError(
    message
  ) {
    const errorEl =
      $("#spgContractFormError");

    if (!errorEl) return;

    if (message) {
      errorEl.textContent =
        message;

      errorEl.classList.remove(
        "d-none"
      );
    } else {
      errorEl.textContent = "";

      errorEl.classList.add(
        "d-none"
      );
    }
  }

  function updateContractFormEditUI() {
    const primaryActions =
      $("#spgContractFormPrimaryActions");

    const editActions =
      $("#spgContractEditActions");

    const card =
      $("#spgContractFormCard");

    const isEditing =
      Boolean(
        contractFormEditingId
      );

    primaryActions?.classList.toggle(
      "d-none",
      isEditing
    );

    editActions?.classList.toggle(
      "d-none",
      !isEditing
    );

    editActions?.classList.toggle(
      "d-flex",
      isEditing
    );

    card?.classList.toggle(
      "spg-collection-form-editing",
      isEditing
    );
  }

  function resetContractForm(
    clearEditing = true
  ) {
    if (clearEditing) {
      contractFormEditingId =
        null;
    }

    const fields = [
      "#spgContractDraftProjectName",
      "#spgContractDraftEntity",
      "#spgContractDraftDescription",
      "#spgContractDraftYear",
      "#spgContractDraftDuration",
      "#spgContractDraftCost",
      "#spgContractDraftFileName",
    ];

    fields.forEach(
      (selector) => {
        const el = $(selector);

        if (el) {
          el.value = "";
        }
      }
    );

    resetContractUpload();

    showContractFormError("");

    updateContractFormEditUI();

    if (
      !documentFormEditingId &&
      !teamFormEditingId
    ) {
      updateCollectionFormEditUI(
        null
      );
    }
  }

  function loadContractIntoForm(
    contract
  ) {
    contractFormEditingId =
      contract.id;

    documentFormEditingId = null;
    teamFormEditingId = null;

    $("#spgContractDraftProjectName").value =
      contract.projectName || "";

    $("#spgContractDraftEntity").value =
      contract.entity || "";

    $("#spgContractDraftDescription").value =
      contract.description || "";

    $("#spgContractDraftYear").value =
      contract.year || "";

    $("#spgContractDraftDuration").value =
      contract.duration || "";

    $("#spgContractDraftCost").value =
      contract.cost || "";

    setContractFileDisplay(
      contract.fileName || "",
      { isCurrent: true }
    );

    const fileEl =
      $("#spgContractDraftFile");

    if (fileEl) {
      fileEl.value = "";
    }

    showContractFileError("");

    showContractFormError("");

    updateCollectionFormEditUI(
      $("#spgContractFormCard")
    );

    updateContractFormEditUI();

    scrollSpgCollectionFormIntoView(
      $("#spgContractFormCard"),
      $("#spgContractDraftProjectName")
    );
  }

  function saveContractFromForm() {
    const fields =
      getContractDraftFields();

    if (!fields.projectName) {
      const message = spgIsEn() ? "Please enter the project name" : "يرجى إدخال اسم المشروع";
      if (spgFieldError("#spgContractDraftProjectName", message)) return;
      showContractFormError(message);

      $("#spgContractDraftProjectName")
        ?.focus();

      return;
    }

    showContractFormError("");

    const wasEditing =
      Boolean(contractFormEditingId);

    resetContractForm(true);

    if (wasEditing) {
      spgAlertSaved();
    } else {
      spgAlertAdded();
    }
  }

  function saveContractEdit() {
    saveContractFromForm();
  }

  /*
   * ==========================
   * CERTIFICATES AND LICENCES (step 5, shown when the customer answers "yes")
   * Backend: post the name and #spgCertDraftFile, then print each saved row in #spgCertsList with
   * data-spg-entry-id, data-spg-name and data-spg-file-name.
   * ==========================
   */

  function bindCertificates() {
    const list = $("#spgCertsList"), box = $("#spgCertUploadBox"), input = $("#spgCertDraftFile"), name = $("#spgCertDraftName");
    if (!list || !box || !input) return;
    const en = spgIsEn();
    let editing = null, fileName = "";

    function showFile(value, current) {
      fileName = value || "";
      const info = $("#spgCertDraftFileInfo");
      info.textContent = !fileName ? "" : (current ? (en ? "Current file: " : "الملف الحالي: ") : (en ? "Selected file: " : "تم اختيار الملف: ")) + fileName;
      info.classList.toggle("d-none", !fileName);
    }
    function fileError(message) {
      const el = $("#spgCertDraftFileError");
      el.textContent = message || "";
      el.classList.toggle("d-none", !message);
    }
    function reset(row = null) {
      editing = row;
      name.value = row?.dataset.spgName || "";
      name.classList.remove("is-invalid");
      input.value = "";
      showFile(row?.dataset.spgFileName, true);
      fileError("");
      $("#spgCertFormPrimaryActions").classList.toggle("d-none", Boolean(row));
      $("#spgCertFormPrimaryActions").classList.toggle("d-flex", !row);
      $("#spgCertEditActions").classList.toggle("d-none", !row);
      $("#spgCertEditActions").classList.toggle("d-flex", Boolean(row));
      $("#spgCertFormCard").classList.toggle("spg-collection-form-editing", Boolean(row));
    }
    function take(file) {
      fileError("");
      if (!file) return;
      if (file.size > 500 * 1024 * 1024) {
        showFile("");
        fileError(en ? "File size exceeds 500 MB" : "حجم الملف أكبر من 500 ميغابايت");
        return;
      }
      showFile(file.name);
    }
    function rowHtml(title, file) {
      const label = en ? ["File name", "File", "Actions", "Edit", "Delete"] : ["اسم الملف", "الملف", "الإجراءات", "تعديل", "حذف"];
      return `<td data-label="${label[0]}"><span class="black-text fw-medium">${spgEscapeHtml(title)}</span></td>
        <td data-label="${label[1]}"><div class="d-flex align-items-center"><span class="sm-logo"><img src="images/document-normal.svg" alt="${label[1]}"></span><span class="fz-12 black-text" dir="ltr">${spgEscapeHtml(file)}</span></div></td>
        <td data-label="${label[2]}"><div class="d-flex align-items-center justify-content-center gap-12">
          <button type="button" class="icon-container gray-outline-btn spg-cert-edit" aria-label="${label[3]}"><img src="images/edit-pen.svg" alt=""></button>
          <button type="button" class="icon-container gray-outline-btn spg-cert-delete" aria-label="${label[4]}"><img src="images/trash.svg" alt=""></button></div></td>`;
    }
    function save() {
      const title = name.value.trim();
      if (!title) {
        const message = en ? "Please enter the file name" : "يرجى إدخال اسم الملف";
        if (!spgFieldError("#spgCertDraftName", message)) { name.classList.add("is-invalid"); name.focus(); }
        return;
      }
      if (!fileName) return fileError(en ? "Please attach the file" : "يرجى إرفاق الملف");
      const wasEditing = Boolean(editing), row = editing || document.createElement("tr");
      Object.assign(row.dataset, { spgEntryId: row.dataset.spgEntryId || `cert-${Date.now()}`, spgName: title, spgFileName: fileName });
      row.innerHTML = rowHtml(title, fileName);
      if (!wasEditing) list.append(row);
      reset();
      if (wasEditing) spgAlertSaved(); else spgAlertAdded();
    }

    box.addEventListener("click", (e) => { if (e.target !== input) input.click(); });
    input.addEventListener("click", (e) => e.stopPropagation());
    input.addEventListener("change", () => take(input.files?.[0]));
    box.addEventListener("dragover", (e) => { e.preventDefault(); box.classList.add("dragover"); });
    box.addEventListener("dragleave", () => box.classList.remove("dragover"));
    box.addEventListener("drop", (e) => {
      e.preventDefault();
      box.classList.remove("dragover");
      if (e.dataTransfer.files?.length) input.files = e.dataTransfer.files;
      take(e.dataTransfer.files?.[0]);
    });
    $("#spgAddCertBtn").addEventListener("click", save);
    $("#spgCertEditSave").addEventListener("click", save);
    $("#spgCertEditCancel").addEventListener("click", () => reset());
    list.addEventListener("click", async (e) => {
      const row = e.target.closest("tr");
      if (e.target.closest(".spg-cert-edit")) {
        reset(row);
        scrollSpgCollectionFormIntoView($("#spgCertFormCard"), name);
      } else if (e.target.closest(".spg-cert-delete") && (await spgConfirmDelete())) {
        if (editing === row) reset();
        row.remove();
        spgAlertDeleted();
      }
    });
  }

  const SPG_DESC_VIEW_MORE_MIN = 72;

  function spgDescriptionDataLabel() {
    return spgIsEn() ? "Description" : "الوصف";
  }

  function spgViewMoreText() {
    return spgIsEn() ? "View more" : "عرض المزيد";
  }

  function spgEscapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function spgGetRowDescription(tr) {
    return tr?.getAttribute("data-spg-description")?.trim() || "";
  }

  function spgBuildDescriptionCellHtml(description) {
    const text = description.trim();
    return `<div class="d-flex align-items-end text-dark-gray">
      <p class="ellipse-text">${spgEscapeHtml(text)}</p>
      <a href="#" class="colored text-decoration-underline fz-12 text-nowrap"
        data-bs-toggle="modal" data-bs-target="#spgCollectionDetailModal">${spgViewMoreText()}</a>
    </div>`;
  }

  /** Plain description cells → truncated + View more when text is long. */
  function spgEnhanceDescriptionCells() {
    const label = spgDescriptionDataLabel();
    document
      .querySelectorAll(`td[data-label="${label}"]`)
      .forEach((td) => {
        if (td.querySelector(".ellipse-text")) {
          return;
        }

        const tr = td.closest("tr");
        const span = td.querySelector("span");
        const text = (
          spgGetRowDescription(tr) ||
          span?.textContent ||
          ""
        ).trim();

        if (!text || text.length < SPG_DESC_VIEW_MORE_MIN) {
          return;
        }

        td.innerHTML = spgBuildDescriptionCellHtml(text);
      });
  }

  function bindDescriptionDetailModal() {
    const modalEl = document.getElementById(
      "spgCollectionDetailModal"
    );

    if (!modalEl || modalEl.dataset.spgDetailBound) {
      return;
    }

    modalEl.dataset.spgDetailBound = "1";

    modalEl.addEventListener("show.bs.modal", (event) => {
      const trigger = event.relatedTarget;
      const tr = trigger?.closest("tr");
      if (!tr) {
        return;
      }

      const titleEl = document.getElementById(
        "spgCollectionDetailTitle"
      );
      const bodyEl = document.querySelector(
        "#spgCollectionDetailBody .spg-collection-detail-body"
      );

      const title =
        tr.getAttribute("data-spg-name") ||
        tr.getAttribute("data-spg-project-name") ||
        (spgIsEn() ? "Details" : "عرض التفاصيل");

      const body =
        spgGetRowDescription(tr) ||
        tr
          .querySelector(`td[data-label="${spgDescriptionDataLabel()}"] .ellipse-text`)
          ?.textContent?.trim() ||
        "";

      if (titleEl) {
        titleEl.textContent = title;
      }

      if (bodyEl) {
        bodyEl.textContent = body;
      }
    });
  }

  /*
   * ==========================
   * COLLECTION TABLE ACTIONS
   * ==========================
   */

  function bindCollectionTableActions() {
    /*
     * ==========================
     * DOCUMENTS
     * ==========================
     */

    const docBody =
      $("#spgDocumentsTableBody");

    if (
      docBody &&
      !docBody.dataset.spgActionsBound
    ) {
      docBody.dataset.spgActionsBound =
        "1";

      docBody.addEventListener(
        "click",
        (e) => {
          const editBtn =
            e.target.closest(
              ".spg-doc-edit"
            );

          const deleteBtn =
            e.target.closest(
              ".spg-doc-delete"
            );

          const tr =
            e.target.closest("tr");

          if (e.target.closest(".spg-doc-view")) {
            const doc = resolveDocument(tr.dataset.spgEntryId, tr);
            window.TrsyatSPG.viewFile({ ...doc, file: documentFiles.get(doc.id), url: tr.dataset.spgFileUrl, viewUrl: tr.dataset.spgViewUrl });
            return;
          }

          if (editBtn) {
            const doc =
              resolveDocument(
                editBtn.dataset.id,
                tr
              );

            if (doc) {
              loadDocumentIntoForm(
                doc
              );
            }

            return;
          }

          if (deleteBtn) {
            spgConfirmDelete().then(
              (confirmed) => {
                if (!confirmed) {
                  return;
                }

                const id =
                  deleteBtn.dataset.id;

                if (
                  documentFormEditingId ===
                  id
                ) {
                  resetDocumentForm(
                    true
                  );
                }

                documentFiles.delete(id);
                removeDocumentRow(tr);
                documentsChanged();

                spgAlertDeleted();
              }
            );
          }
        }
      );
    }

    /*
     * ==========================
     * TEAM MEMBERS
     * ==========================
     */

    const teamBody =
      $("#spgTeamList");

    if (
      teamBody &&
      !teamBody.dataset.spgActionsBound
    ) {
      teamBody.dataset.spgActionsBound =
        "1";

      teamBody.addEventListener(
        "click",
        (e) => {
          const editBtn =
            e.target.closest(
              ".spg-team-edit"
            );

          const deleteBtn =
            e.target.closest(
              ".spg-team-delete"
            );

          const tr =
            e.target.closest("tr");

          if (editBtn) {
            const member =
              resolveTeamMember(
                editBtn.dataset.id,
                tr
              );

            if (member) {
              loadTeamMemberIntoForm(
                member
              );
            }

            return;
          }

          if (deleteBtn) {
            spgConfirmDelete().then(
              (confirmed) => {
                if (!confirmed) {
                  return;
                }

                const id =
                  deleteBtn.dataset.id;

                if (
                  teamFormEditingId ===
                  id
                ) {
                  resetTeamForm(
                    true
                  );
                }

                tr?.remove();

                spgAlertDeleted();
              }
            );
          }
        }
      );
    }

    /*
     * ==========================
     * CONTRACTS
     * ==========================
     */

    const contractBody =
      $("#spgContractsList");

    if (
      contractBody &&
      !contractBody.dataset.spgActionsBound
    ) {
      contractBody.dataset.spgActionsBound =
        "1";

      contractBody.addEventListener(
        "click",
        (e) => {
          const editBtn =
            e.target.closest(
              ".spg-contract-edit"
            );

          const deleteBtn =
            e.target.closest(
              ".spg-contract-delete"
            );

          const tr =
            e.target.closest("tr");

          if (editBtn) {
            const contract =
              resolveContract(
                editBtn.dataset.id,
                tr
              );

            if (contract) {
              loadContractIntoForm(
                contract
              );
            }

            return;
          }

          if (deleteBtn) {
            spgConfirmDelete().then(
              (confirmed) => {
                if (!confirmed) {
                  return;
                }

                const id =
                  deleteBtn.dataset.id;

                if (
                  contractFormEditingId ===
                  id
                ) {
                  resetContractForm(
                    true
                  );
                }

                tr?.remove();

                spgAlertDeleted();
              }
            );
          }
        }
      );
    }
  }

  /*
   * ==========================
   * PROJECT DRAWER
   * ==========================
   */

  function bindProjectsDrawer() {
    const root =
      $(".spg-root");

    const panel =
      $("#spgProjectsSidebar");

    const backdrop =
      $("#spgProjectsSidebarBackdrop");

    const openBtn =
      $("#spgProjectsSidebarOpen");

    const closeBtn =
      $("#spgProjectsSidebarClose");

    if (!root || !panel) {
      return;
    }

    const mobileQuery =
      window.matchMedia(
        "(max-width: 767.98px)"
      );

    function syncDrawerA11yDesktop() {
      if (!mobileQuery.matches) {
        root.classList.remove(
          "spg-projects-drawer-open"
        );

        document.body.classList.remove(
          "spg-projects-drawer-open"
        );

        backdrop?.classList.remove(
          "show"
        );

        document.body.classList.remove(
          "spg-projects-drawer-body-lock"
        );

        panel.removeAttribute(
          "aria-hidden"
        );

        panel.setAttribute(
          "role",
          "complementary"
        );

        panel.removeAttribute(
          "aria-modal"
        );

        openBtn?.setAttribute(
          "aria-expanded",
          "false"
        );

        return true;
      }

      panel.setAttribute(
        "role",
        "complementary"
      );

      panel.removeAttribute(
        "aria-modal"
      );

      panel.removeAttribute(
        "aria-hidden"
      );

      const dropdownPanel =
        $("#spgProjectsDropdownPanel");

      if (
        !root.classList.contains(
          "spg-projects-drawer-open"
        )
      ) {
        dropdownPanel?.setAttribute(
          "aria-hidden",
          "true"
        );
      } else {
        dropdownPanel?.setAttribute(
          "aria-hidden",
          "false"
        );
      }

      return false;
    }

    function isMobileDrawerViewport() {
      return mobileQuery.matches;
    }

    function syncMobileProjectSelectLabel() {
      const labelEl =
        $("#spgProjectsMobileSelectLabel");

      const list =
        $("#spgProjectList");

      if (!labelEl || !list) {
        return;
      }

      const activeItem =
        list.querySelector(
          ".spg-project-item.active"
        );

      const title =
        activeItem
          ?.querySelector(".ticket-id")
          ?.textContent?.trim() ||
        "";

      if (title) {
        labelEl.textContent =
          title;
      }
    }

    function openDrawer() {
      if (
        !isMobileDrawerViewport()
      ) {
        return;
      }

      root.classList.add(
        "spg-projects-drawer-open"
      );

      openBtn?.setAttribute(
        "aria-expanded",
        "true"
      );

      $("#spgProjectsDropdownPanel")
        ?.setAttribute(
          "aria-hidden",
          "false"
        );
    }

    function closeDrawer() {
      if (
        !isMobileDrawerViewport()
      ) {
        return;
      }

      root.classList.remove(
        "spg-projects-drawer-open"
      );

      openBtn?.setAttribute(
        "aria-expanded",
        "false"
      );

      $("#spgProjectsDropdownPanel")
        ?.setAttribute(
          "aria-hidden",
          "true"
        );

      openBtn?.focus();
    }

    function toggleDrawer() {
      if (
        root.classList.contains(
          "spg-projects-drawer-open"
        )
      ) {
        closeDrawer();
      } else {
        openDrawer();
      }
    }

    openBtn?.addEventListener(
      "click",
      (e) => {
        e.stopPropagation();
        toggleDrawer();
      }
    );

    closeBtn?.addEventListener(
      "click",
      closeDrawer
    );

    backdrop?.addEventListener(
      "click",
      closeDrawer
    );

    document.addEventListener(
      "keydown",
      (e) => {
        if (
          e.key === "Escape" &&
          root.classList.contains(
            "spg-projects-drawer-open"
          )
        ) {
          closeDrawer();
        }
      }
    );

    document.addEventListener(
      "click",
      (e) => {
        if (
          !isMobileDrawerViewport() ||
          !root.classList.contains(
            "spg-projects-drawer-open"
          )
        ) {
          return;
        }

        const inside =
          e.target.closest(
            "#spgProjectsSidebar, #spgProjectsSidebarOpen"
          );

        if (!inside) {
          closeDrawer();
        }
      }
    );

    const projectList =
      $("#spgProjectList");

    projectList?.addEventListener(
      "click",
      (e) => {
        const item =
          e.target.closest(
            ".spg-project-item, [data-spg-dynamic-project]"
          );

        if (!item) {
          return;
        }

        $$(
          ".spg-project-item",
          projectList
        ).forEach((el) => {
          el.classList.remove(
            "active"
          );
        });

        item.classList.add(
          "active"
        );

        syncMobileProjectSelectLabel();

        if (
          isMobileDrawerViewport()
        ) {
          closeDrawer();
        }
      }
    );

    mobileQuery.addEventListener(
      "change",
      syncDrawerA11yDesktop
    );

    syncDrawerA11yDesktop();

    syncMobileProjectSelectLabel();
  }

  /*
   * ==========================
   * EVENTS
   * ==========================
   */

  function bindEvents() {
    bindProjectsDrawer();

    $$(".spg-path-card[data-proposal-type]")
      .forEach(
        (btn) => {
          btn.addEventListener(
            "click",
            () => {
              btn.classList.add(
                "active"
              );

              startWizard(
                btn.dataset.proposalType
              );
            }
          );
        }
      );

    $("#spgWizardNext")
      ?.addEventListener(
        "click",
        wizardNext
      );

    $("#spgWizardPrev")
      ?.addEventListener(
        "click",
        wizardPrev
      );

    $("#spgWizardBackToLanding")
      ?.addEventListener(
        "click",
        () =>
          setView("landing")
      );

    $$(
      'input[name="spgHasDocs"], input[name="spgHasTeam"], input[name="spgHasContracts"], input[name="spgHasCerts"]'
    ).forEach(
      (input) => {
        input.addEventListener(
          "change",
          () =>
            toggleConditionalPanels()
        );
      }
    );

    bindDocumentUploadForm();
    $$('input[name="spgProposalKind"]').forEach((el) =>
      el.addEventListener("change", applyProposalKind)
    );
    bindTeamCvUploadForm();
    bindContractUploadForm();
    bindCertificates();
    bindCollectionTableActions();

    /*
     * ==========================
     * TEAM EDIT ACTIONS
     * ==========================
     */

    $("#spgAddTeamBtn")
      ?.addEventListener(
        "click",
        () =>
          saveTeamFromForm()
      );

    $("#spgTeamEditSave")
      ?.addEventListener(
        "click",
        () =>
          saveTeamEdit()
      );

    $("#spgTeamEditCancel")
      ?.addEventListener(
        "click",
        () =>
          resetTeamForm(true)
      );

    /*
     * ==========================
     * CONTRACT EDIT ACTIONS
     * ==========================
     */

    $("#spgAddContractBtn")
      ?.addEventListener(
        "click",
        () =>
          saveContractFromForm()
      );

    $("#spgContractEditSave")
      ?.addEventListener(
        "click",
        () =>
          saveContractEdit()
      );

    $("#spgContractEditCancel")
      ?.addEventListener(
        "click",
        () =>
          resetContractForm(true)
      );

    $$("[data-spg-back-landing]").forEach((btn) => {
      btn.addEventListener("click", () => setView("landing"));
    });

    // "New proposal" (chat) and "add project" (projects list) start from the first page
    $$("#spgStartNew, #spgAddProject").forEach((btn) =>
      btn.addEventListener("click", () => {
        wizardStep = 1;
        setView("landing");
      })
    );
  }

  function init() {
    if (!$(".spg-root")) {
      return;
    }

    bindEvents();

    spgEnhanceDescriptionCells();
    bindDescriptionDetailModal();

    setView(view);

    // Opened from a tender card (تنظيم المناقصات → "إعداد العرض باستخدام كاتب العروض الذكي"):
    // ?start=government&referenceNumber=…&tenderName=… skips the landing and prefills step 1.
    // The backend can also render these values directly in the inputs.
    const params = new URLSearchParams(window.location.search);
    const startType = params.get("start");

    if (startType === "government" || startType === "private") {
      const projectInput = $("#spgProjectName");
      const numberInput = $("#spgTenderNumber");

      if (projectInput && params.get("tenderName") && !projectInput.value) {
        projectInput.value = params.get("tenderName");
      }

      if (numberInput && params.get("referenceNumber") && !numberInput.value) {
        numberInput.value = params.get("referenceNumber");
      }
      if (params.get("referenceNumber")) { // the line above the fields says they are already filled
        document.querySelector("[data-spg-by-hand]").classList.add("d-none");
        document.querySelector("[data-spg-filled]").classList.remove("d-none");
      }

      startWizard(startType);
    }

    // Hooks for the backend to move between the generation states.
    initTokens();

    window.TrsyatSPG = Object.assign(window.TrsyatSPG || {}, {
      showGenerating: () => setView("generating"),
      showReady: () => setView("ready"),
      /** What the customer asked for in the steps. kind: technical | financial | merged | separate */
      request: () => ({
        kind: proposalKind(),
        name: $("#spgProjectName")?.value.trim() || "",
        reference: $("#spgTenderNumber")?.value.trim() || "",
        documents: documentRows().map((tr) => resolveDocument(tr.dataset.spgEntryId, tr)),
      }),
    });
  }

  // Usage balance. The page never changes balances or prices itself:
  // - "Use additional balance" / "إكمال العرض بالرصيد الإضافي" fire "spg:tokens-activate" ({resume}),
  //   the backend confirms with TrsyatSPG.tokens.setExtraState("active") + setSource("extra").
  // - The switch in the usage window fires "spg:tokens-activate" when turned on and "spg:tokens-deactivate" when
  //   turned off; the backend confirms the second with setExtraState("available") + setSource("plan").
  // - "Top up" opens the payment window (#tknPayModal). Paying fires "spg:topup-pay" { method: "apple" | "google" | "card" };
  //   the backend takes the payment, then calls showPurchased() or paymentFailed(text).
  // - setExtra({left, until}) writes what is left of the additional balance (percent) and its last day.
  // - At the daily reset (midnight Riyadh) the backend sets the source back to "plan".
  // - showLimit(reason, {plan, hasExtra}) opens the limit modal; showPurchased() opens the top-up confirmation.
  // The countdown reads [data-tkn-reset] (ISO time from the backend), else next midnight in Riyadh.
  function initTokens() {
    const bar = document.getElementById("tknBar");
    const limit = document.getElementById("tknExhaustedModal");
    if (!bar) return;
    const modal = (id) => {
      const el = document.getElementById(id);
      return el && window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(el) : null;
    };

    // countdown to the daily reset
    const nextReset = () => {
      const iso = bar.dataset.tknReset;
      if (iso) return new Date(iso).getTime();
      const now = new Date();
      const riyadh = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Riyadh" }));
      const midnight = new Date(riyadh);
      midnight.setHours(24, 0, 0, 0);
      return now.getTime() + (midnight - riyadh);
    };
    const tick = () => {
      let s = Math.max(0, Math.floor((nextReset() - Date.now()) / 1000));
      const v = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
      document.querySelectorAll("[data-tkn-countdown]").forEach((el) => (el.textContent = v));
    };
    tick();
    setInterval(tick, 1000);

    document.querySelectorAll("[data-tkn-activate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        btn.dataset.labelIdle = btn.dataset.labelIdle || btn.innerHTML;
        btn.disabled = true;
        const label = btn.querySelector("[data-tkn-label]") || btn;
        label.textContent = btn.dataset.labelWorking || label.textContent;
        document.dispatchEvent(new CustomEvent("spg:tokens-activate", { detail: { resume: btn.hasAttribute("data-tkn-resume") } }));
      });
    });
    document.querySelectorAll("[data-tkn-later]").forEach((btn) =>
      btn.addEventListener("click", () => document.dispatchEvent(new CustomEvent("spg:tokens-later")))
    );

    // the switch in the usage window: it moves only when the backend confirms
    const use = bar.querySelector("[data-tkn-use]");
    const syncSwitch = () => {
      if (!use) return;
      use.checked = bar.dataset.source === "extra";
      use.disabled = false;
    };
    use?.addEventListener("change", () => {
      use.disabled = true;
      document.dispatchEvent(new CustomEvent(use.checked ? "spg:tokens-activate" : "spg:tokens-deactivate", { detail: { resume: false } }));
    });
    /** Close one window, then open the next. */
    const swap = (from, to, before) => {
      const el = document.getElementById(from);
      const open = () => {
        before?.();
        modal(to)?.show();
      };
      if (!el?.classList.contains("show")) return open();
      el.addEventListener("hidden.bs.modal", open, { once: true });
      modal(from)?.hide();
    };
    // "top up" from the usage window: the plans first, the top-up under them, with no limit reached
    const openOptions = (from, reason) => {
      const real = limit.dataset.reason;
      swap(from, "tknExhaustedModal", () => {
        limit.dataset.reason = reason;
        if (reason !== real) limit.addEventListener("hidden.bs.modal", () => (limit.dataset.reason = real), { once: true });
      });
    };
    bar.querySelector("[data-tkn-topup]")?.addEventListener("click", () => openOptions("spgUsageModal", "topup"));

    // the payment window
    const pay = document.getElementById("tknPayModal");
    const payForm = pay?.querySelector("form");
    const paySubmit = payForm?.querySelector('[type="submit"]');
    const payNote = pay?.querySelector("[data-tkn-pay-note]");
    let cameFrom = "daily";
    const payBusy = (on) => {
      pay.querySelectorAll("button, input").forEach((el) => (el.disabled = on));
      if (on) {
        paySubmit.dataset.idle = paySubmit.innerHTML;
        paySubmit.textContent = paySubmit.dataset.labelWorking;
      } else if (paySubmit.dataset.idle) {
        paySubmit.innerHTML = paySubmit.dataset.idle;
        delete paySubmit.dataset.idle;
      }
    };
    const clearNote = () => payNote.classList.add("d-none");
    const startPay = (method) => {
      clearNote();
      payBusy(true);
      document.dispatchEvent(new CustomEvent("spg:topup-pay", { detail: { method } }));
    };
    if (pay) {
      const check = (el) => {
        const ok = el.checkValidity();
        el.setAttribute("aria-invalid", String(!ok));
        el.classList.toggle("is-invalid", !ok);
        document.getElementById(`${el.id}-e`).classList.toggle("d-block", !ok);
        return ok;
      };
      document.querySelectorAll("[data-tkn-buy]").forEach((btn) =>
        btn.addEventListener("click", () => {
          cameFrom = limit.dataset.reason;
          swap("tknExhaustedModal", "tknPayModal");
        })
      );
      pay.querySelector("[data-tkn-pay-back]").addEventListener("click", () => openOptions("tknPayModal", cameFrom));
      pay.querySelectorAll("[data-tkn-pay]").forEach((btn) => btn.addEventListener("click", () => startPay(btn.dataset.tknPay)));
      const fields = [...payForm.querySelectorAll("input")];
      payForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const bad = fields.filter((el) => !check(el));
        if (bad.length) bad[0].focus();
        else startPay("card");
      });
      fields.forEach((el) =>
        el.addEventListener("input", () => {
          if (el.id === "tkn-cc-number") el.value = el.value.replace(/\D/g, "").replace(/(.{4})(?=.)/g, "$1 ");
          if (el.id === "tkn-cc-exp") {
            const d = el.value.replace(/\D/g, "").slice(0, 4);
            el.value = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
          }
          if (el.getAttribute("aria-invalid") === "true") check(el);
        })
      );
      pay.addEventListener("hidden.bs.modal", () => {
        payBusy(false);
        payForm.reset();
        clearNote();
        fields.forEach((el) => {
          el.removeAttribute("aria-invalid");
          el.classList.remove("is-invalid");
          document.getElementById(`${el.id}-e`).classList.remove("d-block");
        });
      });
    }

    const resetButtons = () => {
      syncSwitch();
      document.querySelectorAll("[data-tkn-activate]").forEach((btn) => {
        if (btn.dataset.labelIdle) btn.innerHTML = btn.dataset.labelIdle;
        delete btn.dataset.labelIdle;
        btn.disabled = false;
      });
    };

    window.TrsyatSPG = window.TrsyatSPG || {};
    window.TrsyatSPG.tokens = {
      // state: none | available | active
      setExtraState(state) {
        if (limit) limit.dataset.extra = state === "available" ? "yes" : "no";
        bar.dataset.extra = state;
        resetButtons();
        document.dispatchEvent(new CustomEvent("spg:tokens-state", { detail: { state } }));
        if (state === "active") ["tknExhaustedModal", "tknPurchasedModal"].forEach((id) => modal(id)?.hide());
      },
      // source: plan | extra
      setSource(source) {
        bar.dataset.source = source;
        document.documentElement.dataset.tknSource = source;
        syncSwitch();
      },
      // left: percent of the additional balance not used yet ; until: its last day, as shown to the customer
      setExtra({ left, until }) {
        document.querySelectorAll("[data-tkn-extra]").forEach((el) => (el.textContent = `${left}%`));
        // the coloured part of every meter is what was used
        document.querySelectorAll("[data-tkn-extra-used]").forEach((el) => (el.textContent = `${100 - left}%`));
        document.querySelectorAll("[data-tkn-extra-bar]").forEach((el) => (el.style.width = `${100 - left}%`));
        bar.querySelector("[data-tkn-extra-meter]")?.setAttribute("aria-valuenow", 100 - left);
        if (until) document.querySelectorAll("[data-tkn-extra-until]").forEach((el) => (el.textContent = until));
      },
      // reason: daily | plan | extra ; options.plan: monthly | semiannual | annual ; options.hasExtra: boolean
      showLimit(reason = "daily", options = {}) {
        if (!limit) return;
        limit.dataset.reason = reason;
        if (options.plan) limit.dataset.plan = options.plan;
        if (typeof options.hasExtra === "boolean") limit.dataset.extra = options.hasExtra ? "yes" : "no";
        // the chat shows a line above the message box instead of the pop-up (js/spg-chat.js)
        const event = new CustomEvent("spg:tokens-limit", { detail: { reason }, cancelable: true });
        if (!document.dispatchEvent(event)) return;
        modal("tknExhaustedModal")?.show();
      },
      showExhausted() {
        this.showLimit("daily");
      },
      showPurchased() {
        swap(pay?.classList.contains("show") ? "tknPayModal" : "tknExhaustedModal", "tknPurchasedModal");
      },
      showTopup() {
        swap("tknExhaustedModal", "tknPayModal");
      },
      /** The payment did not go through: the window stays open with the card details as typed. */
      paymentFailed(text) {
        payBusy(false);
        if (text) payNote.querySelector("span").textContent = text;
        payNote.classList.remove("d-none");
        payNote.scrollIntoView({ block: "nearest" });
      },
      activationFailed: resetButtons,
    };
  }



  document.addEventListener(
    "DOMContentLoaded",
    init
  );
})();
