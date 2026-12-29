/* Preview only: a row that shows the states of the guide button. For production, delete this file and its <script> tag. */
(function () {
  const STATES = [
    ["New customer", { done: [], small: false, open: true }],
    ["After two steps", { done: ["home", "nominated"], small: false, open: true }],
    ["Icon closed", { done: ["home", "nominated"], small: false, open: false }],
    ["Steps done", { done: ["home", "nominated", "manage", "results", "writer", "team", "profile", "plans"], small: false, open: true }]
  ];
  const row = document.createElement("div");
  row.className = "add-tender-samples mb-4";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "User guide states");
  row.append(Object.assign(document.createElement("span"), { textContent: "User guide states:" }));
  STATES.forEach(([name, state]) => {
    const button = Object.assign(document.createElement("button"), { type: "button", textContent: name });
    button.addEventListener("click", () => window.TrsyatSteps.set({ ...state, done: [...state.done] }));
    row.append(button);
  });
  document.querySelector(".plan-samples").after(row);
})();
