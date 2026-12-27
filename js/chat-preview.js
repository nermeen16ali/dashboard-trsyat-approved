/* Preview only: there is no backend here, so a sent message shows in the chat instead of leaving the page.
   For production, delete this file and its <script> tags. */
(function () {
  const form = document.querySelector("#supportForm, #chat-form");
  if (!form) return;
  const list = document.querySelector("#supportMessages, #chat-messages");
  const text = form.querySelector('input[type="text"]'), file = form.querySelector('input[type="file"]');
  let chip = form.querySelector(".selected-chat-file");
  if (!chip) {
    chip = document.createElement("div");
    chip.className = "selected-chat-file d-none mt-2";
    form.append(chip);
  }
  const showFile = () => {
    chip.textContent = file.files[0]?.name || "";
    chip.classList.toggle("d-none", !file.files[0]);
  };
  file.addEventListener("change", showFile);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const parts = [text.value.trim(), file.files[0]?.name].filter(Boolean);
    if (!parts.length) return text.focus();
    list.querySelector(".support-welcome, .chat-empty-state")?.remove();
    parts.forEach((part) => {
      const group = document.createElement("div"), bubble = document.createElement("div"), time = document.createElement("span");
      group.className = "message-group sent";
      bubble.className = "message-bubble";
      bubble.dir = "auto";
      bubble.textContent = part;
      time.className = "message-time";
      time.textContent = new Date().toLocaleTimeString(document.documentElement.lang === "en" ? "en-US" : "ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" });
      group.append(bubble, time);
      list.append(group);
    });
    form.reset();
    showFile();
    list.scrollTop = list.scrollHeight;
    text.focus();
  });
})();
