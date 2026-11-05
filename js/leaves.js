/* ==========================================================================
   leaves.js – löv på sidorna och introt genom en buske
   --------------------------------------------------------------------------
   1. INTRO (bara på startsidan, en gång per besök):
      Skärmen täcks av en tät buske av löv. Löven viker undan åt sidorna,
      som om man går rakt igenom busken, och sidan kommer fram bakom.
      Klicka eller tryck på en tangent för att hoppa över.
      Lägg till ?intro i adressen (index.html?intro) för att se det igen.

   2. LÖV PÅ SIDORNA (alla sidor):
      Stora löv sticker in från vänster och höger kant. När man scrollar
      prasslar de: varje löv är en liten "fjäder" som knuffas av
      scrollrörelsen, svänger förbi och stannar sakta igen.

   Allt är dekoration: löven är dolda för skärmläsare, går inte att klicka
   på och ligger bakom innehållet. Har användaren valt "minska rörelse"
   i sitt system visas löven stilla och introt hoppas över.
   ========================================================================== */

(function () {

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     LÖVFORMER
     Fyra olika löv som SVG-symboler. Alla pekar uppåt med fästet (skaftet)
     i punkten 0,0, så att de kan vridas runt just fästet.
     Färgen kommer från CSS (currentColor), så samma form kan bli olika gröna.
     ------------------------------------------------------------------------ */
  var SHAPES = {
    a: "M0 0 C -40 -40, -48 -130, 0 -200 C 48 -130, 40 -40, 0 0 Z",   // äggformat
    b: "M0 0 C -22 -50, -28 -140, 0 -200 C 28 -140, 22 -50, 0 0 Z",   // smalt
    c: "M0 0 C -58 -30, -62 -150, 0 -200 C 62 -150, 58 -30, 0 0 Z",   // brett
    d: "M0 0 C -32 -50, -56 -150, 12 -200 C 42 -140, 34 -50, 0 0 Z"    // böjt
  };
  // Den högra halvan av varje löv (för en ljusare sida som ger djup).
  var HALVES = {
    a: "M0 0 C 40 -40, 48 -130, 0 -200 Z",
    b: "M0 0 C 22 -50, 28 -140, 0 -200 Z",
    c: "M0 0 C 58 -30, 62 -150, 0 -200 Z",
    d: "M0 0 C 34 -50, 42 -140, 12 -200 Z"
  };

  function symbolMarkup(key) {
    var tip = key === "d" ? 12 : 0;
    return '<symbol id="leaf-' + key + '" viewBox="-64 -205 128 222" overflow="visible">' +
      '<path d="M0 16 L0 0" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>' +   // skaft
      '<path d="' + SHAPES[key] + '" fill="currentColor"/>' +                                   // bladet
      '<path d="' + HALVES[key] + '" fill="#fff" fill-opacity="0.07"/>' +                       // ljus halva
      '<path d="M0 0 Q ' + (tip / 2 + 3) + ' -100 ' + tip + ' -194" stroke="#EFE3D6" stroke-opacity="0.2" stroke-width="2.4" fill="none"/>' + // mittnerv
      // Sidonerver, några på varje sida.
      [-45, -85, -125, -160].map(function (y, i) {
        var len = [26, 30, 26, 16][i];
        return '<path d="M' + (tip * -y / 200) + ' ' + y + ' q ' + (len * 0.5) + ' -10 ' + len + ' -26" stroke="#EFE3D6" stroke-opacity="0.12" stroke-width="1.4" fill="none"/>' +
               '<path d="M' + (tip * -y / 200) + ' ' + y + ' q ' + (-len * 0.5) + ' -10 ' + (-len) + ' -26" stroke="#EFE3D6" stroke-opacity="0.1" stroke-width="1.4" fill="none"/>';
      }).join("") +
      '</symbol>';
  }

  // Lägg in symbolerna på sidan en gång.
  var sprite = document.createElement("div");
  sprite.setAttribute("aria-hidden", "true");
  sprite.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  sprite.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' +
    Object.keys(SHAPES).map(symbolMarkup).join("") + "</svg>";
  document.body.insertBefore(sprite, document.body.firstChild);

  // Gröna toner, från mörk (bakre lager) till ljusare (främre lager).
  var GREENS_BACK = ["#33442B", "#3B4F31", "#2F3F2A"];
  var GREENS_FRONT = ["#4E6B3D", "#5E7D46", "#6E8C4E", "#7FA35C"];

  /* Skapar ett löv-element. <use> får samma ruta som symbolens viewBox,
     annars ritas lövet förskjutet från sitt fäste. */
  function makeLeaf(shape, color) {
    var leaf = document.createElement("div");
    leaf.className = "leaf";
    leaf.style.color = color;
    leaf.innerHTML = '<svg viewBox="-64 -205 128 222" aria-hidden="true" focusable="false"><use href="#leaf-' + shape + '" x="-64" y="-205" width="128" height="222"/></svg>';
    return leaf;
  }

  /* Enkel slumpgenerator med fast startvärde, så att löven hamnar likadant
     varje gång sidan laddas (inte hoppar runt mellan sidbyten). */
  function seeded(seed) {
    return function () {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  }

  /* ------------------------------------------------------------------------
     LÖVEN PÅ SIDORNA
     Varje sida får en tät, buskig klunga i tre lager:
       back   – stora, mörka löv längst bak
       front  – mellanstora, ljusare löv
       filler – små löv som fyller ut mellanrummen längst fram
     Löven täcker ungefär 90 % av fönstrets höjd: de börjar strax under
     sidhuvudet (TOP) och blir tätare längre ned, som en buske som växer
     upp från marken.
     Positionen anges i procent av fönstrets höjd (y) och pixlar från
     kanten (x). Vinkel 90 = pekar rakt in mot mitten.
     ------------------------------------------------------------------------ */
  var TOP = 10;     // första lövet, procent ned från fönstrets överkant (löven täcker ca 90 %)
  var BOTTOM = 106; // sista lövet (lite under kanten, så busken fortsätter)

  var LAYERS = [
    // namn,    antal, bredd (min–max px), avstånd från kanten (min–max px)
    { name: "back",   count: 14, w: [150, 205], x: [-42, -12] },
    { name: "front",  count: 17, w: [110, 165], x: [-28, 4] },
    { name: "filler", count: 13, w: [64, 100],  x: [-8, 8] }
  ];

  /* ------------------------------------------------------------------------
     ÄNDRA ENSKILDA LÖV
     Här kan du ändra vinkel, storlek eller placering för enskilda löv.
     Öppna valfri sida med ?leafdebug i adressen (t.ex. klimat.html?leafdebug)
     så visas ett nummer på varje löv. Skriv sedan numret här.

       rot – vinkel i grader. Räknas alltid som på VÄNSTER sida:
             0 = rakt upp, 90 = rakt in mot mitten, 180 = rakt ned.
             Höger sida speglas automatiskt.
       w   – bredd i pixlar (lövets längd är ungefär 1,7 × bredden)
       y   – höjd i procent av fönstret, x – pixlar från kanten

     Exempel:
       left:  { 5: { rot: 90 }, 12: { rot: 160, w: 190 } },
       right: { 3: { rot: 30 } }
     ------------------------------------------------------------------------ */
  var OVERRIDES = {
    left:  {},
    right: {}
  };

  // Visa lövens nummer om adressen innehåller ?leafdebug.
  var DEBUG = /[?&]leafdebug\b/.test(location.search);

  /* Räknar fram lövens placering. Samma startvärde (seed) ger samma buske
     varje gång, så den ser likadan ut på alla sidor. */
  function createLayout(rand) {
    var rows = [];
    var shapes = ["a", "b", "c", "d"];
    LAYERS.forEach(function (layer) {
      for (var i = 0; i < layer.count; i++) {
        // Jämnt fördelat med lite slump. Upphöjt till 0.8 gör busken
        // tätare längre ned.
        var u = (i + 0.2 + rand() * 0.6) / layer.count;
        var y = TOP + (BOTTOM - TOP) * Math.pow(u, 0.8);
        // Vinkel för ALLA löv: 40 % pekar snett uppåt (25–70°), 20 % rakt in
        // (80–100°) och 40 % snett nedåt (110–160°). Ändra talen här för att
        // ändra hela buskens riktning. Enskilda löv ändras i OVERRIDES ovan.
        var pick = rand();
        var rot = pick < 0.4 ? 25 + rand() * 45 : pick < 0.6 ? 80 + rand() * 20 : 110 + rand() * 50;
        rows.push({
          y: y,
          x: layer.x[0] + rand() * (layer.x[1] - layer.x[0]),
          rot: rot,
          w: layer.w[0] + rand() * (layer.w[1] - layer.w[0]),
          shape: shapes[Math.floor(rand() * shapes.length)],
          layer: layer.name
        });
      }
    });
    return rows; // bakre lagret först, så att det hamnar bakom de andra
  }

  var leaves = []; // alla löv med fysik: { el, angle, vel, sens }

  function buildSide(side, seed) {
    var rand = seeded(seed);
    var wrap = document.createElement("div");
    wrap.className = "leaf-side leaf-" + side;
    wrap.setAttribute("aria-hidden", "true");

    createLayout(rand).forEach(function (row, index) {
      // Egna ändringar för just det här lövet (se OVERRIDES ovan).
      var custom = OVERRIDES[side][index];
      if (custom) {
        for (var key in custom) row[key] = custom[key];
      }
      var layer = row.layer;
      var palette = layer === "back" ? GREENS_BACK : GREENS_FRONT;
      var leaf = makeLeaf(row.shape, palette[Math.floor(rand() * palette.length)]);
      leaf.classList.add("is-" + layer);
      // Höger sida speglas: vinkeln blir negativ och x räknas från högerkanten.
      leaf.style.setProperty("--y", row.y.toFixed(1) + "%");
      leaf.style.setProperty("--x", (side === "left" ? row.x : -row.x).toFixed(1) + "px");
      leaf.style.setProperty("--rot", (side === "left" ? row.rot : -row.rot).toFixed(1));
      leaf.style.setProperty("--w", row.w.toFixed(1));
      leaf.style.setProperty("--delay", (rand() * -6).toFixed(2) + "s"); // olika takt i vinden
      wrap.appendChild(leaf);
      leaves.push({
        el: leaf,
        side: side,
        index: index,
        angle: 0,
        vel: 0,
        // Hur känsligt lövet är: små löv och främre lagret rör sig mer.
        sens: (layer === "filler" ? 1.4 : layer === "front" ? 1.1 : 0.7) * (0.7 + rand() * 0.6) * (rand() > 0.5 ? 1 : -1)
      });
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  var left = buildSide("left", 7);
  var right = buildSide("right", 19);

  /* Lövens storlek anpassas efter hur mycket tom marginal det finns bredvid
     innehållet (som är högst 76rem brett). Breda skärmar får stora löv,
     smala skärmar mindre löv som bara sticker in vid kanten. */
  function sizeLeaves() {
    var content = 76 * 16;                                  // 76rem i pixlar
    var margin = Math.max(0, (window.innerWidth - content) / 2) + 32;
    var k = Math.max(0.45, Math.min(1.35, margin / 158));
    left.style.setProperty("--k", k.toFixed(2));
    right.style.setProperty("--k", k.toFixed(2));
  }
  sizeLeaves();
  window.addEventListener("resize", sizeLeaves);

  /* Felsökningsläge (?leafdebug): ett nummer mitt på varje löv, i ett eget
     lager överst så att inget nummer döljs bakom andra löv. Numret är det
     som skrivs i OVERRIDES. Vänster sida har orange nummer, höger sida ljusa. */
  if (DEBUG) {
    var debugLayer = document.createElement("div");
    debugLayer.className = "leaf-debug";
    debugLayer.setAttribute("aria-hidden", "true");
    document.body.appendChild(debugLayer);

    var placeLabels = function () {
      debugLayer.innerHTML = "";
      leaves.forEach(function (l) {
        var r = l.el.getBoundingClientRect();
        var tag = document.createElement("span");
        tag.className = "leaf-num leaf-num-" + l.side;
        tag.textContent = l.index;
        tag.style.left = (r.left + r.width / 2) + "px";
        tag.style.top = (r.top + r.height / 2) + "px";
        debugLayer.appendChild(tag);
      });
    };
    setTimeout(placeLabels, 50);
    window.addEventListener("resize", function () { setTimeout(placeLabels, 50); });
  }

  /* ------------------------------------------------------------------------
     PRASSEL VID SCROLL
     Varje löv har en vinkel och en hastighet. Scrollen ger en knuff
     (impuls). En fjäder drar tillbaka lövet till viloläget och dämpningen
     gör att svängningen avtar. Loopen körs bara medan något rör sig.
     ------------------------------------------------------------------------ */
  var STIFFNESS = 0.06;  // hur hårt fjädern drar tillbaka
  var DAMPING = 0.12;    // hur snabbt svängningen avtar
  var MAX_ANGLE = 7;     // största utslag i grader, så att det förblir ett prassel
  var MAX_SPEED = 1.2;   // största vinkelhastighet per bildruta
  var running = false;
  var lastScroll = window.scrollY;
  var drift = 0, driftVel = 0; // hela lövlagret följer med lite i scrollen

  function step() {
    var moving = false;
    leaves.forEach(function (l) {
      l.vel += -STIFFNESS * l.angle - DAMPING * l.vel;
      l.vel = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, l.vel));
      l.angle += l.vel;
      // Mjukt tak: når lövet ytterläget studsar det tillbaka lite.
      if (Math.abs(l.angle) > MAX_ANGLE) {
        l.angle = Math.sign(l.angle) * MAX_ANGLE;
        l.vel *= -0.3;
      }
      if (Math.abs(l.angle) > 0.02 || Math.abs(l.vel) > 0.02) moving = true;
      l.el.style.setProperty("--sway", l.angle.toFixed(2));
    });
    driftVel += -0.05 * drift - 0.2 * driftVel;
    drift += driftVel;
    if (Math.abs(drift) > 0.05) moving = true;
    left.style.setProperty("--drift", drift.toFixed(1) + "px");
    right.style.setProperty("--drift", drift.toFixed(1) + "px");

    if (moving) requestAnimationFrame(step);
    else running = false;
  }

  function onScroll() {
    var y = window.scrollY;
    var delta = Math.max(-80, Math.min(80, y - lastScroll)); // begränsa stora hopp
    lastScroll = y;
    // Knuffen läggs på hastigheten men begränsas, så att många snabba
    // scrollhändelser i rad inte bygger upp ett för stort utslag.
    leaves.forEach(function (l) {
      l.vel = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, l.vel + delta * 0.02 * l.sens));
    });
    driftVel = Math.max(-3, Math.min(3, driftVel - delta * 0.03));
    if (!running) { running = true; requestAnimationFrame(step); }
  }

  if (!reduceMotion) {
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------------
     INTRO GENOM BUSKEN
     ------------------------------------------------------------------------ */
  function shouldPlayIntro() {
    if (!document.querySelector(".hero")) return false;       // bara startsidan
    if (/[?&]intro\b/.test(location.search)) return true;      // tvinga fram med ?intro
    if (reduceMotion) return false;
    try {
      if (sessionStorage.getItem("hallbartlage-intro")) return false;
      sessionStorage.setItem("hallbartlage-intro", "1");
    } catch (e) { /* utan lagring visas introt varje gång */ }
    return true;
  }

  function playIntro() {
    var root = document.documentElement;
    root.classList.add("intro-running");

    var bush = document.createElement("div");
    bush.className = "bush-intro";
    bush.setAttribute("aria-hidden", "true");
    var rand = seeded(42);
    var shapes = ["a", "b", "c", "d"];
    var colors = GREENS_BACK.concat(GREENS_FRONT);
    var bushLeaves = [];

    // Ett glest rutnät med slumpmässig förskjutning ger en tät, naturlig buske.
    var cols = 7, rows = 6;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        for (var k = 0; k < 2; k++) {
          var x = (c + 0.5 + (rand() - 0.5) * 0.9) / cols * 100;  // % av bredden
          var y = (r + 0.5 + (rand() - 0.5) * 0.9) / rows * 100;  // % av höjden
          var leaf = makeLeaf(shapes[Math.floor(rand() * 4)], colors[Math.floor(rand() * colors.length)]);
          leaf.classList.add("bush-leaf");
          var dx = x - 50, dy = y - 50;
          var dist = Math.sqrt(dx * dx + dy * dy);
          leaf.style.left = x + "%";
          leaf.style.top = y + "%";
          leaf.style.setProperty("--w", (18 + rand() * 16).toFixed(1));        // vmin
          leaf.style.setProperty("--rot", Math.round(rand() * 360));
          // Vart lövet flyger: bort från mitten, mest åt sidan.
          leaf.style.setProperty("--dx", (Math.sign(dx || 1) * (55 + rand() * 40) + dx * 0.6).toFixed(1) + "vw");
          leaf.style.setProperty("--dy", (dy * 0.5 + (rand() - 0.5) * 20).toFixed(1) + "vh");
          leaf.style.setProperty("--rot2", Math.round(rand() * 360 + (dx < 0 ? -90 : 90)));
          // Löven i mitten viker undan först, som när man trycker sig igenom.
          leaf.style.setProperty("--delay", (dist / 70 * 0.45 + rand() * 0.12).toFixed(2) + "s");
          bush.appendChild(leaf);
          bushLeaves.push(leaf);
        }
      }
    }
    // Ljuset i mitten som syns när löven öppnar sig.
    var glow = document.createElement("div");
    glow.className = "bush-glow";
    bush.insertBefore(glow, bush.firstChild);
    document.body.appendChild(bush);
    // Busken täcker nu skärmen, så sidan bakom kan visas (se skriptet i <head>).
    root.classList.remove("intro-pending");

    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      bush.remove();
      root.classList.remove("intro-running");
      root.classList.add("intro-done");
      document.removeEventListener("keydown", skip);
    }
    function skip() {
      bush.classList.add("is-skipping");
      setTimeout(finish, 250);
    }

    // En kort paus med busken stilla, sedan delar den sig.
    setTimeout(function () { bush.classList.add("is-parting"); }, 450);
    setTimeout(function () { root.classList.add("intro-reveal"); }, 900);
    setTimeout(finish, 2600);
    bush.addEventListener("click", skip);
    document.addEventListener("keydown", skip);
  }

  if (shouldPlayIntro()) {
    playIntro();
  } else {
    document.documentElement.classList.remove("intro-pending");
    document.documentElement.classList.add("intro-done");
  }
})();
