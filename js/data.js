/* ==========================================================================
   data.js
   --------------------------------------------------------------------------
   Källor, diagramdata och alla quizfrågor samlas här, på ett enda ställe.
   Vill man uppdatera en siffra eller lägga till en fråga ändrar man bara
   i den här filen. Sidorna och quizen läser allt härifrån.

   Språk: text skrivs på tre språk i samma objekt, t.ex.
       label: { sv: "Tåg", en: "Train", es: "Tren" }
   Längst ned anropas I18N.localize(DATA), som byter varje sådant objekt mot
   texten på det språk användaren valt (se js/i18n.js). Tal skrivs med punkt
   i koden (4.7) och visas rätt för varje språk (4,7 eller 4.7).

   Varför .js och inte .json? Sidorna ska fungera direkt från en mapp
   (file://), och där får webbläsaren inte läsa JSON-filer med fetch().
   En vanlig <script>-fil laddas alltid.

   Innehållet kommer från gruppens texter:
     Kost – Herman, Energi – Andi, Transport – Minh, Social – Chris.
   ========================================================================== */

var DATA = {};

/* Kortform för en text som är likadan på alla språk (t.ex. namn på källor). */
function same(text) { return { sv: text, en: text, es: text }; }

/* --------------------------------------------------------------------------
   KÄLLOR
   Varje källa har ett namn och en länk till den exakta sidan.
   Diagram och quizfrågor pekar på en nyckel här, t.ex. "nvTransport".
   -------------------------------------------------------------------------- */
DATA.sources = {
  // Startsidan
  sdr2026:      { name: same("SDSN, Sustainable Development Report 2026: SDG Index (via Nation Thailand, 29 juni 2026)"),
                  url: "https://www.nationthailand.com/sustainability/net-zero/40068008" },
  // Kost
  ugglan:       { name: same("Ugglans Biologi: Näringspyramiden"), url: "https://biologi.ugglansno.se/naringspyramiden/" },
  ehinger:      { name: same("Magnus Ehinger: Energiflödet i ekosystemet"),
                  url: "https://undervisning.ehinger.nu/amnen/biologi-1/lektioner/ekologi/energiflodet-i-ekosystemet.html" },
  slvFull:      { name: same("Livsmedelsverket: Hur får man i sig fullvärdigt protein som vegan?"),
                  url: "https://fragor.livsmedelsverket.se/org/livsmedelsverket/d/fullvardigt-protein/" },
  nvPollinator: { name: same("Naturvårdsverket: Vilda pollinatörer"),
                  url: "https://www.naturvardsverket.se/amnesomraden/pollinering/vilda-pollinatorer-och-pollinering/vilda-pollinatorer/" },
  // Energi
  owidSector:   { name: same("Our World in Data: Greenhouse gas emissions by sector (data: Climate Watch 2026)"),
                  url: "https://ourworldindata.org/emissions-by-sector" },
  vattenfall:   { name: same("Vattenfall: Förnybar eller fossilfri energi?"),
                  url: "https://www.vattenfall.se/fokus/hallbarhet/fornybar-eller-fossilfri-energi/" },
  unRenewable:  { name: same("FN: What is renewable energy?"), url: "https://www.un.org/en/climatechange/what-is-renewable-energy" },
  nsfVatten:    { name: same("Naturskyddsföreningen: Hur fungerar vattenkraft?"),
                  url: "https://www.naturskyddsforeningen.se/faktablad/hur-fungerar-vattenkraft/" },
  owidTime:     { name: { sv: "Our World in Data: owid-co2-data (Global Carbon Budget 2025, Maddison Project Database 2023, befolkningsdata)",
                          en: "Our World in Data: owid-co2-data (Global Carbon Budget 2025, Maddison Project Database 2023, population data)",
                          es: "Our World in Data: owid-co2-data (Global Carbon Budget 2025, Maddison Project Database 2023, datos de población)" },
                  url: "https://github.com/owid/co2-data" },
  // Transport
  nvTransport:  { name: same("Naturvårdsverket: Växthusgaser, utsläpp från inrikes transporter"),
                  url: "https://www.naturvardsverket.se/data-och-statistik/klimat/vaxthusgaser-utslapp-fran-inrikes-transporter/" },
  skanetrafiken:{ name: same("Skånetrafiken: Hållbarhetsredovisning 2024"),
                  url: "https://www.skanetrafiken.se/globalassets/dokumentbank/miljo/hallbarhetsredovisning-2024-210x297mm-28-april.pdf" },
  trafaResvanor:{ name: same("Trafikanalys: Resvanor i Sverige 2024"),
                  url: "https://prod.trafa.se/globalassets/statistik/resvanor/2025/resvanor-i-sverige-2024.pdf" },
  trafaArbete:  { name: same("Trafikanalys: Transportarbete i Sverige 2000–2025"),
                  url: "https://www.trafa.se/globalassets/statistik/transportarbete/2025/transportarbete-i-sverige-2000-2025.pdf" },
  drivkraft2026:{ name: same("Drivkraft Sverige: Omställningsbarometern 2026 nr 2"),
                  url: "https://drivkraftsverige.se/wp-content/uploads/2026/06/DS-2026-OBnr2-slutlig.pdf" },
  ekonomifakta: { name: same("Ekonomifakta: Reduktionsplikt"),
                  url: "https://www.ekonomifakta.se/sakomraden/energi/styrmedel/reduktionsplikt_1211453.html" },
  volvo:        { name: same("Volvokoncernen: Vätgas och bränsleceller"),
                  url: "https://www.volvogroup.com/se/sustainable-transportation/sustainable-solutions/hydrogen-fuel-cells.html" },
  // Social
  unSdg2026:    { name: same("FN: The Sustainable Development Goals Report 2026, mål 1"), url: "https://unstats.un.org/sdgs/report/2026/Goal-01/" },
  worldBank:    { name: same("Världsbanken: Poverty"), url: "https://www.worldbank.org/poverty" },
  scbVal2022:   { name: same("SCB: Valdeltagandeundersökningen 2022"),
                  url: "https://www.scb.se/hitta-statistik/statistik-efter-amne/demokrati/allmanna-val/allmanna-val-valdeltagandeundersokningen/pong/statistiknyhet/allmanna-val-valdeltagandeundersokningen-2022/" },
  guVal:        { name: same("Göteborgs universitet: Valresultat i Sverige 1921–2014"),
                  url: "https://www.gu.se/sites/default/files/2020-06/2018-1%20Valresultat%20i%20Sverige%201921-2014.pdf" },
  tv4Val2026:   { name: same("TT via TV4: Valet sluträknat (2026)"),
                  url: "https://www.tv4.se/artikel/tt-260919-valroster1-ea11dc1b/valet-slutraknat-var-tredje-riksdagsledamot-ny" },
  polisen2026:  { name: same("Polisen: Oron för brottsligheten minskar och förtroendet för polisen ökar (2026)"),
                  url: "https://polisen.se/aktuellt/nyheter/nationell/2026/oktober/oron-for-brottsligheten-minskar-och-fortroendet-for-polisen-okar/" },
  fhmEnsamhet:  { name: same("Folkhälsomyndigheten via TT: Ensamhet är vår tids tysta folkhälsokris"),
                  url: "https://via.tt.se/pressmeddelande/4423696/ensamhet-ar-var-tids-tysta-folkhalsokris-darfor-behovs-fler-vagar-till-gemenskap?lang=sv" },
  gapminder:    { name: { sv: "Gapminder: öppna data (Fast Track och Systema Globalis), CC BY 4.0",
                          en: "Gapminder: open data (Fast Track and Systema Globalis), CC BY 4.0",
                          es: "Gapminder: datos abiertos (Fast Track y Systema Globalis), CC BY 4.0" },
                  url: "https://github.com/open-numbers/ddf--gapminder--fasttrack" }
};

