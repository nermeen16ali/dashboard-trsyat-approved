/* Preview only: shows the support requests in every state without a backend. Delete this file and its <script> tag for production. */
window.addEventListener("load", () => {
  const S = window.TrsyatSupport, { en } = S, all = S.requests;
  const states = [
    [en ? "Has requests" : "لديه طلبات", () => S.set(all)],
    [en ? "No requests" : "بدون طلبات", () => S.set([])],
    [en ? "Loading" : "جارٍ التحميل", () => S.show("loading")],
    [en ? "Could not load" : "تعذر التحميل", () => S.show("error")],
  ];
  const bar = document.createElement("div");
  bar.className = "add-tender-samples plan-samples mt-5";
  bar.innerHTML = `<span>${en ? "Support requests in the preview:" : "حالات طلبات الدعم في النموذج:"}</span>`;
  const press = (i) => bar.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
  states.forEach(([name, run], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.addEventListener("click", () => { press(i); run(); document.getElementById("supRequests").scrollIntoView(); });
    bar.append(b);
  });
  press(0);
  document.querySelector(".sup").after(bar); // at the end of the page, so the design is seen as customers see it
  document.addEventListener("support:retry", () => {
    S.show("loading");
    setTimeout(() => { press(0); S.set(all); }, 900);
  });
});
