/* ==========================================================================
   leaves.js – löv på sidorna och introt genom en buske
   --------------------------------------------------------------------------
   Löven är fem tecknade SVG-filer i img/leaves/:
     monstera.svg, banan.svg, ormbunke.svg, eukalyptus.svg, hjarta.svg
   Alla pekar uppåt med fästet (skaftets ände) mitt i nederkanten.

   1. LÖV PÅ SIDORNA (alla sidor)
      Placeras enligt listan PLACERING nedan. Höger sida är en spegelbild
      av vänster, med lite förskjutning så att de inte ser identiska ut.
      När man scrollar lutar löven mjukt med rörelsen och svänger tillbaka
      när man slutar. De rör sig också svagt i en bris.

   2. INTRO GENOM BUSKEN (bara startsidan)
      Busken finns redan i index.html, och ett litet skript direkt efter den
      bestämmer om introt ska visas. Här sköts själva animationen.

   Löven är bara dekoration: de är dolda för skärmläsare, går inte att
   klicka på och ligger bakom innehållet. Med "minska rörelse" påslaget
   i systemet står de stilla och introt hoppas över.
   ========================================================================== */

(function () {

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LEAF_PATH = "img/leaves/";

  /* ------------------------------------------------------------------------
     PLACERING – vänster sida. Ändra här för att flytta, vrida eller byta löv.
       fil   – vilken lövsort (filnamn utan .svg)
       y     – höjd, procent av fönstrets höjd (0 = överkant, 100 = nederkant)
       x     – pixlar från kanten (negativt = delvis utanför skärmen)
       vinkel– grader: 0 = rakt upp, 90 = rakt in mot mitten, 180 = rakt ned
       längd – lövets längd i pixlar (på en bred skärm)
       lager – "bak" (mörkare, längst bak), "mitt" eller "fram"
     Visa numren på skärmen genom att öppna en sida med ?leafdebug
     (t.ex. klimat.html?leafdebug). Numret är radens plats i listan.
     ------------------------------------------------------------------------ */
  var PLACERING = [
    // Bakre lagret: stora blad som bildar buskens stomme.
    { fil: "banan",      y: 12,  x: -34, vinkel: 38,  längd: 400, lager: "bak" },
    { fil: "monstera",   y: 30,  x: -70, vinkel: 78,  längd: 340, lager: "bak" },
    { fil: "banan",      y: 50,  x: -44, vinkel: 116, längd: 420, lager: "bak" },
    { fil: "monstera",   y: 70,  x: -64, vinkel: 58,  längd: 350, lager: "bak" },
    { fil: "banan",      y: 92,  x: -36, vinkel: 138, längd: 400, lager: "bak" },
    { fil: "hjarta",     y: 104, x: -40, vinkel: 70,  längd: 300, lager: "bak" },
    // Mittenlagret: blandade blad som fyller ut.
    { fil: "ormbunke",   y: 15,  x: -12, vinkel: 62,  längd: 310, lager: "mitt" },
    { fil: "hjarta",     y: 25,  x: -24, vinkel: 102, längd: 240, lager: "mitt" },
    { fil: "eukalyptus", y: 36,  x: -6,  vinkel: 46,  längd: 280, lager: "mitt" },
    { fil: "ormbunke",   y: 45,  x: -18, vinkel: 122, längd: 330, lager: "mitt" },
    { fil: "hjarta",     y: 56,  x: -26, vinkel: 72,  längd: 260, lager: "mitt" },
    { fil: "eukalyptus", y: 64,  x: -10, vinkel: 134, längd: 270, lager: "mitt" },
    { fil: "ormbunke",   y: 78,  x: -20, vinkel: 52,   längd: 340, lager: "mitt" },
    { fil: "hjarta",     y: 88,  x: -16, vinkel: 112, längd: 250, lager: "mitt" },
    // Främre lagret: mindre löv närmast.
    { fil: "eukalyptus", y: 21,  x: 0,   vinkel: 84,  längd: 190, lager: "fram" },
    { fil: "hjarta",     y: 41,  x: -12, vinkel: 34,  längd: 170, lager: "fram" },
    { fil: "ormbunke",   y: 60,  x: -2,  vinkel: 96,  längd: 220, lager: "fram" },
    { fil: "monstera",   y: 83,  x: -22, vinkel: 86,  längd: 210, lager: "fram" },
    { fil: "eukalyptus", y: 99,  x: 0,   vinkel: 42,  längd: 230, lager: "fram" }
  ];

  /* Höger sida: samma placering speglad, men med andra lövsorter på några
     platser och lite annan höjd, så att sidorna inte blir identiska. */
  var BYTE_HOGER = { ormbunke: "eukalyptus", eukalyptus: "ormbunke", hjarta: "hjarta", banan: "banan", monstera: "monstera" };
  var HOGER_FORSKJUTNING = 4; // procent nedåt

  // Hur stort lövets egen bild är (bredd / höjd), för att räkna ut bredden.
  var PROPORTION = { monstera: 220 / 320, banan: 130 / 380, ormbunke: 180 / 340, eukalyptus: 190 / 330, hjarta: 210 / 300 };

  var DEBUG = /[?&]leafdebug\b/.test(location.search);
  var leaves = []; // { el, base, sens, angle, vel }
  if (DEBUG) root.classList.add("leaf-debug-on");

  /* Bygger lövet: en ruta (div) med fästet i punkten (x, y), som vrids
     runt fästet. Själva bilden ligger inuti och står för brisen. */
  function makeLeaf(spec, side, index) {
    var leaf = document.createElement("div");
    leaf.className = "leaf is-" + spec.lager;
    var img = document.createElement("img");
    img.src = LEAF_PATH + spec.fil + ".svg";
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    // Olika takt och fas i brisen, så att löven inte rör sig i takt.
    img.style.animationDuration = (5 + (index * 37 % 30) / 10) + "s";
    img.style.animationDelay = (-(index * 53 % 60) / 10) + "s";
    leaf.appendChild(img);

    var angle = side === "left" ? spec.vinkel : -spec.vinkel;
    leaf.style.top = spec.y + "%";
    leaf.style.setProperty(side === "left" ? "left" : "right", spec.x + "px");
    leaf.style.setProperty("--len", spec.längd);
    leaf.style.setProperty("--ratio", PROPORTION[spec.fil]);

    var item = {
      el: leaf,
      base: angle,
      // Känslighet: främre löv rör sig mer. Varannan åt varsitt håll.
      sens: (spec.lager === "fram" ? 1.2 : spec.lager === "mitt" ? 1 : 0.6) * (index % 2 ? 1 : -1),
      angle: 0,
      vel: 0
    };
    applyTransform(item);

    if (DEBUG) {
      var tag = document.createElement("span");
      tag.className = "leaf-num leaf-num-" + side;
      tag.textContent = index;
      leaf.appendChild(tag);
    }
    return item;
  }

  function applyTransform(item) {
    item.el.style.transform = "translate(-50%, -100%) rotate(" + (item.base + item.angle).toFixed(2) + "deg)";
  }

  function buildSide(side) {
    var wrap = document.createElement("div");
    wrap.className = "leaf-side leaf-" + side;
    wrap.setAttribute("aria-hidden", "true");
    PLACERING.forEach(function (spec, index) {
      var s = spec;
      if (side === "right") {
        s = {
          fil: BYTE_HOGER[spec.fil], x: spec.x, vinkel: spec.vinkel, längd: spec.längd, lager: spec.lager,
          y: spec.y + HOGER_FORSKJUTNING
        };
      }
      var item = makeLeaf(s, side, index);
      wrap.appendChild(item.el);
      leaves.push(item);
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  var left = buildSide("left");
  var right = buildSide("right");

  /* Storleken anpassas efter den tomma marginalen bredvid innehållet
     (som är högst 76rem brett): stora löv på breda skärmar, mindre på smala. */
  function sizeLeaves() {
    var margin = Math.max(0, (window.innerWidth - 76 * 16) / 2) + 32;
    var k = Math.max(0.34, Math.min(1.3, margin / 190));
    left.style.setProperty("--k", k.toFixed(2));
    right.style.setProperty("--k", k.toFixed(2));
  }
  sizeLeaves();
  window.addEventListener("resize", sizeLeaves);

  /* ------------------------------------------------------------------------
     RÖRELSE VID SCROLL
     Varje bildruta mäts hur långt sidan har scrollats sedan förra rutan.
     Det jämnas ut (så att många små scrollhändelser från en styrplatta
     inte ger darrningar) och blir en "mållutning" för löven. En mjuk fjäder
     drar varje löv mot sin mållutning. När man slutar scrolla blir målet 0
     och löven svänger tillbaka med en liten översväng.
     ------------------------------------------------------------------------ */
  var MAX_LEAN = 6;     // största lutning i grader
  var SPRING = 0.035;   // hur snabbt lövet dras mot målet
  var DAMPING = 0.16;   // hur snabbt svängningen avtar
  var lastY = window.scrollY;
  var speed = 0;        // utjämnad scrollhastighet, pixlar per bildruta
  var running = false;

  function frame() {
    var y = window.scrollY;
    var raw = y - lastY;
    lastY = y;
    speed += (raw - speed) * 0.12; // utjämning

    // tanh ger en mjuk övre gräns: snabb scroll -> nära MAX_LEAN, aldrig mer.
    var lean = MAX_LEAN * Math.tanh(speed / 25);
    var moving = Math.abs(speed) > 0.02;

    leaves.forEach(function (l) {
      var target = lean * l.sens;
      l.vel += (target - l.angle) * SPRING - l.vel * DAMPING;
      l.angle += l.vel;
      if (Math.abs(l.angle) > 0.01 || Math.abs(l.vel) > 0.01) moving = true;
      applyTransform(l);
    });

    if (moving) {
      requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  if (!reduceMotion) {
    window.addEventListener("scroll", function () {
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     INTERNA LÄNKAR
     Introt ska visas när man öppnar eller laddar om startsidan, men inte
     när man går tillbaka till den via menyn. Därför sätts en flagga när
     man klickar på en länk inom webbplatsen. Skriptet i index.html läser
     och tar bort flaggan. På övriga sidor tas den bort direkt.
     ------------------------------------------------------------------------ */
  if (!document.getElementById("bush")) {
    try { sessionStorage.removeItem("hallbartlage-internal"); } catch (e) { /* gör inget */ }
  }
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a[href]") : null;
    if (link && /\.html/.test(link.getAttribute("href")) && !/^[a-z]+:/i.test(link.getAttribute("href"))) {
      try { sessionStorage.setItem("hallbartlage-internal", "1"); } catch (err) { /* gör inget */ }
    }
  });

  /* ------------------------------------------------------------------------
     INTRO GENOM BUSKEN
     Skriptet i index.html har redan satt klassen intro-running om introt
     ska visas. Tidslinje:
       0,0 s  busken täcker allt och darrar lite
       0,5 s  löven viker undan från mitten och ut åt sidorna
       0,9 s  rubriken börjar synas
       3,1 s  busken tas bort (alla löv har tonat ut), sidlöven glider in
     Klick eller tangent hoppar över.
     ------------------------------------------------------------------------ */
  var bush = document.getElementById("bush");
  if (bush && root.classList.contains("intro-running")) {
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      if (bush.parentNode) bush.parentNode.removeChild(bush);
      root.classList.remove("intro-running");
      root.classList.add("intro-reveal");
      document.removeEventListener("keydown", skip);
    };
    var skip = function () {
      bush.classList.add("is-skipping");
      root.classList.add("intro-reveal");
      setTimeout(finish, 280);
    };
    setTimeout(function () { bush.classList.add("is-parting"); }, 500);
    setTimeout(function () { root.classList.add("intro-reveal"); }, 900);
    // Sidlöven får börja glida in medan de sista buskbladen tonar ut.
    setTimeout(function () { root.classList.add("intro-sides"); }, 2000);
    setTimeout(finish, 3100); // när det sista lövet har tonat ut helt
    bush.addEventListener("click", skip);
    document.addEventListener("keydown", skip);
  }
})();
