/* ==========================================================================
   main.js
   --------------------------------------------------------------------------
   Körs på alla sidor. Den:
     0. översätter sidan till valt språk (direkt, innan något ritas)
     1. sköter menyknappen på små skärmar
     2. ritar diagram där HTML har attributet data-chart="..."
     3. startar "lek med datan"-verktyg där HTML har data-explore="..."
        och rörliga bubbeldiagram där HTML har data-bubbles="SWE,CHN"
     4. sköter gissningen på startsidan (om den finns på sidan)
   ========================================================================== */

/* 0. Översätt direkt. Skripten ligger sist i <body>, så hela sidan finns
   redan, och webbläsaren hinner inte visa den svenska texten först. */
I18N.apply();

document.addEventListener("DOMContentLoaded", function () {
  setupMenu();
  drawCharts();
  startExploreTools();
  setupTeaser();
});

/* --------------------------------------------------------------------------
   1. MENY: på mobil döljs länkarna bakom en knapp.
   aria-expanded talar om för skärmläsare om menyn är öppen.
   -------------------------------------------------------------------------- */
function setupMenu() {
  var button = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!button || !nav) return;

  button.addEventListener("click", function () {
    var open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", open ? "false" : "true");
    nav.classList.toggle("is-open", !open);
  });
}

/* --------------------------------------------------------------------------
   2. DIAGRAM PÅ OMRÅDESSIDORNA
   I HTML skriver man t.ex. <div data-chart="co2"></div>.
   Här kopplas varje namn till rätt data och inställningar.
   -------------------------------------------------------------------------- */
var PAGE_CHARTS = {
  // Utsläpp per person med världssnittet som referenslinje.
  co2: function (box) {
    var d = DATA.co2PerCapita;
    Charts.bars(box, {
      items: d.items, unit: d.unit, decimals: 1, sort: true, highlight: "sweden",
      refLine: { value: d.worldAverage, label: I18N.t("ref.worldAvg") }
    });
  },
  // Totala utsläpp för de tre största utsläpparna.
  co2total: function (box) {
    Charts.bars(box, { items: DATA.co2Total.items, unit: DATA.co2Total.unit, decimals: 1 });
  },
  // Utsläpp per kilometer för olika färdsätt.
  travel: function (box) {
    Charts.bars(box, { items: DATA.travel.items, unit: "g", decimals: 0, sort: true, good: "rail" });
  },
  // Andel av världens befolkning med säkert dricksvatten.
  water: function (box) {
    var w = DATA.water;
    Charts.bars(box, {
      items: [
        { id: "y2015", label: I18N.t("water.y2015"), value: w.safe2015 },
        { id: "y2024", label: I18N.t("water.y2024"), value: w.safe2024 },
        { id: "goal",  label: I18N.t("water.goal"),  value: 100 }
      ],
      unit: "%", decimals: 0, max: 100, good: "goal"
    });
  }
};

function drawCharts() {
  document.querySelectorAll("[data-chart]").forEach(function (box) {
    var draw = PAGE_CHARTS[box.getAttribute("data-chart")];
    if (draw) draw(box);
  });
}

/* --------------------------------------------------------------------------
   3. LEK MED DATAN
   <div data-explore="trip"></div> startar Explore.trip i den rutan.
   -------------------------------------------------------------------------- */
function startExploreTools() {
  document.querySelectorAll("[data-explore]").forEach(function (box) {
    var tool = Explore[box.getAttribute("data-explore")];
    if (tool) tool(box);
  });
  // Rörliga bubbeldiagram. Attributets värde = länder som följs från början.
  document.querySelectorAll("[data-bubbles]").forEach(function (box) {
    if (typeof Bubbles === "undefined") return;
    Bubbles.create(box, { track: box.getAttribute("data-bubbles").split(",") });
  });
}

/* --------------------------------------------------------------------------
   4. GISSNINGEN PÅ STARTSIDAN
   Ett smakprov på spelet: gissa en svensks utsläpp, få svaret som diagram.
   -------------------------------------------------------------------------- */
function setupTeaser() {
  var box = document.getElementById("teaser");
  if (!box) return;

  var slider = box.querySelector("input[type=range]");
  var output = box.querySelector("output");
  var button = box.querySelector("button");
  var result = box.querySelector(".teaser-result");
  var d = DATA.co2PerCapita;
  var sweden = d.items.filter(function (i) { return i.id === "sweden"; })[0];

  // Visa gissningen med rätt talformat och enhet för språket.
  function showGuess() {
    output.textContent = Charts.fmt(Number(slider.value), 1) + " " + d.unit;
  }
  slider.addEventListener("input", showGuess);
  showGuess();

  button.addEventListener("click", function () {
    var guess = Number(slider.value);
    // Dölj platshållartexten och visa resultatet.
    var empty = box.querySelector(".teaser-empty");
    if (empty) empty.hidden = true;
    result.hidden = false;
    result.innerHTML = "";

    // Tallinje: din gissning mot svaret.
    var line = Charts.el("div");
    Charts.estimate(line, { min: 0, max: 15, guess: guess, answer: sweden.value, unit: d.unit, decimals: 1 });
    result.appendChild(line);

    // Kort kommentar beroende på hur nära man var.
    var off = Math.abs(guess - sweden.value);
    var comment = off < 0.6 ? I18N.t("teaser.exact") : off < 2 ? I18N.t("teaser.close") : I18N.t("teaser.far");
    result.appendChild(Charts.el("p", "teaser-comment",
      comment + " " + I18N.t("teaser.fact", { v: Charts.fmt(sweden.value, 1), unit: d.unit })));

    // Sverige bredvid några andra länder.
    var chart = Charts.el("div");
    Charts.bars(chart, {
      items: DATA.pick(d.items, ["usa", "china", "sweden", "india"]),
      unit: d.unit, decimals: 1, highlight: "sweden",
      refLine: { value: d.worldAverage, label: I18N.t("co2.world") }
    });
    result.appendChild(chart);

    button.textContent = I18N.t("teaser.again");
    result.focus();
  });
}