/* --------------------------------------------------------------------------
   DELOMRÅDEN. Nyckeln (t.ex. "kost") används som CSS-klass för färgen och
   som adress till quizen (spel.html#kost).
   -------------------------------------------------------------------------- */
DATA.areas = {
  kost:      { name: { sv: "Kost",      en: "Food",      es: "Alimentación" }, page: "kost.html" },
  energi:    { name: { sv: "Energi",    en: "Energy",    es: "Energía" },      page: "energi.html" },
  transport: { name: { sv: "Transport", en: "Transport", es: "Transporte" },   page: "transport.html" },
  social:    { name: { sv: "Social",    en: "Social",    es: "Social" },       page: "social.html" }
};

/* ==========================================================================
   DIAGRAMDATA för sidorna. Varje diagram ritas av js/main.js.
   ========================================================================== */
DATA.charts = {};

/* STARTSIDAN: SDG-index 2026 (0–100), de tio bästa och de tio sämsta av 169 länder. */
DATA.charts.sdgTop = [
  { id: "fi", label: { sv: "1. Finland", en: "1. Finland", es: "1. Finlandia" }, value: 87.4 },
  { id: "se", label: { sv: "2. Sverige", en: "2. Sweden", es: "2. Suecia" }, value: 86.3 },
  { id: "dk", label: { sv: "3. Danmark", en: "3. Denmark", es: "3. Dinamarca" }, value: 85.7 },
  { id: "no", label: { sv: "4. Norge", en: "4. Norway", es: "4. Noruega" }, value: 84.1 },
  { id: "de", label: { sv: "5. Tyskland", en: "5. Germany", es: "5. Alemania" }, value: 84.0 },
  { id: "at", label: { sv: "6. Österrike", en: "6. Austria", es: "6. Austria" }, value: 83.9 },
  { id: "fr", label: { sv: "7. Frankrike", en: "7. France", es: "7. Francia" }, value: 83.4 },
  { id: "gb", label: { sv: "8. Storbritannien", en: "8. United Kingdom", es: "8. Reino Unido" }, value: 82.5 },
  { id: "is", label: { sv: "9. Island", en: "9. Iceland", es: "9. Islandia" }, value: 82.3 },
  { id: "cz", label: { sv: "10. Tjeckien", en: "10. Czechia", es: "10. Chequia" }, value: 82.2 }
];
DATA.charts.sdgBottom = [
  { id: "ne", label: { sv: "160. Niger", en: "160. Niger", es: "160. Níger" }, value: 49.6 },
  { id: "af", label: { sv: "161. Afghanistan", en: "161. Afghanistan", es: "161. Afganistán" }, value: 48.8 },
  { id: "er", label: { sv: "162. Eritrea", en: "162. Eritrea", es: "162. Eritrea" }, value: 48.7 },
  { id: "cd", label: { sv: "163. Kongo-Kinshasa", en: "163. DR Congo", es: "163. RD del Congo" }, value: 48.3 },
  { id: "ye", label: { sv: "164. Jemen", en: "164. Yemen", es: "164. Yemen" }, value: 47.8 },
  { id: "sd", label: { sv: "165. Sudan", en: "165. Sudan", es: "165. Sudán" }, value: 47.7 },
  { id: "so", label: { sv: "166. Somalia", en: "166. Somalia", es: "166. Somalia" }, value: 46.2 },
  { id: "td", label: { sv: "167. Tchad", en: "167. Chad", es: "167. Chad" }, value: 43.9 },
  { id: "cf", label: { sv: "168. Centralafrikanska rep.", en: "168. Central African Rep.", es: "168. Rep. Centroafricana" }, value: 43.3 },
  { id: "ss", label: { sv: "169. Sydsudan", en: "169. South Sudan", es: "169. Sudán del Sur" }, value: 39.9 }
];

