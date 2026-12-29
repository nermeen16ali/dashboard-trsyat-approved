/* The notes field of a request: optional for a proposal; for a consultation it is the subject, and it is required.
 *   TrsyatRequestNotes(textarea, isConsultation)      its <label> has data-notes-label */
window.TrsyatRequestNotes = (field, consultation) => {
  const en = document.documentElement.lang.startsWith("en");
  const label = field.form.querySelector("[data-notes-label]");
  field.dataset.hint ??= field.placeholder;
  const [name, mark, hint] = consultation
    ? en ? ["Subject of the consultation", " *", "Write your question, or the points you need advice on."] : ["موضوع الاستشارة", " *", "اكتب استفسارك أو النقاط التي تحتاج إلى استشارة فيها."]
    : en ? ["Notes for the request ", "(optional)", field.dataset.hint] : ["ملاحظات على الطلب ", "(اختياري)", field.dataset.hint];
  const span = Object.assign(document.createElement("span"), { className: "text-gray fw-normal", textContent: mark });
  label.replaceChildren(name, span);
  field.placeholder = hint;
  field.required = consultation;
  field.dataset.msg = consultation ? (en ? "Write the subject of the consultation." : "اكتب موضوع الاستشارة.") : "";
};
