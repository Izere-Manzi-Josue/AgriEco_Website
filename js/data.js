/* ============================================================
   AgriEco — DATA
   Categories, providers and learning articles.
   Text fields use { en, fr, rw }. If a language is missing,
   the English text is shown.
   ============================================================ */

const DISTRICTS = {
  "Kigali City": ["Gasabo", "Kicukiro", "Nyarugenge"],
  "Northern": ["Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo"],
  "Southern": ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"],
  "Eastern": ["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"],
  "Western": ["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"]
};
const ALL_DISTRICTS = Object.values(DISTRICTS).flat().sort();

/* Simple line icons (24x24) for each category */
const ICONS = {
  water: '<path d="M12 3c3.5 4.2 6 7.6 6 10.5A6 6 0 0 1 6 13.5C6 10.6 8.5 7.2 12 3z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  soil: '<path d="M3 10h18M3 14h18M3 18h18"/><path d="M12 10V5m0 0c-2 0-3.5-1-4-2.5C10 2.5 11.5 3.5 12 5zm0 0c2 0 3.5-1 4-2.5C14 2.5 12.5 3.5 12 5z"/>',
  inputs: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  pests: '<ellipse cx="12" cy="13" rx="4" ry="6"/><path d="M12 7V4M9 4l1.5 2M15 4l-1.5 2M8 11H4M8 15H4M16 11h4M16 15h4M12 9v10"/>',
  energy: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  storage: '<path d="M3 10l9-6 9 6v10H3z"/><path d="M8 20v-6h8v6M8 17h8"/>',
  agroforestry: '<path d="M12 22v-6"/><path d="M12 16c-4 0-6-2.5-6-5.5S8.5 5 12 2c3.5 3 6 5.5 6 8.5S16 16 12 16z"/><path d="M12 12l-2.5-2M12 12l2.5-2.5"/>',
  livestock: '<path d="M5 9c0-2 1-3 2-4l1.5 2h7L17 5c1 1 2 2 2 4v5a7 7 0 0 1-14 0z"/><circle cx="9.5" cy="12" r=".8" fill="currentColor"/><circle cx="14.5" cy="12" r=".8" fill="currentColor"/><path d="M10 16.5h4"/>',
  training: '<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c0 1.7 2.7 3 6 3s6-1.3 6-3V9M22 7v6"/>',
  finance: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>'
};