/* ENERGI: växthusgasutsläpp per sektor i världen 2023, miljarder ton CO₂e.
   Källa: Our World in Data (Climate Watch 2026). */
DATA.charts.sectors = [
  { id: "el",    label: { sv: "El och värme", en: "Electricity and heat", es: "Electricidad y calor" }, value: 17.0 },
  { id: "trans", label: { sv: "Transporter", en: "Transport", es: "Transporte" }, value: 8.48 },
  { id: "agri",  label: { sv: "Jordbruk", en: "Agriculture", es: "Agricultura" }, value: 6.24 },
  { id: "manu",  label: { sv: "Tillverkning och bygg", en: "Manufacturing and construction", es: "Fabricación y construcción" }, value: 6.20 },
  { id: "fug",   label: { sv: "Läckage från bränslen", en: "Fugitive emissions", es: "Emisiones fugitivas" }, value: 3.43 },
  { id: "build", label: { sv: "Byggnader", en: "Buildings", es: "Edificios" }, value: 3.20 },
  { id: "ind",   label: { sv: "Industriprocesser", en: "Industry", es: "Industria" }, value: 3.17 },
  { id: "waste", label: { sv: "Avfall", en: "Waste", es: "Residuos" }, value: 1.95 },
  { id: "avia",  label: { sv: "Flyg och sjöfart", en: "Aviation and shipping", es: "Aviación y transporte marítimo" }, value: 1.22 },
  { id: "other", label: { sv: "Övrig förbränning", en: "Other fuel combustion", es: "Otra combustión" }, value: 0.604 },
  { id: "land",  label: { sv: "Markanvändning och skog", en: "Land use and forestry", es: "Uso del suelo y bosques" }, value: 0.467 }
];

/* TRANSPORT (Minh). Källor anges vid varje diagram i transport.html. */
DATA.charts.transportMt = [   // inrikes transporter, miljoner ton CO₂e
  { id: "y2010", label: { sv: "2010 (beräknat)", en: "2010 (estimated)", es: "2010 (estimado)" }, value: 20.6 },
  { id: "y2025", label: same("2025"), value: 16.8 },
  { id: "goal",  label: { sv: "Mål 2030", en: "2030 target", es: "Meta 2030" }, value: 6.2 }
];
DATA.charts.perKm = [         // gram CO₂e per personkilometer
  { id: "car",  label: { sv: "Bil", en: "Car", es: "Coche" }, value: 138 },
  { id: "skt",  label: same("Skånetrafiken"), value: 5 },
  { id: "rail", label: { sv: "Tåg", en: "Train", es: "Tren" }, value: 1 }
];
DATA.charts.trips = [         // antal resor 2024, miljoner
  { id: "car", label: { sv: "Bil", en: "Car", es: "Coche" }, value: 2053 },
  { id: "pt",  label: { sv: "Kollektivtrafik", en: "Public transport", es: "Transporte público" }, value: 708 }
];
DATA.charts.freight = [       // andel av godstransportarbetet 2025, procent
  { id: "truck", label: { sv: "Lastbil", en: "Truck", es: "Camión" }, value: 52.5 },
  { id: "sea",   label: { sv: "Sjöfart", en: "Shipping", es: "Transporte marítimo" }, value: 27 },
  { id: "rail",  label: { sv: "Järnväg", en: "Rail", es: "Ferrocarril" }, value: 20.5 }
];
DATA.charts.biofuel = [       // andel biodrivmedel, första kvartalet, procent
  { id: "q24", label: same("2024"), value: 13.4 },
  { id: "q25", label: same("2025"), value: 14.2 },
  { id: "q26", label: same("2026"), value: 17.2 }
];
DATA.charts.reduction = [     // reduktionsplikt, procent
  { id: "r24", label: same("2024"), value: 6 },
  { id: "r25", label: { sv: "Från juli 2025", en: "From July 2025", es: "Desde julio de 2025" }, value: 10 }
];
DATA.charts.hydrogen = [      // kg CO₂ per kg vätgas vid tillverkning
  { id: "grey",  label: { sv: "Grå vätgas (naturgas)", en: "Grey hydrogen (natural gas)", es: "Hidrógeno gris (gas natural)" }, value: 10.5,
    text: "9–12" },
  { id: "green", label: { sv: "Grön vätgas (förnybar el)", en: "Green hydrogen (renewable power)", es: "Hidrógeno verde (electricidad renovable)" }, value: 0.2,
    text: { sv: "nästan noll", en: "almost zero", es: "casi cero" } }
];

/* SOCIAL (Chris). */
DATA.charts.turnout = [       // valdeltagande i riksdagsval, procent
  [1976, 91.8], [1979, 90.7], [1982, 91.4], [1985, 89.9], [1988, 86.0], [1991, 86.7], [1994, 86.8],
  [1998, 81.4], [2002, 80.1], [2006, 82.0], [2010, 84.6], [2014, 85.8], [2018, 87.2], [2022, 84.2], [2026, 84.9]
];
DATA.charts.policeTrust = [   // andel (16–84 år) med ganska eller mycket stort förtroende för polisen, procent
  [2017, 42], [2018, 49], [2019, 52], [2020, 54], [2021, 58], [2022, 59], [2023, 54], [2024, 60], [2025, 62], [2026, 65]
];

/* --------------------------------------------------------------------------
   Hjälpfunktion: plockar ut poster ur en lista i angiven ordning.
   -------------------------------------------------------------------------- */
DATA.pick = function (list, ids) {
  return ids.map(function (id) {
    return list.filter(function (item) { return item.id === id; })[0];
  });
};

