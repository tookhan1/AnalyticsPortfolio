/* Front-page price model.
   Starting numbers come from the CPG Promo Lift & Margin Simulator defaults:
   15,400 units, $99,376 revenue, $57,099 gross profit, $3,000 promo cost.
   Elasticity is set so 15% off gives the simulator's +52% units. */
(function () {
  "use strict";

  var UNITS = 15400;
  var REVENUE = 99376;
  var GROSS_PROFIT = 57099;
  var PROMO_COST = 3000;
  var ELASTICITY = Math.log(1.52) / -Math.log(0.85);
  var LIST_PRICE = REVENUE / UNITS;
  var UNIT_COST = (REVENUE - GROSS_PROFIT) / UNITS;
  var MAX = 50;
  var START = 15;

  function model(discount) {
    var price = LIST_PRICE * (1 - discount / 100);
    var units = UNITS * Math.pow(1 - discount / 100, -ELASTICITY);
    return {
      price: price,
      units: units,
      profit: units * (price - UNIT_COST) - GROSS_PROFIT - PROMO_COST
    };
  }

  var best = 0;
  for (var d = 1; d <= MAX; d++) {
    if (model(d).profit > model(best).profit) best = d;
  }

  var curve = document.querySelector(".curve");
  if (!curve) return;
  var range = curve.querySelector("input");
  var svg = curve.querySelector("svg");
  var fill = svg.querySelector(".curve-fill");
  var zero = svg.querySelector(".curve-zero");
  var zeroLabel = svg.querySelector(".curve-zero-label");
  var drop = svg.querySelector(".curve-drop");
  var handle = svg.querySelector(".curve-handle");
  var ticks = svg.querySelectorAll(".curve-tick");
  var profitTag = curve.querySelector(".curve-profit");
  var dollars = document.getElementById("dollars");
  var cents = document.getElementById("cents");
  var terms = document.getElementById("terms");
  var verdict = document.getElementById("verdict");

  var whole = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 });
  var box = { width: 0, height: 0, left: 0, right: 0, top: 58, bottom: 0 };
  var PROFIT_TOP = model(best).profit;
  var PROFIT_LOW = model(MAX).profit;

  function x(discount) {
    return box.left + (discount / MAX) * (box.right - box.left);
  }

  function y(profit) {
    return box.top + ((PROFIT_TOP - profit) / (PROFIT_TOP - PROFIT_LOW)) * (box.bottom - box.top);
  }

  function result(amount) {
    return "$" + whole.format(Math.abs(amount)) + (amount < 0 ? " loss" : " profit");
  }

  function say(discount, now) {
    if (discount === best) return "Best price. Go any cheaper and profit starts to drop.";
    if (discount < best) {
      return now.profit < 0
        ? "Loses money. Extra sales don\u2019t cover the $3,000 promo yet."
        : "Makes money, with room to go lower.";
    }
    return now.profit < 0
      ? "Loses money. You sell " + (now.units / UNITS).toFixed(1) + " times as much and keep almost none of it."
      : "Still makes money, but less with every cent off.";
  }

  function show(discount) {
    var step = Math.round(discount);
    var now = model(discount);
    var label = model(step);
    var price = label.price.toFixed(2).split(".");
    var lift = Math.round((label.units / UNITS - 1) * 100);
    var px = x(discount);
    var py = y(now.profit);

    dollars.textContent = price[0];
    cents.textContent = price[1];
    terms.textContent = step === 0
      ? "Full price, " + whole.format(label.units) + " sold a week"
      : step + "% off, " + whole.format(label.units) + " sold a week (+" + lift + "%)";
    verdict.textContent = say(step, label);
    profitTag.textContent = result(label.profit);

    handle.setAttribute("cx", px);
    handle.setAttribute("cy", py);
    drop.setAttribute("x1", px);
    drop.setAttribute("x2", px);
    drop.setAttribute("y1", py);
    drop.setAttribute("y2", box.height - 40);

    var tagWidth = profitTag.offsetWidth;
    var tx = Math.min(Math.max(px - tagWidth / 2, 8), box.width - tagWidth - 8);
    profitTag.style.transform = "translate(" + tx + "px," + (py - 56) + "px)";

    range.setAttribute("aria-valuetext",
      step + "% off, $" + label.price.toFixed(2) + ", " + result(label.profit));
  }

  function draw() {
    var rect = curve.getBoundingClientRect();
    var pad = parseFloat(getComputedStyle(document.querySelector(".offer")).paddingLeft);
    box.width = rect.width;
    box.height = rect.height;
    box.left = pad;
    box.right = rect.width - pad;
    box.bottom = rect.height - 64;
    svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);

    var path = "M0 " + box.height;
    for (var px = 0; px <= box.width + 4; px += 4) {
      var at = ((px - box.left) / (box.right - box.left)) * MAX;
      path += "L" + px + " " + Math.min(y(model(at).profit), box.height - 46).toFixed(1);
    }
    fill.setAttribute("d", path + "L" + (box.width + 4) + " " + box.height + "Z");

    zero.setAttribute("x2", box.width);
    zero.setAttribute("y1", y(0));
    zero.setAttribute("y2", y(0));
    zeroLabel.setAttribute("x", x(37));
    zeroLabel.setAttribute("y", y(0) + 24);

    ticks.forEach(function (tick) {
      tick.setAttribute("x", x(Number(tick.dataset.at)));
      tick.setAttribute("y", box.height - 14);
    });
    show(Number(range.value));
  }

  var gliding = 0;

  function stopGlide() {
    cancelAnimationFrame(gliding);
    gliding = 0;
  }

  function moveTo(event) {
    var at = ((event.clientX - curve.getBoundingClientRect().left - box.left) / (box.right - box.left)) * MAX;
    range.value = Math.min(Math.max(Math.round(at), 0), MAX);
    show(Number(range.value));
  }

  curve.addEventListener("pointerdown", function (event) {
    if (event.button) return;
    stopGlide();
    curve.setPointerCapture(event.pointerId);
    moveTo(event);
    range.focus({ preventScroll: true });
    event.preventDefault();
  });

  curve.addEventListener("pointermove", function (event) {
    if (curve.hasPointerCapture(event.pointerId)) moveTo(event);
  });

  range.addEventListener("input", function () {
    stopGlide();
    show(Number(range.value));
  });

  window.addEventListener("resize", function () {
    stopGlide();
    draw();
  });

  range.value = START;
  curve.hidden = false;
  draw();
  if (document.fonts) document.fonts.ready.then(function () { if (!gliding) draw(); });

  /* One opening move: full price is marked down to the starting offer. */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var began = null;
    show(0);
    gliding = requestAnimationFrame(function glide(time) {
      if (began === null) began = time;
      var t = Math.min(Math.max((time - began - 500) / 1300, 0), 1);
      show(START * (1 - Math.pow(1 - t, 3)));
      gliding = t < 1 ? requestAnimationFrame(glide) : 0;
    });
  }
})();
