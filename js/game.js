/* ==========================================================================
   game.js
   --------------------------------------------------------------------------
   Spelet/quizen på spel.html. Flödet:

     Startskärm  ->  Fråga  ->  Svar med diagram och "lek med datan"
                       ^                    |
                       +---- nästa fråga ---+
                                            |
                                    Resultatskärm

   Poäng: varje fråga ger 0–100 poäng beroende på hur nära rätt man är.
     rank     – poängen minskar för varje steg en rad är fel placerad
     estimate – poängen minskar ju längre från svaret gissningen är
     choice   – 100 eller 0
   Bästa resultat sparas i webbläsarens localStorage (fungerar även lokalt).
   All text hämtas med t("nyckel") från js/lang/*.js.
   ========================================================================== */

var Game = (function () {

  var root;          // elementet som spelet ritas i
  var state = {
    area: "alla",    // valt område, eller "alla"
    questions: [],   // frågorna i den här omgången
    index: 0,        // vilken fråga vi är på
    results: [],     // [{ area, points }] för varje besvarad fråga
    order: []        // användarens nuvarande ordning i en rangordningsfråga
  };

  var fmt = Charts.fmt;
  var el = Charts.el;
  var t = I18N.t;

  /* ------------------------------------------------------------------------
     START
     ------------------------------------------------------------------------ */
  function init() {
    root = document.getElementById("game");
    if (!root) return;

    // spel.html#mat förväljer området "mat" (länkarna från områdessidorna).
    var hash = location.hash.replace("#", "");
    if (DATA.areas[hash]) state.area = hash;

    renderStart();
  }

  /* Startskärmen: välj område och starta. */
  function renderStart() {
    var options = [{ id: "alla", name: t("game.allAreas"), count: DATA.questions.length }];
    Object.keys(DATA.areas).forEach(function (key) {
      options.push({ id: key, name: DATA.areas[key].name, count: questionsFor(key).length });
    });

    var html =
      '<section class="game-card game-start">' +
        '<h1 class="game-title">' + t("game.title") + '</h1>' +
        '<p class="lead">' + t("game.lead") + '</p>' +
        '<fieldset class="area-picker">' +
          '<legend>' + t("game.chooseArea") + '</legend>' +
          options.map(function (o) {
            return '<label class="area-option area-' + o.id + '">' +
              '<input type="radio" name="area" value="' + o.id + '"' + (o.id === state.area ? " checked" : "") + '>' +
              '<span class="area-option-name">' + o.name + '</span>' +
              '<span class="area-option-count">' + t("game.questionCount", { n: o.count }) + '</span>' +
            '</label>';
          }).join("") +
        '</fieldset>' +
        '<p class="best" id="best-score"></p>' +
        '<button type="button" class="btn btn-primary" id="start-btn">' + t("game.start") + ' <span class="btn-mark" aria-hidden="true"></span></button>' +
      '</section>';

    root.innerHTML = html;
    showBest();

    // Uppdatera "bästa resultat" när man byter område.
    root.querySelectorAll("input[name=area]").forEach(function (radio) {
      radio.addEventListener("change", function () {
        state.area = radio.value;
        showBest();
      });
    });

    document.getElementById("start-btn").addEventListener("click", function () {
      state.questions = state.area === "alla" ? DATA.questions.slice() : questionsFor(state.area);
      state.index = 0;
      state.results = [];
      renderQuestion();
    });
  }

  function questionsFor(area) {
    return DATA.questions.filter(function (q) { return q.area === area; });
  }

  /* ------------------------------------------------------------------------
     FRÅGA
     ------------------------------------------------------------------------ */
  function renderQuestion() {
    var q = state.questions[state.index];
    var total = state.questions.length;

    root.innerHTML =
      '<section class="game-card area-' + q.area + '">' +
        progressHtml(state.index, total) +
        '<p class="area-tag">' + DATA.areas[q.area].name + '</p>' +
        '<h2 class="question" tabindex="-1">' + q.prompt + '</h2>' +
        (q.hint ? '<p class="hint">' + q.hint + '</p>' : '') +
        '<div class="answer-area"></div>' +
        '<div class="game-actions"><button type="button" class="btn btn-primary" id="submit-btn">' + t("game.submit") + '</button></div>' +
      '</section>';

    var area = root.querySelector(".answer-area");
    if (q.type === "rank") buildRank(area, q);
    if (q.type === "estimate") buildEstimate(area, q);
    if (q.type === "choice") buildChoice(area, q);

    document.getElementById("submit-btn").addEventListener("click", function () { submit(q); });

    // Flytta fokus till frågan så att tangentbords- och skärmläsaranvändare hamnar rätt.
    root.querySelector(".question").focus();
    window.scrollTo({ top: root.offsetTop - 16 });
  }

  /* Förloppsmätare: "Fråga 3 av 12", en stapel och poängen hittills.
     answered = true när frågan är besvarad, då fylls stapeln ett steg till. */
  function progressHtml(index, total, answered) {
    var pct = ((answered ? index + 1 : index) / total) * 100;
    return '<div class="progress">' +
      '<span>' + t("game.progress", { n: index + 1, total: total }) + '</span>' +
      '<span class="progress-track"><span class="progress-bar" style="width:' + pct + '%"></span></span>' +
      '<span>' + t("game.pointsSoFar", { p: fmt(totalPoints(), 0) }) + '</span>' +
    '</div>';
  }

  function totalPoints() {
    return state.results.reduce(function (sum, r) { return sum + r.points; }, 0);
  }

  /* ---------- Rangordning ---------- */

  /* Rätt ordning = högst värde först. */
  function trueOrder(q) {
    return q.items.slice()
      .sort(function (a, b) { return b.value - a.value; })
      .map(function (i) { return i.id; });
  }

  function buildRank(area, q) {
    // Startordningen blandas, men får aldrig råka vara rätt redan.
    var correct = trueOrder(q);
    do {
      state.order = shuffle(q.items.map(function (i) { return i.id; }));
    } while (state.order.join() === correct.join());

    var list = el("ol", "rank-list");
    area.appendChild(list);
    drawRankList(list, q);
  }

  /* Ritar om listan efter varje flytt. focusId/focusDir används för att
     behålla tangentbordsfokus på knappen man just tryckte på. */
  function drawRankList(list, q, focusId, focusDir) {
    list.innerHTML = "";
    state.order.forEach(function (id, index) {
      var item = q.items.filter(function (i) { return i.id === id; })[0];
      var li = el("li", "rank-item");
      li.draggable = true;
      li.dataset.id = id;

      li.innerHTML =
        '<span class="rank-pos" aria-hidden="true">' + (index + 1) + '</span>' +
        '<span class="rank-grip" aria-hidden="true"></span>' +
        '<span class="rank-label">' + item.label + '</span>' +
        '<span class="rank-btns">' +
          '<button type="button" class="rank-btn" data-dir="-1" aria-label="' + t("game.moveUp", { item: item.label }) + '"' + (index === 0 ? " disabled" : "") + '>▲</button>' +
          '<button type="button" class="rank-btn" data-dir="1" aria-label="' + t("game.moveDown", { item: item.label }) + '"' + (index === state.order.length - 1 ? " disabled" : "") + '>▼</button>' +
        '</span>';

      // Pilknapparna: byt plats med grannen.
      li.querySelectorAll(".rank-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var dir = Number(btn.dataset.dir);
          move(index, index + dir);
          drawRankList(list, q, id, dir);
        });
      });

      // Dra och släpp med mus (HTML5 drag and drop).
      li.addEventListener("dragstart", function (e) {
        e.dataTransfer.setData("text/plain", String(index));
        e.dataTransfer.effectAllowed = "move";
        li.classList.add("is-dragging");
      });
      li.addEventListener("dragend", function () { li.classList.remove("is-dragging"); });
      li.addEventListener("dragover", function (e) {
        e.preventDefault(); // krävs för att "drop" ska tillåtas
        li.classList.add("is-over");
      });
      li.addEventListener("dragleave", function () { li.classList.remove("is-over"); });
      li.addEventListener("drop", function (e) {
        e.preventDefault();
        var from = Number(e.dataTransfer.getData("text/plain"));
        move(from, index);
        drawRankList(list, q);
      });

      list.appendChild(li);
    });

    // Återställ fokus till samma knapp på raden som flyttades.
    if (focusId) {
      var row = list.querySelector('[data-id="' + focusId + '"]');
      var btn = row.querySelector('[data-dir="' + focusDir + '"]');
      if (btn.disabled) btn = row.querySelector('[data-dir="' + (-focusDir) + '"]');
      btn.focus();
    }
  }

  /* Flyttar en post i state.order från en plats till en annan. */
  function move(from, to) {
    if (to < 0 || to >= state.order.length || from === to) return;
    var moved = state.order.splice(from, 1)[0];
    state.order.splice(to, 0, moved);
  }

  /* ---------- Gissning ---------- */

  function buildEstimate(area, q) {
    var start = q.min + (q.max - q.min) / 2; // börja i mitten
    area.innerHTML =
      '<div class="estimate-input">' +
        '<label for="guess" class="visually-hidden">' + t("game.yourGuess") + '</label>' +
        '<output id="guess-out" for="guess" class="guess-out">' + fmt(start, q.decimals) + ' ' + q.unit + '</output>' +
        '<input type="range" id="guess" min="' + q.min + '" max="' + q.max + '" step="' + q.step + '" value="' + start + '">' +
        '<div class="estimate-scale"><span>' + fmt(q.min, 0) + ' ' + q.unit + '</span><span>' + fmt(q.max, 0) + ' ' + q.unit + '</span></div>' +
      '</div>';

    var input = area.querySelector("#guess");
    var out = area.querySelector("#guess-out");
    input.addEventListener("input", function () {
      out.textContent = fmt(Number(input.value), q.decimals) + " " + q.unit;
    });
  }

  /* ---------- Flerval ---------- */

  function buildChoice(area, q) {
    area.innerHTML =
      '<fieldset class="choices"><legend class="visually-hidden">' + t("game.options") + '</legend>' +
        q.options.map(function (o) {
          return '<label class="choice"><input type="radio" name="choice" value="' + o.id + '"><span>' + o.label + '</span></label>';
        }).join("") +
      '</fieldset>' +
      '<p class="form-error" id="choice-error" hidden>' + t("game.chooseError") + '</p>';
  }

  /* ------------------------------------------------------------------------
     RÄTTNING
     ------------------------------------------------------------------------ */
  function submit(q) {
    var points = 0;
    var answer = {};

    if (q.type === "rank") {
      var correct = trueOrder(q);
      // Summera hur många steg varje post är från sin rätta plats.
      var distance = state.order.reduce(function (sum, id, i) {
        return sum + Math.abs(i - correct.indexOf(id));
      }, 0);
      // Största möjliga summa för n poster är floor(n² / 2) (helt omvänd ordning).
      var n = correct.length;
      var maxDistance = Math.floor(n * n / 2);
      points = Math.round(100 * (1 - distance / maxDistance));
      answer = { userOrder: state.order.slice(), trueOrder: correct };
    }

    if (q.type === "estimate") {
      var guess = Number(document.getElementById("guess").value);
      var off = Math.abs(guess - q.answer);
      // Full poäng vid exakt svar, noll poäng när man är "tolerance" ifrån eller mer.
      points = Math.round(100 * Math.max(0, 1 - off / q.tolerance));
      answer = { guess: guess };
    }

    if (q.type === "choice") {
      var picked = root.querySelector("input[name=choice]:checked");
      if (!picked) {
        // Inget valt: visa ett tydligt fel i stället för att rätta.
        document.getElementById("choice-error").hidden = false;
        return;
      }
      points = picked.value === q.correct ? 100 : 0;
      answer = { picked: picked.value };
    }

    state.results.push({ area: q.area, points: points });
    renderFeedback(q, points, answer);
  }

  /* ------------------------------------------------------------------------
     SVAR OCH DIAGRAM
     ------------------------------------------------------------------------ */
  function renderFeedback(q, points, answer) {
    var total = state.questions.length;
    var last = state.index === total - 1;

    root.innerHTML =
      '<section class="game-card area-' + q.area + '">' +
        progressHtml(state.index, total, true) +
        '<p class="area-tag">' + DATA.areas[q.area].name + '</p>' +
        '<p class="question-recap">' + q.prompt + '</p>' +
        '<div class="score-line">' +
          '<h2 class="points" tabindex="-1"><span class="points-num">+' + points + '</span> ' + t("game.points") + '</h2>' +
          '<p class="verdict">' + verdict(points) + '</p>' +
        '</div>' +
        '<div class="feedback-visual"></div>' +
        '<p class="explanation">' + q.explanation + '</p>' +
        '<div class="feedback-source"></div>' +
        '<details class="explore-box" open>' +
          '<summary>' + t("explore.title") + '</summary>' +
          '<div class="explore-body"></div>' +
        '</details>' +
        '<div class="game-actions"><button type="button" class="btn btn-primary" id="next-btn">' +
          (last ? t("game.seeResult") : t("game.next")) + '</button></div>' +
      '</section>';

    var visual = root.querySelector(".feedback-visual");

    if (q.type === "rank") {
      // 1. Hur din ordning skiljer sig från rätt ordning.
      var labels = {};
      q.items.forEach(function (i) { labels[i.id] = i.label; });
      var slopeBox = el("div");
      Charts.slope(slopeBox, { userOrder: answer.userOrder, trueOrder: answer.trueOrder, labels: labels });
      visual.appendChild(slopeBox);
      // 2. De faktiska värdena som staplar.
      var barBox = el("div", "feedback-bars");
      Charts.bars(barBox, { items: q.items, unit: q.unit, decimals: q.decimals, sort: true, refLine: q.refLine });
      visual.appendChild(barBox);
    }

    if (q.type === "estimate") {
      Charts.estimate(visual, { min: q.min, max: q.max, guess: answer.guess, answer: q.answer, unit: q.unit, decimals: q.decimals });
    }

    if (q.type === "choice") {
      // Visa alternativen igen, med rätt svar och ditt svar markerade.
      var list = el("ul", "choice-result");
      q.options.forEach(function (o) {
        var cls = "choice-result-item";
        if (o.id === q.correct) cls += " is-correct";
        else if (o.id === answer.picked) cls += " is-wrong";
        var li = el("li", cls, o.label);
        if (o.id === q.correct) li.appendChild(el("span", "tag", t("game.correctAnswer")));
        else if (o.id === answer.picked) li.appendChild(el("span", "tag", t("game.yourAnswer")));
        list.appendChild(li);
      });
      visual.appendChild(list);
      // Har alternativen värden ritas de också som staplar.
      if (q.options[0].value !== undefined) {
        var bars = el("div", "feedback-bars");
        Charts.bars(bars, { items: q.options, unit: q.unit, decimals: q.decimals, sort: true, highlight: answer.picked });
        visual.appendChild(bars);
      }
    }

    Explore.addSource(root.querySelector(".feedback-source"), q.source);
    // Frågan skickas med, så att t.ex. bubbeldiagrammet vet vilka länder som ska följas.
    if (q.explore && Explore[q.explore]) Explore[q.explore](root.querySelector(".explore-body"), q);

    document.getElementById("next-btn").addEventListener("click", function () {
      if (last) {
        renderResults();
      } else {
        state.index += 1;
        renderQuestion();
      }
    });

    root.querySelector(".points").focus();
  }

  /* Kort omdöme utifrån poängen. */
  function verdict(points) {
    if (points >= 90) return t("verdict.great");
    if (points >= 60) return t("verdict.close");
    if (points >= 30) return t("verdict.partly");
    return t("verdict.miss");
  }

  /* ------------------------------------------------------------------------
     RESULTAT
     ------------------------------------------------------------------------ */
  function renderResults() {
    var score = totalPoints();
    var max = state.questions.length * 100;
    var pct = Math.round(score / max * 100);
    var previousBest = getBest(state.area);
    var isRecord = score > previousBest;
    if (isRecord) setBest(state.area, score);

    root.innerHTML =
      '<section class="game-card game-results">' +
        '<h2 class="results-title" tabindex="-1">' + fmt(score, 0) + ' <span>' + t("results.of", { max: fmt(max, 0) }) + '</span></h2>' +
        '<p class="lead">' + resultText(pct) + (isRecord && previousBest > 0 ? " " + t("results.record") : "") + '</p>' +
        '<h3>' + t("results.perArea") + '</h3>' +
        '<p class="hint">' + t("results.perAreaHint") + '</p>' +
        '<div id="area-chart"></div>' +
        '<h3>' + t("results.readMore") + '</h3>' +
        '<p class="read-more">' +
          Object.keys(DATA.areas).map(function (k) {
            // I18N.href lägger till ?lang=xx så att språket följer med.
            return '<a class="area-link area-' + k + '" href="' + I18N.href(DATA.areas[k].page) + '">' + DATA.areas[k].name + '</a>';
          }).join("") +
        '</p>' +
        '<div class="game-actions">' +
          '<button type="button" class="btn btn-primary" id="again-btn">' + t("results.again") + '</button>' +
          '<button type="button" class="btn btn-secondary" id="menu-btn">' + t("results.otherArea") + '</button>' +
        '</div>' +
      '</section>';

    // Snittpoäng per område som stapeldiagram. Svagaste området markeras.
    var areas = {};
    state.results.forEach(function (r) {
      if (!areas[r.area]) areas[r.area] = { sum: 0, count: 0 };
      areas[r.area].sum += r.points;
      areas[r.area].count += 1;
    });
    var items = Object.keys(areas).map(function (k) {
      return { id: k, label: DATA.areas[k].name, value: Math.round(areas[k].sum / areas[k].count), className: "area-" + k };
    });
    var weakest = items.slice().sort(function (a, b) { return a.value - b.value; })[0];
    Charts.bars(document.getElementById("area-chart"), {
      items: items, unit: "", decimals: 0, max: 100,
      highlight: items.length > 1 ? weakest.id : null,
      caption: items.length > 1 ? t("results.caption") : ""
    });

    document.getElementById("again-btn").addEventListener("click", function () {
      state.index = 0;
      state.results = [];
      renderQuestion();
    });
    document.getElementById("menu-btn").addEventListener("click", renderStart);
    root.querySelector(".results-title").focus();
  }

  function resultText(pct) {
    if (pct >= 85) return t("results.text85");
    if (pct >= 60) return t("results.text60");
    if (pct >= 35) return t("results.text35");
    return t("results.text0");
  }

  /* ------------------------------------------------------------------------
     BÄSTA RESULTAT (localStorage)
     try/catch eftersom lagringen kan vara avstängd, t.ex. i privat läge.
     ------------------------------------------------------------------------ */
  function getBest(area) {
    try {
      return Number(localStorage.getItem("hallbartlage-best-" + area)) || 0;
    } catch (e) {
      return 0;
    }
  }

  function setBest(area, score) {
    try {
      localStorage.setItem("hallbartlage-best-" + area, String(score));
    } catch (e) {
      // Går det inte att spara gör det inget, spelet fungerar ändå.
    }
  }

  function showBest() {
    var box = document.getElementById("best-score");
    var best = getBest(state.area);
    var max = (state.area === "alla" ? DATA.questions.length : questionsFor(state.area).length) * 100;
    box.textContent = best > 0 ? t("game.best", { best: fmt(best, 0), max: fmt(max, 0) }) : "";
  }

  /* ------------------------------------------------------------------------
     HJÄLPFUNKTIONER
     ------------------------------------------------------------------------ */

  /* Blandar en lista slumpmässigt (Fisher–Yates-algoritmen). */
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  return { init: init };
})();

document.addEventListener("DOMContentLoaded", Game.init);
