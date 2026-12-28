/* Profile page: photo preview, unsaved changes, show or hide the passwords.
   After a save without leaving the page, dispatch "form:saved" on the form. */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const form = $("profileForm"), bar = $("profileBar"), undo = $("profileUndo"), save = bar.querySelector('[type="submit"]'), status = bar.querySelector("p");

  /* ---------- Photo ---------- */
  const file = $("ProfileImage"), img = $("profilePreview"), remove = $("profileRemove"), removed = $("RemoveProfileImage"), wrong = $("profileImageError");
  const REMOVE = remove.textContent;
  let photo = img.getAttribute("src"); // the saved photo, empty when there is none
  let picked = "";

  function drawPhoto() {
    const src = picked || (removed.checked ? "" : photo);
    img.hidden = !src;
    if (src) img.src = src;
    remove.lastChild.textContent = removed.checked ? remove.dataset.restore : REMOVE;
    remove.hidden = !src && !removed.checked;
  }
  file.addEventListener("change", () => {
    const f = file.files[0];
    const ok = !f || /^image\/(png|jpeg)$/.test(f.type);
    wrong.hidden = ok;
    if (picked) URL.revokeObjectURL(picked);
    picked = f && ok ? URL.createObjectURL(f) : "";
    if (!ok) file.value = "";
    if (picked) removed.checked = false;
    drawPhoto();
    update();
  });
  remove.addEventListener("click", () => {
    if (picked) { // a new photo that is not saved yet: back to the saved one
      picked = "";
      file.value = "";
    } else removed.checked = !removed.checked;
    wrong.hidden = true;
    drawPhoto();
    update();
  });

  /* ---------- Unsaved changes ---------- */
  const fields = [...form.querySelectorAll("input:not([type=file], [type=search]), select")].filter((i) => i.name);
  const read = (i) => (i.type === "checkbox" ? i.checked : i.type === "tel" ? i.value.replace(/\D/g, "") : i.value.trim());
  let saved = [];
  const keep = () => (saved = fields.map((i) => [i, read(i), i.value]));
  const dirty = () => Boolean(picked) || saved.some(([i, v]) => read(i) !== v);

  function update() {
    const on = dirty();
    bar.classList.toggle("is-dirty", on);
    undo.hidden = !on;
    save.disabled = !on;
    const text = on ? status.dataset.dirty : status.dataset.clean;
    if (status.textContent !== text) status.textContent = text;
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  undo.addEventListener("click", () => {
    saved.forEach(([i, v, text]) => {
      if (i.type === "checkbox") i.checked = v;
      else i.value = text;
      TrsyatFeedback.clear(i);
    });
    form.querySelector("[data-form-summary]")?.remove();
    picked = file.value = "";
    wrong.hidden = true;
    drawPhoto();
    update();
    $("pfAccount").scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  form.addEventListener("form:saved", () => {
    if (picked) photo = picked;
    else if (removed.checked) photo = "";
    form.querySelectorAll("[data-pf]").forEach((el) => (el.textContent = $(el.dataset.pf).value.trim()));
    if (photo) document.querySelectorAll(".top-navbar .user-avatar").forEach((a) => (a.src = photo));
    picked = file.value = "";
    removed.checked = false;
    drawPhoto();
    keep();
    update();
  });
  let sending = false;
  window.addEventListener("submit", (e) => { if (e.target === form) sending = !e.defaultPrevented; });
  window.addEventListener("beforeunload", (e) => { if (!sending && dirty()) e.preventDefault(); });
  keep();
  drawPhoto();
  update();

  /* ---------- Passwords ---------- */
  document.querySelectorAll(".password-toggle").forEach((toggle) =>
    toggle.addEventListener("click", () => {
      const input = toggle.closest(".password-wrapper").querySelector("input");
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      toggle.setAttribute("aria-pressed", String(show));
      toggle.firstElementChild.className = `bi bi-eye${show ? "-slash" : ""}`;
    })
  );
});
