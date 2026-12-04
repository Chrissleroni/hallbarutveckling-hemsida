/* ==========================================================================
   js/texter.js – fasta texter som JavaScript använder
   --------------------------------------------------------------------------
   Texter för diagram, quiz och bubbeldiagram. Varje rad är  "nyckel": "text".
   Platshållare inom klammerparenteser, t.ex. {n}, fylls i av koden.
   Texter med HTML (t.ex. <strong>) visas som formaterad text.
   ========================================================================== */

var TEXT = (function () {

  var dict = {
  "chart.yourOrder": "Din ordning",
  "chart.trueOrder": "Rätt ordning",
  "chart.diff0": "Rätt plats",
  "chart.diff1": "Ett steg fel",
  "chart.diff2": "Två steg eller mer",
  "chart.you": "Du",
  "chart.answer": "Svar",
  "chart.dotsAria": "{on} av 100 {onLabel}, {off} av 100 {offLabel}",
  "source": "Källa:",
  "explore.title": "Lek med datan",
  "unit.bt": "miljarder ton",
  "unit.million": "miljoner",
  "tr.goalLabel": "Mål 2030: −70 %",
  "tr.leftLabel": "kvar att minska",
  "aria.turnout": "Linjediagram: valdeltagande i riksdagsval 1976–2026, från 91,8 till 84,9 procent.",
  "aria.police": "Linjediagram: förtroende för polisen 2017–2026, från 42 till 65 procent.",
  "bub.regions": "Världsdelar",
  "bub.r.af": "Afrika",
  "bub.r.am": "Amerika",
  "bub.r.as": "Asien",
  "bub.r.eu": "Europa",
  "bub.r.oc": "Oceanien",
  "bub.follow": "Följ ett land",
  "bub.unfollow": "Sluta följa {name}",
  "bub.hint": "Klicka på en bubbla för att följa landet.",
  "bub.year": "År",
  "bub.years": "år",
  "bub.play": "Spela upp",
  "bub.pause": "Pausa",
  "bub.million": "miljoner",
  "bub.tip.pop": "Befolkning",
  "bub.ax.gdp": "BNP per person (köpkraftsjusterad)",
  "bub.tip.gdp": "BNP per person",
  "bub.ax.co2": "Ton CO₂ per person",
  "bub.tip.co2": "CO₂ per person",
  "bub.ax.lex": "Förväntad livslängd, år",
  "bub.tip.lex": "Förväntad livslängd",
  "bub.ax.gini": "Ojämlikhet (Gini, 0–100)",
  "bub.tip.gini": "Gini-koefficient",
  "bub.ax.internet": "Andel som använder internet, %",
  "bub.tip.internet": "Använder internet",
  "bub.ax.murder": "Mord per 100 000 invånare",
  "bub.tip.murder": "Mord per 100 000",
  "bub.aria.co2": "Rörligt bubbeldiagram: BNP per person och koldioxidutsläpp per person, 1990–2022. Bubblans storlek visar befolkningen.",
  "bub.aria.lex": "Rörligt bubbeldiagram: BNP per person och förväntad livslängd, 1800–2025. Bubblans storlek visar befolkningen.",
  "bub.aria.gini": "Rörligt bubbeldiagram: BNP per person och ojämlikhet (Gini), 1990–2025.",
  "bub.aria.internet": "Rörligt bubbeldiagram: BNP per person och andel som använder internet, 1990–2024.",
  "bub.aria.murder": "Rörligt bubbeldiagram: ojämlikhet (Gini) och mord per 100 000 invånare, 1990–2023.",
  "bub.note.co2": "Bubblans storlek visar befolkningen. Länder som släpper ut mer än 30 ton per person ritas vid överkanten med streckad kant. BNP i internationella dollar, 2011 års priser.",
  "bub.note.lex": "Bubblans storlek visar befolkningen. BNP i internationella dollar, 2021 års priser. Tidiga år bygger delvis på Gapminders uppskattningar.",
  "bub.note.gini": "Gini 0 betyder att alla har lika stor inkomst, 100 att en person har allt. Bubblans storlek visar befolkningen. BNP i internationella dollar, 2021 års priser.",
  "bub.note.internet": "Bubblans storlek visar befolkningen. Luckor mellan två kända år är ifyllda med en rak linje. BNP i internationella dollar, 2021 års priser.",
  "bub.note.murder": "Bubblans storlek visar befolkningen. Länder med fler än 60 mord per 100 000 invånare ritas vid överkanten med streckad kant.",
  "game.title": "Hur väl känner du <span class=\"accent\">världen?</span>",
  "game.lead": "Välj rätt svar eller sortera i rätt ordning. Efter varje fråga ser du om du hade rätt, en förklaring och siffrorna bakom.",
  "game.chooseArea": "Välj område",
  "game.allAreas": "Alla områden",
  "game.questionCount": "{n} frågor",
  "game.start": "Starta quizen",
  "game.best": "Ditt bästa resultat här: {best} av {max} rätt.",
  "game.progress": "Fråga {n} av {total}",
  "game.correctSoFar": "{n} rätt",
  "game.submit": "Svara",
  "game.moveUp": "Flytta {item} upp",
  "game.moveDown": "Flytta {item} ned",
  "game.options": "Svarsalternativ",
  "game.chooseError": "Välj ett alternativ för att svara.",
  "game.next": "Nästa fråga",
  "game.seeResult": "Se resultatet",
  "game.correctAnswer": "Rätt svar",
  "game.yourAnswer": "Ditt svar",
  "fb.right": "Rätt!",
  "fb.wrong": "Fel",
  "fb.rankPoints": "Du fick {p} av 100 poäng för ordningen.",
  "fb.readMore": "Läs mer",
  "fb.onPage": "Avsnittet om detta på sidan {area}",
  "verdict.great": "Nästan helt rätt!",
  "verdict.close": "Nära!",
  "verdict.partly": "Delvis rätt.",
  "verdict.miss": "Inte den här gången, men nu vet du.",
  "results.of": "av {max} rätt",
  "results.points": "Poäng: {p} av {max}. Rangordningar ger delpoäng.",
  "results.record": "Nytt rekord!",
  "results.perArea": "Så gick det per område",
  "results.perAreaHint": "Andel rätt svar per område.",
  "results.areaRight": "{n} av {total} rätt",
  "results.caption": "Orange stapel: området där du har mest att upptäcka.",
  "results.readMore": "Läs mer om",
  "results.again": "Spela igen",
  "results.otherArea": "Välj ett annat område",
  "results.text85": "Imponerande. Du har god koll på hållbar utveckling.",
  "results.text60": "Bra jobbat. Du har koll på det mesta, och lärde dig säkert något nytt.",
  "results.text35": "Helt okej. Många av siffrorna överraskar de flesta.",
  "results.text0": "Världen ser ofta annorlunda ut än man tror. Läs om områdena och försök igen."
};

  /* Hämtar en text. vars ersätter platshållare, t.ex.
     t("game.question", { n: 3, total: 12 }) -> "Fråga 3 av 12". */
  function t(key, vars) {
    var text = dict[key];
    if (text === undefined) return key; // gör fel lätta att upptäcka
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, function (all, name) {
        return vars[name] !== undefined ? vars[name] : all;
      });
    }
    return text;
  }

  return { t: t };
})();