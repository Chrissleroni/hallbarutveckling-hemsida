/* ==========================================================================
   data.js
   --------------------------------------------------------------------------
   All statistik och alla spelfrågor samlas här, på ett enda ställe.
   Vill man uppdatera en siffra eller lägga till en fråga ändrar man bara
   i den här filen, sidorna och spelet läser allt härifrån.

   Språk: all text skrivs på tre språk i samma objekt, t.ex.
       label: { sv: "Kina", en: "China", es: "China" }
   Längst ned i filen anropas I18N.localize(DATA), som byter varje sådant
   objekt mot texten på det språk användaren valt (se js/i18n.js).
   Tal skrivs alltid med punkt i koden (4.7) – de formateras rätt för
   varje språk när de visas (4,7 på svenska och spanska, 4.7 på engelska).
   I löptext (explanation) skrivs talen som de ska visas på respektive språk.

   Varför en .js-fil och inte en .json-fil?
   När sidorna öppnas direkt från en mapp (adressen börjar med file://)
   får webbläsaren inte läsa lokala JSON-filer med fetch(). En vanlig
   <script>-fil laddas däremot alltid, så prototypen fungerar utan webbserver.
   ========================================================================== */

var DATA = {};

/* --------------------------------------------------------------------------
   Enheter som används på flera ställen.
   -------------------------------------------------------------------------- */
var UNITS = {
  ton:     { sv: "ton",           en: "tonnes",         es: "toneladas" },
  tonCo2:  { sv: "ton CO₂",       en: "tonnes CO₂",     es: "t CO₂" },
  bTon:    { sv: "miljarder ton", en: "billion tonnes", es: "mil millones de t" },
  kgCo2e:  { sv: "kg CO₂e",       en: "kg CO₂e",        es: "kg CO₂e" },
  kgPerKg: { sv: "kg CO₂e per kg", en: "kg CO₂e per kg", es: "kg CO₂e por kg" },
  gCo2e:   { sv: "g CO₂e",        en: "g CO₂e",         es: "g CO₂e" },
  kg:      { sv: "kg",            en: "kg",             es: "kg" },
  pct:     { sv: "%",             en: "%",              es: "%" }
};

/* --------------------------------------------------------------------------
   Källor
   Varje datamängd och fråga pekar på en nyckel här (t.ex. "whoAir").
   Källornas titlar är på originalspråket (engelska), beskrivningen runt
   omkring översätts.
   -------------------------------------------------------------------------- */
DATA.sources = {
  gcb: {
    name: { sv: "Global Carbon Budget 2025 (Global Carbon Project), via Our World in Data",
            en: "Global Carbon Budget 2025 (Global Carbon Project), via Our World in Data",
            es: "Global Carbon Budget 2025 (Global Carbon Project), vía Our World in Data" },
    url: "https://ourworldindata.org/co2-emissions"
  },
  owidFood: {
    name: { sv: "Poore & Nemecek (2018), Science, via Our World in Data",
            en: "Poore & Nemecek (2018), Science, via Our World in Data",
            es: "Poore & Nemecek (2018), Science, vía Our World in Data" },
    url: "https://ourworldindata.org/grapher/ghg-per-kg-poore"
  },
  owidFoodShare: {
    name: { sv: "Our World in Data: Food production is responsible for one-quarter of the world’s greenhouse gas emissions",
            en: "Our World in Data: Food production is responsible for one-quarter of the world’s greenhouse gas emissions",
            es: "Our World in Data: Food production is responsible for one-quarter of the world’s greenhouse gas emissions" },
    url: "https://ourworldindata.org/food-ghg-emissions"
  },
  owidTravel: {
    name: { sv: "Our World in Data (2023): Which form of transport has the smallest carbon footprint?",
            en: "Our World in Data (2023): Which form of transport has the smallest carbon footprint?",
            es: "Our World in Data (2023): Which form of transport has the smallest carbon footprint?" },
    url: "https://ourworldindata.org/travel-carbon-footprint"
  },
  whoAir: {
    name: { sv: "WHO: Ambient (outdoor) air quality and health (faktablad)",
            en: "WHO: Ambient (outdoor) air quality and health (fact sheet)",
            es: "OMS: Ambient (outdoor) air quality and health (nota descriptiva)" },
    url: "https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health"
  },
  jmp: {
    name: { sv: "WHO & UNICEF, JMP-rapporten 2025: Progress on household drinking water, sanitation and hygiene 2000–2024",
            en: "WHO & UNICEF, JMP report 2025: Progress on household drinking water, sanitation and hygiene 2000–2024",
            es: "OMS y UNICEF, informe JMP 2025: Progress on household drinking water, sanitation and hygiene 2000–2024" },
    url: "https://www.who.int/news/item/26-08-2025-1-in-4-people-globally-still-lack-access-to-safe-drinking-water---who--unicef"
  },
  owidTime: {
    name: { sv: "Global Carbon Budget 2025, Maddison Project Database 2023 och befolkningsdata, via Our World in Data",
            en: "Global Carbon Budget 2025, Maddison Project Database 2023 and population data, via Our World in Data",
            es: "Global Carbon Budget 2025, Maddison Project Database 2023 y datos de población, vía Our World in Data" },
    url: "https://github.com/owid/co2-data"
  },
  un: {
    name: { sv: "Globala målen – FN:s Agenda 2030",
            en: "The Sustainable Development Goals – UN 2030 Agenda",
            es: "Objetivos de Desarrollo Sostenible – Agenda 2030 de la ONU" },
    url: { sv: "https://www.globalamalen.se/",
           en: "https://sdgs.un.org/goals",
           es: "https://www.un.org/sustainabledevelopment/es/" }
  }
};