const CATEGORIES = [
  {
    id: "water", icon: "water",
    name: { en: "Water & irrigation", fr: "Eau et irrigation", rw: "Amazi no kuhira" },
    desc: { en: "Solar pumps, drip and sprinkler kits, rainwater harvesting and repairs, so your crops get water all year.",
            fr: "Pompes solaires, kits goutte-à-goutte et aspersion, récupération d'eau de pluie : de l'eau pour vos cultures toute l'année.",
            rw: "Pompe zikoresha imirasire y'izuba, kuhira ibitonyanga, gufata amazi y'imvura no gusana, kugira ngo imyaka ibone amazi umwaka wose." },
    subs: [
      { en: "Solar pumps", fr: "Pompes solaires", rw: "Pompe z'izuba" },
      { en: "Drip irrigation", fr: "Goutte-à-goutte", rw: "Kuhira ibitonyanga" },
      { en: "Sprinklers", fr: "Aspersion", rw: "Kuminjagira amazi" },
      { en: "Rainwater harvesting", fr: "Eau de pluie", rw: "Gufata amazi y'imvura" }
    ]
  },
  {
    id: "soil", icon: "soil",
    name: { en: "Soil health", fr: "Santé des sols", rw: "Ubuzima bw'ubutaka" },
    desc: { en: "Soil testing, organic compost, vermicompost, biochar, lime and erosion control to build fertile soil.",
            fr: "Analyse de sol, compost, vermicompost, biochar, chaux et lutte contre l'érosion pour un sol fertile.",
            rw: "Gupima ubutaka, ifumbire y'imborera, ifumbire y'inzoka, biochar, ishwagara no kurwanya isuri." },
    subs: [
      { en: "Soil testing", fr: "Analyse de sol", rw: "Gupima ubutaka" },
      { en: "Compost", fr: "Compost", rw: "Ifumbire y'imborera" },
      { en: "Vermicompost", fr: "Vermicompost", rw: "Ifumbire y'inzoka" },
      { en: "Erosion control", fr: "Anti-érosion", rw: "Kurwanya isuri" }
    ]
  },
  {
    id: "inputs", icon: "inputs",
    name: { en: "Organic inputs", fr: "Intrants biologiques", rw: "Inyongeramusaruro z'umwimerere" },
    desc: { en: "Organic and bio-fertilizers, quality seeds and seedlings that protect your soil and your health.",
            fr: "Engrais organiques et biologiques, semences et plants de qualité.",
            rw: "Ifumbire y'umwimerere, imbuto nziza n'ingemwe birinda ubutaka n'ubuzima bwawe." },
    subs: [
      { en: "Organic fertilizer", fr: "Engrais organique", rw: "Ifumbire y'umwimerere" },
      { en: "Quality seeds", fr: "Semences", rw: "Imbuto nziza" },
      { en: "Seedlings", fr: "Plants", rw: "Ingemwe" }
    ]
  },
  {
    id: "pests", icon: "pests",
    name: { en: "Pest & disease control", fr: "Lutte contre ravageurs et maladies", rw: "Kurwanya ibyonnyi n'indwara" },
    desc: { en: "Bio-pesticides, natural traps, integrated pest management advice and crop disease diagnosis.",
            fr: "Biopesticides, pièges naturels, gestion intégrée des ravageurs et diagnostic des maladies.",
            rw: "Imiti y'umwimerere yica udukoko, imitego karemano, inama zo kurwanya ibyonnyi no gusuzuma indwara z'ibihingwa." },
    subs: [
      { en: "Bio-pesticides", fr: "Biopesticides", rw: "Imiti y'umwimerere" },
      { en: "Pest traps", fr: "Pièges", rw: "Imitego" },
      { en: "Disease diagnosis", fr: "Diagnostic", rw: "Gusuzuma indwara" }
    ]
  },
  {
    id: "energy", icon: "energy",
    name: { en: "Clean energy", fr: "Énergie propre", rw: "Ingufu zisukuye" },
    desc: { en: "Solar dryers, biogas digesters and solar power for your farm, home and store.",
            fr: "Séchoirs solaires, biodigesteurs et énergie solaire pour la ferme.",
            rw: "Izuba ryumisha umusaruro, biyogazi n'amashanyarazi y'izuba ku murima, mu rugo no mu bubiko." },
    subs: [
      { en: "Biogas", fr: "Biogaz", rw: "Biyogazi" },
      { en: "Solar dryers", fr: "Séchoirs solaires", rw: "Imashini zumisha" },
      { en: "Solar lighting", fr: "Éclairage solaire", rw: "Amatara y'izuba" }
    ]
  },
  {
    id: "storage", icon: "storage",
    name: { en: "Post-harvest & storage", fr: "Post-récolte et stockage", rw: "Kubika umusaruro" },
    desc: { en: "Hermetic bags, silos, solar cold rooms and processing, so less of your harvest is lost.",
            fr: "Sacs hermétiques, silos, chambres froides solaires et transformation.",
            rw: "Imifuka ifunga neza, ibigega, ubukonje bukoresha izuba no gutunganya umusaruro, kugira ngo utangirika." },
    subs: [
      { en: "Hermetic bags", fr: "Sacs hermétiques", rw: "Imifuka ifunga" },
      { en: "Cold storage", fr: "Chambre froide", rw: "Ububiko bukonje" },
      { en: "Processing", fr: "Transformation", rw: "Gutunganya" }
    ]
  },
  {
    id: "agroforestry", icon: "agroforestry",
    name: { en: "Agroforestry & land care", fr: "Agroforesterie et terres", rw: "Ubuhinzi buvanze n'ibiti" },
    desc: { en: "Tree planting, agroforestry design, terracing and land restoration for climate-smart farms.",
            fr: "Plantation d'arbres, agroforesterie, terrasses et restauration des terres.",
            rw: "Gutera ibiti, guhinga bivanze n'ibiti, amaterasi no gusana ubutaka." },
    subs: [
      { en: "Tree planting", fr: "Plantation d'arbres", rw: "Gutera ibiti" },
      { en: "Terracing", fr: "Terrasses", rw: "Amaterasi" },
      { en: "Farm plans", fr: "Plans de ferme", rw: "Igenamigambi ry'umurima" }
    ]
  },
  {
    id: "livestock", icon: "livestock",
    name: { en: "Livestock", fr: "Élevage", rw: "Ubworozi" },
    desc: { en: "Manure composting, quality fodder and veterinary services for healthy animals.",
            fr: "Compostage du fumier, fourrage et services vétérinaires.",
            rw: "Gufumbira ifumbire y'amatungo, ubwatsi bwiza na serivisi z'ubuvuzi bw'amatungo." },
    subs: [
      { en: "Fodder", fr: "Fourrage", rw: "Ubwatsi" },
      { en: "Veterinary", fr: "Vétérinaire", rw: "Ubuvuzi bw'amatungo" },
      { en: "Manure", fr: "Fumier", rw: "Ifumbire y'amatungo" }
    ]
  },
  {
    id: "training", icon: "training",
    name: { en: "Knowledge & training", fr: "Formation et conseil", rw: "Amahugurwa n'inama" },
    desc: { en: "Agronomy advice, farmer field schools, demo plots and weather alerts by SMS.",
            fr: "Conseil agronomique, champs-écoles et alertes météo par SMS.",
            rw: "Inama z'abahanga mu buhinzi, amashuri y'abahinzi mu murima n'amakuru y'ikirere kuri SMS." },
    subs: [
      { en: "Agronomy advice", fr: "Conseil agronomique", rw: "Inama z'ubuhinzi" },
      { en: "Field schools", fr: "Champs-écoles", rw: "Amashuri yo mu murima" },
      { en: "Weather alerts", fr: "Alertes météo", rw: "Amakuru y'ikirere" }
    ]
  },
  {
    id: "finance", icon: "finance",
    name: { en: "Finance & markets", fr: "Finance et marchés", rw: "Imari n'amasoko" },
    desc: { en: "Green loans, pay-as-you-go plans, crop insurance and buyers for organic produce.",
            fr: "Prêts verts, paiement échelonné, assurance agricole et acheteurs de produits bio.",
            rw: "Inguzanyo, kwishyura gahoro gahoro, ubwishingizi bw'ibihingwa n'abaguzi b'umusaruro w'umwimerere." },
    subs: [
      { en: "Green loans", fr: "Prêts verts", rw: "Inguzanyo" },
      { en: "Insurance", fr: "Assurance", rw: "Ubwishingizi" },
      { en: "Organic buyers", fr: "Acheteurs bio", rw: "Abaguzi" }
    ]
  }
];

