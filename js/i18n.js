/* ==========================================================================
   i18n.js – språkstöd (svenska, engelska, spanska)
   --------------------------------------------------------------------------
   "i18n" är en vanlig förkortning av "internationalization"
   (i + 18 bokstäver + n).

   Så fungerar det:
     1. Språket väljs i den här ordningen:
          a) ?lang=en i adressen (följer med när man klickar på länkar)
          b) det språk användaren valt tidigare (sparat i localStorage)
          c) annars svenska
     2. Texterna finns i js/lang/sv.js, en.js och es.js. Varje text har en
        nyckel, t.ex. "game.start" -> "Starta spelet" / "Start the game".
     3. I HTML märks element som ska översättas med data-i18n="nyckel".
        Svenskan står direkt i HTML-filen, så sidan fungerar även utan
        JavaScript. Engelska och spanska läggs in av I18N.apply().
     4. När man byter språk laddas sidan om med ?lang=xx i adressen.
        Då ritas även diagram och spel om på det nya språket.

   Varför både localStorage OCH ?lang= i adressen?
   Vissa webbläsare tillåter inte localStorage för filer som öppnas direkt
   från datorn (file://). Parametern i adressen fungerar alltid.
   ========================================================================== */

var I18N = (function () {

  /* Tillgängliga språk. locale används för att formatera tal rätt:
     svenska och spanska skriver 4,7 – engelska skriver 4.7. */
  var LANGS = {
    sv: { name: "Svenska", locale: "sv-SE" },
    en: { name: "English", locale: "en-GB" },
    es: { name: "Español", locale: "es-ES" }
  };
  var DEFAULT = "sv";
  var STORAGE_KEY = "hallbartlage-lang";

  // Alla översättningar, fylls på av js/lang/*.js via I18N.add().
  var dict = { sv: {}, en: {}, es: {} };

  /* Läser ?lang=xx ur adressen, om den finns. */
  function langFromUrl() {
    var match = /[?&]lang=(sv|en|es)\b/.exec(location.search);
    return match ? match[1] : null;
  }

  /* Bestämmer vilket språk sidan ska visas på. */
  function detect() {
    var fromUrl = langFromUrl();
    if (fromUrl) return fromUrl;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (LANGS[saved]) return saved;
    } catch (e) { /* lagring avstängd, gör inget */ }
    return DEFAULT;
  }

  var lang = detect();

  /* Lägger till översättningar för ett språk. */
  function add(code, entries) {
    for (var key in entries) {
      if (entries.hasOwnProperty(key)) dict[code][key] = entries[key];
    }
  }

  /* Hämtar en text. vars ersätter platshållare, t.ex.
     t("game.question", { n: 3, total: 12 }) -> "Fråga 3 av 12".
     Saknas texten på valt språk används svenskan. */
  function t(key, vars) {
    var text = dict[lang][key];
    if (text === undefined) text = dict.sv[key];
    if (text === undefined) return key; // gör fel lätta att upptäcka
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, function (all, name) {
        return vars[name] !== undefined ? vars[name] : all;
      });
    }
    return text;
  }

  /* Är värdet ett översättningsobjekt, t.ex. { sv: "Kina", en: "China", es: "China" }? */
  function isTranslation(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (typeof value.sv !== "string") return false;
    for (var k in value) {
      if (value.hasOwnProperty(k) && !LANGS[k]) return false;
    }
    return true;
  }

  /* Går igenom ett objekt (t.ex. DATA) och byter varje översättningsobjekt
     mot texten på det valda språket. Efter det kan resten av koden
     använda vanliga textsträngar. */
  function localize(obj) {
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) {
        obj[i] = isTranslation(obj[i]) ? (obj[i][lang] || obj[i].sv) : localize(obj[i]);
      }
    } else if (obj && typeof obj === "object") {
      for (var key in obj) {
        if (!obj.hasOwnProperty(key) || typeof obj[key] === "function") continue;
        obj[key] = isTranslation(obj[key]) ? (obj[key][lang] || obj[key].sv) : localize(obj[key]);
      }
    }
    return obj;
  }

  /* Lägger till ?lang=xx på en intern länk, t.ex. "spel.html#mat"
     -> "spel.html?lang=en#mat". Svenska behöver ingen parameter. */
  function href(url) {
    if (lang === DEFAULT || /^[a-z]+:/i.test(url) || url.charAt(0) === "#") return url;
    var hashIndex = url.indexOf("#");
    var hash = hashIndex >= 0 ? url.slice(hashIndex) : "";
    var base = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
    base = base.replace(/[?&]lang=\w+/, "");
    return base + (base.indexOf("?") >= 0 ? "&" : "?") + "lang=" + lang + hash;
  }

  /* Översätter allt märkt innehåll på sidan och kopplar språkväljaren. */
  function apply() {
    document.documentElement.lang = lang;

    // Text och HTML inuti element.
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var text = dict[lang][key];
      if (text === undefined) return; // behåll svenskan som står i HTML
      if (el.tagName === "TITLE") el.textContent = text;
      else el.innerHTML = text;
    });

    // Attribut: bildtexter (alt), etiketter för skärmläsare och metabeskrivning.
    [["data-i18n-alt", "alt"], ["data-i18n-aria", "aria-label"], ["data-i18n-content", "content"]].forEach(function (pair) {
      document.querySelectorAll("[" + pair[0] + "]").forEach(function (el) {
        var text = dict[lang][el.getAttribute(pair[0])];
        if (text !== undefined) el.setAttribute(pair[1], text);
      });
    });

    // Interna länkar behåller språket.
    document.querySelectorAll("a[href]").forEach(function (a) {
      var url = a.getAttribute("href");
      if (/\.html/.test(url)) a.setAttribute("href", href(url));
    });

    // Språkväljaren i sidhuvudet.
    document.querySelectorAll(".lang-switch [data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
      btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang")); });
    });
  }

  /* Byter språk: sparar valet och laddar om sidan med ?lang=xx. */
  function setLang(code) {
    if (!LANGS[code] || code === lang) return;
    try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* gör inget */ }

    var search = location.search.replace(/[?&]lang=\w+/, "").replace(/^&/, "?");
    if (code !== DEFAULT) search += (search ? "&" : "?") + "lang=" + code;
    location.href = location.pathname + search + location.hash;
  }

  return {
    lang: function () { return lang; },
    locale: function () { return LANGS[lang].locale; },
    add: add,
    t: t,
    localize: localize,
    href: href,
    apply: apply,
    setLang: setLang
  };
})();