/* --------------------------------------------------------------------------
   Delområden. Nyckeln (t.ex. "klimat") används också som CSS-klass
   och som adress till spelet (spel.html#klimat).
   -------------------------------------------------------------------------- */
DATA.areas = {
  klimat:    { name: { sv: "Klimat",          en: "Climate",                  es: "Clima" },                   page: "klimat.html" },
  mat:       { name: { sv: "Mat",             en: "Food",                     es: "Alimentación" },            page: "mat.html" },
  transport: { name: { sv: "Transport",       en: "Transport",                es: "Transporte" },              page: "transport.html" },
  halsa:     { name: { sv: "Hälsa och miljö", en: "Health and environment",   es: "Salud y medio ambiente" },  page: "halsa.html" }
};

/* --------------------------------------------------------------------------
   KLIMAT: koldioxidutsläpp per person år 2024 (ton CO₂ från fossila källor).
   Källa: Global Carbon Budget 2025.
   "one" och "many" används för att bygga meningar i jämförelseverktyget,
   t.ex. "en person i Qatar" / "personer i Indien".
   -------------------------------------------------------------------------- */
DATA.co2PerCapita = {
  year: 2024,
  unit: UNITS.ton,
  decimals: 1,
  source: "gcb",
  worldAverage: 4.7,
  items: [
    { id: "qatar", value: 41.3,
      label: { sv: "Qatar", en: "Qatar", es: "Catar" },
      one:   { sv: "en person i Qatar", en: "one person in Qatar", es: "una persona en Catar" },
      many:  { sv: "personer i Qatar",  en: "people in Qatar",     es: "personas en Catar" } },
    { id: "australia", value: 14.5,
      label: { sv: "Australien", en: "Australia", es: "Australia" },
      one:   { sv: "en person i Australien", en: "one person in Australia", es: "una persona en Australia" },
      many:  { sv: "personer i Australien",  en: "people in Australia",     es: "personas en Australia" } },
    { id: "usa", value: 14.2,
      label: { sv: "USA", en: "USA", es: "EE. UU." },
      one:   { sv: "en person i USA", en: "one person in the USA", es: "una persona en EE. UU." },
      many:  { sv: "personer i USA",  en: "people in the USA",     es: "personas en EE. UU." } },
    { id: "china", value: 8.7,
      label: { sv: "Kina", en: "China", es: "China" },
      one:   { sv: "en person i Kina", en: "one person in China", es: "una persona en China" },
      many:  { sv: "personer i Kina",  en: "people in China",     es: "personas en China" } },
    { id: "sweden", value: 3.6,
      label: { sv: "Sverige", en: "Sweden", es: "Suecia" },
      one:   { sv: "en person i Sverige", en: "one person in Sweden", es: "una persona en Suecia" },
      many:  { sv: "personer i Sverige",  en: "people in Sweden",     es: "personas en Suecia" } },
    { id: "india", value: 2.2,
      label: { sv: "Indien", en: "India", es: "India" },
      one:   { sv: "en person i Indien", en: "one person in India", es: "una persona en la India" },
      many:  { sv: "personer i Indien",  en: "people in India",     es: "personas en la India" } }
  ]
};

/* Totala utsläpp 2024 i miljarder ton CO₂ (för frågan om största utsläppare). */
DATA.co2Total = {
  year: 2024,
  unit: UNITS.bTon,
  decimals: 1,
  source: "gcb",
  items: [
    { id: "china", label: { sv: "Kina",   en: "China", es: "China" },   value: 12.3 },
    { id: "usa",   label: { sv: "USA",    en: "USA",   es: "EE. UU." }, value: 4.9 },
    { id: "india", label: { sv: "Indien", en: "India", es: "India" },   value: 3.2 }
  ]
};

/* --------------------------------------------------------------------------
   MAT: växthusgasutsläpp per livsmedel, globalt genomsnitt.
   kg   = kg CO₂-ekvivalenter per kilo livsmedel
   prot = kg CO₂-ekvivalenter per 100 gram protein (saknas för vissa varor)
   Källa: Poore & Nemecek (2018) via Our World in Data.
   -------------------------------------------------------------------------- */
