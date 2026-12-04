/* ==========================================================================
   data.js
   --------------------------------------------------------------------------
   Källor, diagramdata och alla quizfrågor samlas här, på ett enda ställe.
   Vill man uppdatera en siffra eller lägga till en fråga ändrar man bara
   i den här filen. Sidorna och quizen läser allt härifrån.

   Språk: all text är svenska. Tal skrivs med punkt i koden (4.7) och
   visas med decimalkomma (4,7) av js/charts.js.

   Varför .js och inte .json? Sidorna ska fungera direkt från en mapp
   (file://), och där får webbläsaren inte läsa JSON-filer med fetch().
   En vanlig <script>-fil laddas alltid.

   Innehållet kommer från gruppens texter:
     Kost – Herman, Energi – Andi, Transport – Minh, Social – Chris.
   ========================================================================== */

var DATA = {};

/* --------------------------------------------------------------------------
   KÄLLOR
   Varje källa har ett namn och en länk till den exakta sidan.
   Diagram och quizfrågor pekar på en nyckel här, t.ex. "nvTransport".
   -------------------------------------------------------------------------- */
DATA.sources = {
  // Startsidan
  sdr2026:      { name: "SDSN, Sustainable Development Report 2026: SDG Index (via Nation Thailand, 29 juni 2026)",
                  url: "https://www.nationthailand.com/sustainability/net-zero/40068008" },
  // Kost
  ugglan:       { name: "Ugglans Biologi: Näringspyramiden", url: "https://biologi.ugglansno.se/naringspyramiden/" },
  ehinger:      { name: "Magnus Ehinger: Energiflödet i ekosystemet",
                  url: "https://undervisning.ehinger.nu/amnen/biologi-1/lektioner/ekologi/energiflodet-i-ekosystemet.html" },
  slvFull:      { name: "Livsmedelsverket: Hur får man i sig fullvärdigt protein som vegan?",
                  url: "https://fragor.livsmedelsverket.se/org/livsmedelsverket/d/fullvardigt-protein/" },
  nvPollinator: { name: "Naturvårdsverket: Vilda pollinatörer",
                  url: "https://www.naturvardsverket.se/amnesomraden/pollinering/vilda-pollinatorer-och-pollinering/vilda-pollinatorer/" },
  // Energi
  owidSector:   { name: "Our World in Data: Greenhouse gas emissions by sector (data: Climate Watch 2026)",
                  url: "https://ourworldindata.org/emissions-by-sector" },
  vattenfall:   { name: "Vattenfall: Förnybar eller fossilfri energi?",
                  url: "https://www.vattenfall.se/fokus/hallbarhet/fornybar-eller-fossilfri-energi/" },
  unRenewable:  { name: "FN: What is renewable energy?", url: "https://www.un.org/en/climatechange/what-is-renewable-energy" },
  nsfVatten:    { name: "Naturskyddsföreningen: Hur fungerar vattenkraft?",
                  url: "https://www.naturskyddsforeningen.se/faktablad/hur-fungerar-vattenkraft/" },
  owidTime:     { name: "Our World in Data: owid-co2-data (Global Carbon Budget 2025, Maddison Project Database 2023, befolkningsdata)",
                  url: "https://github.com/owid/co2-data" },
  // Transport
  nvTransport:  { name: "Naturvårdsverket: Växthusgaser, utsläpp från inrikes transporter",
                  url: "https://www.naturvardsverket.se/data-och-statistik/klimat/vaxthusgaser-utslapp-fran-inrikes-transporter/" },
  skanetrafiken:{ name: "Skånetrafiken: Hållbarhetsredovisning 2024",
                  url: "https://www.skanetrafiken.se/globalassets/dokumentbank/miljo/hallbarhetsredovisning-2024-210x297mm-28-april.pdf" },
  trafaResvanor:{ name: "Trafikanalys: Resvanor i Sverige 2024",
                  url: "https://prod.trafa.se/globalassets/statistik/resvanor/2025/resvanor-i-sverige-2024.pdf" },
  trafaArbete:  { name: "Trafikanalys: Transportarbete i Sverige 2000–2025",
                  url: "https://www.trafa.se/globalassets/statistik/transportarbete/2025/transportarbete-i-sverige-2000-2025.pdf" },
  drivkraft2026:{ name: "Drivkraft Sverige: Omställningsbarometern 2026 nr 2",
                  url: "https://drivkraftsverige.se/wp-content/uploads/2026/06/DS-2026-OBnr2-slutlig.pdf" },
  ekonomifakta: { name: "Ekonomifakta: Reduktionsplikt",
                  url: "https://www.ekonomifakta.se/sakomraden/energi/styrmedel/reduktionsplikt_1211453.html" },
  volvo:        { name: "Volvokoncernen: Vätgas och bränsleceller",
                  url: "https://www.volvogroup.com/se/sustainable-transportation/sustainable-solutions/hydrogen-fuel-cells.html" },
  // Social
  unSdg2026:    { name: "FN: The Sustainable Development Goals Report 2026, mål 1", url: "https://unstats.un.org/sdgs/report/2026/Goal-01/" },
  worldBank:    { name: "Världsbanken: Poverty", url: "https://www.worldbank.org/poverty" },
  scbVal2022:   { name: "SCB: Valdeltagandeundersökningen 2022",
                  url: "https://www.scb.se/hitta-statistik/statistik-efter-amne/demokrati/allmanna-val/allmanna-val-valdeltagandeundersokningen/pong/statistiknyhet/allmanna-val-valdeltagandeundersokningen-2022/" },
  guVal:        { name: "Göteborgs universitet: Valresultat i Sverige 1921–2014",
                  url: "https://www.gu.se/sites/default/files/2020-06/2018-1%20Valresultat%20i%20Sverige%201921-2014.pdf" },
  tv4Val2026:   { name: "TT via TV4: Valet sluträknat (2026)",
                  url: "https://www.tv4.se/artikel/tt-260919-valroster1-ea11dc1b/valet-slutraknat-var-tredje-riksdagsledamot-ny" },
  polisen2026:  { name: "Polisen: Oron för brottsligheten minskar och förtroendet för polisen ökar (2026)",
                  url: "https://polisen.se/aktuellt/nyheter/nationell/2026/oktober/oron-for-brottsligheten-minskar-och-fortroendet-for-polisen-okar/" },
  fhmEnsamhet:  { name: "Folkhälsomyndigheten via TT: Ensamhet är vår tids tysta folkhälsokris",
                  url: "https://via.tt.se/pressmeddelande/4423696/ensamhet-ar-var-tids-tysta-folkhalsokris-darfor-behovs-fler-vagar-till-gemenskap?lang=sv" },
  gapminder:    { name: "Gapminder: öppna data (Fast Track och Systema Globalis), CC BY 4.0",
                  url: "https://github.com/open-numbers/ddf--gapminder--fasttrack" }
};

