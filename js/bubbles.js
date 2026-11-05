/* ==========================================================================
   bubbles.js – "Världen i rörelse"
   --------------------------------------------------------------------------
   Ett rörligt bubbeldiagram i Hans Roslings anda (Gapminder).
     x-axel:  BNP per person (logaritmisk skala, varje steg = dubbelt så rik)
     y-axel:  koldioxidutsläpp per person
     storlek: befolkning
     färg:    världsdel
   Tryck på play så rör sig länderna år för år, 1990–2022. Man kan dra i
   tidsreglaget, följa länder (de får ett "spår" efter sig), markera en
   världsdel och hålla muspekaren över en bubbla för att se siffrorna.

   Allt ritas med SVG direkt i JavaScript, utan bibliotek, så att det
   fungerar även när sidan öppnas från en mapp utan internet.

   Användning:
     Bubbles.create(element, { track: ["SWE", "CHN"] })
     eller i HTML: <div data-bubbles="SWE,CHN,USA,IND"></div>
   Data kommer från js/data-tid.js (DATA_TIME).
   ========================================================================== */

var Bubbles = (function () {

  var t = I18N.t;
  var fmt = Charts.fmt;
  var SVG = "http://www.w3.org/2000/svg";

  var REGIONS = ["af", "am", "as", "eu", "oc"];
  var Y_MAX = 30;               // ton per person; högre värden ritas vid överkanten
  var X_MIN = 300, X_MAX = 200000; // BNP per person, dollar
  var YEARS_PER_SECOND = 2.6;   // uppspelningshastighet
  var MAX_TRACKED = 6;          // hur många länder man kan följa samtidigt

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

  /* Värdet för ett land vid en tidpunkt som kan ligga mellan två år.
     t = 0 motsvarar första året, 0.5 ett halvår senare osv.
     log = true interpolerar på logaritmisk skala (passar BNP). */
  function valueAt(series, time, log) {
    var i = Math.min(Math.floor(time), series.length - 1);
    var j = Math.min(i + 1, series.length - 1);
    var f = time - i;
    var a = series[i], b = series[j];
    if (log) return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * f);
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
     ------------------------------------------------------------------------ */
  function create(box, options) {
    options = options || {};
    var data = DATA_TIME;
    var years = data.years;
    var last = years.length - 1;
    var countries = data.countries.map(function (c) {
      return { id: c.id, a2: c.a2, n: c.n, r: c.r, p: c.p, g: c.g, c: c.c, name: countryName(c) };
    });
    var byId = {};
    countries.forEach(function (c) { byId[c.id] = c; });

    // Tillstånd
    var state = {
      time: options.startAtEnd ? last : 0,
      playing: false,
      tracked: (options.track || ["SWE", "CHN", "USA", "IND"]).filter(function (id) { return byId[id]; }),
      focus: [],          // markerade världsdelar
      size: null          // mått, sätts i layout()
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

    // Länder man följer, som små "chips" med en ta bort-knapp.
    var chips = Charts.el("div", "bubbles-chips");
    root.appendChild(chips);

    // Själva diagrammet.
    var stage = Charts.el("div", "bubbles-stage");
    var svg = svgEl("svg", { "class": "bubbles-svg", role: "img", "aria-label": t("bub.aria") });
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

    // Text för skärmläsare (och alla andra): läget för de länder man följer.
    var live = Charts.el("p", "bubbles-live");
    live.setAttribute("aria-live", "polite");
    root.appendChild(live);

    root.appendChild(Charts.el("p", "bubbles-note", t("bub.note", { max: Y_MAX })));
    box.appendChild(root);
    Explore.addSource(root, "owidTime");

    /* ---------- SVG-lager ---------- */
    var gGrid = svgEl("g", { "class": "b-grid" }, svg);
    var yearText = svgEl("text", { "class": "b-year", "text-anchor": "middle" }, svg);
    var gTrails = svgEl("g", { "class": "b-trails" }, svg);
    var gBubbles = svgEl("g", { "class": "b-bubbles" }, svg);
    var gLabels = svgEl("g", { "class": "b-labels" }, svg);

    // En cirkel per land.
    countries.forEach(function (c, index) {
      c.node = svgEl("circle", { "class": "bub r-" + c.r }, gBubbles);
      c.node.addEventListener("pointerenter", function (e) { showTip(c, e); });
      c.node.addEventListener("pointermove", function (e) { showTip(c, e); });
      c.node.addEventListener("pointerleave", function () { tip.hidden = true; });
      c.node.addEventListener("click", function () { toggleTrack(c.id); });
    });

    /* ---------- Mått och axlar ---------- */
    function layout() {
      var w = stage.clientWidth || 640;
      var h = Math.round(Math.max(320, Math.min(560, w * 0.6)));
      var m = { l: w < 500 ? 34 : 46, r: 14, t: 14, b: 42 };
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      state.size = { w: w, h: h, m: m, rMax: Math.max(26, w * 0.055) };

      // Rutnät och axeltexter.
      gGrid.innerHTML = "";
      var xTicks = w < 500 ? [1000, 5000, 20000, 100000] : [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
      xTicks.forEach(function (v) {
        var x = xs(v);
        svgEl("line", { x1: x, x2: x, y1: m.t, y2: h - m.b, "class": "b-gridline" }, gGrid);
        var lab = svgEl("text", { x: x, y: h - m.b + 18, "text-anchor": "middle", "class": "b-tick" }, gGrid);
        lab.textContent = "$" + (v >= 1000 ? fmt(v / 1000, 0) + "k" : v);
      });
      for (var v = 0; v <= Y_MAX; v += 5) {
        var y = ys(v);
        svgEl("line", { x1: m.l, x2: w - m.r, y1: y, y2: y, "class": "b-gridline" }, gGrid);
        var lab = svgEl("text", { x: m.l - 8, y: y + 4, "text-anchor": "end", "class": "b-tick" }, gGrid);
        lab.textContent = v;
      }
      var xl = svgEl("text", { x: w - m.r, y: h - 6, "text-anchor": "end", "class": "b-axis" }, gGrid);
      xl.textContent = t("bub.xAxis") + " →";
      var yl = svgEl("text", { x: m.l + 6, y: m.t + 14, "class": "b-axis" }, gGrid);
      yl.textContent = "↑ " + t("bub.yAxis");

      yearText.setAttribute("x", (m.l + w - m.r) / 2);
      yearText.setAttribute("y", m.t + (h - m.t - m.b) / 2 + h * 0.12);
      yearText.style.fontSize = Math.round(h * 0.34) + "px";
      render();
    }

    // Skalor: från värde till position i bilden.
    function xs(v) {
      var s = state.size;
      var f = (Math.log(Math.max(X_MIN, Math.min(X_MAX, v))) - Math.log(X_MIN)) / (Math.log(X_MAX) - Math.log(X_MIN));
      return s.m.l + f * (s.w - s.m.l - s.m.r);
    }
    function ys(v) {
      var s = state.size;
      return s.h - s.m.b - Math.min(v, Y_MAX) / Y_MAX * (s.h - s.m.t - s.m.b);
    }
    function rs(pop) {
      // Ytan ska motsvara befolkningen, därför roten ur. Kina/Indien ≈ rMax.
      return Math.max(2.5, state.size.rMax * Math.sqrt(pop / 1430));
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
        var co2 = valueAt(c.c, time);
        c.node.setAttribute("cx", xs(valueAt(c.g, time, true)).toFixed(1));
        c.node.setAttribute("cy", ys(co2).toFixed(1));
        c.node.setAttribute("r", rs(valueAt(c.p, time)).toFixed(1));
        c.node.classList.toggle("is-clamped", co2 > Y_MAX);
        c.node.classList.toggle("is-dim", dim && state.focus.indexOf(c.r) < 0);
        c.node.classList.toggle("is-tracked", state.tracked.indexOf(c.id) >= 0);
      });

      // Spår och namn för länderna man följer.
      gTrails.innerHTML = "";
      gLabels.innerHTML = "";
      state.tracked.forEach(function (id) {
        var c = byId[id];
        var pts = [];
        for (var i = 0; i <= Math.floor(time); i++) {
          pts.push([xs(c.g[i]), ys(c.c[i])]);
        }
        var cx = xs(valueAt(c.g, time, true)), cy = ys(valueAt(c.c, time));
        pts.push([cx, cy]);
        svgEl("polyline", { points: pts.map(function (p) { return p.join(","); }).join(" "), "class": "b-trail r-" + c.r }, gTrails);
        pts.slice(0, -1).forEach(function (p) {
          svgEl("circle", { cx: p[0], cy: p[1], r: 2, "class": "b-trail-dot r-" + c.r }, gTrails);
        });
        var r = rs(valueAt(c.p, time));
        var label = svgEl("text", { x: cx + r + 5, y: cy + 4, "class": "b-label" }, gLabels);
        label.textContent = c.name;
        // Namnet flyttas till vänster om bubblan om det annars hamnar utanför.
        if (cx + r + 5 + c.name.length * 7 > state.size.w) {
          label.setAttribute("x", cx - r - 5);
          label.setAttribute("text-anchor", "end");
        }
      });
    }

    /* ---------- Texten under diagrammet ---------- */
    function describe(yearIndex) {
      var idx = yearIndex !== undefined ? yearIndex : Math.round(state.time);
      // Under uppspelning läses texten inte upp varje år (det blir för pratigt),
      // men när man pausar eller drar i reglaget läses läget upp.
      live.setAttribute("aria-live", state.playing ? "off" : "polite");
      if (!state.tracked.length) { live.textContent = ""; return; }
      var parts = state.tracked.map(function (id) {
        var c = byId[id];
        return t("bub.liveItem", { name: c.name, co2: fmt(c.c[idx], 1), gdp: fmt(c.g[idx], 0) });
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
      if (!state.tracked.length) {
        chips.appendChild(Charts.el("span", "bubbles-hint", t("bub.hint")));
      }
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
        t("bub.tipCo2") + ': ' + fmt(c.c[idx], 1) + ' t<br>' +
        t("bub.tipGdp") + ': $' + fmt(c.g[idx], 0) + '<br>' +
        t("bub.tipPop") + ': ' + fmt(c.p[idx], c.p[idx] < 10 ? 1 : 0) + ' ' + t("bub.million");
      tip.hidden = false;
      var rect = stage.getBoundingClientRect();
      var x = e.clientX - rect.left, y = e.clientY - rect.top;
      tip.style.left = Math.min(x + 14, rect.width - tip.offsetWidth - 4) + "px";
      tip.style.top = Math.max(4, y - tip.offsetHeight - 10) + "px";
    }

    /* ---------- Uppspelning ---------- */
    var lastFrame = 0;
    function frame(now) {
      if (!state.playing) return;
      var dt = lastFrame ? (now - lastFrame) / 1000 : 0;
      lastFrame = now;
      state.time = Math.min(last, state.time + dt * YEARS_PER_SECOND);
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

  return { create: create };
})();