DATA.food = {
  source: "owidFood",
  shareOfGlobalEmissions: 26,    // procent av världens växthusgasutsläpp
  wasteShareOfFoodEmissions: 25, // procent av matens utsläpp som kommer från svinn
  items: [
    { id: "beef",      kg: 99.48, prot: 49.9, label: { sv: "Nötkött (köttdjur)", en: "Beef (beef herd)", es: "Vacuno (ganado de carne)" } },
    { id: "chocolate", kg: 46.65,             label: { sv: "Mörk choklad",       en: "Dark chocolate",   es: "Chocolate negro" } },
    { id: "lamb",      kg: 39.72, prot: 19.9, label: { sv: "Lammkött",           en: "Lamb",             es: "Cordero" } },
    { id: "coffee",    kg: 28.53,             label: { sv: "Kaffe",              en: "Coffee",           es: "Café" } },
    { id: "cheese",    kg: 23.88, prot: 10.8, label: { sv: "Ost",                en: "Cheese",           es: "Queso" } },
    { id: "pork",      kg: 12.31, prot: 7.6,  label: { sv: "Fläskkött",          en: "Pork",             es: "Cerdo" } },
    { id: "poultry",   kg: 9.87,  prot: 5.7,  label: { sv: "Kyckling",           en: "Chicken",          es: "Pollo" } },
    { id: "eggs",      kg: 4.67,  prot: 4.2,  label: { sv: "Ägg",                en: "Eggs",             es: "Huevos" } },
    { id: "tofu",      kg: 3.16,  prot: 2.0,  label: { sv: "Tofu",               en: "Tofu",             es: "Tofu" } },
    { id: "peas",      kg: 0.98,  prot: 0.4,  label: { sv: "Ärtor",              en: "Peas",             es: "Guisantes" } }
  ]
};

/* --------------------------------------------------------------------------
   TRANSPORT: gram CO₂-ekvivalenter per personkilometer (en person, en km).
   Bil räknas med en person i bilen. Siffrorna bygger på brittiska
   myndighetsdata som sammanställts av Our World in Data.
   "car: true" betyder att värdet delas om man är fler i bilen.
   -------------------------------------------------------------------------- */
DATA.travel = {
  source: "owidTravel",
  items: [
    { id: "domflight", value: 246,            label: { sv: "Inrikesflyg",     en: "Domestic flight",        es: "Vuelo nacional" } },
    { id: "petrol",    value: 170, car: true, label: { sv: "Bensinbil",       en: "Petrol car",             es: "Coche de gasolina" } },
    { id: "longhaul",  value: 148,            label: { sv: "Långdistansflyg", en: "Long-haul flight",       es: "Vuelo de larga distancia" } },
    { id: "moto",      value: 114,            label: { sv: "Motorcykel",      en: "Motorbike",              es: "Moto" } },
    { id: "bus",       value: 97,             label: { sv: "Buss",            en: "Bus",                    es: "Autobús" } },
    { id: "ev",        value: 47,  car: true, label: { sv: "Elbil",           en: "Electric car",           es: "Coche eléctrico" } },
    { id: "rail",      value: 35,             label: { sv: "Tåg",             en: "Train",                  es: "Tren" } },
    { id: "ferry",     value: 19,             label: { sv: "Färja (gående)",  en: "Ferry (foot passenger)", es: "Ferri (a pie)" } }
  ]
};

/* --------------------------------------------------------------------------
   HÄLSA OCH MILJÖ
   Luft: WHO:s faktablad om luftkvalitet och hälsa.
   Vatten: WHO/UNICEF:s gemensamma uppföljning (JMP), rapport 2025.
   -------------------------------------------------------------------------- */
DATA.air = {
  source: "whoAir",
  exceedShare: 99,      // % av världens befolkning (2019) där WHO:s riktvärden inte klaras
  deathsTotal: 6.7,     // miljoner förtida dödsfall per år, utomhus- och inomhusluft
  deathsAmbient: 4.2,   // miljoner förtida dödsfall 2019, bara utomhusluft
  lowMiddleShare: 89    // % av dödsfallen (utomhusluft) i låg- och medelinkomstländer
};

DATA.water = {
  source: "jmp",
  safe2015: 68,         // % av världens befolkning med säkert dricksvatten 2015
  safe2024: 74,         // % år 2024
  lackingBillion: 2.1,  // miljarder människor utan säkert dricksvatten 2024
  surfaceMillion: 106   // miljoner som dricker obehandlat ytvatten
};

/* --------------------------------------------------------------------------
   Hjälpfunktion: plockar ut poster ur en lista i den ordning id:na anges
   och gör om dem till formen { id, label, value } som diagrammen använder.
   valueKey anger vilket fält som ska bli "value" (t.ex. "kg" för mat).
   -------------------------------------------------------------------------- */
DATA.pick = function (list, ids, valueKey) {
  return ids.map(function (id) {
    var found = list.filter(function (item) { return item.id === id; })[0];
    return {
      id: found.id,
      label: found.label,
      value: valueKey ? found[valueKey] : found.value
    };
  });
};

/* ==========================================================================
   SPELFRÅGOR
   --------------------------------------------------------------------------
   Tre typer av frågor:
     "rank"     – dra raderna i rätt ordning, högst först.
                  items: posterna (rätt ordning räknas ut från value).
     "estimate" – gissa ett tal med ett reglage.
                  min, max, step, answer, unit, decimals
                  tolerance: hur långt ifrån man får vara för att få poäng.
     "choice"   – välj ett av flera alternativ.
                  options: [{ id, label, value? }], correct: id för rätt svar.
                  Har alternativen "value" ritas de som diagram efter svaret.

   Gemensamma fält:
     area        – vilket delområde frågan hör till
     prompt      – själva frågan (på tre språk)
     hint        – kort hjälptext under frågan (valfri)
     explanation – förklaring som visas efter svaret
     source      – nyckel i DATA.sources
     explore     – namnet på ett verktyg i explore.js som visas efter svaret
     track       – (valfritt, för explore "bubbles") länder att följa i det
                   rörliga diagrammet, som landskoder, t.ex. ["SWE", "CHN"]
   Ordningen nedan blandar områdena så att spelet varierar.
   ========================================================================== */
