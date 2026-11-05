/* ==========================================================================
   explore.js
   --------------------------------------------------------------------------
   "Lek med datan" – små interaktiva verktyg där man själv kan ändra
   värden och se vad som händer. Samma verktyg används på två ställen:
     1. på områdessidorna (via attributet data-explore="namn" i HTML)
     2. i spelet, efter att man svarat på en fråga (fältet "explore" i data.js)

   Verktyg:
     Explore.co2Ratio    – jämför två länders utsläpp per person
     Explore.foodToggle  – livsmedel per kilo eller per 100 g protein
     Explore.mealSwap    – byt köttmåltider och se vad du sparar per år
     Explore.trip        – välj reslängd och antal i bilen
     Explore.world100    – "om världen vore 100 personer" (vatten och luft)
     Explore.bubbles     – det rörliga bubbeldiagrammet (se js/bubbles.js)

   All text hämtas med I18N.t("nyckel"), se js/lang/*.js.
   ========================================================================== */

var Explore = (function () {

  var fmt = Charts.fmt;
  var t = I18N.t;
  var counter = 0; // ger unika id:n om samma verktyg visas flera gånger

  function uid(name) {
    counter += 1;
    return name + "-" + counter;
  }

  /* Bygger en rad knappar där en i taget är vald (som flikar).
     choices: [{ id, label }], onPick(id) anropas vid klick. */
  function toggleGroup(labelText, choices, selected, onPick) {
    var group = Charts.el("div", "toggle");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", labelText);
    choices.forEach(function (choice) {
      var btn = Charts.el("button", "toggle-btn", choice.label);
      btn.type = "button";
      btn.setAttribute("aria-pressed", choice.id === selected ? "true" : "false");
      btn.addEventListener("click", function () {
        // Avmarkera alla, markera den klickade.
        group.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        onPick(choice.id);
      });
      group.appendChild(btn);
    });
    return group;
  }

  /* Bygger en <select> med etikett. options: [{ id, label }] */
  function selectField(labelText, options, selected) {
    var id = uid("select");
    var wrap = Charts.el("div", "field");
    var label = Charts.el("label", "", labelText);
    label.htmlFor = id;
    var select = Charts.el("select");
    select.id = id;
    options.forEach(function (o) {
      var opt = Charts.el("option", "", o.label);
      opt.value = o.id;
      if (o.id === selected) opt.selected = true;
      select.appendChild(opt);
    });
    wrap.appendChild(label);
    wrap.appendChild(select);
    return { wrap: wrap, input: select };
  }

  /* Bygger ett reglage (range) med etikett och visat värde. */
  function rangeField(labelText, min, max, step, value, format) {
    var id = uid("range");
    var wrap = Charts.el("div", "field field-range");
    var label = Charts.el("label", "", labelText);
    label.htmlFor = id;
    var input = Charts.el("input");
    input.type = "range";
    input.id = id;
    input.min = min; input.max = max; input.step = step; input.value = value;
    var out = Charts.el("output", "range-out", format(value));
    out.setAttribute("for", id);
    input.addEventListener("input", function () { out.textContent = format(Number(input.value)); });
    wrap.appendChild(label);
    wrap.appendChild(input);
    wrap.appendChild(out);
    return { wrap: wrap, input: input };
  }

  /* ------------------------------------------------------------------------
     CO2-JÄMFÖRELSE: välj två länder och se hur många gånger mer den ena
     släpper ut. Svaret skrivs som en mening, plus ett litet diagram.
     ------------------------------------------------------------------------ */
  function co2Ratio(box) {
    var d = DATA.co2PerCapita;
    var world = { id: "world", label: t("co2.world"), value: d.worldAverage,
                  one: t("co2.worldOne"), many: t("co2.worldMany") };
    var all = d.items.concat([world]);

    box.innerHTML = "";
    box.appendChild(Charts.el("p", "explore-intro", t("co2.intro")));

    var controls = Charts.el("div", "controls");
    var a = selectField(t("co2.compare"), all, "qatar");
    var b = selectField(t("co2.with"), all, "india");
    controls.appendChild(a.wrap);
    controls.appendChild(b.wrap);
    box.appendChild(controls);

    var sentence = Charts.el("p", "explore-result");
    sentence.setAttribute("aria-live", "polite"); // skärmläsare läser upp ändringar
    box.appendChild(sentence);
    var chart = Charts.el("div", "explore-chart");
    box.appendChild(chart);

    function find(id) { return all.filter(function (x) { return x.id === id; })[0]; }

    function update() {
      var A = find(a.input.value);
      var B = find(b.input.value);
      if (A.id === B.id) {
        sentence.textContent = t("co2.same");
      } else {
        // Det större värdet delat med det mindre ger "hur många gånger".
        var big = A.value >= B.value ? A : B;
        var small = big === A ? B : A;
        sentence.innerHTML = t("co2.sentence", { n: fmt(big.value / small.value, 1), many: small.many, one: big.one });
      }
      Charts.bars(chart, {
        items: [A, B].filter(function (x, i, arr) { return arr.indexOf(x) === i; }),
        unit: d.unit, decimals: 1, max: 42
      });
    }

    a.input.addEventListener("change", update);
    b.input.addEventListener("change", update);
    update();
    addSource(box, d.source);
  }

  /* ------------------------------------------------------------------------
     MAT: växla mellan utsläpp per kilo och per 100 gram protein.
     Poängen: rangordningen ändras nästan inte, kött är fortfarande högst.
     ------------------------------------------------------------------------ */
  function foodToggle(box) {
    // Bara livsmedel som har värden för båda måtten.
    var foods = DATA.food.items.filter(function (f) { return f.prot !== undefined; });

    box.innerHTML = "";
    box.appendChild(Charts.el("p", "explore-intro", t("food.intro")));

    var chart = Charts.el("div", "explore-chart");
    var note = Charts.el("p", "explore-result");
    note.setAttribute("aria-live", "polite");

    function draw(mode) {
      var key = mode === "prot" ? "prot" : "kg";
      Charts.bars(chart, {
        items: foods.map(function (f) { return { id: f.id, label: f.label, value: f[key] }; }),
        unit: "kg CO₂e", decimals: 1, sort: true, good: "peas"
      });
      note.innerHTML = mode === "prot"
        ? t("food.noteProt", { beef: fmt(49.9, 1), peas: fmt(0.4, 1) })
        : t("food.noteKg");
    }

    box.appendChild(toggleGroup(t("food.chooseMeasure"), [
      { id: "kg", label: t("food.perKg") },
      { id: "prot", label: t("food.perProt") }
    ], "kg", draw));
    box.appendChild(note);
    box.appendChild(chart);
    draw("kg");
    addSource(box, DATA.food.source);
  }

  /* ------------------------------------------------------------------------
     MÅLTIDSBYTE: hur mycket sparar man per år om man byter några
     köttmåltider i veckan? Antagande: 150 gram per portion.
     Resultatet översätts till sträcka med bensinbil, så det blir lättare
     att förstå. På svenska visas det i mil, på övriga språk i km.
     ------------------------------------------------------------------------ */
  function mealSwap(box) {
    var PORTION_KG = 0.15;  // 150 gram kött per måltid
    var WEEKS = 52;
    var foods = DATA.food.items;
    function food(id) { return foods.filter(function (f) { return f.id === id; })[0]; }
    var petrol = DATA.travel.items.filter(function (x) { return x.id === "petrol"; })[0].value; // g/km

    box.innerHTML = "";
    box.appendChild(Charts.el("p", "explore-intro", t("meal.intro")));

    var controls = Charts.el("div", "controls");
    var meals = rangeField(t("meal.perWeek"), 1, 7, 1, 2, function (v) { return t("meal.count", { n: v }); });
    var from = selectField(t("meal.from"), [food("beef"), food("lamb"), food("pork"), food("poultry")], "beef");
    var to = selectField(t("meal.to"), [food("poultry"), food("eggs"), food("tofu"), food("peas")], "tofu");
    controls.appendChild(meals.wrap);
    controls.appendChild(from.wrap);
    controls.appendChild(to.wrap);
    box.appendChild(controls);

    var result = Charts.el("p", "explore-result");
    result.setAttribute("aria-live", "polite");
    box.appendChild(result);

    function update() {
      var diff = food(from.input.value).kg - food(to.input.value).kg; // kg CO2e per kg mat
      var saved = Number(meals.input.value) * WEEKS * PORTION_KG * diff; // kg per år
      if (saved <= 0) {
        result.textContent = t("meal.none");
        return;
      }
      var km = saved * 1000 / petrol; // gram delat med gram per km ger km
      result.innerHTML = t("meal.result", {
        kg: fmt(Math.round(saved / 10) * 10, 0),
        km: fmt(Math.round(km / 10) * 10, 0),
        mil: fmt(Math.round(km / 10), 0) // 1 svensk mil = 10 km
      });
    }

    [meals.input, from.input, to.input].forEach(function (input) {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });
    update();
    addSource(box, DATA.food.source);
  }

  /* ------------------------------------------------------------------------
     RESEKALKYL: välj hur långt du ska resa och hur många som sitter i bilen.
     Staplarna visar totala utsläpp per person för hela resan.
     ------------------------------------------------------------------------ */
  function trip(box) {
    box.innerHTML = "";
    box.appendChild(Charts.el("p", "explore-intro", t("trip.intro")));

    var controls = Charts.el("div", "controls");
    var dist = rangeField(t("trip.distance"), 50, 2000, 50, 500, function (v) { return fmt(v, 0) + " km"; });
    var people = rangeField(t("trip.people"), 1, 4, 1, 1, function (v) {
      return t(v === 1 ? "trip.person1" : "trip.personN", { n: v });
    });
    controls.appendChild(dist.wrap);
    controls.appendChild(people.wrap);
    box.appendChild(controls);

    var chart = Charts.el("div", "explore-chart");
    box.appendChild(chart);

    function update() {
      var km = Number(dist.input.value);
      var n = Number(people.input.value);
      var items = DATA.travel.items.map(function (x) {
        // Bilens utsläpp delas på alla som åker med.
        var perKm = x.car ? x.value / n : x.value;
        var label = x.car && n > 1 ? x.label + " " + t("trip.carSuffix", { n: n }) : x.label;
        return { id: x.id, label: label, value: perKm * km / 1000 };
      });
      Charts.bars(chart, { items: items, unit: "kg", decimals: 0, sort: true, good: "rail" });
    }

    dist.input.addEventListener("input", update);
    people.input.addEventListener("input", update);
    update();
    addSource(box, DATA.travel.source);
  }

  /* ------------------------------------------------------------------------
     OM VÄRLDEN VORE 100 PERSONER: växla mellan dricksvatten och luft.
     ------------------------------------------------------------------------ */
  function world100(box) {
    var w = DATA.water;
    var air = DATA.air;
    var views = {
      w2015: { filled: w.safe2015, on: t("world.waterOn"), off: t("world.waterOff"), text: t("world.w2015Text"), source: w.source },
      w2024: { filled: w.safe2024, on: t("world.waterOn"), off: t("world.waterOff"), text: t("world.w2024Text"), source: w.source },
      air:   { filled: 100 - air.exceedShare, on: t("world.airOn"), off: t("world.airOff"), text: t("world.airText"), source: air.source }
    };

    box.innerHTML = "";
    box.appendChild(Charts.el("p", "explore-intro", t("world.intro")));

    var text = Charts.el("p", "explore-result");
    text.setAttribute("aria-live", "polite");
    var chart = Charts.el("div", "explore-chart");
    var sourceBox = Charts.el("div");

    function draw(id) {
      var v = views[id];
      Charts.dots(chart, { filled: v.filled, filledLabel: v.on, emptyLabel: v.off });
      text.textContent = v.text;
      sourceBox.innerHTML = "";
      addSource(sourceBox, v.source);
    }

    box.appendChild(toggleGroup(t("world.chooseView"), [
      { id: "w2015", label: t("world.w2015") },
      { id: "w2024", label: t("world.w2024") },
      { id: "air", label: t("world.air") }
    ], "w2024", draw));
    box.appendChild(text);
    box.appendChild(chart);
    box.appendChild(sourceBox);
    draw("w2024");
  }

  /* ------------------------------------------------------------------------
     RÖRLIGT BUBBELDIAGRAM: används efter spelfrågor om utveckling över tid.
     question.track anger vilka länder som följs från början.
     Kräver att js/data-tid.js och js/bubbles.js är laddade på sidan.
     ------------------------------------------------------------------------ */
  function bubbles(box, question) {
    if (typeof Bubbles === "undefined") return;
    Bubbles.create(box, { track: question && question.track });
  }

  /* Lägger till en källrad med länk under ett verktyg. */
  function addSource(box, key) {
    var s = DATA.sources[key];
    var p = Charts.el("p", "source");
    p.appendChild(document.createTextNode(t("source") + " "));
    var a = Charts.el("a", "", s.name);
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noopener";
    p.appendChild(a);
    box.appendChild(p);
  }

  return {
    co2Ratio: co2Ratio,
    foodToggle: foodToggle,
    mealSwap: mealSwap,
    trip: trip,
    world100: world100,
    bubbles: bubbles,
    addSource: addSource
  };
})();