/* ------------------------------------------------------------
   PROVIDERS
   These are SAMPLE listings so you can see how the site works.
   Replace them with real, verified providers before launch.
   Set sample:false for real providers.
   rating: average stars (or null for new providers)
   payments: cash, momo, plan (pay in instalments), sacco
   ------------------------------------------------------------ */
const PROVIDERS = [
  {
    id: "izuba-irrigation", name: "Izuba Irrigation (Sample)", sample: true, verified: true,
    cats: ["water", "energy"], districts: ["Bugesera", "Kayonza", "Kirehe", "Ngoma", "Rwamagana"],
    rating: null, reviews: [], since: 2021, coop: true, payments: ["momo", "plan", "sacco"],
    phone: "+250780000001", whatsapp: "250780000001",
    about: { en: "Solar irrigation kits for smallholders and cooperatives: pumps, panels, pipes, installation and training. Pay in instalments with mobile money.",
             fr: "Kits d'irrigation solaire pour petits exploitants et coopératives, avec installation et formation. Paiement échelonné par mobile money.",
             rw: "Ibikoresho byo kuhira bikoresha izuba ku bahinzi bato n'amakoperative: pompe, imirasire, amatiyo, kubishyiraho n'amahugurwa." },
    services: [
      { name: { en: "Solar pump kit (small farm)", fr: "Kit pompe solaire (petite ferme)", rw: "Pompe y'izuba (umurima muto)" }, price: 450000, unit: "kit" },
      { name: { en: "Drip irrigation kit, 500 m²", fr: "Kit goutte-à-goutte, 500 m²", rw: "Kuhira ibitonyanga, 500 m²" }, price: 180000, unit: "kit" },
      { name: { en: "Installation and training", fr: "Installation et formation", rw: "Kubishyiraho n'amahugurwa" }, price: 30000, unit: "visit" }
    ]
  },
  {
    id: "ubutaka-compost", name: "Ubutaka Bwiza Compost (Sample)", sample: true, verified: true,
    cats: ["soil", "inputs"], districts: ["Kamonyi", "Muhanga", "Ruhango", "Nyarugenge", "Kicukiro"],
    rating: null, reviews: [], since: 2020, coop: true, payments: ["cash", "momo"],
    phone: "+250780000002", whatsapp: "250780000002",
    about: { en: "Mature organic compost and vermicompost made from farm and market waste. Delivered by the bag or by the truck.",
             fr: "Compost et vermicompost mûrs, livrés au sac ou au camion.",
             rw: "Ifumbire y'imborera n'iy'inzoka ikozwe mu myanda yo mu mirima no ku masoko. Tugeza ku mufuka cyangwa ku modoka." },
    services: [
      { name: { en: "Organic compost, 50 kg bag", fr: "Compost, sac de 50 kg", rw: "Ifumbire y'imborera, umufuka wa kg 50" }, price: 5000, unit: "bag" },
      { name: { en: "Vermicompost, 25 kg bag", fr: "Vermicompost, sac de 25 kg", rw: "Ifumbire y'inzoka, kg 25" }, price: 8000, unit: "bag" },
      { name: { en: "Compost by truck (5 tonnes)", fr: "Compost par camion (5 t)", rw: "Ifumbire ku modoka (toni 5)" }, price: 350000, unit: "truck" }
    ]
  },
  {
    id: "neem-shield", name: "Neem Shield Bio-Pesticides (Sample)", sample: true, verified: true,
    cats: ["pests", "inputs"], districts: ["Musanze", "Burera", "Gakenke", "Rulindo", "Gicumbi"],
    rating: null, reviews: [], since: 2022, coop: false, payments: ["cash", "momo"],
    phone: "+250780000003", whatsapp: "250780000003",
    about: { en: "Plant-based pesticides made from neem, chilli and tephrosia, plus advice on integrated pest management for potatoes, beans and vegetables.",
             fr: "Pesticides à base de plantes (neem, piment, téphrosia) et conseils de lutte intégrée.",
             rw: "Imiti yica udukoko ikozwe mu bimera (neem, urusenda, tefuroziya) n'inama zo kurwanya ibyonnyi ku birayi, ibishyimbo n'imboga." },
    services: [
      { name: { en: "Neem bio-pesticide, 1 litre", fr: "Biopesticide au neem, 1 L", rw: "Umuti wa neem, litiro 1" }, price: 6000, unit: "litre" },
      { name: { en: "Pest scouting visit", fr: "Visite de dépistage", rw: "Gusura no gusuzuma ibyonnyi" }, price: 10000, unit: "visit" }
    ]
  },
  {
    id: "biogaz-rwanda", name: "Biogaz Iwacu (Sample)", sample: true, verified: false,
    cats: ["energy", "livestock"], districts: ["Nyagatare", "Gatsibo", "Kayonza", "Gicumbi"],
    rating: null, reviews: [], since: 2019, coop: false, payments: ["plan", "sacco"],
    phone: "+250780000004", whatsapp: "250780000004",
    about: { en: "Household biogas digesters that turn cow manure into cooking gas and rich fertilizer. Includes building, training and maintenance.",
             fr: "Biodigesteurs domestiques : du fumier au gaz de cuisson et à l'engrais.",
             rw: "Biyogazi zo mu rugo zihindura amase y'inka gaze yo guteka n'ifumbire nziza." },
    services: [
      { name: { en: "Biogas digester, 6 m³", fr: "Biodigesteur, 6 m³", rw: "Biyogazi, m³ 6" }, price: 650000, unit: "unit" },
      { name: { en: "Maintenance visit", fr: "Visite d'entretien", rw: "Gusana" }, price: 15000, unit: "visit" }
    ]
  },
  {
    id: "terra-lab", name: "TerraLab Soil Testing (Sample)", sample: true, verified: true,
    cats: ["soil", "training"], districts: ALL_DISTRICTS,
    rating: null, reviews: [], since: 2023, coop: true, payments: ["momo"],
    phone: "+250780000005", whatsapp: "250780000005",
    about: { en: "Soil sampling and lab testing with a simple report: what your soil lacks, how much lime and compost to add, and which crops fit best.",
             fr: "Prélèvement et analyse de sol avec un rapport simple et des recommandations.",
             rw: "Gufata ibipimo no gupima ubutaka, ugahabwa raporo yoroshye: ibibuze, ingano y'ishwagara n'ifumbire, n'ibihingwa bikwiye." },
    services: [
      { name: { en: "Soil test and report", fr: "Analyse et rapport", rw: "Gupima ubutaka na raporo" }, price: 15000, unit: "sample" },
      { name: { en: "Farm advice visit", fr: "Visite conseil", rw: "Gusura umurima no gutanga inama" }, price: 20000, unit: "visit" }
    ]
  },
  {
    id: "hinga-cold", name: "Hinga Cool Storage (Sample)", sample: true, verified: true,
    cats: ["storage"], districts: ["Rubavu", "Nyabihu", "Musanze", "Rutsiro"],
    rating: null, reviews: [], since: 2022, coop: true, payments: ["cash", "momo"],
    phone: "+250780000006", whatsapp: "250780000006",
    about: { en: "Solar-powered cold rooms for vegetables and fruit, rented by the crate or by the week. Hermetic grain bags also available.",
             fr: "Chambres froides solaires louées à la caisse ou à la semaine. Sacs hermétiques disponibles.",
             rw: "Ububiko bukonje bukoresha izuba ku mboga n'imbuto, bukodeshwa ku gatebo cyangwa ku cyumweru." },
    services: [
      { name: { en: "Cold storage, 1 crate per week", fr: "Stockage froid, 1 caisse/semaine", rw: "Kubika, agatebo 1 ku cyumweru" }, price: 1000, unit: "week" },
      { name: { en: "Hermetic grain bag, 100 kg", fr: "Sac hermétique, 100 kg", rw: "Umufuka ufunga, kg 100" }, price: 3500, unit: "bag" }
    ]
  },
  {
    id: "ibiti-agroforest", name: "Ibiti Byacu Agroforestry (Sample)", sample: true, verified: true,
    cats: ["agroforestry", "inputs"], districts: ["Huye", "Nyamagabe", "Nyaruguru", "Gisagara", "Nyanza"],
    rating: null, reviews: [], since: 2018, coop: true, payments: ["cash", "momo"],
    phone: "+250780000007", whatsapp: "250780000007",
    about: { en: "Agroforestry and fruit tree seedlings (grevillea, calliandra, avocado, mango) with planting advice for terraces and field edges.",
             fr: "Plants d'agroforesterie et d'arbres fruitiers avec conseils de plantation.",
             rw: "Ingemwe z'ibiti bivangwa n'imyaka n'iby'imbuto (gereveriya, kaliyandra, avoka, umwembe) n'inama zo kubitera." },
    services: [
      { name: { en: "Agroforestry seedling", fr: "Plant d'agroforesterie", rw: "Ingemwe y'igiti" }, price: 200, unit: "seedling" },
      { name: { en: "Grafted avocado seedling", fr: "Plant d'avocatier greffé", rw: "Ingemwe ya avoka" }, price: 1500, unit: "seedling" }
    ]
  },
  {
    id: "fodder-vet", name: "Amatungo Meza Vet & Fodder (Sample)", sample: true, verified: false,
    cats: ["livestock"], districts: ["Nyagatare", "Gatsibo", "Rwamagana", "Bugesera"],
    rating: null, reviews: [], since: 2021, coop: false, payments: ["cash", "momo"],
    phone: "+250780000008", whatsapp: "250780000008",
    about: { en: "Veterinary visits, vaccination and quality fodder seed (Napier, Brachiaria) for dairy farmers.",
             fr: "Visites vétérinaires, vaccination et semences fourragères.",
             rw: "Abaveterineri basura amatungo, inkingo n'imbuto z'ubwatsi bwiza ku borozi b'inka." },
    services: [
      { name: { en: "Vet visit", fr: "Visite vétérinaire", rw: "Umuveterineri asura" }, price: 8000, unit: "visit" },
      { name: { en: "Brachiaria seed, 1 kg", fr: "Semence de Brachiaria, 1 kg", rw: "Imbuto ya Burakiyariya, kg 1" }, price: 12000, unit: "kg" }
    ]
  },
  {
    id: "green-sacco", name: "Green Harvest Finance (Sample)", sample: true, verified: true,
    cats: ["finance"], districts: ALL_DISTRICTS,
    rating: null, reviews: [], since: 2020, coop: true, payments: ["momo"],
    phone: "+250780000009", whatsapp: "250780000009",
    about: { en: "Small green loans for solar irrigation, biogas and organic inputs, with repayment after harvest.",
             fr: "Petits prêts verts remboursables après la récolte.",
             rw: "Inguzanyo nto zo kugura ibikoresho byo kuhira, biyogazi n'inyongeramusaruro z'umwimerere, wishyura nyuma y'isarura." },
    services: [
      { name: { en: "Green input loan", fr: "Prêt intrants verts", rw: "Inguzanyo y'inyongeramusaruro" }, price: 0, unit: "loan" }
    ]
  },
  {
    id: "field-school", name: "Umuhinzi Academy (Sample)", sample: true, verified: true,
    cats: ["training", "pests", "soil"], districts: ["Kamonyi", "Muhanga", "Huye", "Nyanza", "Ruhango", "Gasabo"],
    rating: null, reviews: [], since: 2019, coop: true, payments: ["cash", "momo"],
    phone: "+250780000010", whatsapp: "250780000010",
    about: { en: "Farmer field schools and demo plots on composting, natural pest control, mulching and climate-smart farming. Taught in Kinyarwanda.",
             fr: "Champs-écoles et parcelles de démonstration, en kinyarwanda.",
             rw: "Amashuri y'abahinzi mu murima no kwerekana uko ifumbire y'imborera ikorwa, kurwanya ibyonnyi bidakoreshejwe imiti, gusasira n'ubuhinzi bujyanye n'imihindagurikire y'ikirere." },
    services: [
      { name: { en: "Field school, per farmer (4 sessions)", fr: "Champ-école, par agriculteur (4 séances)", rw: "Ishuri ryo mu murima, ku muhinzi (amasomo 4)" }, price: 5000, unit: "farmer" },
      { name: { en: "Cooperative training day", fr: "Journée de formation coopérative", rw: "Umunsi w'amahugurwa ya koperative" }, price: 80000, unit: "day" }
    ]
  }
];