DATA.questions = [
  {
    id: "klimat-rank",
    area: "klimat",
    type: "rank",
    prompt: {
      sv: "Rangordna länderna efter koldioxidutsläpp per person år 2024.",
      en: "Rank the countries by carbon dioxide emissions per person in 2024.",
      es: "Ordena los países según sus emisiones de dióxido de carbono por persona en 2024."
    },
    hint: {
      sv: "Högst utsläpp överst. Dra raderna eller använd pilknapparna.",
      en: "Highest emissions at the top. Drag the rows or use the arrow buttons.",
      es: "Las mayores emisiones arriba. Arrastra las filas o usa los botones de flecha."
    },
    unit: UNITS.tonCo2,
    decimals: 1,
    items: DATA.pick(DATA.co2PerCapita.items, ["sweden", "usa", "india", "qatar", "china", "australia"]),
    refLine: { value: 4.7, label: { sv: "Världssnitt 4,7 ton", en: "World average 4.7 tonnes", es: "Media mundial 4,7 toneladas" } },
    explanation: {
      sv: "Qatar ligger i topp med 41,3 ton per person, nästan nio gånger världssnittet på 4,7 ton. Länder med stor olje- och gasproduktion och liten befolkning hamnar ofta högt. Australien och USA ligger nästan jämsides. En svensk släpper i snitt ut 3,6 ton, mycket tack vare att elen i Sverige främst kommer från vatten- och kärnkraft.",
      en: "Qatar comes top with 41.3 tonnes per person, almost nine times the world average of 4.7 tonnes. Countries with large oil and gas production and small populations often rank high. Australia and the USA are almost level. A person in Sweden emits 3.6 tonnes on average, largely because Swedish electricity comes mainly from hydro and nuclear power.",
      es: "Catar encabeza la lista con 41,3 toneladas por persona, casi nueve veces la media mundial de 4,7 toneladas. Los países con mucha producción de petróleo y gas y poca población suelen quedar arriba. Australia y EE. UU. están casi empatados. Una persona en Suecia emite de media 3,6 toneladas, en gran parte porque la electricidad sueca procede sobre todo de la energía hidráulica y nuclear."
    },
    source: "gcb",
    explore: "co2Ratio"
  },
  {
    id: "mat-rank",
    area: "mat",
    type: "rank",
    prompt: {
      sv: "Vilket livsmedel orsakar störst klimatutsläpp per kilo? Rangordna dem.",
      en: "Which food causes the most greenhouse gas emissions per kilo? Rank them.",
      es: "¿Qué alimento genera más emisiones de gases de efecto invernadero por kilo? Ordénalos."
    },
    hint: {
      sv: "Högst utsläpp överst. Globala genomsnitt, från jord till butik.",
      en: "Highest emissions at the top. Global averages, from farm to shop.",
      es: "Las mayores emisiones arriba. Medias mundiales, del campo a la tienda."
    },
    unit: UNITS.kgCo2e,
    decimals: 1,
    items: DATA.pick(DATA.food.items, ["poultry", "tofu", "cheese", "beef", "pork", "lamb"], "kg"),
    explanation: {
      sv: "Nötkött från köttdjur ligger i en klass för sig med nästan 100 kilo koldioxidekvivalenter per kilo kött. Det beror främst på att kor rapar ut metan, en kraftfull växthusgas, och att djuren behöver mycket mark. Kyckling ger ungefär en tiondel av det, och tofu drygt tre kilo.",
      en: "Beef from beef herds is in a class of its own, at almost 100 kilos of CO₂ equivalents per kilo of meat. This is mainly because cows burp methane, a powerful greenhouse gas, and because the animals need a lot of land. Chicken causes about a tenth of that, and tofu just over three kilos.",
      es: "La carne de vacuno de ganado de carne está en otra categoría, con casi 100 kilos de CO₂ equivalente por kilo de carne. Se debe sobre todo a que las vacas eructan metano, un potente gas de efecto invernadero, y a que los animales necesitan mucha tierra. El pollo genera aproximadamente una décima parte, y el tofu algo más de tres kilos."
    },
    source: "owidFood",
    explore: "foodToggle"
  },
  {
    id: "transport-rank",
    area: "transport",
    type: "rank",
    prompt: {
      sv: "Rangordna färdsätten efter utsläpp per person och kilometer.",
      en: "Rank the ways of travelling by emissions per person per kilometre.",
      es: "Ordena los medios de transporte según sus emisiones por persona y kilómetro."
    },
    hint: {
      sv: "Högst utsläpp överst. Bilen räknas med en person i.",
      en: "Highest emissions at the top. Cars are counted with one person inside.",
      es: "Las mayores emisiones arriba. Los coches se cuentan con una sola persona."
    },
    unit: UNITS.gCo2e,
    decimals: 0,
    items: DATA.pick(DATA.travel.items, ["bus", "rail", "domflight", "ev", "petrol", "moto"]),
    explanation: {
      sv: "Inrikesflyg ger mest per kilometer, eftersom start och stigning kräver mycket bränsle och korta flygresor består till stor del av just det. Tåget ger bara ungefär en sjundedel av inrikesflygets utsläpp. Siffrorna bygger på brittisk el; i Sverige, där tåg mest drivs med förnybar el, blir tåget ännu bättre.",
      en: "Domestic flights emit the most per kilometre, because take-off and climbing use a lot of fuel, and short flights consist largely of exactly that. The train emits only about a seventh of a domestic flight. The figures are based on British electricity; in Sweden, where trains run mostly on renewable electricity, the train does even better.",
      es: "El vuelo nacional es el que más emite por kilómetro, porque el despegue y el ascenso consumen mucho combustible, y los vuelos cortos consisten en gran parte en eso. El tren emite solo una séptima parte de lo que emite un vuelo nacional. Las cifras se basan en la electricidad británica; en Suecia, donde los trenes funcionan sobre todo con electricidad renovable, el tren sale aún mejor."
    },
    source: "owidTravel",
    explore: "trip"
  },
  {
    id: "halsa-air",
    area: "halsa",
    type: "estimate",
    prompt: {
      sv: "Hur stor andel av världens befolkning bodde 2019 på platser där luften inte klarade WHO:s riktvärden?",
      en: "What share of the world’s population lived in places where the air did not meet WHO guidelines in 2019?",
      es: "¿Qué porcentaje de la población mundial vivía en 2019 en lugares donde el aire no cumplía las directrices de la OMS?"
    },
    hint: {
      sv: "Dra reglaget till din gissning.",
      en: "Drag the slider to your guess.",
      es: "Mueve el control deslizante hasta tu respuesta."
    },
    min: 0, max: 100, step: 1, answer: 99, unit: UNITS.pct, decimals: 0, tolerance: 50,
    explanation: {
      sv: "Hela 99 procent. WHO skärpte sina riktvärden 2021 eftersom forskningen visar att även låga halter av luftföroreningar skadar hälsan. Därför klarar nästan ingen plats på jorden de nya gränserna.",
      en: "A full 99 per cent. WHO tightened its guidelines in 2021 because research shows that even low levels of air pollution harm health. That is why almost nowhere on Earth meets the new limits.",
      es: "Nada menos que el 99 %. La OMS endureció sus directrices en 2021 porque la investigación demuestra que incluso niveles bajos de contaminación del aire dañan la salud. Por eso casi ningún lugar del planeta cumple los nuevos límites."
    },
    source: "whoAir",
    explore: "world100"
  },
  {
    id: "klimat-world",
    area: "klimat",
    type: "estimate",
    prompt: {
      sv: "Hur mycket koldioxid släppte en genomsnittlig världsinvånare ut år 2024?",
      en: "How much carbon dioxide did the average person in the world emit in 2024?",
      es: "¿Cuánto dióxido de carbono emitió de media una persona en el mundo en 2024?"
    },
    hint: {
      sv: "Svaret i ton per person och år.",
      en: "The answer in tonnes per person per year.",
      es: "La respuesta en toneladas por persona y año."
    },
    min: 0, max: 15, step: 0.1, answer: 4.7, unit: UNITS.ton, decimals: 1, tolerance: 6,
    explanation: {
      sv: "Världssnittet var 4,7 ton per person. Men snittet döljer stora skillnader: en person i USA släppte ut 14,2 ton, en person i Indien 2,2 ton och en person i Sverige 3,6 ton.",
      en: "The world average was 4.7 tonnes per person. But the average hides big differences: a person in the USA emitted 14.2 tonnes, a person in India 2.2 tonnes and a person in Sweden 3.6 tonnes.",
      es: "La media mundial fue de 4,7 toneladas por persona. Pero la media esconde grandes diferencias: una persona en EE. UU. emitió 14,2 toneladas, una en la India 2,2 toneladas y una en Suecia 3,6 toneladas."
    },
    source: "gcb",
    explore: "co2Ratio"
  },
  {
    id: "mat-share",
    area: "mat",
    type: "choice",
    prompt: {
      sv: "Ungefär hur stor del av världens växthusgasutsläpp kommer från produktionen av mat?",
      en: "Roughly what share of the world’s greenhouse gas emissions comes from producing food?",
      es: "¿Aproximadamente qué parte de las emisiones mundiales de gases de efecto invernadero procede de la producción de alimentos?"
    },
    options: [
      { id: "a", label: { sv: "En tjugondel (5 %)", en: "A twentieth (5%)", es: "Una vigésima parte (5 %)" } },
      { id: "b", label: { sv: "En tiondel (10 %)",  en: "A tenth (10%)",    es: "Una décima parte (10 %)" } },
      { id: "c", label: { sv: "En fjärdedel (26 %)", en: "A quarter (26%)", es: "Una cuarta parte (26 %)" } },
      { id: "d", label: { sv: "Hälften (50 %)",     en: "Half (50%)",       es: "La mitad (50 %)" } }
    ],
    correct: "c",
    explanation: {
      sv: "Ungefär en fjärdedel, 26 procent, kommer från maten: djurhållning, odling, förändrad markanvändning som skövling av skog, och transporter och förpackningar. Ungefär en fjärdedel av matens utsläpp kommer dessutom från mat som slängs eller förstörs på vägen.",
      en: "About a quarter, 26 per cent, comes from food: livestock, crops, land-use change such as deforestation, and transport and packaging. On top of that, about a quarter of food’s emissions come from food that is thrown away or spoiled along the way.",
      es: "Aproximadamente una cuarta parte, el 26 %, procede de la alimentación: ganadería, cultivos, cambios en el uso del suelo como la deforestación, y transporte y envases. Además, cerca de una cuarta parte de las emisiones de los alimentos procede de comida que se tira o se estropea por el camino."
    },
    source: "owidFoodShare",
    explore: "mealSwap"
  },
  {
    id: "transport-trip",
    area: "transport",
    type: "estimate",
    prompt: {
      sv: "Du ska resa 500 km. Hur många kilo koldioxidekvivalenter sparar du om du tar tåget i stället för ett inrikesflyg?",
      en: "You are travelling 500 km. How many kilos of CO₂ equivalents do you save by taking the train instead of a domestic flight?",
      es: "Vas a viajar 500 km. ¿Cuántos kilos de CO₂ equivalente ahorras si tomas el tren en lugar de un vuelo nacional?"
    },
    hint: {
      sv: "Tänk per person.",
      en: "Think per person.",
      es: "Piensa por persona."
    },
    min: 0, max: 250, step: 5, answer: 105.5, unit: UNITS.kg, decimals: 0, tolerance: 100,
    explanation: {
      sv: "Flyget ger 246 gram per kilometer och tåget 35 gram. På 500 km blir det ungefär 123 kilo med flyg mot 18 kilo med tåg, alltså cirka 105 kilo mindre. Det är ungefär lika mycket som att köra bensinbil 62 mil.",
      en: "The flight emits 246 grams per kilometre and the train 35 grams. Over 500 km that is about 123 kilos by air against 18 kilos by train, around 105 kilos less. That is roughly the same as driving a petrol car 620 km.",
      es: "El avión emite 246 gramos por kilómetro y el tren 35 gramos. En 500 km son unos 123 kilos en avión frente a 18 kilos en tren, es decir, unos 105 kilos menos. Equivale más o menos a conducir un coche de gasolina 620 km."
    },
    source: "owidTravel",
    explore: "trip"
  },
  {
    id: "halsa-deaths",
    area: "halsa",
    type: "choice",
    prompt: {
      sv: "Hur många människor dör i förtid varje år på grund av luftföroreningar, utomhus och inomhus tillsammans?",
      en: "How many people die prematurely each year because of air pollution, outdoor and indoor combined?",
      es: "¿Cuántas personas mueren prematuramente cada año por la contaminación del aire, exterior e interior juntas?"
    },
    options: [
      { id: "a", label: { sv: "670 000",      en: "670,000",     es: "670 000" } },
      { id: "b", label: { sv: "2,1 miljoner", en: "2.1 million", es: "2,1 millones" } },
      { id: "c", label: { sv: "6,7 miljoner", en: "6.7 million", es: "6,7 millones" } },
      { id: "d", label: { sv: "21 miljoner",  en: "21 million",  es: "21 millones" } }
    ],
    correct: "c",
    explanation: {
      sv: "WHO uppskattar att luftföroreningar tillsammans orsakar 6,7 miljoner förtida dödsfall per år. Utomhusluften stod ensam för 4,2 miljoner år 2019, och 89 procent av dem inträffade i låg- och medelinkomstländer. Inomhusluft från matlagning över öppen eld är en stor orsak i många fattiga hem.",
      en: "WHO estimates that air pollution together causes 6.7 million premature deaths a year. Outdoor air alone accounted for 4.2 million in 2019, and 89 per cent of those occurred in low- and middle-income countries. Indoor air from cooking over open fires is a major cause in many poor homes.",
      es: "La OMS calcula que la contaminación del aire causa en total 6,7 millones de muertes prematuras al año. Solo el aire exterior causó 4,2 millones en 2019, y el 89 % de ellas se produjo en países de ingresos bajos y medianos. El aire interior contaminado por cocinar con fuego abierto es una causa importante en muchos hogares pobres."
    },
    source: "whoAir",
    explore: "world100"
  },
  {
    id: "klimat-total",
    area: "klimat",
    type: "choice",
    prompt: {
      sv: "Vilket land släppte ut mest koldioxid totalt år 2024?",
      en: "Which country emitted the most carbon dioxide in total in 2024?",
      es: "¿Qué país emitió más dióxido de carbono en total en 2024?"
    },
    options: [
      { id: "china", label: { sv: "Kina",   en: "China", es: "China" },   value: 12.3 },
      { id: "usa",   label: { sv: "USA",    en: "USA",   es: "EE. UU." }, value: 4.9 },
      { id: "india", label: { sv: "Indien", en: "India", es: "India" },   value: 3.2 },
      { id: "qatar", label: { sv: "Qatar",  en: "Qatar", es: "Catar" },   value: 0.12 }
    ],
    unit: UNITS.bTon,
    decimals: 1,
    correct: "china",
    explanation: {
      sv: "Kina släppte ut 12,3 miljarder ton, ungefär en tredjedel av världens alla utsläpp. Men Kina har 1,4 miljarder invånare, så per person är utsläppen lägre än i USA. Det är därför det spelar roll om man jämför totalt eller per person.",
      en: "China emitted 12.3 billion tonnes, about a third of all the world’s emissions. But China has 1.4 billion inhabitants, so per person its emissions are lower than in the USA. That is why it matters whether you compare totals or emissions per person.",
      es: "China emitió 12,3 mil millones de toneladas, aproximadamente un tercio de todas las emisiones del mundo. Pero China tiene 1400 millones de habitantes, así que por persona emite menos que EE. UU. Por eso importa si se comparan los totales o las emisiones por persona."
    },
    source: "gcb",
    explore: "co2Ratio"
  },
  {
    id: "klimat-china",
    area: "klimat",
    type: "estimate",
    prompt: {
      sv: "År 1990 släppte en person i Kina ut 2,2 ton koldioxid. Hur mycket var det år 2022?",
      en: "In 1990, a person in China emitted 2.2 tonnes of carbon dioxide. How much was it in 2022?",
      es: "En 1990, una persona en China emitía 2,2 toneladas de dióxido de carbono. ¿Cuánto emitía en 2022?"
    },
    hint: {
      sv: "Ton per person och år. Spela sedan upp diagrammet och se resan.",
      en: "Tonnes per person per year. Then play the chart and watch the journey.",
      es: "Toneladas por persona y año. Después, reproduce el gráfico y mira el recorrido."
    },
    min: 0, max: 15, step: 0.1, answer: 8.2, unit: UNITS.ton, decimals: 1, tolerance: 6,
    explanation: {
      sv: "8,2 ton, nästan fyra gånger så mycket. Under samma tid blev kineserna i genomsnitt mer än sex gånger rikare, och hundratals miljoner människor lämnade fattigdomen. Det mesta av energin kom från kol. I dag släpper en person i Kina ut mer än en genomsnittlig person i EU.",
      en: "8.2 tonnes, almost four times as much. Over the same period, people in China became more than six times richer on average, and hundreds of millions left poverty. Most of the energy came from coal. Today a person in China emits more than the average person in the EU.",
      es: "8,2 toneladas, casi cuatro veces más. En el mismo periodo, la población china se volvió de media más de seis veces más rica, y cientos de millones de personas salieron de la pobreza. La mayor parte de la energía procedía del carbón. Hoy una persona en China emite más que una persona media de la UE."
    },
    source: "owidTime",
    explore: "bubbles",
    track: ["CHN", "IND", "SWE"]
  },
  {
    id: "mat-chocolate",
    area: "mat",
    type: "choice",
    prompt: {
      sv: "Vilken av de här varorna har högst klimatavtryck per kilo?",
      en: "Which of these products has the largest carbon footprint per kilo?",
      es: "¿Cuál de estos productos tiene mayor huella de carbono por kilo?"
    },
    options: [
      { id: "cheese",    label: { sv: "Ost",          en: "Cheese",         es: "Queso" },           value: 23.88 },
      { id: "chocolate", label: { sv: "Mörk choklad", en: "Dark chocolate", es: "Chocolate negro" }, value: 46.65 },
      { id: "pork",      label: { sv: "Fläskkött",    en: "Pork",           es: "Cerdo" },           value: 12.31 },
      { id: "coffee",    label: { sv: "Kaffe",        en: "Coffee",         es: "Café" },            value: 28.53 }
    ],
    unit: UNITS.kgPerKg,
    decimals: 1,
    correct: "chocolate",
    explanation: {
      sv: "Mörk choklad, med nästan 47 kilo per kilo. En stor del kommer från att regnskog huggs ned för att ge plats åt kakaoodlingar. Kaffe har en liknande förklaring. Men vi äter mycket mindre choklad än kött, så för de flesta påverkar köttet klimatet mer.",
      en: "Dark chocolate, at almost 47 kilos per kilo. Much of it comes from rainforest being cleared to make way for cocoa plantations. Coffee has a similar explanation. But we eat far less chocolate than meat, so for most people meat affects the climate more.",
      es: "El chocolate negro, con casi 47 kilos por kilo. Gran parte se debe a que se tala selva tropical para hacer sitio a plantaciones de cacao. El café tiene una explicación parecida. Pero comemos mucho menos chocolate que carne, así que para la mayoría la carne influye más en el clima."
    },
    source: "owidFood",
    explore: "foodToggle"
  },
  {
    id: "transport-share",
    area: "transport",
    type: "choice",
    prompt: {
      sv: "Två personer som ska till samma ställe samåker i en bensinbil i stället för att köra var sin bil. Vad händer med utsläppen per person?",
      en: "Two people going to the same place share one petrol car instead of driving one each. What happens to the emissions per person?",
      es: "Dos personas que van al mismo sitio comparten un coche de gasolina en lugar de ir cada una en el suyo. ¿Qué pasa con las emisiones por persona?"
    },
    options: [
      { id: "a", label: { sv: "Ingen skillnad",          en: "No difference",       es: "No cambian" } },
      { id: "b", label: { sv: "Minskar med cirka 10 %",  en: "Fall by about 10%",   es: "Bajan un 10 % aprox." } },
      { id: "c", label: { sv: "Halveras ungefär",        en: "Roughly halve",       es: "Se reducen a la mitad, aprox." } },
      { id: "d", label: { sv: "Minskar med 90 %",        en: "Fall by 90%",         es: "Bajan un 90 %" } }
    ],
    correct: "c",
    explanation: {
      sv: "Bilen släpper ut ungefär lika mycket oavsett om en eller två sitter i den, så utsläppen per person halveras ungefär: från 170 till 85 gram per kilometer. Med fyra personer i bilen blir det till och med lägre per person än med en genomsnittlig buss.",
      en: "The car emits about the same whether one or two people are in it, so the emissions per person roughly halve: from 170 to 85 grams per kilometre. With four people in the car, it is even lower per person than an average bus.",
      es: "El coche emite más o menos lo mismo vayan una o dos personas, así que las emisiones por persona se reducen aproximadamente a la mitad: de 170 a 85 gramos por kilómetro. Con cuatro personas en el coche, incluso son menores por persona que en un autobús medio."
    },
    source: "owidTravel",
    explore: "trip"
  },
  {
    id: "klimat-sweden",
    area: "klimat",
    type: "choice",
    prompt: {
      sv: "Mellan 1990 och 2022 blev svenskarna i genomsnitt 68 % rikare (BNP per person). Vad hände med koldioxidutsläppen per person?",
      en: "Between 1990 and 2022, people in Sweden became 68% richer on average (GDP per person). What happened to carbon dioxide emissions per person?",
      es: "Entre 1990 y 2022, la población sueca se volvió de media un 68 % más rica (PIB por persona). ¿Qué pasó con las emisiones de dióxido de carbono por persona?"
    },
    options: [
      { id: "a", label: { sv: "De ökade ungefär lika mycket", en: "They rose by about the same", es: "Subieron más o menos lo mismo" } },
      { id: "b", label: { sv: "De ökade lite",                en: "They rose a little",          es: "Subieron un poco" } },
      { id: "c", label: { sv: "De var ungefär oförändrade",   en: "They stayed about the same",  es: "Se mantuvieron más o menos igual" } },
      { id: "d", label: { sv: "De minskade till ungefär hälften", en: "They fell to about half", es: "Bajaron aproximadamente a la mitad" } }
    ],
    correct: "d",
    explanation: {
      sv: "De nästan halverades, från 6,7 till 3,5 ton per person. Sverige blev rikare samtidigt som utsläppen minskade, bland annat för att uppvärmningen av hus gick över från olja till fjärrvärme med biobränslen, och till el. Spela upp diagrammet och följ Sverige: bubblan rör sig åt höger men nedåt.",
      en: "They almost halved, from 6.7 to 3.5 tonnes per person. Sweden got richer while emissions fell, partly because home heating switched from oil to district heating with biofuels, and to electricity. Play the chart and follow Sweden: the bubble moves right but down.",
      es: "Casi se redujeron a la mitad, de 6,7 a 3,5 toneladas por persona. Suecia se enriqueció mientras sus emisiones bajaban, en parte porque la calefacción de las viviendas pasó del petróleo a redes de calefacción urbana con biocombustibles, y a la electricidad. Reproduce el gráfico y sigue a Suecia: la burbuja va hacia la derecha, pero hacia abajo."
    },
    source: "owidTime",
    explore: "bubbles",
    track: ["SWE", "USA", "GBR"]
  },
  {
    id: "halsa-water",
    area: "halsa",
    type: "estimate",
    prompt: {
      sv: "Hur stor andel av världens befolkning hade tillgång till säkert dricksvatten år 2024?",
      en: "What share of the world’s population had access to safe drinking water in 2024?",
      es: "¿Qué porcentaje de la población mundial tenía acceso a agua potable segura en 2024?"
    },
    hint: {
      sv: "Säkert betyder rent, hemma och tillgängligt när man behöver det.",
      en: "Safe means clean, at home and available when needed.",
      es: "Segura significa limpia, en casa y disponible cuando se necesita."
    },
    min: 0, max: 100, step: 1, answer: 74, unit: UNITS.pct, decimals: 0, tolerance: 40,
    explanation: {
      sv: "74 procent, upp från 68 procent år 2015. Det betyder att 2,1 miljarder människor, ungefär var fjärde, fortfarande saknar säkert dricksvatten. 106 miljoner dricker vatten direkt från sjöar, floder eller diken utan rening.",
      en: "74 per cent, up from 68 per cent in 2015. That means 2.1 billion people, about one in four, still lack safe drinking water. 106 million drink water straight from lakes, rivers or ditches without treatment.",
      es: "El 74 %, frente al 68 % de 2015. Eso significa que 2100 millones de personas, aproximadamente una de cada cuatro, siguen sin agua potable segura. 106 millones beben agua directamente de lagos, ríos o acequias sin tratar."
    },
    source: "jmp",
    explore: "world100"
  }
];

/* --------------------------------------------------------------------------
   Byt alla { sv, en, es }-objekt ovan mot texten på det valda språket.
   Måste ligga sist i filen, efter att all data är definierad.
   -------------------------------------------------------------------------- */
I18N.localize(DATA);
I18N.localize(UNITS);