/* --------------------------------------------------------------------------
   DELOMRÅDEN. Nyckeln (t.ex. "kost") används som CSS-klass för färgen och
   som adress till quizen (spel.html#kost).
   -------------------------------------------------------------------------- */
DATA.areas = {
  kost:      { name: "Kost", page: "kost.html" },
  energi:    { name: "Energi",      page: "energi.html" },
  transport: { name: "Transport",   page: "transport.html" },
  social:    { name: "Social",       page: "social.html" }
};

/* ==========================================================================
   DIAGRAMDATA för sidorna. Varje diagram ritas av js/main.js.
   ========================================================================== */
DATA.charts = {};

/* STARTSIDAN: SDG-index 2026 (0–100), de tio bästa och de tio sämsta av 169 länder. */
DATA.charts.sdgTop = [
  { id: "fi", label: "1. Finland", value: 87.4 },
  { id: "se", label: "2. Sverige", value: 86.3 },
  { id: "dk", label: "3. Danmark", value: 85.7 },
  { id: "no", label: "4. Norge", value: 84.1 },
  { id: "de", label: "5. Tyskland", value: 84.0 },
  { id: "at", label: "6. Österrike", value: 83.9 },
  { id: "fr", label: "7. Frankrike", value: 83.4 },
  { id: "gb", label: "8. Storbritannien", value: 82.5 },
  { id: "is", label: "9. Island", value: 82.3 },
  { id: "cz", label: "10. Tjeckien", value: 82.2 }
];
DATA.charts.sdgBottom = [
  { id: "ne", label: "160. Niger", value: 49.6 },
  { id: "af", label: "161. Afghanistan", value: 48.8 },
  { id: "er", label: "162. Eritrea", value: 48.7 },
  { id: "cd", label: "163. Kongo-Kinshasa", value: 48.3 },
  { id: "ye", label: "164. Jemen", value: 47.8 },
  { id: "sd", label: "165. Sudan", value: 47.7 },
  { id: "so", label: "166. Somalia", value: 46.2 },
  { id: "td", label: "167. Tchad", value: 43.9 },
  { id: "cf", label: "168. Centralafrikanska rep.", value: 43.3 },
  { id: "ss", label: "169. Sydsudan", value: 39.9 }
];

