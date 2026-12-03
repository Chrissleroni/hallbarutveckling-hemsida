/* ==========================================================================
   explore.js – "Lek med datan"
   --------------------------------------------------------------------------
   Verktyg som visas efter en quizfråga (fältet "bubbles" i data.js) och
   hjälpfunktionen för källrader under diagram.

     Explore.bubbles(box, question) – rörligt bubbeldiagram (js/bubbles.js)
     Explore.addSource(box, key)    – "Källa: <länk>" för en källa i DATA.sources
   ========================================================================== */

var Explore = (function () {

  /* Rörligt bubbeldiagram efter en fråga. question.bubbles anger vilket
     diagram (set) och vilka länder som följs (track). Kräver att
     js/bubbles.js och rätt datafil är laddade på sidan. */
  function bubbles(box, question) {
    if (typeof Bubbles === "undefined" || !question || !question.bubbles) return;
    Bubbles.create(box, question.bubbles);
  }

  /* Lägger till en källrad med länk. Saknas källan händer inget. */
  function addSource(box, key) {
    var s = DATA.sources[key];
    if (!s) return;
    var p = Charts.el("p", "source");
    p.appendChild(document.createTextNode(I18N.t("source") + " "));
    var a = Charts.el("a", "", s.name);
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noopener";
    p.appendChild(a);
    box.appendChild(p);
  }

  return { bubbles: bubbles, addSource: addSource };
})();