/* ------------------------------------------------------------
   LEARN — short guides
   ------------------------------------------------------------ */
const ARTICLES = [
  {
    id: "make-compost", cat: "soil", mins: 4,
    title: { en: "How to make good compost at home", fr: "Faire un bon compost chez soi", rw: "Uko wakora ifumbire y'imborera nziza" },
    summary: { en: "Turn crop leftovers and manure into rich fertilizer in about three months.",
               fr: "Transformez résidus et fumier en engrais riche en trois mois environ.",
               rw: "Hindura ibisigazwa by'imyaka n'amase ifumbire ikungahaye mu mezi atatu." },
    body: { en: [
      "Compost feeds your soil, holds water in dry seasons and cuts the money you spend on chemical fertilizer.",
      "Choose a shaded spot near your field. Dig a shallow pit or mark a square about 1.5 m wide.",
      "Build layers: dry material (maize stalks, dry grass), then green material (fresh leaves, vegetable peelings), then a thin layer of manure or old compost. Repeat until the heap is about 1 m high.",
      "Keep it as moist as a squeezed sponge. Cover it with banana leaves or grass to keep rain and sun off.",
      "Turn the heap every 2 to 3 weeks so air gets in. After about 3 months it should be dark, crumbly and smell like earth. Then it is ready to use.",
      "Do not add plastic, glass, oily food or diseased plants."
    ] }
  },
  {
    id: "drip-irrigation", cat: "water", mins: 3,
    title: { en: "Drip irrigation: more harvest with less water", fr: "Le goutte-à-goutte : plus de récolte, moins d'eau", rw: "Kuhira ibitonyanga: umusaruro mwinshi n'amazi make" },
    summary: { en: "Why drip kits suit small plots of vegetables and fruit.",
               fr: "Pourquoi le goutte-à-goutte convient aux petites parcelles.",
               rw: "Impamvu kuhira ibitonyanga bikwiye imirima mito y'imboga n'imbuto." },
    body: { en: [
      "Drip irrigation brings water straight to the roots through small pipes with holes. Very little water is lost to the sun or wind.",
      "It works well for tomatoes, onions, peppers, cabbage, fruit trees and other high-value crops.",
      "A small kit can be fed from a raised water tank, so you can farm through the dry season without a pump.",
      "Add a solar pump to fill the tank from a well, river or pond, and you avoid fuel costs.",
      "Clean the filter often and check the pipes for blockages. Ask your provider to show you how before they leave."
    ] }
  },
  {
    id: "natural-pest-control", cat: "pests", mins: 4,
    title: { en: "Controlling pests without harmful chemicals", fr: "Lutter contre les ravageurs sans produits nocifs", rw: "Kurwanya ibyonnyi udakoresheje imiti yangiza" },
    summary: { en: "Simple steps from integrated pest management that protect your crops and your family.",
               fr: "Des gestes simples de lutte intégrée.",
               rw: "Intambwe zoroshye zo kurinda imyaka n'umuryango wawe." },
    body: { en: [
      "Walk through your field at least once a week and look under the leaves. Catching pests early is the cheapest control.",
      "Rotate crops each season so pests that live in the soil do not build up.",
      "Plant strong-smelling plants such as onions, garlic or marigold at field edges to keep some insects away.",
      "Use plant-based sprays such as neem or chilli extracts, and buy them from a trusted provider.",
      "Remove and burn badly infected plants so the disease does not spread.",
      "If you are not sure what is attacking your crop, ask an agronomist for a diagnosis before you spray."
    ] }
  },
  {
    id: "solar-irrigation-guide", cat: "water", mins: 3,
    title: { en: "Is solar irrigation right for my farm?", fr: "L'irrigation solaire est-elle faite pour moi ?", rw: "Ese kuhira hakoreshejwe izuba bikwiye umurima wanjye?" },
    summary: { en: "Questions to ask before you buy a solar pump.",
               fr: "Les questions à poser avant d'acheter une pompe solaire.",
               rw: "Ibibazo wabaza mbere yo kugura pompe y'izuba." },
    body: { en: [
      "Where is your water? A solar pump needs a source such as a river, lake, pond, well or valley dam near your field.",
      "How much land will you irrigate? Small pumps suit plots up to about half a hectare. Larger areas need bigger systems or a group of farmers sharing one.",
      "What will you grow? Irrigation pays back fastest with vegetables and fruit you can sell in the dry season.",
      "How will you pay? Ask providers about payment plans, SACCO loans and government subsidy programs for irrigation.",
      "Who will repair it? Choose a provider that offers training, a warranty and spare parts close to you."
    ] }
  }
];