/* ==========================================================================
   QUIZFRÅGOR
   --------------------------------------------------------------------------
   Två typer, enligt kravspecifikationen:
     "choice" – flerval: fyra alternativ, ett är rätt.
                options: [{ id, label, value? }], correct: id för rätt svar.
                Har alternativen "value" ritas de som stapeldiagram efter svaret.
     "rank"   – rangordning med 3–6 alternativ.
                items: [{ id, label, value }]. Rätt ordning räknas ut från value.
                order: "desc" (högst först, standard) eller "asc" (lägst först).
   Gemensamma fält:
     area        – delområde (kost, energi, transport, social)
     prompt      – frågan
     hint        – kort hjälptext (valfri)
     explanation – förklaring som visas efter svaret
     source      – nyckel i DATA.sources: länken "Läs mer"
     section     – avsnitt på områdessidan, t.ex. "kost.html#protein"
     chart       – (valfritt) diagram efter svaret: { items, unit, decimals }
     bubbles     – (valfritt) rörligt bubbeldiagram efter svaret: { set, track }
   ========================================================================== */
DATA.questions = [

  /* ------------------------------ KOST (Herman) ------------------------------ */
  {
    id: "kost-land", area: "kost", type: "choice",
    prompt: { sv: "Vilken typ av kost kräver minst mark?",
              en: "Which type of diet needs the least land?",
              es: "¿Qué tipo de dieta necesita menos tierra?" },
    options: [
      { id: "a", label: { sv: "Kost med nästan bara kött (carnivore)", en: "A diet of almost only meat (carnivore)", es: "Una dieta casi solo de carne (carnívora)" } },
      { id: "b", label: { sv: "Vegansk kost", en: "Vegan diet", es: "Dieta vegana" } },
      { id: "c", label: { sv: "Fisk och vilt", en: "Fish and game", es: "Pescado y caza" } },
      { id: "d", label: { sv: "Blandad kost med kött och växter", en: "Mixed diet with meat and plants", es: "Dieta mixta con carne y vegetales" } }
    ],
    correct: "b",
    explanation: {
      sv: "Vegansk kost. Växter ligger på en lägre trofinivå än djur som äter växter. Om vi äter växterna direkt behövs mindre mark än om vi först ger dem till djur och sedan äter djuren.",
      en: "A vegan diet. Plants are at a lower trophic level than the animals that eat them. Eating plants directly needs less land than first feeding them to animals and then eating the animals.",
      es: "La dieta vegana. Las plantas están en un nivel trófico más bajo que los animales que las comen. Comer plantas directamente necesita menos tierra que dárselas primero a los animales y después comer los animales."
    },
    source: "ugglan", section: "kost.html#mark"
  },
  {
    id: "kost-protein", area: "kost", type: "choice",
    prompt: { sv: "Vad är en utmaning med vegansk kost?",
              en: "What is a challenge with a vegan diet?",
              es: "¿Cuál es un reto de la dieta vegana?" },
    options: [
      { id: "a", label: { sv: "Att få i sig tillräckligt med fibrer", en: "Getting enough fibre", es: "Tomar suficiente fibra" } },
      { id: "b", label: { sv: "Att få i sig tillräckligt med fett", en: "Getting enough fat", es: "Tomar suficiente grasa" } },
      { id: "c", label: { sv: "Att få i sig alla sockerarter", en: "Getting all types of sugar", es: "Tomar todos los tipos de azúcar" } },
      { id: "d", label: { sv: "Brist på vissa aminosyror", en: "A lack of certain amino acids", es: "La falta de ciertos aminoácidos" } }
    ],
    correct: "d",
    explanation: {
      sv: "Brist på vissa aminosyror. Många veganska proteinkällor innehåller för lite av någon av de essentiella aminosyrorna. Därför är det bra att kombinera dem, till exempel baljväxter med spannmål.",
      en: "A lack of certain amino acids. Many vegan protein sources contain too little of one of the essential amino acids. That is why it helps to combine them, for example pulses with grains.",
      es: "La falta de ciertos aminoácidos. Muchas fuentes de proteína vegana tienen muy poco de alguno de los aminoácidos esenciales. Por eso conviene combinarlas, por ejemplo legumbres con cereales."
    },
    source: "slvFull", section: "kost.html#protein"
  },
  {
    id: "kost-monokultur", area: "kost", type: "choice",
    prompt: { sv: "Vad stämmer om jordbruk med monokultur, där man bara odlar en gröda på stora ytor?",
              en: "What is true about monoculture farming, where only one crop is grown over large areas?",
              es: "¿Qué es cierto sobre el monocultivo, en el que se cultiva un solo producto en grandes superficies?" },
    options: [
      { id: "a", label: { sv: "Det är bra för fåglar", en: "It is good for birds", es: "Es bueno para las aves" } },
      { id: "b", label: { sv: "Det är bra för den biologiska mångfalden", en: "It is good for biodiversity", es: "Es bueno para la biodiversidad" } },
      { id: "c", label: { sv: "Det är dåligt, eftersom det kräver mer mark", en: "It is bad, because it needs more land", es: "Es malo, porque necesita más tierra" } },
      { id: "d", label: { sv: "Det är dåligt för pollinatörer", en: "It is bad for pollinators", es: "Es malo para los polinizadores" } }
    ],
    correct: "d",
    explanation: {
      sv: "Det är dåligt för pollinatörer. Bin behöver en varierad kost, precis som vi. Om ett bisamhälle bara har en enda gröda omkring sig hittar bina inte tillräckligt varierad mat.",
      en: "It is bad for pollinators. Bees need a varied diet, just like us. If a bee colony is surrounded by a single crop, the bees cannot find varied enough food.",
      es: "Es malo para los polinizadores. Las abejas necesitan una dieta variada, igual que nosotros. Si una colmena está rodeada de un solo cultivo, las abejas no encuentran comida lo bastante variada."
    },
    source: "nvPollinator", section: "kost.html#mangfald"
  },
  {
    id: "kost-lokalt", area: "kost", type: "choice",
    prompt: { sv: "Vad kan vi göra för att maten ska behöva transporteras mindre?",
              en: "What can we do so that food needs less transport?",
              es: "¿Qué podemos hacer para que la comida necesite menos transporte?" },
    options: [
      { id: "a", label: { sv: "Köpa mat som odlats i Sverige", en: "Buy food grown in Sweden", es: "Comprar comida cultivada en Suecia" } },
      { id: "b", label: { sv: "Köpa ekologiskt", en: "Buy organic", es: "Comprar ecológico" } },
      { id: "c", label: { sv: "Köpa veganskt", en: "Buy vegan", es: "Comprar vegano" } },
      { id: "d", label: { sv: "Köpa fisk", en: "Buy fish", es: "Comprar pescado" } }
    ],
    correct: "a",
    explanation: {
      sv: "Köpa mat som odlats i Sverige. Mat som odlas nära behöver inte fraktas lika långt som till exempel mat från Sydamerika. Det kräver att vi odlar det som passar vårt klimat.",
      en: "Buy food grown in Sweden. Food grown nearby does not have to travel as far as, for example, food from South America. This means growing what suits our climate.",
      es: "Comprar comida cultivada en Suecia. La comida cultivada cerca no tiene que viajar tanto como, por ejemplo, la de Sudamérica. Para ello hay que cultivar lo que se adapta a nuestro clima."
    },
    // Hermans text anger ingen källa för detta. "Läs mer" leder till avsnittet på sidan Kost.
    source: null, section: "kost.html#lokalt"
  },

  /* ------------------------------ ENERGI (Andi) ------------------------------ */
  {
    id: "energi-fornybar", area: "energi", type: "choice",
    prompt: { sv: "Vad är förnybar energi?", en: "What is renewable energy?", es: "¿Qué es la energía renovable?" },
    options: [
      { id: "a", label: { sv: "Energi från fossila bränslen", en: "Energy from fossil fuels", es: "Energía de combustibles fósiles" } },
      { id: "b", label: { sv: "En evighetsmaskin som inte behöver tillförd energi", en: "A perpetual motion machine that needs no energy input", es: "Una máquina de movimiento perpetuo que no necesita energía" } },
      { id: "c", label: { sv: "Energi från naturliga källor som hela tiden förnyas", en: "Energy from natural sources that are constantly renewed", es: "Energía de fuentes naturales que se renuevan constantemente" } },
      { id: "d", label: { sv: "Elektricitet", en: "Electricity", es: "Electricidad" } }
    ],
    correct: "c",
    explanation: {
      sv: "Förnybar energi kommer från naturliga källor som hela tiden förnyas, som sol, vind och vatten. Den tar inte slut, till skillnad från kol, olja och gas.",
      en: "Renewable energy comes from natural sources that are constantly renewed, such as sun, wind and water. It does not run out, unlike coal, oil and gas.",
      es: "La energía renovable procede de fuentes naturales que se renuevan constantemente, como el sol, el viento y el agua. No se agota, a diferencia del carbón, el petróleo y el gas."
    },
    source: "vattenfall", section: "energi.html#fornybar"
  },
  {
    id: "energi-karnkraft", area: "energi", type: "choice",
    prompt: { sv: "Vilken av de här energikällorna är inte förnybar?",
              en: "Which of these energy sources is not renewable?",
              es: "¿Cuál de estas fuentes de energía no es renovable?" },
    options: [
      { id: "a", label: { sv: "Solkraft", en: "Solar power", es: "Energía solar" } },
      { id: "b", label: { sv: "Kärnkraft", en: "Nuclear power", es: "Energía nuclear" } },
      { id: "c", label: { sv: "Vindkraft", en: "Wind power", es: "Energía eólica" } },
      { id: "d", label: { sv: "Vattenkraft", en: "Hydropower", es: "Energía hidráulica" } }
    ],
    correct: "b",
    explanation: {
      sv: "Kärnkraft. Den ger nästan inga utsläpp av växthusgaser och räknas därför som fossilfri. Men uran är en ändlig resurs, så kärnkraft är inte förnybar.",
      en: "Nuclear power. It causes almost no greenhouse gas emissions and is therefore counted as fossil-free. But uranium is a finite resource, so nuclear power is not renewable.",
      es: "La energía nuclear. Casi no emite gases de efecto invernadero y por eso se considera libre de fósiles. Pero el uranio es un recurso limitado, así que la energía nuclear no es renovable."
    },
    source: "vattenfall", section: "energi.html#fornybar"
  },
  {
    id: "energi-sektorer", area: "energi", type: "rank", order: "desc",
    prompt: { sv: "Rangordna sektorerna efter hur mycket växthusgaser de släppte ut i världen 2023.",
              en: "Rank the sectors by how much greenhouse gas they emitted worldwide in 2023.",
              es: "Ordena los sectores según cuántos gases de efecto invernadero emitieron en el mundo en 2023." },
    hint: { sv: "Högst utsläpp överst. Dra raderna eller använd pilknapparna.",
            en: "Highest emissions at the top. Drag the rows or use the arrow buttons.",
            es: "Las mayores emisiones arriba. Arrastra las filas o usa los botones de flecha." },
    unit: { sv: "miljarder ton", en: "billion tonnes", es: "mil millones de t" }, decimals: 1,
    items: "sectorsRank", // fylls i nedan från DATA.charts.sectors
    explanation: {
      sv: "El och värme släpper ut mest, 17 miljarder ton. Det är dubbelt så mycket som alla transporter. Därför är det så viktigt att el och värme kommer från förnybara källor.",
      en: "Electricity and heat emit the most, 17 billion tonnes. That is twice as much as all transport. This is why it matters so much that electricity and heat come from renewable sources.",
      es: "La electricidad y el calor son los que más emiten, 17 mil millones de toneladas. Es el doble que todo el transporte. Por eso es tan importante que la electricidad y el calor procedan de fuentes renovables."
    },
    source: "owidSector", section: "energi.html#utslapp"
  },
  {
    id: "energi-vatten", area: "energi", type: "choice",
    prompt: { sv: "Ungefär hur stor del av Sveriges el kommer från vattenkraft?",
              en: "Roughly how much of Sweden’s electricity comes from hydropower?",
              es: "¿Aproximadamente qué parte de la electricidad de Suecia procede de la energía hidráulica?" },
    options: [
      { id: "a", label: { sv: "5–10 procent", en: "5–10 per cent", es: "Entre el 5 y el 10 %" } },
      { id: "b", label: { sv: "30–45 procent", en: "30–45 per cent", es: "Entre el 30 y el 45 %" } },
      { id: "c", label: { sv: "70–80 procent", en: "70–80 per cent", es: "Entre el 70 y el 80 %" } },
      { id: "d", label: { sv: "Nästan all el", en: "Almost all electricity", es: "Casi toda la electricidad" } }
    ],
    correct: "b",
    explanation: {
      sv: "Mellan 30 och 45 procent, beroende på hur mycket det regnar och snöar under året. Vattenkraften använder vattnets kretslopp: vatten som rinner genom en damm driver turbiner som gör el.",
      en: "Between 30 and 45 per cent, depending on how much rain and snow falls during the year. Hydropower uses the water cycle: water flowing through a dam drives turbines that make electricity.",
      es: "Entre el 30 y el 45 %, según cuánto llueva y nieve durante el año. La energía hidráulica usa el ciclo del agua: el agua que pasa por una presa mueve turbinas que producen electricidad."
    },
    source: "nsfVatten", section: "energi.html#vattenkraft"
  },

  /* ---------------------------- TRANSPORT (Minh) ---------------------------- */
  {
    id: "transport-andel", area: "transport", type: "choice",
    prompt: { sv: "Ungefär hur stor del av Sveriges utsläpp av växthusgaser kommer från transporter?",
              en: "Roughly what share of Sweden’s greenhouse gas emissions comes from transport?",
              es: "¿Aproximadamente qué parte de las emisiones de gases de efecto invernadero de Suecia procede del transporte?" },
    options: [
      { id: "a", label: { sv: "En tjugondel", en: "A twentieth", es: "Una vigésima parte" } },
      { id: "b", label: { sv: "En tiondel", en: "A tenth", es: "Una décima parte" } },
      { id: "c", label: { sv: "En tredjedel", en: "A third", es: "Un tercio" } },
      { id: "d", label: { sv: "Hälften", en: "Half", es: "La mitad" } }
    ],
    correct: "c",
    explanation: {
      sv: "Ungefär en tredjedel. Transporter är en av de största källorna till utsläpp. Utsläppen minskade med 4 procent 2025 jämfört med 2024. Målet är minst 70 procent lägre utsläpp 2030 än 2010.",
      en: "About a third. Transport is one of the largest sources of emissions. Emissions fell by 4 per cent in 2025 compared with 2024. The target is at least 70 per cent lower emissions in 2030 than in 2010.",
      es: "Aproximadamente un tercio. El transporte es una de las mayores fuentes de emisiones. Las emisiones bajaron un 4 % en 2025 respecto a 2024. La meta es reducirlas al menos un 70 % en 2030 respecto a 2010."
    },
    source: "nvTransport", section: "transport.html#utslapp",
    chart: { items: "transportMt", unit: { sv: "Mt CO₂e", en: "Mt CO₂e", es: "Mt CO₂e" }, decimals: 1 }
  },
  {
    id: "transport-rank", area: "transport", type: "rank", order: "asc",
    prompt: { sv: "Sortera från lägst till högst utsläpp per personkilometer.",
              en: "Sort from lowest to highest emissions per passenger-kilometre.",
              es: "Ordena de menos a más emisiones por pasajero-kilómetro." },
    hint: { sv: "Lägst utsläpp överst. Skånetrafikens siffror.",
            en: "Lowest emissions at the top. Figures from Skånetrafiken.",
            es: "Las menores emisiones arriba. Datos de Skånetrafiken." },
    unit: { sv: "g CO₂e", en: "g CO₂e", es: "g CO₂e" }, decimals: 0,
    items: [
      { id: "car",  label: { sv: "Bil", en: "Car", es: "Coche" }, value: 138 },
      { id: "rail", label: { sv: "Tåg", en: "Train", es: "Tren" }, value: 1 },
      { id: "skt",  label: { sv: "Skånetrafikens resor i genomsnitt", en: "Skånetrafiken trips on average", es: "Viajes de Skånetrafiken de media" }, value: 5 }
    ],
    explanation: {
      sv: "Tåg 1 gram, Skånetrafiken 5 gram och bil 138 gram per personkilometer. Ett fullt fordon delar utsläppen på många passagerare. Bilens siffra är Skånetrafikens egen beräkning med 1,3 personer per bil.",
      en: "Train 1 gram, Skånetrafiken 5 grams and car 138 grams per passenger-kilometre. A full vehicle shares its emissions among many passengers. The car figure is Skånetrafiken’s own estimate with 1.3 people per car.",
      es: "Tren 1 gramo, Skånetrafiken 5 gramos y coche 138 gramos por pasajero-kilómetro. Un vehículo lleno reparte sus emisiones entre muchos pasajeros. La cifra del coche es un cálculo de Skånetrafiken con 1,3 personas por coche."
    },
    source: "skanetrafiken", section: "transport.html#kollektivtrafik"
  },
  {
    id: "transport-gods", area: "transport", type: "choice",
    prompt: { sv: "Hur stor del av godstransporterna i Sverige gick med lastbil 2025?",
              en: "How much of Sweden’s freight transport went by truck in 2025?",
              es: "¿Qué parte del transporte de mercancías de Suecia se hizo en camión en 2025?" },
    options: [
      { id: "a", label: { sv: "Ungefär en tiondel", en: "About a tenth", es: "Aproximadamente una décima parte" } },
      { id: "b", label: { sv: "Ungefär en fjärdedel", en: "About a quarter", es: "Aproximadamente una cuarta parte" } },
      { id: "c", label: { sv: "Drygt hälften", en: "Just over half", es: "Algo más de la mitad" } },
      { id: "d", label: { sv: "Nästan allt", en: "Almost all", es: "Casi todo" } }
    ],
    correct: "c",
    explanation: {
      sv: "Drygt hälften: lastbil 52,5 procent, sjöfart 27 procent och järnväg 20,5 procent av 98,8 miljarder tonkilometer. Eftersom lastbilen dominerar finns mycket att vinna på att flytta gods till järnväg och sjöfart.",
      en: "Just over half: truck 52.5 per cent, shipping 27 per cent and rail 20.5 per cent of 98.8 billion tonne-kilometres. Because trucks dominate, much can be gained by moving freight to rail and shipping.",
      es: "Algo más de la mitad: camión 52,5 %, transporte marítimo 27 % y ferrocarril 20,5 % de 98 800 millones de toneladas-kilómetro. Como domina el camión, se puede ganar mucho pasando mercancías al tren y al barco."
    },
    source: "trafaArbete", section: "transport.html#gods",
    chart: { items: "freight", unit: "%", decimals: 1 }
  },
  {
    id: "transport-vatgas", area: "transport", type: "choice",
    prompt: { sv: "När är vätgas klimatsmart?", en: "When is hydrogen climate-smart?", es: "¿Cuándo es el hidrógeno respetuoso con el clima?" },
    options: [
      { id: "a", label: { sv: "Alltid, eftersom det bara blir vatten", en: "Always, because it only turns into water", es: "Siempre, porque solo se convierte en agua" } },
      { id: "b", label: { sv: "Bara om den tillverkas med förnybar el", en: "Only if it is made with renewable electricity", es: "Solo si se produce con electricidad renovable" } },
      { id: "c", label: { sv: "Bara om den fraktas med lastbil", en: "Only if it is transported by truck", es: "Solo si se transporta en camión" } },
      { id: "d", label: { sv: "Aldrig", en: "Never", es: "Nunca" } }
    ],
    correct: "b",
    explanation: {
      sv: "Bara om den tillverkas med förnybar el. Utsläppen uppstår när vätgasen tillverkas, inte när den används. Grå vätgas görs av naturgas och ger 9–12 kilo koldioxid per kilo vätgas. Grön vätgas görs med förnybar el.",
      en: "Only if it is made with renewable electricity. The emissions happen when hydrogen is made, not when it is used. Grey hydrogen is made from natural gas and gives 9–12 kilos of carbon dioxide per kilo of hydrogen. Green hydrogen is made with renewable electricity.",
      es: "Solo si se produce con electricidad renovable. Las emisiones se producen al fabricar el hidrógeno, no al usarlo. El hidrógeno gris se hace con gas natural y emite entre 9 y 12 kilos de dióxido de carbono por kilo de hidrógeno. El verde se hace con electricidad renovable."
    },
    source: "volvo", section: "transport.html#vatgas"
  },

  /* ------------------------------ SOCIAL (Chris) ------------------------------ */
  {
    id: "social-fattigdom", area: "social", type: "choice",
    prompt: { sv: "Ungefär hur stor del av världens befolkning lever i extrem fattigdom, på under 3 dollar om dagen, år 2026?",
              en: "Roughly what share of the world’s population lives in extreme poverty, on under 3 dollars a day, in 2026?",
              es: "¿Aproximadamente qué parte de la población mundial vive en pobreza extrema, con menos de 3 dólares al día, en 2026?" },
    options: [
      { id: "a", label: { sv: "Ungefär 1 procent", en: "About 1 per cent", es: "Alrededor del 1 %" } },
      { id: "b", label: { sv: "Ungefär 10 procent", en: "About 10 per cent", es: "Alrededor del 10 %" } },
      { id: "c", label: { sv: "Ungefär 25 procent", en: "About 25 per cent", es: "Alrededor del 25 %" } },
      { id: "d", label: { sv: "Ungefär 50 procent", en: "About 50 per cent", es: "Alrededor del 50 %" } }
    ],
    correct: "b",
    explanation: {
      sv: "Ungefär 10 procent, eller 826 miljoner människor. År 1990 levde cirka 2,3 miljarder i extrem fattigdom. Spela upp diagrammet och se hur länderna har blivit rikare och friskare sedan 1800.",
      en: "About 10 per cent, or 826 million people. In 1990, about 2.3 billion lived in extreme poverty. Play the chart and watch countries grow richer and healthier since 1800.",
      es: "Alrededor del 10 %, es decir, 826 millones de personas. En 1990, unos 2300 millones vivían en pobreza extrema. Reproduce el gráfico y mira cómo los países se han vuelto más ricos y sanos desde 1800."
    },
    source: "unSdg2026", section: "social.html#jamlikhet",
    bubbles: { set: "lex", track: ["SWE", "CHN", "IND", "NGA"] }
  },
  {
    id: "social-val", area: "social", type: "rank", order: "desc",
    prompt: { sv: "Rangordna grupperna efter hur stor andel som röstade i riksdagsvalet 2022.",
              en: "Rank the groups by what share of them voted in the 2022 Swedish general election.",
              es: "Ordena los grupos según qué parte de ellos votó en las elecciones generales suecas de 2022." },
    hint: { sv: "Högst valdeltagande överst.", en: "Highest turnout at the top.", es: "La mayor participación arriba." },
    unit: "%", decimals: 0,
    items: [
      { id: "post",   label: { sv: "Eftergymnasial utbildning", en: "Post-secondary education", es: "Estudios postsecundarios" }, value: 93 },
      { id: "dom",    label: { sv: "Inrikes födda", en: "Born in Sweden", es: "Nacidos en Suecia" }, value: 89 },
      { id: "dis",    label: { sv: "Personer med funktionsnedsättning", en: "People with a disability", es: "Personas con discapacidad" }, value: 76 },
      { id: "pre",    label: { sv: "Förgymnasial utbildning", en: "Compulsory schooling only", es: "Solo educación obligatoria" }, value: 74 },
      { id: "for",    label: { sv: "Utrikes födda", en: "Born abroad", es: "Nacidos en el extranjero" }, value: 67 }
    ],
    explanation: {
      sv: "Valdeltagandet skiljer sig mycket mellan grupper: från 93 procent bland personer med eftergymnasial utbildning till 67 procent bland utrikes födda. När vissa grupper röstar mindre blir deras behov mindre synliga i politiken.",
      en: "Turnout varies a lot between groups: from 93 per cent among people with post-secondary education to 67 per cent among people born abroad. When some groups vote less, their needs become less visible in politics.",
      es: "La participación varía mucho entre grupos: del 93 % entre quienes tienen estudios postsecundarios al 67 % entre los nacidos en el extranjero. Cuando algunos grupos votan menos, sus necesidades se ven menos en la política."
    },
    source: "scbVal2022", section: "social.html#delaktighet"
  },
  {
    id: "social-van", area: "social", type: "choice",
    prompt: { sv: "Ungefär hur många svenskar saknar en nära vän?",
              en: "Roughly how many people in Sweden lack a close friend?",
              es: "¿Aproximadamente cuántas personas en Suecia no tienen un amigo cercano?" },
    options: [
      { id: "a", label: { sv: "Cirka 7 000", en: "About 7,000", es: "Unas 7000" } },
      { id: "b", label: { sv: "Cirka 70 000", en: "About 70,000", es: "Unas 70 000" } },
      { id: "c", label: { sv: "Över 700 000", en: "Over 700,000", es: "Más de 700 000" } },
      { id: "d", label: { sv: "Cirka 7 miljoner", en: "About 7 million", es: "Unos 7 millones" } }
    ],
    correct: "c",
    explanation: {
      sv: "Över 700 000. Ensamhet är vanligast bland unga och äldre, ensamboende, personer med funktionsnedsättning, sjukskrivna och arbetslösa. Sverige fick sin första nationella strategi mot ensamhet 2025.",
      en: "Over 700,000. Loneliness is most common among young and older people, people living alone, people with disabilities, people on sick leave and the unemployed. Sweden got its first national strategy against loneliness in 2025.",
      es: "Más de 700 000. La soledad es más común entre jóvenes y mayores, personas que viven solas, personas con discapacidad, de baja por enfermedad o en paro. Suecia tuvo su primera estrategia nacional contra la soledad en 2025."
    },
    source: "fhmEnsamhet", section: "social.html#sammanhallning"
  },
  {
    id: "social-polis", area: "social", type: "choice",
    prompt: { sv: "Hur har förtroendet för polisen förändrats sedan 2017?",
              en: "How has trust in the police changed since 2017?",
              es: "¿Cómo ha cambiado la confianza en la policía desde 2017?" },
    options: [
      { id: "a", label: { sv: "Det har sjunkit från 65 till 42 procent", en: "It has fallen from 65 to 42 per cent", es: "Ha bajado del 65 al 42 %" } },
      { id: "b", label: { sv: "Det har ökat från 42 till 65 procent", en: "It has risen from 42 to 65 per cent", es: "Ha subido del 42 al 65 %" } },
      { id: "c", label: { sv: "Det är oförändrat, runt 50 procent", en: "It is unchanged, around 50 per cent", es: "No ha cambiado, alrededor del 50 %" } },
      { id: "d", label: { sv: "Det har ökat från 20 till 30 procent", en: "It has risen from 20 to 30 per cent", es: "Ha subido del 20 al 30 %" } }
    ],
    correct: "b",
    explanation: {
      sv: "Det har ökat från 42 till 65 procent. Samtidigt känner sig var fjärde svensk otrygg ute sent på kvällen i sitt eget bostadsområde. Den upplevda tryggheten följer inte alltid den faktiska brottsligheten.",
      en: "It has risen from 42 to 65 per cent. At the same time, one in four people in Sweden feels unsafe out late in the evening in their own neighbourhood. How safe people feel does not always follow actual crime.",
      es: "Ha subido del 42 al 65 %. Al mismo tiempo, una de cada cuatro personas en Suecia se siente insegura al salir tarde por la noche en su propio barrio. La seguridad que se siente no siempre sigue a la delincuencia real."
    },
    source: "polisen2026", section: "social.html#trygghet",
    line: { points: "policeTrust", unit: "%", min: 30, max: 70, step: 10 }
  }
];

/* Rangordningsfrågan om sektorer: fem sektorer med tydliga skillnader. */
DATA.questions.forEach(function (q) {
  if (q.items === "sectorsRank") q.items = DATA.pick(DATA.charts.sectors, ["build", "el", "waste", "agri", "trans"]);
  if (q.chart && typeof q.chart.items === "string") q.chart.items = DATA.charts[q.chart.items];
  if (q.line && typeof q.line.points === "string") q.line.points = DATA.charts[q.line.points];
});

/* --------------------------------------------------------------------------
   Byt alla { sv, en, es }-objekt ovan mot texten på det valda språket.
   Måste ligga sist i filen, efter att all data är definierad.
   -------------------------------------------------------------------------- */
I18N.localize(DATA);
