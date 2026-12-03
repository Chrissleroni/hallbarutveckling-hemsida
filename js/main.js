/* ==========================================================================
   main.js
   --------------------------------------------------------------------------
   Körs på alla sidor. Den:
     0. översätter sidan till valt språk (direkt, innan något ritas)
     1. sköter menyknappen på små skärmar
     2. ritar diagram där HTML har attributet data-chart="namn"
     3. startar rörliga bubbeldiagram där HTML har data-bubbles="namn"
   ========================================================================== */

/* 0. Översätt direkt. Skripten ligger sist i <body>, så hela sidan finns
   redan, och webbläsaren hinner inte visa den svenska texten först. */
I18N.apply();

document.addEventListener("DOMContentLoaded", function () {
  setupMenu();
  drawCharts();
  startBubbles();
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
   2. DIAGRAM PÅ SIDORNA
   I HTML skriver man t.ex. <div data-chart="sectors"></div>.
   Här kopplas varje namn till data i DATA.charts och till rätt diagramtyp.
   Texter som "Mål 2030" hämtas med I18N.t() från js/lang/*.js.
   -------------------------------------------------------------------------- */
var t = I18N.t;
var C = DATA.charts;
var PAGE_CHARTS = {

  /* Startsidan: SDG-index 2026, de tio bästa och de tio sämsta länderna. */
  sdgTop: function (box) {
    Charts.bars(box, { items: C.sdgTop, unit: "", decimals: 1, max: 100, highlight: "se" });
  },
  sdgBottom: function (box) {
    Charts.bars(box, { items: C.sdgBottom, unit: "", decimals: 1, max: 100 });
  },

  /* Energi: utsläpp per sektor i världen 2023. */
  sectors: function (box) {
    Charts.bars(box, { items: C.sectors, unit: t("unit.bt"), decimals: 1, sort: true, highlight: "el" });
  },

  /* Transport (Minh). Bild 1: hur långt vi kommit mot målet för 2030. */
  transportGoal: function (box) {
    Charts.progress(box, { done: 19, goal: 70, doneLabel: "−19 %", goalLabel: t("tr.goalLabel"), leftLabel: t("tr.leftLabel") });
  },
  /* Bild 2: inrikes transporters utsläpp, miljoner ton CO₂e. */
  transportMt: function (box) {
    Charts.bars(box, { items: C.transportMt, unit: "Mt", decimals: 1, good: "goal" });
  },
  /* Bild 3: utsläpp per personkilometer och antal resor 2024. */
  perKm: function (box) {
    Charts.bars(box, { items: C.perKm, unit: "g", decimals: 0, good: "rail" });
  },
  trips: function (box) {
    Charts.bars(box, { items: C.trips, unit: t("unit.million"), decimals: 0 });
  },
  /* Bild 4: fördelning av godstransportarbetet 2025. */
  freight: function (box) {
    Charts.share(box, { items: C.freight, decimals: 1 });
  },
  /* Bild 5: andel biodrivmedel (första kvartalet) och reduktionsplikten. */
  biofuel: function (box) {
    Charts.bars(box, { items: C.biofuel, unit: "%", decimals: 1, max: 20, highlight: "q26" });
  },
  reduction: function (box) {
    Charts.bars(box, { items: C.reduction, unit: "%", decimals: 0, max: 20 });
  },
  /* Bild 6: utsläpp vid tillverkning av vätgas, kg CO₂ per kg vätgas. */
  hydrogen: function (box) {
    Charts.bars(box, { items: C.hydrogen, unit: "", decimals: 0, max: 12, good: "green" });
  },

  /* Social (Chris). Graf 1: valdeltagande i riksdagsval 1976–2026. */
  turnout: function (box) {
    Charts.line(box, {
      series: [{ points: C.turnout }], min: 70, max: 100, step: 5, unit: " %", decimals: 1,
      xTicks: [1976, 1982, 1988, 1994, 2002, 2010, 2018, 2026], aria: t("aria.turnout")
    });
  },
  /* Graf 2: förtroende för polisen 2017–2026. */
  policeTrust: function (box) {
    Charts.line(box, {
      series: [{ points: C.policeTrust }], min: 30, max: 70, step: 10, unit: " %", decimals: 0,
      xTicks: [2017, 2019, 2021, 2023, 2026], aria: t("aria.police")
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
   3. RÖRLIGA BUBBELDIAGRAM
   <div data-bubbles="lex" data-track="SWE,CHN"></div> ritar diagrammet "lex"
   (se js/bubbles.js) och följer Sverige och Kina från början.
   -------------------------------------------------------------------------- */
function startBubbles() {
  if (typeof Bubbles === "undefined") return;
  document.querySelectorAll("[data-bubbles]").forEach(function (box) {
    var track = box.getAttribute("data-track");
    Bubbles.create(box, { set: box.getAttribute("data-bubbles"), track: track ? track.split(",") : [] });
  });
}