/* ENERGI: växthusgasutsläpp per sektor i världen 2023, miljarder ton CO₂e.
   Källa: Our World in Data (Climate Watch 2026). */
DATA.charts.sectors = [
  { id: "el",    label: "El och värme", value: 17.0 },
  { id: "trans", label: "Transporter", value: 8.48 },
  { id: "agri",  label: "Jordbruk", value: 6.24 },
  { id: "manu",  label: "Tillverkning och bygg", value: 6.20 },
  { id: "fug",   label: "Läckage från bränslen", value: 3.43 },
  { id: "build", label: "Byggnader", value: 3.20 },
  { id: "ind",   label: "Industriprocesser", value: 3.17 },
  { id: "waste", label: "Avfall", value: 1.95 },
  { id: "avia",  label: "Flyg och sjöfart", value: 1.22 },
  { id: "other", label: "Övrig förbränning", value: 0.604 },
  { id: "land",  label: "Markanvändning och skog", value: 0.467 }
];

/* TRANSPORT (Minh). Källor anges vid varje diagram i transport.html. */
DATA.charts.transportMt = [   // inrikes transporter, miljoner ton CO₂e
  { id: "y2010", label: "2010 (beräknat)", value: 20.6 },
  { id: "y2025", label: "2025", value: 16.8 },
  { id: "goal",  label: "Mål 2030", value: 6.2 }
];
DATA.charts.perKm = [         // gram CO₂e per personkilometer
  { id: "car",  label: "Bil", value: 138 },
  { id: "skt",  label: "Skånetrafiken", value: 5 },
  { id: "rail", label: "Tåg", value: 1 }
];
DATA.charts.trips = [         // antal resor 2024, miljoner
  { id: "car", label: "Bil", value: 2053 },
  { id: "pt",  label: "Kollektivtrafik", value: 708 }
];
DATA.charts.freight = [       // andel av godstransportarbetet 2025, procent
  { id: "truck", label: "Lastbil", value: 52.5 },
  { id: "sea",   label: "Sjöfart", value: 27 },
  { id: "rail",  label: "Järnväg", value: 20.5 }
];
DATA.charts.biofuel = [       // andel biodrivmedel, första kvartalet, procent
  { id: "q24", label: "2024", value: 13.4 },
  { id: "q25", label: "2025", value: 14.2 },
  { id: "q26", label: "2026", value: 17.2 }
];
DATA.charts.reduction = [     // reduktionsplikt, procent
  { id: "r24", label: "2024", value: 6 },
  { id: "r25", label: "Från juli 2025", value: 10 }
];
DATA.charts.hydrogen = [      // kg CO₂ per kg vätgas vid tillverkning
  { id: "grey",  label: "Grå vätgas (naturgas)", value: 10.5,
    text: "9–12" },
  { id: "green", label: "Grön vätgas (förnybar el)", value: 0.2,
    text: "nästan noll" }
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
    prompt: "Vilken typ av kost kräver minst mark?",
    options: [
      { id: "a", label: "Kost med nästan bara kött (carnivore)" },
      { id: "b", label: "Vegansk kost" },
      { id: "c", label: "Fisk och vilt" },
      { id: "d", label: "Blandad kost med kött och växter" }
    ],
    correct: "b",
    explanation: "Vegansk kost. Växter ligger på en lägre trofinivå än djur som äter växter. Om vi äter växterna direkt behövs mindre mark än om vi först ger dem till djur och sedan äter djuren.",
    source: "ugglan", section: "kost.html#mark"
  },
  {
    id: "kost-protein", area: "kost", type: "choice",
    prompt: "Vad är en utmaning med vegansk kost?",
    options: [
      { id: "a", label: "Att få i sig tillräckligt med fibrer" },
      { id: "b", label: "Att få i sig tillräckligt med fett" },
      { id: "c", label: "Att få i sig alla sockerarter" },
      { id: "d", label: "Brist på vissa aminosyror" }
    ],
    correct: "d",
    explanation: "Brist på vissa aminosyror. Många veganska proteinkällor innehåller för lite av någon av de essentiella aminosyrorna. Därför är det bra att kombinera dem, till exempel baljväxter med spannmål.",
    source: "slvFull", section: "kost.html#protein"
  },
  {
    id: "kost-monokultur", area: "kost", type: "choice",
    prompt: "Vad stämmer om jordbruk med monokultur, där man bara odlar en gröda på stora ytor?",
    options: [
      { id: "a", label: "Det är bra för fåglar" },
      { id: "b", label: "Det är bra för den biologiska mångfalden" },
      { id: "c", label: "Det är dåligt, eftersom det kräver mer mark" },
      { id: "d", label: "Det är dåligt för pollinatörer" }
    ],
    correct: "d",
    explanation: "Det är dåligt för pollinatörer. Bin behöver en varierad kost, precis som vi. Om ett bisamhälle bara har en enda gröda omkring sig hittar bina inte tillräckligt varierad mat.",
    source: "nvPollinator", section: "kost.html#mangfald"
  },
  {
    id: "kost-lokalt", area: "kost", type: "choice",
    prompt: "Vad kan vi göra för att maten ska behöva transporteras mindre?",
    options: [
      { id: "a", label: "Köpa mat som odlats i Sverige" },
      { id: "b", label: "Köpa ekologiskt" },
      { id: "c", label: "Köpa veganskt" },
      { id: "d", label: "Köpa fisk" }
    ],
    correct: "a",
    explanation: "Köpa mat som odlats i Sverige. Mat som odlas nära behöver inte fraktas lika långt som till exempel mat från Sydamerika. Det kräver att vi odlar det som passar vårt klimat.",
    // Hermans text anger ingen källa för detta. "Läs mer" leder till avsnittet på sidan Kost.
    source: null, section: "kost.html#lokalt"
  },

  /* ------------------------------ ENERGI (Andi) ------------------------------ */
  {
    id: "energi-fornybar", area: "energi", type: "choice",
    prompt: "Vad är förnybar energi?",
    options: [
      { id: "a", label: "Energi från fossila bränslen" },
      { id: "b", label: "En evighetsmaskin som inte behöver tillförd energi" },
      { id: "c", label: "Energi från naturliga källor som hela tiden förnyas" },
      { id: "d", label: "Elektricitet" }
    ],
    correct: "c",
    explanation: "Förnybar energi kommer från naturliga källor som hela tiden förnyas, som sol, vind och vatten. Den tar inte slut, till skillnad från kol, olja och gas.",
    source: "vattenfall", section: "energi.html#fornybar"
  },
  {
    id: "energi-karnkraft", area: "energi", type: "choice",
    prompt: "Vilken av de här energikällorna är inte förnybar?",
    options: [
      { id: "a", label: "Solkraft" },
      { id: "b", label: "Kärnkraft" },
      { id: "c", label: "Vindkraft" },
      { id: "d", label: "Vattenkraft" }
    ],
    correct: "b",
    explanation: "Kärnkraft. Den ger nästan inga utsläpp av växthusgaser och räknas därför som fossilfri. Men uran är en ändlig resurs, så kärnkraft är inte förnybar.",
    source: "vattenfall", section: "energi.html#fornybar"
  },
  {
    id: "energi-sektorer", area: "energi", type: "rank", order: "desc",
    prompt: "Rangordna sektorerna efter hur mycket växthusgaser de släppte ut i världen 2023.",
    hint: "Högst utsläpp överst. Dra raderna eller använd pilknapparna.",
    unit: "miljarder ton", decimals: 1,
    items: "sectorsRank", // fylls i nedan från DATA.charts.sectors
    explanation: "El och värme släpper ut mest, 17 miljarder ton. Det är dubbelt så mycket som alla transporter. Därför är det så viktigt att el och värme kommer från förnybara källor.",
    source: "owidSector", section: "energi.html#utslapp"
  },
  {
    id: "energi-vatten", area: "energi", type: "choice",
    prompt: "Ungefär hur stor del av Sveriges el kommer från vattenkraft?",
    options: [
      { id: "a", label: "5–10 procent" },
      { id: "b", label: "30–45 procent" },
      { id: "c", label: "70–80 procent" },
      { id: "d", label: "Nästan all el" }
    ],
    correct: "b",
    explanation: "Mellan 30 och 45 procent, beroende på hur mycket det regnar och snöar under året. Vattenkraften använder vattnets kretslopp: vatten som rinner genom en damm driver turbiner som gör el.",
    source: "nsfVatten", section: "energi.html#vattenkraft"
  },

  /* ---------------------------- TRANSPORT (Minh) ---------------------------- */
  {
    id: "transport-andel", area: "transport", type: "choice",
    prompt: "Ungefär hur stor del av Sveriges utsläpp av växthusgaser kommer från transporter?",
    options: [
      { id: "a", label: "En tjugondel" },
      { id: "b", label: "En tiondel" },
      { id: "c", label: "En tredjedel" },
      { id: "d", label: "Hälften" }
    ],
    correct: "c",
    explanation: "Ungefär en tredjedel. Transporter är en av de största källorna till utsläpp. Utsläppen minskade med 4 procent 2025 jämfört med 2024. Målet är minst 70 procent lägre utsläpp 2030 än 2010.",
    source: "nvTransport", section: "transport.html#utslapp",
    chart: { items: "transportMt", unit: "Mt CO₂e", decimals: 1 }
  },
  {
    id: "transport-rank", area: "transport", type: "rank", order: "asc",
    prompt: "Sortera från lägst till högst utsläpp per personkilometer.",
    hint: "Lägst utsläpp överst. Skånetrafikens siffror.",
    unit: "g CO₂e", decimals: 0,
    items: [
      { id: "car",  label: "Bil", value: 138 },
      { id: "rail", label: "Tåg", value: 1 },
      { id: "skt",  label: "Skånetrafikens resor i genomsnitt", value: 5 }
    ],
    explanation: "Tåg 1 gram, Skånetrafiken 5 gram och bil 138 gram per personkilometer. Ett fullt fordon delar utsläppen på många passagerare. Bilens siffra är Skånetrafikens egen beräkning med 1,3 personer per bil.",
    source: "skanetrafiken", section: "transport.html#kollektivtrafik"
  },
  {
    id: "transport-gods", area: "transport", type: "choice",
    prompt: "Hur stor del av godstransporterna i Sverige gick med lastbil 2025?",
    options: [
      { id: "a", label: "Ungefär en tiondel" },
      { id: "b", label: "Ungefär en fjärdedel" },
      { id: "c", label: "Drygt hälften" },
      { id: "d", label: "Nästan allt" }
    ],
    correct: "c",
    explanation: "Drygt hälften: lastbil 52,5 procent, sjöfart 27 procent och järnväg 20,5 procent av 98,8 miljarder tonkilometer. Eftersom lastbilen dominerar finns mycket att vinna på att flytta gods till järnväg och sjöfart.",
    source: "trafaArbete", section: "transport.html#gods",
    chart: { items: "freight", unit: "%", decimals: 1 }
  },
  {
    id: "transport-vatgas", area: "transport", type: "choice",
    prompt: "När är vätgas klimatsmart?",
    options: [
      { id: "a", label: "Alltid, eftersom det bara blir vatten" },
      { id: "b", label: "Bara om den tillverkas med förnybar el" },
      { id: "c", label: "Bara om den fraktas med lastbil" },
      { id: "d", label: "Aldrig" }
    ],
    correct: "b",
    explanation: "Bara om den tillverkas med förnybar el. Utsläppen uppstår när vätgasen tillverkas, inte när den används. Grå vätgas görs av naturgas och ger 9–12 kilo koldioxid per kilo vätgas. Grön vätgas görs med förnybar el.",
    source: "volvo", section: "transport.html#vatgas"
  },

  /* ------------------------------ SOCIAL (Chris) ------------------------------ */
  {
    id: "social-fattigdom", area: "social", type: "choice",
    prompt: "Ungefär hur stor del av världens befolkning lever i extrem fattigdom, på under 3 dollar om dagen, år 2026?",
    options: [
      { id: "a", label: "Ungefär 1 procent" },
      { id: "b", label: "Ungefär 10 procent" },
      { id: "c", label: "Ungefär 25 procent" },
      { id: "d", label: "Ungefär 50 procent" }
    ],
    correct: "b",
    explanation: "Ungefär 10 procent, eller 826 miljoner människor. År 1990 levde cirka 2,3 miljarder i extrem fattigdom. Spela upp diagrammet och se hur länderna har blivit rikare och friskare sedan 1800.",
    source: "unSdg2026", section: "social.html#jamlikhet",
    bubbles: { set: "lex", track: ["SWE", "CHN", "IND", "NGA"] }
  },
  {
    id: "social-val", area: "social", type: "rank", order: "desc",
    prompt: "Rangordna grupperna efter hur stor andel som röstade i riksdagsvalet 2022.",
    hint: "Högst valdeltagande överst.",
    unit: "%", decimals: 0,
    items: [
      { id: "post",   label: "Eftergymnasial utbildning", value: 93 },
      { id: "dom",    label: "Inrikes födda", value: 89 },
      { id: "dis",    label: "Personer med funktionsnedsättning", value: 76 },
      { id: "pre",    label: "Förgymnasial utbildning", value: 74 },
      { id: "for",    label: "Utrikes födda", value: 67 }
    ],
    explanation: "Valdeltagandet skiljer sig mycket mellan grupper: från 93 procent bland personer med eftergymnasial utbildning till 67 procent bland utrikes födda. När vissa grupper röstar mindre blir deras behov mindre synliga i politiken.",
    source: "scbVal2022", section: "social.html#delaktighet"
  },
  {
    id: "social-van", area: "social", type: "choice",
    prompt: "Ungefär hur många svenskar saknar en nära vän?",
    options: [
      { id: "a", label: "Cirka 7 000" },
      { id: "b", label: "Cirka 70 000" },
      { id: "c", label: "Över 700 000" },
      { id: "d", label: "Cirka 7 miljoner" }
    ],
    correct: "c",
    explanation: "Över 700 000. Ensamhet är vanligast bland unga och äldre, ensamboende, personer med funktionsnedsättning, sjukskrivna och arbetslösa. Sverige fick sin första nationella strategi mot ensamhet 2025.",
    source: "fhmEnsamhet", section: "social.html#sammanhallning"
  },
  {
    id: "social-polis", area: "social", type: "choice",
    prompt: "Hur har förtroendet för polisen förändrats sedan 2017?",
    options: [
      { id: "a", label: "Det har sjunkit från 65 till 42 procent" },
      { id: "b", label: "Det har ökat från 42 till 65 procent" },
      { id: "c", label: "Det är oförändrat, runt 50 procent" },
      { id: "d", label: "Det har ökat från 20 till 30 procent" }
    ],
    correct: "b",
    explanation: "Det har ökat från 42 till 65 procent. Samtidigt känner sig var fjärde svensk otrygg ute sent på kvällen i sitt eget bostadsområde. Den upplevda tryggheten följer inte alltid den faktiska brottsligheten.",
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