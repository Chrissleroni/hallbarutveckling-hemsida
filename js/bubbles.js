/* ==========================================================================
   bubbles.js – rörliga bubbeldiagram i Hans Roslings anda (Gapminder)
   --------------------------------------------------------------------------
   Varje bubbla är ett land. Bubblans storlek visar befolkningen och färgen
   världsdelen. Tryck på play så rör sig länderna år för år. Man kan dra i
   tidsreglaget, följa länder (de får ett "spår" efter sig), markera en
   världsdel och hålla muspekaren över en bubbla för att se siffrorna.

   Samma motor ritar flera olika diagram. Vilket diagram det blir styrs av
   en inställning i SETS nedan (axlar, skalor, texter och data):
     co2      BNP per person mot koldioxid per person   (sidan Energi)
     lex      BNP per person mot förväntad livslängd    (sidan Social)
     gini     BNP per person mot ojämlikhet (Gini)      (sidan Social)
     internet BNP per person mot andel på internet      (sidan Social)
     murder   Ojämlikhet (Gini) mot mord per 100 000    (sidan Social)

   Användning i HTML:
     <div data-bubbles="lex" data-track="SWE,CHN,IND,NGA"></div>
   Data: js/data-tid.js (DATA_TIME, för co2) och js/data-bubblor.js
   (DATA_BUBBLES, för övriga). Allt ritas med SVG, utan bibliotek.
   ========================================================================== */

