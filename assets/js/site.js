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

/* Puts the email address together in the browser, so it is not in the page
   source for simple address scrapers to collect. */
(function () {
  "use strict";

  var address = ["toronto.okhan", "gmail.com"].join(String.fromCharCode(64));
  var copy = document.getElementById("copy-email");

  document.querySelectorAll("[data-email]").forEach(function (link) {
    link.href = "mailto:" + address;
    if (link.hasAttribute("data-email-text")) link.textContent = address;
  });

  if (!copy || !navigator.clipboard) return;
  copy.hidden = false;
  copy.addEventListener("click", function () {
    navigator.clipboard.writeText(address).then(function () {
      copy.textContent = "Email copied";
    }, function () {
      copy.textContent = "Couldn\u2019t copy. Select the address instead.";
    });
  });
})();
