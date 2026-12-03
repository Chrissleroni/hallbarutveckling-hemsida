/* ==========================================================================
   charts.js
   --------------------------------------------------------------------------
   Små, återanvändbara diagram som byggs med vanliga HTML-element och CSS.
   Inga bibliotek behövs. Varje funktion tar en behållare (ett element på
   sidan) och fyller den med ett diagram.

     Charts.bars(box, options)      – liggande stapeldiagram
     Charts.slope(box, options)     – jämför din ordning med rätt ordning
     Charts.estimate(box, options)  – tallinje med din gissning och svaret
     Charts.dots(box, options)      – "om världen vore 100 personer"
     Charts.line(box, options)      – linjediagram över tid (en eller flera linjer)
     Charts.progress(box, options)  – hur långt man kommit mot ett mål
     Charts.share(box, options)     – en stapel uppdelad i andelar (procent)

   Alla diagram skrivs som riktig text (etiketter och värden), så att
   skärmläsare kan läsa upp dem. Fasta texter hämtas med I18N.t().
   Datan som skickas in (etiketter, enheter) är redan översatt.
   ========================================================================== */

var Charts = (function () {

  /* Formaterar ett tal enligt valt språk, t.ex. 1234.5 ->
     "1 234,5" (svenska), "1,234.5" (engelska), "1234,5" (spanska). */
  function fmt(value, decimals) {
    return Number(value).toLocaleString(I18N.locale(), {
      minimumFractionDigits: decimals || 0,
      maximumFractionDigits: decimals || 0
    });
  }

  /* Liten hjälpare som skapar ett element med klass och text. */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* Sätter staplarnas bredd en bildruta efter att de lagts in på sidan.
     Då hinner CSS-övergången (transition) köras och staplarna "växer" fram. */
  function growLater(bars) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        bars.forEach(function (pair) { pair.bar.style.width = pair.width + "%"; });
      });
    });
  }

  /* ------------------------------------------------------------------------
     STAPELDIAGRAM
     options:
       items      – [{ id, label, value, className? }]
       unit       – enhet som skrivs efter värdet, t.ex. "ton"
       decimals   – antal decimaler
       max        – högsta värde på skalan (räknas annars ut automatiskt)
       sort       – true = sortera högst först
       highlight  – id för en stapel som ska markeras (gul)
       good       – id för en stapel som ska markeras som "bra" (grön)
       refLine    – { value, label } ritar en lodrät referenslinje
       caption    – text under diagrammet
     ------------------------------------------------------------------------ */
  function bars(box, options) {
    var items = options.items.slice();
    if (options.sort) {
      items.sort(function (a, b) { return b.value - a.value; });
    }

    // Skalans maxvärde: största värdet, eller referenslinjen om den är större.
    var max = options.max || Math.max.apply(null, items.map(function (i) { return i.value; }));
    if (options.refLine && options.refLine.value > max) max = options.refLine.value;
    if (max <= 0) max = 1;

    box.innerHTML = "";
    var list = el("ul", "chart");
    var toGrow = [];

    items.forEach(function (item) {
      var row = el("li", "chart-row");
      if (item.id === options.highlight) row.classList.add("is-highlight");
      if (item.id === options.good) row.classList.add("is-good");
      // En egen klass per stapel, t.ex. "area-mat" för att få områdets färg.
      if (item.className) row.classList.add(item.className);

      var label = el("span", "chart-label", item.label);
      var track = el("span", "chart-track");
      var bar = el("span", "chart-bar");
      track.appendChild(bar);

      // Referenslinjen ritas i varje rad så att den blir en sammanhängande linje.
      if (options.refLine) {
        var ref = el("span", "chart-ref");
        ref.style.left = (options.refLine.value / max * 100) + "%";
        ref.setAttribute("aria-hidden", "true");
        track.appendChild(ref);
      }

      // item.text ersätter det uträknade värdet, t.ex. "9–12" eller "nästan noll".
      var value = el("span", "chart-value", item.text !== undefined ? item.text + " " + (options.unit || "")
        : fmt(item.value, options.decimals) + " " + (options.unit || ""));

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(value);
      list.appendChild(row);

      // Minst 0,5 % bredd så att även mycket små värden syns.
      toGrow.push({ bar: bar, width: Math.max(0.5, item.value / max * 100) });
    });

    box.appendChild(list);

    if (options.refLine || options.caption) {
      var caption = el("p", "chart-caption");
      if (options.refLine) {
        var key = el("span", "chart-ref-key", options.refLine.label);
        caption.appendChild(key);
      }
      if (options.caption) {
        caption.appendChild(document.createTextNode(options.caption));
      }
      box.appendChild(caption);
    }

    growLater(toGrow);
  }

  /* ------------------------------------------------------------------------
     SLOPE-DIAGRAM (din ordning jämfört med rätt ordning)
     Två kolumner med placeringar. Linjer i mitten kopplar ihop samma post.
     Raka linjer = rätt plats. Ju brantare linje, desto längre ifrån.
     options:
       userOrder – [id, id, ...] i den ordning användaren valde
       trueOrder – [id, id, ...] i rätt ordning
       labels    – { id: "Etikett" }
     ------------------------------------------------------------------------ */
  function slope(box, options) {
    var n = options.trueOrder.length;
    var rowHeight = 44; // måste stämma med --slope-row i CSS (2.75rem = 44px)

    box.innerHTML = "";
    var wrap = el("div", "slope");
    wrap.style.setProperty("--rows", n);

    // Bygger en kolumn med numrerade rader.
    function column(title, order, side) {
      var col = el("div", "slope-col slope-" + side);
      col.appendChild(el("p", "slope-title", title));
      var list = el("ol", "slope-list");
      order.forEach(function (id) {
        var userIndex = options.userOrder.indexOf(id);
        var trueIndex = options.trueOrder.indexOf(id);
        var diff = Math.abs(userIndex - trueIndex);
        var li = el("li", "slope-item diff-" + Math.min(diff, 2), options.labels[id]);
        list.appendChild(li);
      });
      col.appendChild(list);
      return col;
    }

    // Mittkolumnen: en SVG-bild med en linje per post.
    var svgNS = "http://www.w3.org/2000/svg";
    var mid = el("div", "slope-mid");
    mid.appendChild(el("p", "slope-title", "\u00a0")); // tom rubrik så raderna linjerar
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 100 " + (n * rowHeight));
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("slope-svg");

    options.trueOrder.forEach(function (id, trueIndex) {
      var userIndex = options.userOrder.indexOf(id);
      var diff = Math.abs(userIndex - trueIndex);
      var line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", 0);
      line.setAttribute("y1", userIndex * rowHeight + rowHeight / 2);
      line.setAttribute("x2", 100);
      line.setAttribute("y2", trueIndex * rowHeight + rowHeight / 2);
      line.setAttribute("vector-effect", "non-scaling-stroke"); // jämn linjebredd
      line.setAttribute("class", "slope-line diff-" + Math.min(diff, 2));
      svg.appendChild(line);
    });
    mid.appendChild(svg);

    wrap.appendChild(column(I18N.t("chart.yourOrder"), options.userOrder, "user"));
    wrap.appendChild(mid);
    wrap.appendChild(column(I18N.t("chart.trueOrder"), options.trueOrder, "true"));
    box.appendChild(wrap);

    // Förklaring av färgerna.
    var legend = el("p", "slope-legend");
    legend.innerHTML =
      '<span class="key diff-0">' + I18N.t("chart.diff0") + '</span>' +
      '<span class="key diff-1">' + I18N.t("chart.diff1") + '</span>' +
      '<span class="key diff-2">' + I18N.t("chart.diff2") + '</span>';
    box.appendChild(legend);
  }

  /* ------------------------------------------------------------------------
     TALLINJE för gissningsfrågor
     options: min, max, guess, answer, unit, decimals
     ------------------------------------------------------------------------ */
  function estimate(box, options) {
    var range = options.max - options.min;
    function pos(v) { return ((v - options.min) / range * 100); }

    box.innerHTML = "";
    var line = el("div", "estimate");

    var track = el("div", "estimate-track");
    // Det skuggade området mellan gissning och svar visar hur långt ifrån man var.
    var gap = el("div", "estimate-gap");
    var left = Math.min(pos(options.guess), pos(options.answer));
    var width = Math.abs(pos(options.guess) - pos(options.answer));
    gap.style.left = left + "%";
    gap.style.width = width + "%";
    track.appendChild(gap);

    var guess = el("div", "estimate-mark is-guess");
    guess.style.left = pos(options.guess) + "%";
    guess.appendChild(el("span", "estimate-label", I18N.t("chart.you") + ": " + fmt(options.guess, options.decimals) + " " + options.unit));

    var answer = el("div", "estimate-mark is-answer");
    answer.style.left = pos(options.answer) + "%";
    answer.appendChild(el("span", "estimate-label", I18N.t("chart.answer") + ": " + fmt(options.answer, options.decimals) + " " + options.unit));

    track.appendChild(guess);
    track.appendChild(answer);
    line.appendChild(track);

    // Skalans ändpunkter.
    var scale = el("div", "estimate-scale");
    scale.appendChild(el("span", "", fmt(options.min, 0) + " " + options.unit));
    scale.appendChild(el("span", "", fmt(options.max, 0) + " " + options.unit));
    line.appendChild(scale);

    box.appendChild(line);
  }

  /* ------------------------------------------------------------------------
     PRICKDIAGRAM: 100 prickar där "filled" stycken är ifyllda.
     options: filled, filledLabel, emptyLabel
     ------------------------------------------------------------------------ */
  function dots(box, options) {
    box.innerHTML = "";
    var grid = el("div", "dots");
    grid.setAttribute("role", "img");
    grid.setAttribute("aria-label", I18N.t("chart.dotsAria", {
      on: options.filled, onLabel: options.filledLabel,
      off: 100 - options.filled, offLabel: options.emptyLabel
    }));

    for (var i = 0; i < 100; i++) {
      var dot = el("span", i < options.filled ? "dot is-on" : "dot");
      // Liten fördröjning per prick ger en jämn utfyllnad (stängs av vid "reducerad rörelse").
      dot.style.transitionDelay = (i * 6) + "ms";
      grid.appendChild(dot);
    }
    box.appendChild(grid);

    var legend = el("p", "dots-legend");
    legend.innerHTML =
      '<span class="key is-on"><strong>' + options.filled + "</strong> " + options.filledLabel + "</span>" +
      '<span class="key"><strong>' + (100 - options.filled) + "</strong> " + options.emptyLabel + "</span>";
    box.appendChild(legend);
  }

  // Det som blir synligt utanför modulen.

  /* ------------------------------------------------------------------------
     LINJEDIAGRAM över tid, ritat med SVG.
     options:
       series   – [{ label, points: [[år, värde], ...] }]
       min, max – y-axelns område
       step     – avstånd mellan linjerna på y-axeln
       unit     – enhet efter värdet, t.ex. "%"
       decimals – antal decimaler i etiketterna
       xTicks   – vilka år som skrivs ut på x-axeln
     Varje punkt får en etikett som visas när man håller pekaren över den.
     Första och sista värdet skrivs ut direkt i diagrammet.
     ------------------------------------------------------------------------ */
  function line(box, options) {
    var NS = "http://www.w3.org/2000/svg";
    function node(tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    }
    box.innerHTML = "";
    var wrap = el("div", "linechart");
    box.appendChild(wrap);

    function draw() {
      wrap.innerHTML = "";
      var w = wrap.clientWidth || 600;
      var h = Math.round(Math.max(260, Math.min(380, w * 0.5)));
      var m = { l: 48, r: 24, t: 24, b: 40 };
      var all = [];
      options.series.forEach(function (s) { all = all.concat(s.points); });
      var x0 = Math.min.apply(null, all.map(function (p) { return p[0]; }));
      var x1 = Math.max.apply(null, all.map(function (p) { return p[0]; }));
      function xs(v) { return m.l + (v - x0) / (x1 - x0) * (w - m.l - m.r); }
      function ys(v) { return h - m.b - (v - options.min) / (options.max - options.min) * (h - m.t - m.b); }

      var svg = node("svg", { viewBox: "0 0 " + w + " " + h, width: w, height: h, "class": "linechart-svg", role: "img",
        "aria-label": options.aria || "" });
      for (var v = options.min; v <= options.max + 0.001; v += options.step) {
        node("line", { x1: m.l, x2: w - m.r, y1: ys(v), y2: ys(v), "class": "lc-grid" }, svg);
        node("text", { x: m.l - 8, y: ys(v) + 5, "text-anchor": "end", "class": "lc-tick" }, svg).textContent = fmt(v, 0);
      }
      var ticks = options.xTicks || [x0, x1];
      if (w < 520) ticks = ticks.filter(function (t, i) { return i % 2 === 0 || t === x1; });
      ticks.forEach(function (tv) {
        node("text", { x: xs(tv), y: h - m.b + 24, "text-anchor": "middle", "class": "lc-tick" }, svg).textContent = tv;
      });

      options.series.forEach(function (s, si) {
        var pts = s.points.map(function (p) { return xs(p[0]).toFixed(1) + "," + ys(p[1]).toFixed(1); }).join(" ");
        node("polyline", { points: pts, "class": "lc-line lc-s" + si }, svg);
        s.points.forEach(function (p, i) {
          var dot = node("circle", { cx: xs(p[0]), cy: ys(p[1]), r: 4.5, "class": "lc-dot lc-s" + si }, svg);
          var title = node("title", {}, dot);
          title.textContent = p[0] + ": " + fmt(p[1], options.decimals || 0) + (options.unit || "");
          // Första och sista värdet skrivs ut.
          if (i === 0 || i === s.points.length - 1) {
            node("text", { x: xs(p[0]), y: ys(p[1]) - 12, "text-anchor": i === 0 ? "start" : "end", "class": "lc-value" }, svg)
              .textContent = fmt(p[1], options.decimals || 0) + (options.unit || "");
          }
        });
      });
      wrap.appendChild(svg);
    }
    draw();
    // Rita om om bredden ändras (t.ex. när telefonen vrids).
    if (window.ResizeObserver) {
      var lastW = wrap.clientWidth;
      new ResizeObserver(function () {
        if (Math.abs(wrap.clientWidth - lastW) > 4) { lastW = wrap.clientWidth; draw(); }
      }).observe(wrap);
    }
  }

  /* ------------------------------------------------------------------------
     FRAMSTEG MOT ETT MÅL, t.ex. "hittills −19 %, målet är −70 %".
     options: done, goal (positiva tal), doneLabel, goalLabel, leftLabel
     ------------------------------------------------------------------------ */
  function progress(box, options) {
    box.innerHTML = "";
    var wrap = el("div", "progress-goal");
    var track = el("div", "pg-track");
    var done = el("div", "pg-done");
    done.style.width = "0%";
    done.appendChild(el("span", "pg-done-label", options.doneLabel));
    track.appendChild(done);
    track.appendChild(el("span", "pg-left-label", options.leftLabel));
    wrap.appendChild(track);
    var scale = el("div", "pg-scale");
    scale.appendChild(el("span", "", "0"));
    scale.appendChild(el("span", "", options.goalLabel));
    wrap.appendChild(scale);
    box.appendChild(wrap);
    growLater([{ bar: done, width: options.done / options.goal * 100 }]);
  }

  /* ------------------------------------------------------------------------
     EN STAPEL UPPDELAD I ANDELAR, t.ex. lastbil 52,5 %, sjöfart 27 %.
     options: items [{ id, label, value }] i procent, decimals
     ------------------------------------------------------------------------ */
  function share(box, options) {
    box.innerHTML = "";
    var bar = el("div", "share-bar");
    var legend = el("ul", "share-legend");
    options.items.forEach(function (item, i) {
      var part = el("span", "share-part sp-" + i);
      part.style.width = item.value + "%";
      part.setAttribute("aria-hidden", "true");
      bar.appendChild(part);
      var li = el("li", "sp-" + i);
      li.innerHTML = '<span class="share-swatch" aria-hidden="true"></span>' + item.label +
        ' <strong>' + fmt(item.value, options.decimals || 0) + ' %</strong>';
      legend.appendChild(li);
    });
    box.appendChild(bar);
    box.appendChild(legend);
  }

  return { bars: bars, slope: slope, estimate: estimate, dots: dots, line: line, progress: progress, share: share, fmt: fmt, el: el };
})();