var Bubbles = (function () {

  var t = I18N.t;
  var fmt = Charts.fmt;
  var SVG = "http://www.w3.org/2000/svg";
  var REGIONS = ["af", "am", "as", "eu", "oc"];
  var MAX_TRACKED = 6; // hur många länder man kan följa samtidigt

  /* Hur BNP-värden skrivs: $12 345, och på axeln $5k. */
  function money(v) { return "$" + fmt(v, 0); }
  function moneyTick(v) { return "$" + (v >= 1000 ? fmt(v / 1000, 0) + "k" : v); }
  var GDP_TICKS_WIDE = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  var GDP_TICKS_NARROW = [1000, 5000, 20000, 100000];

  /* ------------------------------------------------------------------------
     INSTÄLLNINGAR FÖR VARJE DIAGRAM
       data     funktion som returnerar { years, countries }; varje land har
                x[], y[] och p[] (befolkning, miljoner), ett värde per år
       x / y    axlar: log (logaritmisk), min, max, ticks, label (textnyckel),
                tip (textnyckel), format (hur ett värde skrivs)
       y.cap    värden över detta ritas vid överkanten med streckad kant
       yps      uppspelningshastighet, år per sekund
       source   nyckel i DATA.sources
       note     textnyckel för förklaringen under diagrammet
     ------------------------------------------------------------------------ */
  var GDP_AXIS = {
    log: true, min: 300, max: 200000, ticksWide: GDP_TICKS_WIDE, ticksNarrow: GDP_TICKS_NARROW,
    label: "bub.ax.gdp", tip: "bub.tip.gdp", format: money, tick: moneyTick
  };

  var SETS = {
    co2: {
      data: function () {
        // Den äldre datafilen har fälten g (BNP) och c (CO₂); döp om till x och y.
        return {
          years: DATA_TIME.years,
          countries: DATA_TIME.countries.map(function (c) {
            return { id: c.id, a2: c.a2, n: c.n, r: c.r, p: c.p, x: c.g, y: c.c };
          })
        };
      },
      x: GDP_AXIS,
      y: { min: 0, max: 30, cap: 30, step: 5, label: "bub.ax.co2", tip: "bub.tip.co2",
           format: function (v) { return fmt(v, 1) + " t"; } },
      yps: 2.6, source: "owidTime", note: "bub.note.co2", aria: "bub.aria.co2"
    },
    lex: {
      data: function () { return DATA_BUBBLES.lex; },
      x: GDP_AXIS,
      y: { min: 10, max: 90, step: 10, label: "bub.ax.lex", tip: "bub.tip.lex",
           format: function (v) { return fmt(v, 1) + " " + t("bub.years"); } },
      yps: 9, source: "gapminder", note: "bub.note.lex", aria: "bub.aria.lex"
    },
    gini: {
      data: function () { return DATA_BUBBLES.gini; },
      x: GDP_AXIS,
      y: { min: 20, max: 70, step: 10, label: "bub.ax.gini", tip: "bub.tip.gini",
           format: function (v) { return fmt(v, 1); } },
      yps: 2.4, source: "gapminder", note: "bub.note.gini", aria: "bub.aria.gini"
    },
    internet: {
      data: function () { return DATA_BUBBLES.internet; },
      x: GDP_AXIS,
      y: { min: 0, max: 100, step: 20, label: "bub.ax.internet", tip: "bub.tip.internet",
           format: function (v) { return fmt(v, 0) + " %"; } },
      yps: 2.4, source: "gapminder", note: "bub.note.internet", aria: "bub.aria.internet"
    },
    murder: {
      data: function () { return DATA_BUBBLES.murder; },
      x: { log: false, min: 20, max: 70, ticksWide: [20, 30, 40, 50, 60, 70], ticksNarrow: [20, 40, 60],
           label: "bub.ax.gini", tip: "bub.tip.gini",
           format: function (v) { return fmt(v, 1); }, tick: function (v) { return v; } },
      y: { min: 0, max: 60, cap: 60, step: 10, label: "bub.ax.murder", tip: "bub.tip.murder",
           format: function (v) { return fmt(v, 1); } },
      yps: 2.4, source: "gapminder", note: "bub.note.murder", aria: "bub.aria.murder"
    }
  };

  /* Landsnamn på valt språk. Intl.DisplayNames är inbyggt i moderna
     webbläsare och kan översätta landskoder, t.ex. "SE" -> "Suecia".
     Finns det inte används det engelska namnet från datan. */
  var countryName = (function () {
    var dn = null;
    try { dn = new Intl.DisplayNames([I18N.lang()], { type: "region" }); } catch (e) { /* stöds inte */ }
    return function (c) {
      if (!dn) return c.n;
      try { return dn.of(c.a2) || c.n; } catch (e) { return c.n; }
    };
  })();

  /* Värdet vid en tidpunkt som kan ligga mellan två år.
     time = 0 motsvarar första året, 0.5 ett halvår senare osv.
     log = true interpolerar på logaritmisk skala (passar BNP). */
  function valueAt(series, time, log) {
    var i = Math.min(Math.floor(time), series.length - 1);
    var j = Math.min(i + 1, series.length - 1);
    var f = time - i;
    var a = series[i], b = series[j];
    if (log && a > 0 && b > 0) return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * f);
    return a + (b - a) * f;
  }

  function svgEl(tag, attrs, parent) {
    var node = document.createElementNS(SVG, tag);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  /* ------------------------------------------------------------------------
     Skapar ett diagram i elementet box.
     options.set   = vilket diagram (nyckel i SETS)
     options.track = landskoder som följs från början, t.ex. ["SWE", "CHN"]
     ------------------------------------------------------------------------ */
  function create(box, options) {
    options = options || {};
    var cfg = SETS[options.set || "co2"];
    if (!cfg) return;
    var data = cfg.data();
    var years = data.years;
    var last = years.length - 1;
    var X = cfg.x, Y = cfg.y;
    var countries = data.countries.map(function (c) {
      return { id: c.id, a2: c.a2, n: c.n, r: c.r, p: c.p, x: c.x, y: c.y, name: countryName(c) };
    });
    var byId = {};
    countries.forEach(function (c) { byId[c.id] = c; });

    // Tillstånd
    var state = {
      time: 0,
      playing: false,
      tracked: (options.track || []).filter(function (id) { return byId[id]; }),
      focus: [],   // markerade världsdelar
      size: null   // mått, sätts i layout()
    };

    /* ---------- Bygg gränssnittet ---------- */
    box.innerHTML = "";
    var root = Charts.el("div", "bubbles");

    // Övre raden: världsdelar och "följ ett land".
    var top = Charts.el("div", "bubbles-top");
    var legend = Charts.el("div", "bubbles-legend");
    legend.setAttribute("role", "group");
    legend.setAttribute("aria-label", t("bub.regions"));
    REGIONS.forEach(function (r) {
      var b = Charts.el("button", "bubbles-region r-" + r);
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="swatch" aria-hidden="true"></span>' + t("bub.r." + r);
      b.addEventListener("click", function () {
        var i = state.focus.indexOf(r);
        if (i >= 0) state.focus.splice(i, 1); else state.focus.push(r);
        b.setAttribute("aria-pressed", i >= 0 ? "false" : "true");
        render();
      });
      legend.appendChild(b);
    });
    top.appendChild(legend);

    var followId = "follow-" + Math.random().toString(36).slice(2, 7);
    var follow = Charts.el("div", "bubbles-follow");
    follow.innerHTML = '<label for="' + followId + '" class="visually-hidden">' + t("bub.follow") + '</label>';
    var select = Charts.el("select");
    select.id = followId;
    var placeholder = Charts.el("option", "", t("bub.follow") + "…");
    placeholder.value = "";
    select.appendChild(placeholder);
    countries.slice().sort(function (a, b) { return a.name.localeCompare(b.name, I18N.locale()); })
      .forEach(function (c) {
        var o = Charts.el("option", "", c.name);
        o.value = c.id;
        select.appendChild(o);
      });
    select.addEventListener("change", function () {
      if (select.value) toggleTrack(select.value, true);
      select.value = "";
    });
    follow.appendChild(select);
    top.appendChild(follow);
    root.appendChild(top);

    // Länder man följer, som små knappar med en ta bort-symbol.
    var chips = Charts.el("div", "bubbles-chips");
    root.appendChild(chips);

    // Själva diagrammet.
    var stage = Charts.el("div", "bubbles-stage");
    var svg = svgEl("svg", { "class": "bubbles-svg", role: "img", "aria-label": t(cfg.aria) });
    stage.appendChild(svg);
    var tip = Charts.el("div", "bubbles-tip");
    tip.hidden = true;
    stage.appendChild(tip);
    root.appendChild(stage);

    // Kontroller: play/paus och tidsreglage.
    var controls = Charts.el("div", "bubbles-controls");
    var playBtn = Charts.el("button", "bubbles-play");
    playBtn.type = "button";
    var sliderId = "year-" + Math.random().toString(36).slice(2, 7);
    var sliderWrap = Charts.el("div", "bubbles-slider");
    sliderWrap.innerHTML = '<label for="' + sliderId + '" class="visually-hidden">' + t("bub.year") + '</label>';
    var slider = Charts.el("input");
    slider.type = "range";
    slider.id = sliderId;
    slider.min = years[0];
    slider.max = years[last];
    slider.step = "0.01";
    var scale = Charts.el("div", "bubbles-scale");
    scale.innerHTML = "<span>" + years[0] + "</span><span>" + years[last] + "</span>";
    sliderWrap.appendChild(slider);
    sliderWrap.appendChild(scale);
    controls.appendChild(playBtn);
    controls.appendChild(sliderWrap);
    root.appendChild(controls);

    // Läget för de länder man följer, i text (läses även av skärmläsare).
    var live = Charts.el("p", "bubbles-live");
    live.setAttribute("aria-live", "polite");
    root.appendChild(live);

    root.appendChild(Charts.el("p", "bubbles-note", t(cfg.note)));
    box.appendChild(root);
    Explore.addSource(root, cfg.source);

    /* ---------- SVG-lager ---------- */
    var gGrid = svgEl("g", { "class": "b-grid" }, svg);
    var yearText = svgEl("text", { "class": "b-year", "text-anchor": "middle" }, svg);
    var gTrails = svgEl("g", { "class": "b-trails" }, svg);
    var gBubbles = svgEl("g", { "class": "b-bubbles" }, svg);
    var gLabels = svgEl("g", { "class": "b-labels" }, svg);

    // En cirkel per land.
    countries.forEach(function (c) {
      c.node = svgEl("circle", { "class": "bub r-" + c.r }, gBubbles);
      c.node.addEventListener("pointerenter", function (e) { showTip(c, e); });
      c.node.addEventListener("pointermove", function (e) { showTip(c, e); });
      c.node.addEventListener("pointerleave", function () { tip.hidden = true; });
      c.node.addEventListener("click", function () { toggleTrack(c.id); });
    });

    /* ---------- Mått och axlar ---------- */
    function layout() {
      var w = stage.clientWidth || 640;
      var h = Math.round(Math.max(340, Math.min(560, w * 0.62)));
      var narrow = w < 560;
      var m = { l: narrow ? 40 : 52, r: 16, t: 16, b: 50 };
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      state.size = { w: w, h: h, m: m, rMax: Math.max(24, w * 0.055) };

      // Rutnät och axeltexter.
      gGrid.innerHTML = "";
      (narrow ? X.ticksNarrow : X.ticksWide).forEach(function (v) {
        var x = xs(v);
        svgEl("line", { x1: x, x2: x, y1: m.t, y2: h - m.b, "class": "b-gridline" }, gGrid);
        var lab = svgEl("text", { x: x, y: h - m.b + 20, "text-anchor": "middle", "class": "b-tick" }, gGrid);
        lab.textContent = X.tick(v);
      });
      var yStep = narrow ? Y.step * 2 : Y.step;
      for (var v = Y.min; v <= Y.max + 0.001; v += yStep) {
        var y = ys(v);
        svgEl("line", { x1: m.l, x2: w - m.r, y1: y, y2: y, "class": "b-gridline" }, gGrid);
        var lab = svgEl("text", { x: m.l - 8, y: y + 5, "text-anchor": "end", "class": "b-tick" }, gGrid);
        lab.textContent = v;
      }
      var xl = svgEl("text", { x: w - m.r, y: h - 6, "text-anchor": "end", "class": "b-axis" }, gGrid);
      xl.textContent = t(X.label) + " →";
      var yl = svgEl("text", { x: m.l + 8, y: m.t + 18, "class": "b-axis" }, gGrid);
      yl.textContent = "↑ " + t(Y.label);

      yearText.setAttribute("x", (m.l + w - m.r) / 2);
      yearText.setAttribute("y", m.t + (h - m.t - m.b) / 2 + h * 0.12);
      yearText.style.fontSize = Math.round(h * 0.34) + "px";
      render();
    }

    // Skalor: från värde till position i bilden.
    function scaleAxis(ax, v) {
      var c = Math.max(ax.min, Math.min(ax.max, v));
      if (ax.log) return (Math.log(c) - Math.log(ax.min)) / (Math.log(ax.max) - Math.log(ax.min));
      return (c - ax.min) / (ax.max - ax.min);
    }
    function xs(v) {
      var s = state.size;
      return s.m.l + scaleAxis(X, v) * (s.w - s.m.l - s.m.r);
    }
    function ys(v) {
      var s = state.size;
      return s.h - s.m.b - scaleAxis(Y, v) * (s.h - s.m.t - s.m.b);
    }
    function rs(pop) {
      // Ytan ska motsvara befolkningen, därför roten ur. Kina och Indien ≈ rMax.
      return Math.max(2.5, state.size.rMax * Math.sqrt(Math.max(0, pop) / 1430));
    }

    /* ---------- Rita en bildruta ---------- */
    var lastOrderIndex = -1;
    var lastDescribed = -1;
    function render() {
      if (!state.size) return;
      var time = state.time;
      var idx = Math.round(time);

      yearText.textContent = years[0] + Math.floor(time + 0.0001);
      slider.value = years[0] + time;

      // Texten under diagrammet följer med när året byts under uppspelning.
      if (state.playing && Math.floor(time) !== lastDescribed) {
        lastDescribed = Math.floor(time);
        describe(lastDescribed);
      }

      // Stora bubblor först, så att små syns ovanpå. Sorteras om när året byts.
      if (idx !== lastOrderIndex) {
        countries.slice().sort(function (a, b) { return b.p[idx] - a.p[idx]; })
          .forEach(function (c) { gBubbles.appendChild(c.node); });
        lastOrderIndex = idx;
      }

      var dim = state.focus.length > 0;
      countries.forEach(function (c) {
        var yv = valueAt(c.y, time);
        c.node.setAttribute("cx", xs(valueAt(c.x, time, X.log)).toFixed(1));
        c.node.setAttribute("cy", ys(yv).toFixed(1));
        c.node.setAttribute("r", rs(valueAt(c.p, time)).toFixed(1));
        c.node.classList.toggle("is-clamped", Y.cap !== undefined && yv > Y.cap);
        c.node.classList.toggle("is-dim", dim && state.focus.indexOf(c.r) < 0);
        c.node.classList.toggle("is-tracked", state.tracked.indexOf(c.id) >= 0);
      });

      // Spår och namn för länderna man följer.
      gTrails.innerHTML = "";
      gLabels.innerHTML = "";
      // Långa tidsserier (t.ex. 1800–2025) får en prick vart tionde år.
      var dotEvery = years.length > 60 ? 10 : 1;
      state.tracked.forEach(function (id) {
        var c = byId[id];
        var pts = [];
        for (var i = 0; i <= Math.floor(time); i++) pts.push([xs(c.x[i]), ys(c.y[i])]);
        var cx = xs(valueAt(c.x, time, X.log)), cy = ys(valueAt(c.y, time));
        pts.push([cx, cy]);
        svgEl("polyline", { points: pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "), "class": "b-trail r-" + c.r }, gTrails);
        pts.slice(0, -1).forEach(function (p, i) {
          if (i % dotEvery === 0) svgEl("circle", { cx: p[0], cy: p[1], r: 2, "class": "b-trail-dot r-" + c.r }, gTrails);
        });
        var r = rs(valueAt(c.p, time));
        var label = svgEl("text", { x: cx + r + 5, y: cy + 5, "class": "b-label" }, gLabels);
        label.textContent = c.name;
        // Namnet flyttas till vänster om bubblan om det annars hamnar utanför.
        if (cx + r + 5 + c.name.length * 8 > state.size.w) {
          label.setAttribute("x", cx - r - 5);
          label.setAttribute("text-anchor", "end");
        }
      });
    }

    /* ---------- Texten under diagrammet ---------- */
    function describe(yearIndex) {
      var idx = yearIndex !== undefined ? yearIndex : Math.round(state.time);
      // Under uppspelning läses texten inte upp varje år (det blir för pratigt).
      live.setAttribute("aria-live", state.playing ? "off" : "polite");
      if (!state.tracked.length) { live.textContent = ""; return; }
      var parts = state.tracked.map(function (id) {
        var c = byId[id];
        return c.name + " " + Y.format(c.y[idx]) + ", " + X.format(c.x[idx]);
      });
      live.innerHTML = "<strong>" + years[idx] + ":</strong> " + parts.join(" · ");
    }

    function drawChips() {
      chips.innerHTML = "";
      state.tracked.forEach(function (id) {
        var c = byId[id];
        var chip = Charts.el("button", "bubbles-chip r-" + c.r);
        chip.type = "button";
        chip.setAttribute("aria-label", t("bub.unfollow", { name: c.name }));
        chip.innerHTML = '<span class="swatch" aria-hidden="true"></span>' + c.name + ' <span aria-hidden="true">×</span>';
        chip.addEventListener("click", function () { toggleTrack(id); });
        chips.appendChild(chip);
      });
      if (!state.tracked.length) chips.appendChild(Charts.el("span", "bubbles-hint", t("bub.hint")));
    }

    function toggleTrack(id, forceOn) {
      var i = state.tracked.indexOf(id);
      if (i >= 0 && !forceOn) state.tracked.splice(i, 1);
      else if (i < 0) {
        state.tracked.push(id);
        if (state.tracked.length > MAX_TRACKED) state.tracked.shift();
      }
      drawChips();
      render();
      describe();
    }

    /* ---------- Verktygstips vid muspekaren ---------- */
    function showTip(c, e) {
      var idx = Math.round(state.time);
      tip.innerHTML =
        '<strong>' + c.name + '</strong> <span class="tip-year">' + years[idx] + '</span><br>' +
        t(Y.tip) + ': ' + Y.format(c.y[idx]) + '<br>' +
        t(X.tip) + ': ' + X.format(c.x[idx]) + '<br>' +
        t("bub.tip.pop") + ': ' + fmt(c.p[idx], c.p[idx] < 10 ? 1 : 0) + ' ' + t("bub.million");
      tip.hidden = false;
      var rect = stage.getBoundingClientRect();
      var x = e.clientX - rect.left, y = e.clientY - rect.top;
      tip.style.left = Math.max(4, Math.min(x + 14, rect.width - tip.offsetWidth - 4)) + "px";
      tip.style.top = Math.max(4, y - tip.offsetHeight - 10) + "px";
    }

    /* ---------- Uppspelning ---------- */
    var lastFrame = 0;
    function frame(now) {
      if (!state.playing) return;
      var dt = lastFrame ? (now - lastFrame) / 1000 : 0;
      lastFrame = now;
      state.time = Math.min(last, state.time + dt * cfg.yps);
      render();
      if (state.time >= last) { pause(); return; }
      requestAnimationFrame(frame);
    }
    function play() {
      if (state.time >= last) state.time = 0; // spela från början igen
      state.playing = true;
      lastFrame = 0;
      setPlayButton();
      requestAnimationFrame(frame);
    }
    function pause() {
      state.playing = false;
      setPlayButton();
      describe();
    }
    function setPlayButton() {
      playBtn.classList.toggle("is-playing", state.playing);
      playBtn.setAttribute("aria-label", state.playing ? t("bub.pause") : t("bub.play"));
      playBtn.innerHTML = state.playing
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
    }

    playBtn.addEventListener("click", function () { if (state.playing) pause(); else play(); });
    slider.addEventListener("input", function () {
      if (state.playing) pause();
      state.time = Number(slider.value) - years[0];
      render();
      describe();
    });

    // Rita om när rutan ändrar storlek (t.ex. när telefonen vrids).
    if (window.ResizeObserver) {
      var lastW = 0;
      new ResizeObserver(function () {
        if (Math.abs(stage.clientWidth - lastW) > 4) { lastW = stage.clientWidth; layout(); }
      }).observe(stage);
    } else {
      window.addEventListener("resize", layout);
    }

    setPlayButton();
    drawChips();
    layout();
    describe();
    return { play: play, pause: pause };
  }

  return { create: create, sets: SETS };
})();
