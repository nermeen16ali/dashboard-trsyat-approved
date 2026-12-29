// Opens the preferences modal at the section the user came to fix
// (e.g. "تحديد الأنشطة" jumps straight to the main-activities block).
document.addEventListener("shown.bs.modal", function (event) {
  var trigger = event.relatedTarget;
  var targetId = trigger ? trigger.getAttribute("data-cn-focus") : null;
  if (!targetId) return;
  var section = document.getElementById(targetId);
  if (!section) return;
  section.scrollIntoView({ block: "start", behavior: "smooth" });
  var field = section.querySelector("select, input:not(.d-none):not([type=hidden])");
  (field || section).focus({ preventScroll: true });
});
