/* Filters the repository list by tool. Without JavaScript the full list shows. */
(function () {
  "use strict";

  var bar = document.querySelector(".filters");
  var rows = document.querySelectorAll(".repos li");
  var count = document.getElementById("repo-count");
  if (!bar) return;
  bar.hidden = false;

  bar.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var tool = button.dataset.tool;
    var shown = 0;

    bar.querySelectorAll("button").forEach(function (other) {
      other.setAttribute("aria-pressed", String(other === button));
    });
    rows.forEach(function (row) {
      row.hidden = tool !== "all" && row.dataset.tools.split(",").indexOf(tool) < 0;
      if (!row.hidden) shown += 1;
    });
    count.textContent = shown + (shown === 1 ? " repository" : " repositories") + " shown";
  });
})();
