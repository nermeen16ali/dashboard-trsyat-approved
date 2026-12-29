/* Tender management: the delete button on a card asks first, then removes the card from the board.
 * Backend: TrsyatAddTender.remove = async (reference) => void    throw = not removed */
(function () {
  const modal = document.getElementById("removeTenderModal");
  const board = document.getElementById("kanbanBoardRow");
  if (!modal || !board) return;
  const confirm = document.getElementById("confirmRemoveTender");
  const note = document.getElementById("removeTenderNote");
  const feedback = window.TrsyatFeedback;
  const T = document.documentElement.lang.startsWith("en")
    ? { done: "Tender removed from the tender organizer.", failed: "The tender was not removed", retry: "Check your connection, then press remove again." }
    : { done: "أُزيلت المناقصة من تنظيم المناقصات.", failed: "لم تُزل المناقصة", retry: "تحقق من اتصالك ثم اضغط إزالة مرة أخرى." };
  let card = null;

  function busy(on) {
    confirm.disabled = on;
    confirm.toggleAttribute("aria-busy", on);
    confirm.querySelector(".spinner-border")?.remove();
    if (on) confirm.insertAdjacentHTML("afterbegin", '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>');
  }
  function clear() {
    note.className = "d-none";
    note.replaceChildren();
  }

  // Listens on the board, so cards added later work too
  board.addEventListener("click", (e) => {
    const button = e.target.closest(".remove-managed-tender");
    if (!button) return;
    card = button.closest(".tender-card");
    document.getElementById("removeTenderName").textContent = card.querySelector(".tender-title").textContent.trim();
    clear();
    bootstrap.Modal.getOrCreateInstance(modal).show();
  });

  confirm.addEventListener("click", async () => {
    const removing = card;
    clear();
    busy(true);
    try {
      await window.TrsyatAddTender.remove(removing.dataset.reference);
    } catch {
      busy(false);
      feedback.note(note, { type: "error", title: T.failed, text: T.retry });
      return;
    }
    busy(false);
    removing.remove(); // the stage count and its empty message follow (js/kanban.js)
    bootstrap.Modal.getOrCreateInstance(modal).hide();
    feedback.toast(T.done);
  });
})();
