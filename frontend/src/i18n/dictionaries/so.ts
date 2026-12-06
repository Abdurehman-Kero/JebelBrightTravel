// Somali. AI-assisted DRAFT: must be reviewed by a native speaker before launch (decision Q2).
import type { Dictionary } from "./en";

export const so: Dictionary = {
  meta: {
    title: "Jebel Bright Travel Agency | Cumrad, Xaj, Tigidhada Diyaaradda iyo Fiisooyin Addis Ababa",
    description:
      "Shirkadda ugu horreysa ee dalxiiska xalaasha ah ee Itoobiya, Addis Ababa: xirmooyinka Cumrada iyo Xajka, tigidhada diyaaradda, fiisaha Cumrada iyo Dubai, socdaallo Itoobiya oo dhan, hudheello iyo gaadiid.",
  },
  common: {
    skipToContent: "U bood nuxurka",
    call: "Wac",
    callUs: "Na soo wac 24/7",
    chat: "Fariin",
    chatWithUs: "Noo soo dir fariin",
    toggleBar: "Qari ama muuji bar-ka hoose",
    installApp: "Ku rar abka Jebel",
    installTip: "Si aad ugu rartid: taabo Share, kadibna Add to Home Screen.",
    installOther: "Rakibaadu waxay ka shaqaysaa Chrome (Android) ama Safari (iPhone). Halkaas ku fur boggan, kadibna dooro Install app ama Add to Home Screen.",
    readyToGo: "Diyaar u tahay safar?",
    planMyTrip: "Ku qorsheyso safarkayga",
    request: "Codso",
    getPrice: "Codso faahfaahin",
    language: "Luqadda",
    chooseLanguage: "Dooro luqaddaada",
    menu: "Liiska",
    home: "Bogga hore",
    breadcrumb: "Jidka boggaga",
    close: "Xir",
    sample: "Tusaale",
    telegram: "Telegram",
    whatsapp: "WhatsApp",
    trackBooking: "La soco ballantayda",
    learnMore: "Wax badan baro",
    days: "{n} maalmood",
    whatsappGreeting: "Salaan Jebel Bright, waxaan rabaa inaan wax ka weydiiyo safar.",
  },
  nav: {
    umrah: "Cumrad",
    hajj: "Xaj",
    flights: "Duulimaadyo",
    visas: "Fiisooyin",
    tours: "Socdaallo",
    hotelsTransport: "Hudheello & gaadiid",
    gallery: "Sawirro",
    about: "Annaga",
    contact: "Nala soo xiriir",
  },
  // The home page's first screen: who the agency is and what travelling with it means. The two sentences of the
  // headline sit on two lines; the *accented* word is sky.
  hero: {
    eyebrow: "Shirkadda ugu horreysa ee dalxiiska xalaasha ah ee Itoobiya",
    title: "Ku safar *iimaan*.",
    titleSecond: "Ku sahami ujeeddo.",
    lead: "Safar kastaa macne ayuu leeyahay.",
    subtitle:
      "Hel safarro macne leh oo gudaha Itoobiya iyo ka baxsanba ah, si taxaddar leh loogu diyaariyey iimaankaaga, raaxadaada iyo qiyamkaaga.",
    primary: "Eeg safarradayada",
    secondary: "Qorshee safarkaaga",
    // What makes the trips different, in a few words each (shown under the buttons).
    values: { stays: "Hoy xalaal ah", prayer: "Waqti salaad kasta", guides: "Hagayaal luqado badan" },
    imageAlt: "Xaaji xiran dharka ihraamka oo wata shandaddiisa, iyo diyaarad duulaysa",
  },
  services: {
    eyebrow: "Adeegyadeena",
    title: "Maxaad u *baahan tahay?*",
    subtitle: "Dooro adeeg. Waxaan kula soo xiriiraynaa faahfaahinta, inta kalena annaa qaban.",
    popular: "Ugu badan ee la codsado",
    items: {
      umrah: { title: "Cumrad", text: "Xirmooyin leh fiiso, duulimaad, hudheel u dhow Xaramka iyo hage." },
      hajj: { title: "Xaj", text: "Hore isu diiwaangeli xilliga soo socda." },
      flights: { title: "Tigidhada diyaaradda", text: "Duulimaadyo gudaha iyo dibadda ah." },
      visas: { title: "Fiisooyin", text: "Fiisaha Cumrada iyo fiisaha booqashada Dubai." },
      tours: { title: "Socdaallo Itoobiya", text: "Safarro gaagaaban oo lagu barto dalkeena." },
      hotels: { title: "Hudheello", text: "Makka, Madiina, Dubai iyo Addis Ababa." },
      transport: { title: "Gaadiid", text: "Gaarsiinta garoonka iyo baabuur darawal leh." },
      help: { title: "Ma hubtid waxaad u baahan tahay?", text: "Nala hadal. Tallaabo tallaabo ayaan kugu hagaynaa." },
    },
  },
  umrah: {
    eyebrow: "Cumro",
    title: "Cumro, *adiga kuu diyaarsan*",
    subtitle: "Fiiso, duulimaad, hudheello u dhow Xaramka, gaadiid iyo hage. Adigu taariikhda dooro, annaga inta kale waan qabannaa.",
    sampleNote: "Nuxur tijaabo ah: hudheellada iyo barnaamijku waa tusaalayaal ilaa wakaaladdu xaqiijiso.",
    trust: {
      licensed: "Wakaalad shati leh",
      halal: "Xalaal tallaabo kasta",
      guide: "Hage koox kasta la socda",
      support: "Taageero 24/7",
    },
    plan: {
      title: "Qorshee *safarkaaga*",
      subtitle: "Saddex doorasho oo degdeg ah, kadibna waxaan kula soo xiriiraynaa faahfaahinta. Hadda lacag ma jirto.",
      step1: "Dooro bixitaan",
      step2: "Dooro qol",
      step3: "Yaa safraya?",
      full: "Buuxa",
      fullHelp: "Kursi ma harin",
      rooms: {
        quad: {
          title: "Qol afar qof",
          text: "Lala wadaago 4 socotooyin ah",
        },
        triple: {
          title: "Qol saddex qof",
          text: "Lala wadaago 3 socotooyin ah",
        },
        double: {
          title: "Qol laba qof",
          text: "Lala wadaago 2 socotooyin ah",
        },
      },
      adults: "Dadka waaweyn",
      adultsHelp: "12 sano iyo ka weyn",
      children: "Carruurta",
      childrenHelp: "2 ilaa 11 sano",
      infants: "Dhallaanka",
      infantsHelp: "Ka yar 2 sano, qof weyn la socda",
      add: "Kordhi mid",
      remove: "Ka jar mid",
      seatsLimit: "Bixitaankan waxaa ka harsan {n} kursi: ilaa {n} socotooyin ah (dad waaweyn iyo carruur).",
      noDepartures: "Hadda lama soo bandhigin taariikh bixitaan ah. Noo sheega goorta aad rabtaan inaad safartaan, waxaannu idinkula soo wici doonnaa doorashooyinka.",
      summary: {
        title: "Doorashadaada",
        departure: "Bixitaan",
        room: "Qol",
        travelers: "Socotooyin",
        cta: "Codso faahfaahin",
        noPayment: "Hadda lacag ma jirto. 30 daqiiqo gudahood ayaan kuu soo wacnaa (8:00–20:00).",
        call: "Ama nagu soo wac",
      },
    },
    included: {
      title: "Waxa *ku jira*",
      subtitle: "Wax kasta oo safarka looga baahan yahay, hal baakad ah.",
      items: {
        visa: {
          title: "Fiisaha Cumro",
          text: "Waan kuu diyaarinaa oo waan gudbinaa.",
        },
        flights: {
          title: "Duulimaad",
          text: "Tigidh ka noqosho oo ka yimaada Addis Ababa.",
        },
        hotels: {
          title: "Hudheello",
          text: "Makka iyo Madiina, u dhow masaajidyada barakaysan.",
        },
        transport: {
          title: "Gaadiid",
          text: "Gaadiid garoonka iyo magaalada gudaheeda.",
        },
        guide: {
          title: "Hage",
          text: "Kooxdaada la socda oo tallaabo kasta kaa caawiya.",
        },
      },
      notTitle: "Aan ku jirin",
      not: ["Kharash shakhsi ah iyo wax iibsi", "Booqasho dheeraad ah oo ikhtiyaari ah", "Cunto aan ku qornayn barnaamijka"],
    },
    itinerary: {
      title: "Maalin *maalinta kale*",
      subtitle: "Barnaamij caadi ah. Qorshaha ugu dambeeya waa la xaqiijiyaa bixitaan kasta.",
      days: [
        {
          title: "Ka bixitaanka Addis Ababa",
          text: "Ku kulan garoonka, la diiwaangeli hagaha, kuna duul Sacuudi Carabiya.",
        },
        {
          title: "Imaatin iyo Madiina",
          text: "U wareeg hudheelka u dhow Masjidka Nebiga, oo nasasho.",
        },
        {
          title: "Madiina: salaad iyo booqasho",
          text: "Ku tukasho Masjidka Nebiga, booqo Rawdada, Quba iyo Uhud hagaha la jirto.",
        },
        {
          title: "Makka iyo Cumro",
          text: "U gudub Makka, xiro axraamka, ka dibna samee Cumro: dawaaf, sacy iyo timo jaridda.",
        },
        {
          title: "Makka: salaad iyo waqti firaaqo",
          text: "Ku tukasho Xaramka, booqo goobaha barakaysan, oo isticmaal waqtiga firaaqada.",
        },
        {
          title: "Macsalaameyn iyo ku noqosho",
          text: "Dawaafka macsalaamada, u gudub garoonka, oo ku duul gurigaaga.",
        },
      ],
    },
    // The Makkah and Madinah guide: what the days there are for, where the hotel is, and the ziyarah places.
    cities: {
      title: "Labada magaalo ee *barakeysan*",
      subtitle: "Halka aad maalmahaaga ku qaadato, waxa aad halkaas ku samayso iyo halka aad degto.",
      stayLabel: "Hudheelkaaga",
      visitsLabel: "Siyaaro: meelo la booqan karo",
      makkah: {
        name: "Makka",
        title: "Cibaadadaadu ayaa ka horreysa",
        text: "Gaadiidka, gelitaanka hudheelka iyo waqtiyada annaga ayaa qabanna, si maalmahaagu ugu noqdaan dawaafka, salaadda iyo Quraanka.",
        stay: "Masaafo lugeed ah oo Xaramka ah. Masaafada saxda ah waxaa lagu muujiyaa bixitaan kasta.",
        visits: ["Jabal al-Nuur iyo Godka Xiraa", "Jabal Thawr", "Carafo", "Minaa", "Muzdalifa"],
      },
      madinah: {
        name: "Madiina",
        title: "Xawaare deggan",
        text: "Maalmo salaad ah oo Masjidka Nabiga ah, booqasho Rawdada, iyo waqti nasasho ka hor ama ka dib Makka.",
        stay: "U dhow Masjidka Nebiga, waxay fududaysaa shanta salaadood.",
        visits: ["Rawdada", "Masjidka Qubaa", "Buurta Uxud", "Masjidka Qiblatayn"],
      },
    },
    // The lines over the two full-width photos between the chapters.
    bands: { makkah: "Cibaado kasta waa laguu sharxaa ka hor intaadan imaan, hagahaaguna wuu kula sameeyaa.", madinah: "Madiina maalmuhu way degaan: salaad, ka fikir iyo nasasho." },
    documents: {
      title: "Dukumiintiyada *aad u baahan tahay*",
      subtitle: "Wax walba waan kula hubinaa ka hor intaan gudbin.",
      items: ["Baasaboor ansax ah ugu yaraan 6 bilood ka dib soo laabashadaada", "Sawir cusub oo gadaal cadaan leh", "Shahaadada tallaalka meningitis"],
    },
    price: {
      title: "Sida qiimaha iyo lacag bixintu *u shaqeeyaan*",
      text: "Qiimuhu wuxuu isbeddelaa iyadoo ay taariikhdu, hudheelladu iyo duulimaadku isbeddelaan, sidaas darteed halkan ma soo bandhigno. Soo dir codsigaaga, qiimaha saxda ah ayaan kuugu soo wacnaa, inta badan 30 daqiiqo gudahood (8:00–20:00). Haddii aad aqbasho, waxaad bixisaa kafaalo bangi, lacag mobile ama xafiiskayaga.",
    },
    faqTitle: "Su'aalaha ku saabsan *Cumro*",
    cta: {
      title: "Ma diyaar u tahay inaad socoto, mise su'aal ayaad qabtaa?",
      text: "Kooxdayadu waxay ka jawaabtaa maalin kasta 8:00 ilaa 20:00, wada hadalkuna waa furan yahay waqti kasta.",
    },
  },
  servicePage: {
    how: "Sida ay u shaqeyso",
    stepsTitle: "Sida ay *u shaqeyso*",
    docsTitle: "Dukumiintiyada *aad u baahan tahay*",
    docsSubtitle: "Wax walba waan kula hubinaa ka hor intaan dirin.",
    faqTitle: "Su'aalo *caan ah*",
    price: {
      title: "Sida qiimaha iyo lacag bixintu *u shaqeeyaan*",
      text: "Qiimaha onlayn kuma muujinno. Soo dir codsigaaga, qiimaha saxda ah ayaan kuugu soo wacnaa, inta badan 30 daqiiqo gudahood (8:00–20:00). Haddii aad aqbasho, waxaad ku bixisaa bangi, lacag mobile ama xafiiskayaga.",
    },
  },
  servicePages: {
    hajj: {
      eyebrow: "Xaj",
      title: "Xaj, *tallaabo tallaabo*",
      subtitle: "Horay u diiwaangeli xiisahaaga. Marka xilliga furmo, marxalad kasta ayaan kuu hagi doonnaa.",
      cta: "Diiwaangeli xiisahaaga",
      highlights: [
        {
          title: "Diiwaangelin hore",
          text: "Hadda soo dir xiisahaaga si aan kuugu soo xidhiidhno marka xilliga furmo.",
        },
        {
          title: "Hagid tallaabo kasta",
          text: "Hal qof ayaa sharxaya habka, dukumiintiyada iyo taariikhaha.",
        },
        {
          title: "La safar hage",
          text: "Kooxuhu waxay wada safraan hage khibrad leh.",
        },
        {
          title: "Daryeel xalaal ah",
          text: "Hudheellada, cuntada iyo barnaamijku waxay ilaaliyaan qiyamka Islaamka.",
        },
      ],
      steps: [
        {
          title: "Diiwaangeli xiisahaaga",
          text: "Soo dir codsi gaaban oo magacaaga iyo lambarkaaga ah.",
        },
        {
          title: "Waan kuu soo wacnaa",
          text: "Marka habka rasmiga ah la xaqiijiyo, faahfaahin iyo qiimo ayaan kuu soo wacnaa.",
        },
        {
          title: "Wada diyaarinno",
          text: "Dukumiintiyadaada waan hubinaa, qorshaha safarkana waan qabannaa.",
        },
      ],
      docs: ["Baasaboor ansax ah ugu yaraan 6 bilood ka dib soo laabashadaada", "Sawir cusub oo gadaal cadaan leh", "Dukumiintiyo kale: liiska saxda ah ayaan kuu sheegaynaa marka xilliga furmo"],
      faq: [
        {
          q: "Goorma ayaan u diiwaangelin karaa Xaj?",
          a: "Maanta ayaad soo diri kartaa xiisahaaga. Dhammaan kuwa is diiwaangeliyay waan la xidhiidhnaa marka habka rasmiga ah iyo taariikhaha la xaqiijiyo.",
        },
        {
          q: "Hadda miyaan bixiyaa?",
          a: "Maya. Waxaad bixisaa kaliya marka aan kuu soo wacno faahfaahinta oo aad aqbasho.",
        },
        {
          q: "Qoyskaygu miyuu wada safri karaa?",
          a: "Haa. Noo sheeg inta qof ee safraysa, annagu wada qorsheyn doonnaa.",
        },
      ],
    },
    flights: {
      eyebrow: "Duulimaad",
      title: "Duulimaad, *dhib la'aan*",
      subtitle: "Tigidhada Jeddah, Madiina, Dubai iyo meel kasta oo aad u baahan tahay, gudaha iyo dibadda.",
      cta: "Weydii duulimaadka",
      highlights: [
        {
          title: "Gudaha iyo caalami",
          text: "Addis Ababa ilaa adduunka, iyo duulimaad gudaha Itoobiya.",
        },
        {
          title: "Waddooyinka xujaajta",
          text: "Jeddah, Madiina iyo kuwo kale, Cumro, Xaj iyo booqasho.",
        },
        {
          title: "Jawaab 30 daqiiqo gudahood",
          text: "Qiimaha waan eegnaa oo kuu soo wacnaa, 8:00–20:00.",
        },
        {
          title: "Caawimo hor iyo dib",
          text: "Isbeddelada, su'aalaha iyo xusuusinta hal koox ayaa qabata.",
        },
      ],
      steps: [
        {
          title: "Noo sheeg safarka",
          text: "Waddada, taariikhaha, tirada rakaabka iyo shirkadda aad doorbidayso.",
        },
        {
          title: "Qiimaha waan eegnaa",
          text: "Waxaan is barbardhignaa doorashooyinka oo faahfaahin kula soo xiriiraynaa.",
        },
        {
          title: "Aqbal oo bixi",
          text: "Ku bixi bangi, lacag mobile ama xafiiskayaga, oo hel tigidhkaaga elektarooniga ah.",
        },
      ],
      docs: ["Baasaboor duulimaadka caalamiga ah, magacyada oo sida ay ku qoran yihiin loo qoray", "Lambarkaaga telefoonka si aan kuu helno", "Taariikhaha safarka iyo, haddii aad leedahay, shirkadda aad doorbidayso"],
      faq: [
        {
          q: "Miyaan beddeli karaa ama baajin karaa tigidh?",
          a: "Xeerarku waxay ku xiran yihiin shirkadda iyo qiimaha. Waan kuu sheegnaa ka hor intaadan bixin.",
        },
        {
          q: "Sidee ayaan tigidhkayga u helaa?",
          a: "Tigidhka elektarooniga ah waxaan ku soo dirnaa SMS ama email marka lacag bixinta la xaqiijiyo.",
        },
        {
          q: "Miyaad koox u qabsataan duulimaad?",
          a: "Haa. Noo sheeg inta qof ee safraysa iyo taariikhaha.",
        },
      ],
    },
    visas: {
      eyebrow: "Fiisooyin",
      title: "Fiisooyin, *adiga kuu diyaarsan*",
      subtitle: "Fiisaha Cumro iyo fiisaha booqashada Dubai. Dukumiintiyadaada waan hubinaa oo kuu ogeysiinaa.",
      cta: "Codso fiise",
      highlights: [
        {
          title: "Fiisaha Cumro",
          text: "Dadka leh duulimaadkooda iyo hudheelkooda.",
        },
        {
          title: "Fiisaha booqashada Dubai",
          text: "Booqasho 30 ama 60 maalmood ah.",
        },
        {
          title: "Dukumiintiyadaada waan hubinaa",
          text: "Waxa ka maqan ayaan kuu sheegnaa ka hor intaan gudbin.",
        },
        {
          title: "Ogeysiis cad",
          text: "Xaaladda waad ogtahay tallaabo kasta.",
        },
      ],
      steps: [
        {
          title: "Dooro fiisaha oo soo dir dukumiintiyada",
          text: "Noo sheeg fiisaha aad u baahan tahay, soo dir baasaboorkaaga iyo sawirkaaga.",
        },
        {
          title: "Waan hubinaa oo qiimaha kuu dirnaa",
          text: "Wax walba waan eegnaa kadibna faahfaahin ayaan kula soo xiriirnaa.",
        },
        {
          title: "Waan gudbinaa oo kuu ogeysiinaa",
          text: "Faylka fiisahaaga ayaad helaysaa marka uu diyaar noqdo.",
        },
      ],
      docs: ["Baasaboor ansax ah ugu yaraan 6 bilood", "Sawir cusub oo gadaal cadaan leh", "Dukumiintiyo kale: liiska wuxuu ku xiran yahay fiisaha, annagana waan kuu sheegnaa"],
      faq: [
        {
          q: "Fiisuhu muddo intee le'eg ayuu qaadanayaa?",
          a: "Wuxuu ku xiran yahay fiisaha iyo xilliga. Waxaan kuu sheegnaa waqtiga la filayo marka aad weydiiso.",
        },
        {
          q: "Miyaan u codsan karaa qoyskayga?",
          a: "Haa. Soo dir codsi oo ay ku jiraan xogta socotooyin kasta.",
        },
        {
          q: "Miyaan u baahanahay duulimaad iyo hudheel fiisaha Cumro?",
          a: "Waxa khuseeya xaaladdaada ayaan kuu sheegnaa. Dad badan ayaa doortaa baakadkayaga Cumro oo dhammaystiran kaas oo wax walba ka kooban.",
        },
      ],
    },
    hotels: {
      eyebrow: "Hudheello iyo gaadiid",
      title: "Hudheello iyo gaadiid, *adiga kuu habaysan*",
      subtitle: "Qolal Makka, Madiina, Dubai iyo Addis Ababa ah, oo ay weheliyaan gaadiid garoonka iyo baabuur darawal leh.",
      cta: "Weydii hudheellada",
      highlights: [
        {
          title: "Hudheello u dhow Xaramka",
          text: "Makka iyo Madiina, u dhow masaajidyada barakaysan.",
        },
        {
          title: "Dubai iyo Addis Ababa",
          text: "Hudheello ganacsi, booqasho qoys iyo hakad safar.",
        },
        {
          title: "Gaadiid garoonka",
          text: "Waan ku soo dhaweynaa oo hudheelkaaga ku geynaa.",
        },
        {
          title: "Baabuur darawal leh",
          text: "Magaalada, safarro ama koox dhan.",
        },
      ],
      steps: [
        {
          title: "Noo sheeg waxaad u baahan tahay",
          text: "Magaalada, taariikhaha, tirada marti, iyo miisaaniyadda ama xaafadda aad doorbidayso.",
        },
        {
          title: "Waan eegnaa oo kuu soo wacnaa",
          text: "Waxaan is barbardhignaa doorashooyinka oo faahfaahin kula soo xiriiraynaa.",
        },
        {
          title: "Aqbal oo hel foojarka",
          text: "Marka aad aqbasho oo aad bixiso, waxaad heleysaa xaqiijinta.",
        },
      ],
      docs: ["Magacyada martida, sida ay baasaboorradooda ugu qoran yihiin", "Taariikhda gelitaanka iyo bixitaanka, ama taariikhda iyo saacadda gaadiidka", "Lambarkaaga telefoonka si aan kuu helno"],
      faq: [
        {
          q: "Miyaan keliya hudheel qabsan karaa baakad la'aan?",
          a: "Haa. Soo dir codsi oo ay ku jiraan magaalada iyo taariikhda, waxaan kula soo xiriiraynaa faahfaahinta iyo qiimaha.",
        },
        {
          q: "Hudheelku Xaramka intee buu ka fog yahay?",
          a: "Masaafada saxda ah hudheel kasta ayaan kuu sheegnaa, si aad u doorato.",
        },
        {
          q: "Miyaad koox u habayn kartaan gaadiid?",
          a: "Haa. Noo sheeg tirada dadka, meelaha iyo taariikhda.",
        },
      ],
    },
  },
  aboutPage: {
    subtitle: "Shirkad safar oo casri ah oo ku taal Addis Ababa, u adeegta socotooyinka dibadda iyo gudaha Itoobiya.",
    storyTitle: "*Sheekadeena*",
    missionTitle: "Hadafkayaga",
    mission: "Inaan bixino adeeg safar xalaal ah oo tayo sare leh oo qiimo iyo farxad u keena macmiil kasta, una yeela safar kasta mid micne leh oo raaxo leh.",
    visionTitle: "Aragtidayada",
    vision: "Inaan noqono shirkad safar xalaal ah oo hormuud ah, oo laga yaqaan Itoobiya iyo Afrika tayo, aamin iyo qiyamka Islaamka.",
    servicesTitle: "Waxa *aan qabano*",
    servicesSubtitle: "Adeeg kasta oo safarka looga baahan yahay, hal koox ayaa bixisa.",
    quote: "Adduunku waa ururin sheekooyin ah. Bax oo samee tiisa.",
    quoteBy: "Agaasimaha Guud ee Fulinta",
  },
  faqPage: {
    eyebrow: "Su'aalo",
    subtitle: "Jawaabo degdeg ah oo ku saabsan Cumro, Xaj, duulimaad, fiisooyin, hudheello iyo gaadiid. Ma helin kaaga? Nagu soo wac ama nala sheekeyso.",
    browse: "Eeg su'aalaha",
    general: "Guud iyo Cumro",
    topics: "Mawduucyo",
  },
  track: {
    title: "La soco *ballantaada*",
    subtitle: "Geli lambarka tixraaca ee aan kuu dirnay iyo lambarka telefoonka aad isticmaashay.",
    reference: "Lambarka tixraaca",
    referenceHelp: "Tusaale JB-26-483920. Waxaa ku jira fariinta aan kuu dirnay.",
    submit: "La soco",
    sampleHint: "Ma rabtaa inaad aragto sida ay u muuqato?",
    trySample: "Tus ballan tijaabo ah",
    notFound: "Wali ballantan ma helin. Hubi lambarka tixraaca, ama nagu soo wac, isla markiiba ayaan kaa caawin doonnaa.",
    note: "Muuqaal hore: la socodka onlayn wuxuu furmi doonaa dhawaan nidaamkeena cusub. Ilaa markaas, nagu soo wac ama noo qor lambarka tixraacaaga.",
    sampleTitle: "Ballan tijaabo ah",
    stages: {
      received: "Codsi",
      priced: "Qiimo",
      accepted: "Aqbalid",
      deposit: "Lacag horudhac ah",
      documents: "Dukumiintiyo",
      visa: "Fiise",
      tickets: "Tigidhada",
      ready: "Diyaar u ah safar",
    },
    done: "La dhammeeyay",
    current: "Waa socdaa",
    next: "Xiga",
    updateTitle: "Warbixintii ugu dambeysay",
    sampleUpdate: "Dukumiintiyadaada waan helnay, fiisahaagana waa la diyaarinayaa. Marka uu diyaar noqdo ayaan fariin kuu soo diri doonnaa.",
    help: "Su'aalo ma ka qabtaa ballantaada?",
    another: "Hubi ballan kale",
  },
  legal: {
    eyebrow: "Sharci",
    note: "Boggan waan diyaarinaynaa. Qoraalka ugu dambeeya halkan ayaa lagu daabici doonaa dhawaan.",
    help: "Intaa ka hor, nagu soo wac ama nala sheekeyso, si farxad leh ayaan kuu sharxi doonnaa.",
  },
  request: {
    // The placeholder of the details field for each service that has one.
    examples: {
      umrah: "Tusaale: Cumrada Ramadaanka 2 qof",
      hajj: "Tusaale: Xajka 1448 waalidkay",
      visas: "Tusaale: fiisaha booqashada Dubai, 30 maalmood",
      flights: "Tusaale: Addis Ababa ilaa Jidda, 12 Janaayo",
      hotels: "Tusaale: Makka, 5 habeen oo u dhow Xaramka",
    },
    eyebrow: "Codsi",
    title: "Noo sheeg waxaad *u baahan tahay*",
    subtitle: "Nala wadaag xoogaa faahfaahin ah oo ku saabsan safarkaaga. Waxaan kula soo xiriiraynaa wax kasta oo aad go'aan ku gaarto, oo ay ku jirto qiimaha, badanaa 30 daqiiqo gudahood (8:00–20:00).",
    stepLabel: "Tallaabada {n} ee {total}",
    steps: {
      need: "Codsigaaga",
      contact: "Xidhiidhkaaga",
    },
    service: "Adeeg",
    details: "Maxaad u baahan tahay?",
    detailsHelp: "Taariikhaha, goobaha, tirada dadka. Ereyo yar ayaa ku filan.",
    name: "Magacaaga",
    phone: "Lambarka telefoonka",
    phoneHelp: "Lambarkan ayaan kugula soo xiriirnaa, tusaale ahaan +251 91 123 4567.",
    email: "Email (ikhtiyaari)",
    language: "Luqadda aan isticmaalno",
    time: "Waqtiga ugu fiican ee lagugula soo xiriiri karo",
    times: {
      any: "Waqti kasta, 8:00–20:00",
      morning: "Subax",
      afternoon: "Galab",
      evening: "Fiidkii",
    },
    via: "Sidee kula soo xiriirnaa?",
    vias: {
      call: "Wicitaan taleefan",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    consent: "Waan ogolahay in Jebel Bright Travel igala soo xidhiidho codsigan.",
    next: "Sii wad",
    back: "Dib",
    call: "Nagu soo wac",
    errors: {
      required: "Fadlan buuxi.",
      phone: "Geli lambar telefoon sax ah.",
      consent: "Fadlan oggolow si aad u sii socoto.",
      network: "Ma gaarin karnin server-keenna. Hubi xiriirkaaga oo dib isku day, ama nagu soo wac.",
      tooMany: "Waxaad dirtay codsiyo badan waqti gaaban gudahood. Fadlan wax yar sug, ama nagu soo wac.",
      server: "Wax khalad ah ayaa dhacay, codsigaagana lama dirin. Fadlan dib isku day, ama nagu soo wac.",
      invalid: "Fadlan hubi lambarkaaga taleefanka iyo faahfaahinta, kadibna dib isku day.",
    },
    moreOptions: "Doorashooyin dheeraad ah: iimayl, luqad, waqti",
    send: "Dir codsigayga",
    sending: "Waa la dirayaa...",
    doneTitle: "Codsigaaga waan helnay",
    doneText: "Waxaan kula soo xiriiraynaa faahfaahinta, oo ay ku jirto qiimaha, badanaa 30 daqiiqo gudahood (8:00–20:00). Hadda lacag looma baahna.",
    doneReference: "Lambarkaaga tixraaca",
    note: "Lambarkaaga taleefanka waxaan u isticmaalnaa oo keliya inaan kula soo xiriirno codsigan.",
    nextTitle: "Maxaa xiga",
    n1: "Codsigaaga waan akhrinaa",
    n2: "Waxaan kula soo xiriiraynaa faahfaahin",
    n3: "Adigaa go'aamiya. Hadda lacag ma jirto.",
    helpTitle: "Ma doorbidaysaa inaad la hadashid?",
  },
  // What search engines show for each page (title and description), written with the words people search for; the brand ends every title.
  seo: {
    umrah: { title: "Xirmooyinka Cumrada Addis Ababa, Itoobiya | Jebel Bright Travel", description: "Ka dalbo Cumradaada Addis Ababa: fiisaha, duulimaadka, hudheello Xaramka u dhow, gaadiid iyo hage, dhammaan waxaa abaabula Jebel Bright Travel Agency." },
    hajj: { title: "Diiwaangelinta Xajka iyo Xirmooyinka Itoobiya | Jebel Bright Travel", description: "Xiisahaaga Xajka goor hore diiwaangeli. Jebel Bright Travel Agency oo ku taal Addis Ababa ayaa ku hagi doonta marxalad kasta marka xilligu furmo." },
    flights: { title: "Tigidhada Diyaaradda Addis Ababa: Jeddah, Madiinah, Dubai | Jebel Bright", description: "Tigidhada diyaaradda gudaha iyo dibadda Addis Ababa una socda Jeddah, Madiinah, Dubai iyo meelo kale oo kaga hel Jebel Bright Travel Agency." },
    visas: { title: "Fiisaha Cumrada iyo Fiisaha Dubai Itoobiya | Jebel Bright Travel", description: "Waxaan kuu diyaarinaa fiisaha Cumrada iyo fiisaha booqashada Dubai: waraaqahaaga waan hubinaa, tallaabo kasta waan kuu sharaxaynaa." },
    hotels: { title: "Hudheellada Makkah, Madiinah iyo Dubai, Gaadiidka Garoonka | Jebel Bright", description: "Qolal hudheel ah oo ku yaal Makkah, Madiinah, Dubai iyo Addis Ababa, iyo gaadiid garoonka laga qaado iyo baabuur darawal leh; waxaa abaabula Jebel Bright Travel Agency." },
    tours: { title: "Socdaallo Itoobiya Gudaheeda Hage La Socda | Jebel Bright Travel", description: "Ku sahami Itoobiya si xalaal ah: 14 safar laga bilaabo Harada Wenchi iyo Buuraha Baale ilaa Harar, Danakil iyo Awash, oo Addis Ababa laga qorsheeyo. Weydii taariikhahaaga." },
    gallery: { title: "Sawirrada Cumradeena, Xajkeena iyo Socdaallada | Jebel Bright Travel", description: "Wakhtiyo dhab ah oo Cumrad, Xaj iyo socdaallo ah oo Jebel Bright Travel Agency kala wadaagay kooxdeena iyo socotadayada." },
    about: { title: "Annaga: Jebel Bright Travel Agency, Addis Ababa", description: "La kulan kooxda Jebel Bright Travel Agency ee Addis Ababa: shirkad safar oo casri ah oo u adeegta socotada dibadda iyo gudaha Itoobiya." },
    faq: { title: "Su'aalaha Cumrada, Xajka, Fiisaha iyo Duulimaadka | Jebel Bright", description: "Jawaabo su'aalaha badanaa la weydiiyo ee ku saabsan Cumrada, Xajka, fiisooyinka, duulimaadyada, hudheellada iyo gaadiidka Addis Ababa." },
    contact: { title: "Nala Soo Xiriir oo Booqo Xafiiskayaga Addis Ababa | Jebel Bright", description: "Wac, nagala soo xiriir WhatsApp ama Telegram, ama booqo xafiiskayaga Jemo 1, Addis Ababa. Waxaan ka jawaabnaa 24 saac." },
    request: { title: "Weydii Faahfaahinta Cumrada, Xajka, Duulimaadka ama Fiisaha | Jebel Bright", description: "Nala wadaag faahfaahin yar oo safarkaaga ah; kooxdayada Addis Ababa ayaa kula soo xiriiri doonta inta badan 30 daqiiqo gudahood (8:00-20:00)." },
  },
  // The team section of the About page: the photos of the whole team sliding sideways, and a short line under them.
  team: {
    eyebrow: "Kooxdayada",
    title: "Dadka *safarkaaga ka danbeeya*.",
    text: "La kulan kooxda Jebel Bright oo dhan: hoggaamiyeyaasha kula socda iyo shaqaalaha miiska Addis Ababa ee diyaariya talaabo kasta. Koox keliya, laga bilaabo wicitaankaaga ugu horreeyay ilaa dib-u-noqoshadaada nabdoon.",
    alt: "Xubnaha kooxda Jebel Bright",
  },
  // The Addis Ababa office section of the home page: three photos sliding sideways, and a short line under them.
  office: {
    eyebrow: "Xafiiska Addis Ababa",
    title: "Miis dhab ah *oo aad booqan karto*.",
    text: "Ku soo gal soo dhawayntayada si aad u hesho qiimeyn, hanuunin iyo tallaabooyin xiga oo cad — kooxda isla tan kuu isku xidha safarkaaga Makkah iyo Madiinah.",
    // [0] describes the reception desk photo, [1] every photo of the team
    alts: ["Miiska soo dhawaynta ee Addis Ababa oo leh calanka Itoobiya iyo Jebel Bright", "Kooxda Jebel Bright oo hor taagan summadda wakaaladda"],
  },
  announcements: {
    eyebrow: "Wararka iyo ogeysiisyada",
    title: "Ogeysiisyo *ka yimid xafiiskeena*",
    subtitle: "Wareegyo cusub, wicitaano hanuunin ah iyo dalabyo u ah dhammaan adeegyadeena. Taabo boostada si aad si buuxda u aragto.",
    cta: "Diiwaangeli xiisahaaga",
    more: "Eeg dhammaan adeegyada",
    open: "Eeg: {title}",
    items: {
      umrahDec: "Baakhad Cumro gaar ah: 3 maalmood Madiina, 7 maalmood Makka. Diisembar 2–12",
      umrahOct: "Baakhad Cumro gaar ah: 3 maalmood Madiina, 7 maalmood Makka. Oktoobar 14–24",
      umrahAug: "Baakhad Cumro gaar ah oo xagaaga ah: 3 maalmood Madiina, 7 maalmood Makka. Ogosto 12–22",
      family: "Baakhad Cumro gaar ah oo qoyska ah: 3 maalmood Madiina, 7 maalmood Makka. Juun 25 – Luulyo 5",
    },
  },
  videos: {
    eyebrow: "Daawo ka hor intaadan safrin",
    title: "Daawo *safaradeena*",
    subtitle: "Daqiiqado dhab ah oo ka mid ah kooxahayaga Cumrada iyo Xajka. Daawo, kadibna qorshee safarkaaga.",
    play: "Daar muuqaalka: {title}",
    close: "Xir muuqaalka",
    cta: "Waxaan rabaa safar sidan oo kale ah",
    dataNote: "Muuqaalka ugu horreeya wuxuu ku bilaabmaa si aamusnaan leh marka aad gaarto. Muuqaallada kale waxay soo shubmaan oo kaliya marka aad taabato, si loo badbaadiyo xogtaada.",
    pause: "Hakad muuqaalka",
    resume: "Sii wad muuqaalka",
    soundOn: "Daar codka",
    soundOff: "Demi codka",
    fullscreen: "Shaashad buuxda",
    exitFullscreen: "Ka bax shaashadda buuxda",
    openOn: "Ka fur {platform}",
    playerProblem: "Muuqaalkan halkan lagama daari karo.",
    sampleNotice: "Muuqaalka safarka ee wakaaladda ayaa halkan ka ciyaari doona.",
    categories: { umrah: "Cumrad", hajj: "Xaj", tours: "Socdaallo", story: "Sheekada musaafir" },
    items: {
      umrahGroup: "Kooxdeena Cumrada ee Makka",
      madinah: "Imaatinka Madiina",
      hajj: "Xaj: safarka xujaajkeena",
      harar: "Maalin Harar ah",
      family: "Cumradii ugu horreysay ee qoys",
    },
  },
  departures: {
    eyebrow: "Cumrad",
    title: "Safarrada Cumrada ee *soo socda*",
    subtitle: "Safar kasta waxaa leh kuraas xaddidan. Soo dir codsi oo waxaan kula soo xiriiraynaa faahfaahin.",
    departs: "Ka bixitaanka",
    seatsLeft: "{n} kursi ayaa haray",
    fewSeats: "{n} kursi oo keliya ayaa haray",
    full: "Waa buuxdaa",
    hotelDistance: "Hudheelka Makka wuxuu Xaramka u jiraa {n} m",
    includes: "Waxaa ku jira",
    include: { visa: "Fiiso", flights: "Duulimaad", hotels: "Hudheel", transport: "Gaadiid", guide: "Hage" },
    cta: "Codso faahfaahin",
    all: "Eeg dhammaan xirmooyinka Cumrada",
  },
  why: {
    title: "Maxaad ula safraysaa *Jebel Bright*",
    items: {
      licensed: { title: "Shati leh oo la isku halleyn karo", text: "Wakaalad safar oo diiwaangashan oo xafiis dhab ah ku leh Addis Ababa." },
      support: { title: "Taageero 24/7", text: "Safarka ka hor, inta lagu jiro iyo kadib, had iyo jeer qof ayaa ku jawaabaya." },
      halal: { title: "Xalaal tallaabo kasta", text: "Safar kastaa wuxuu ixtiraamaa diinta Islaamka, laga bilaabo hudheelka ilaa cuntada." },
      personal: { title: "Cad oo shakhsi ah", text: "Hal qof ayaa la socda ballantaada oo kuu sharxaya tallaabo kasta." },
    },
  },
  how: {
    title: "Sida ay u *shaqeyso*",
    subtitle: "Afar tallaabo oo fudud. Looma baahna akoon.",
    steps: {
      choose: { title: "Dooro oo codso", text: "Dooro xirmo ama noo sheeg waxaad u baahan tahay." },
      call: { title: "Waxaan kula soo xiriiraynaa faahfaahin", text: "Badanaa 30 daqiiqo gudahood, 8:00 ilaa 20:00." },
      pay: { title: "Aqbal oo bixi", text: "Bixi lacag hormaris ah adigoo isticmaalaya bangi, lacag mobile ama xafiiskeena." },
      prepare: { title: "Wax walba waan diyaarinaynaa", text: "Fiiso, tigidh iyo hudheel. Wararka waxaad ku helaysaa SMS." },
    },
  },
  about: {
    eyebrow: "Ku saabsan Jebel Bright",
    title: "Safarro xalaal ah, *si taxadar leh loo qorsheeyay*",
    text: "Jebel Bright Travel Agency waa shirkad safar oo casri ah oo ku taal Addis Ababa. Waxaan u diyaarinaa Cumro, Xaj, tigidhada duulimaadka, fiisooyin, hudheello iyo dalxiisyo dadka u safraya dibadda iyo gudaha Itoobiya, annagoo tallaabo kasta ilaalinayna tayo, aamin iyo qiyamka Islaamka.",
    mission: "Hadafkayagu: adeeg safar xalaal ah oo tayo sare leh oo qiimo iyo farxad u keena macmiil kasta, una yeela safar kasta mid micne leh oo raaxo leh.",
    cta: "Wax dheeraad ah nagu saabsan",
    visit: "Booqo xafiiskeena",
    flagAlt: "Calanka Jebel Bright iyo koob kursi ku yaal bannaanka Masjidka Nebiga ee Madiina",
  },
  // Tours inside Ethiopia: the home section, the Tours page and each package's page (the packages themselves are in the database).
  tours: {
    eyebrow: "Soo ogow Itoobiya",
    title: "Ku sahami Itoobiya *si xalaal ah.*",
    subtitle: "Soo ogow quruxda Itoobiya adigoo maraya safarro si taxaddar leh loo diyaariyey: muuqaallo cajiib ah, dhaxal dhaqameed hodan ah, meelo taariikhi ah iyo khibrado dabiici ah oo aan la illoobayn.",
    homeTitle: "Nala soo ogow *Itoobiya*",
    homeSubtitle: "Safarro maalin ah iyo kuwo dheer, laga bilaabo harooyinka folkaanaha iyo duur-joogta ilaa magaalada deyrka leh ee Harar.",
    count: "{n} safar",
    range: "Laga bilaabo safar maalin ah ilaa safar {n} maalmood",
    listTitle: "Xirmooyinka dalxiiska",
    scopeLabel: "Xaggee",
    domestic: "Gudaha",
    international: "Dibadda",
    filterLabel: "Nooc ku shaandhee",
    all: "Dhammaan",
    themes: {
      nature: "Dabiici iyo tacabur",
      wildlife: "Duur-joog iyo safari",
      culture: "Dhaqan iyo dhaxal",
      relax: "Nasasho iyo muuqaal",
    },
    view: "Eeg faahfaahinta",
    book: "Hadda buug",
    fullDay: "Maalin buuxda",
    daysOneNight: "{d} maalmood / 1 habeen",
    daysNights: "{d} maalmood / {n} habeen",
    rated: "{r} ka mid ah 5",
    noPhoto: "Sawirka dhawaan",
    more: "Meelo kale oo aan booqanno",
    andMore: "iyo kuwo kale",
    viewAll: "Eeg safarrada oo dhan",
    custom: {
      title: "Meel kale ma ku fikireysaa?",
      text: "Noo sheeg meelaha iyo taariikhaha, waddada ayaan kula qorsheynaynaa.",
      cta: "Qorshee safar gaar ah",
    },
    halal: {
      title: "U safar *si xalaal ah*",
      items: [
        {
          title: "Salaadda iyo cuntada, kula qorshayn",
          text: "Markaad wax weydiiso noo sheeg baahidaada. Ka hor intaadan buug waxaan xaqiijinaynaa waxa safar kasta la diyaarin karo.",
        },
        {
          title: "Qoysaska iyo kooxaha",
          text: "Noo sheeg cidda safraysa: nasasho qoys, saaxiibbo, dugsi ama koox masjid.",
        },
        {
          title: "Caawimaad kooxdayada",
          text: "Kooxdayada Addis Ababa waxay jawaabtaa 24/7, safarka ka hor iyo inta lagu jiro.",
        },
      ],
    },
    intl: {
      title: "Safarro *ka baxsan Itoobiya*",
      subtitle: "Xaj iyo Cumro, fiisooyin, duulimaadyo iyo hoy dibadda, oo isla kooxdu diyaariso.",
      open: "Sahami",
      ask: "Weydii meel kale",
      askDetails: "Safar ka baxsan Itoobiya",
    },
    detail: {
      experience: "Khibradda",
      includes: "Khibraddu waxay ka kooban tahay",
      why: "Maxaad u dooran safarkan?",
      plan: "Qorshee safarkan",
      planText: "Noo sheeg taariikhahaaga, cidda safraysa iyo baahi kasta oo salaad ama cunto. Faahfaahinta ayaan kugula soo xiriiraynaa. Hadda lacag ma jirto.",
      whatsapp: "Ku weydii WhatsApp",
      message: "Salaan Jebel Bright, waxaan rabaa inaan wax ka weydiiyo safarkan: {trip}",
      call: "Na soo wac",
      location: "Goobta",
      duration: "Muddada",
      type: "Nooca safarka",
      rating: "Qiimaynta",
      prayerTitle: "Salaadda iyo cuntada",
      prayerText: "Noo sheeg baahidaada, waxaan xaqiijinaynaa waxa safarkan la diyaarin karo ka hor intaadan buug.",
      credit: "Sawir: {credit}",
      related: "Safarro kale",
      all: "Safarrada oo dhan",
    },
  },
  testimonials: {
    title: "Waxa ay *musaafiriintayadu* yiraahdaan",
    eyebrow: "Sheekooyinka safarka",
    subtitle: "Xujaaj iyo socotooyin ayaa ku sheegaya safarkooda erayadooda.",
    watch: "Daawo sheekada: {name}",
    items: {
      one: { quote: "Wax walba waa la habeeyay laga bilaabo fiisaha ilaa hudheelka. Hooyaday Cumradeeda nabad ayay ku gudatay.", name: "Magaca musaafirka", detail: "Addis Ababa · Cumrad" },
      two: { quote: "Isla maalintaas ayay ii soo celiyeen wicitaanka oo ii sharxeen tallaabo kasta. Waxaan dareemay daryeel.", name: "Magaca musaafirka", detail: "Adama · Tigidh diyaaradeed" },
      three: { quote: "Hoggaamiyaha kooxdeena had iyo jeer wuu nala joogay. Mar kale ayaan la safri doonnaa.", name: "Magaca musaafirka", detail: "Jimma · Cumrad" },
    },
  },
  faq: {
    title: "Su'aalaha dadku *weydiiyaan*",
    all: "Eeg dhammaan su'aalaha",
    items: {
      price: { q: "Maxaa qiimaha loogu muujin waayay websaydka?", a: "Qiimuhu wuxuu isbeddelaa taariikhda, hudheelka iyo duulimaadka. Soo dir codsi, waxaanna kuu soo wacaynaa qiimaha saxda ah ee safarkaaga, badanaa 30 daqiiqo gudahood." },
      documents: { q: "Dukumentiyo noocee ah ayaan u baahanahay Cumrada?", a: "Baasaboor ansax ah ugu yaraan 6 bilood kadib markaad soo laabato, sawir cusub oo gadaal cad leh, iyo shahaado tallaal qoorgooye (meningitis). Wax walba waan kula hubinaynaa." },
      pay: { q: "Sidee ayaan u bixiyaa?", a: "Markaad aqbasho qiimaha, bixi lacag hormaris ah adigoo isticmaalaya bangi, lacag mobile ama xafiiskeena, kadibna noo soo dir rasiidka. Waxaan kuu xaqiijinaynaa SMS." },
      family: { q: "Ma u ballami karaa waalidkay ama qoyskayga?", a: "Haa. Isticmaal lambarka taleefankaaga xiriir ahaan oo ku dar musaafir kasta. Xujaaj badan oo naga mid ah waxaa u ballamiya carruurtooda." },
      support: { q: "Ma i caawin doontaan inta safarku socdo?", a: "Haa. Kooxdeenu waxay jawaabtaa 24/7, kooxaha Cumrada iyo Xajkana waxay la safraan hage." },
    },
  },
  contact: {
    title: "Nala *hadal*",
    subtitle: "Wac, fariin soo dir ama soo booqo xafiiskeena. Waxaan ka jawaabnaa 24/7.",
    phone: "Taleefan",
    chatTitle: "Fariin",
    chatText: "Fariin noogu soo dir Telegram ama WhatsApp.",
    office: "Xafiis",
    openMap: "Ka fur Google Maps",
    mapHint: "Taabo khariidadda si aad u weynayso, u yareyso oo ugu wareegto",
    email: "Iimayl",
  },
  footer: {
    tagline: "Ku safar iimaan. Ku sahami ujeeddo.",
    licensed: "Wakaalad safar oo shati leh",
    services: "Adeegyada",
    company: "Shirkadda",
    help: "Caawimo",
    faq: "Su'aalaha",
    terms: "Shuruudaha",
    privacy: "Asturnaanta",
    refunds: "Siyaasadda lacag celinta",
    languages: "Luqadaha",
    rights: "© Jebel Bright Travel Agency. Xuquuqda oo dhan way dhowran tahay.",
  },
  // GX-BEGIN: the extra content of every tab (extras) and the gallery texts (galleryPage)
  "extras": {
    "onThisPage": "Boggan ku jira",
    "umrah": {
      "levels": {
        "title": "Dooro *heerkaaga*",
        "subtitle": "Daryeel isku mid ah xirmo kasta. Farqiga waa hudheelka iyo xilliga.",
        "items": [
          {
            "title": "Dhaqaale-yar",
            "text": "Qiimo wanaagsan. Hudheello raaxo leh oo masaafo gaaban ka jira Xaramka."
          },
          {
            "title": "Caadi",
            "text": "Xirmadayada ugu jecel. Hudheello Xaramka u dhow, iyo hagaaje kooxda la socda."
          },
          {
            "title": "Cumrada Ramadaan",
            "text": "Bisha barakaysan, oo leh hudheellada ugu dhow. Kuraastu way dhammaadaan, haddaba hore u weydii."
          }
        ]
      },
      "rituals": {
        "title": "Cumrada, *tallaabo tallaabo*",
        "subtitle": "Wixii aad samaynayso si isku xigta. Hagaha ayaa kula jira tallaabo kasta.",
        "items": [
          {
            "title": "Axraam",
            "text": "Miiqaadka waxaad ku niyaysataa oo xidhataa axraamka. Dheh talbiyada."
          },
          {
            "title": "Dawaaf",
            "text": "Ku wareeg Kacbada toddoba goor, kadibna ku tuko laba rakco."
          },
          {
            "title": "Sacyi",
            "text": "Ku soco toddoba jeer inta u dhaxaysa Safaa iyo Marwa."
          },
          {
            "title": "Gudidda timaha",
            "text": "Ragga waa xiiraan ama gaabiyaan; dumarku waxoogaa way gaabiyaan. Cumradaadu way dhammaatay."
          },
          {
            "title": "Booqo Madiina",
            "text": "Ku tuko Masjidka Nabiga oo booqo Rawdada iyo goobaha taariikhiga ah."
          }
        ]
      },
      "who": {
        "title": "Yaa *safri kara*",
        "subtitle": "Qoysas, kooxo iyo kuwa keligood socda dhammaantood waa lagu soo dhaweeyaa.",
        "items": [
          {
            "title": "Qoysas",
            "text": "Qolal qoysaska, iyo goobo carruurta ah haddii la weydiisto."
          },
          {
            "title": "Dumar",
            "text": "Dumarku waxay la socdaan qoyska ama koox dumar ah. Xeerarka hadda jira ayaan kuu sharaxnaa."
          },
          {
            "title": "Safarleyda da'da ah",
            "text": "Xawaare degan, hudheello dhow iyo caawimaad kursi-fadhi haddii la weydiisto."
          },
          {
            "title": "Kooxo iyo hay'ado",
            "text": "Masaajid, shirkado iyo saaxiibo: hal qorshe iyo hal hage dhammaan."
          }
        ]
      },
      "pack": {
        "title": "Maxaad *qaadataa*",
        "subtitle": "Liis gaaban oo laga bilaabo. Hagahaagu wuxuu kuu soo diraa liiska buuxa ka hor inta aadan duulin.",
        "items": [
          "Dharka axraamka ragga; dhar xishood leh oo ballaadhan dumarka",
          "Kab raaxo leh oo socodka ku habboon",
          "Jin yar oo aad Xaramka u qaadato",
          "Saabuun iyo agabka nadiifinta oo aan udgoon",
          "Daawooyinkaaga, iyo qoraal dhakhtar",
          "Baasaboorkaaga iyo koobi daabacan",
          "Chargerka taleefanka iyo power bank",
          "Sajaado salaad iyo buug yar oo ducooyin ah"
        ]
      },
      "prepare": {
        "title": "Safarka *ka hor*",
        "subtitle": "Afar arrimood oo aad dhammaystirto toddobaadyada ka horreeya bixitaanka. Mid kasta waan kaa caawinaynaa.",
        "items": [
          {
            "title": "Caafimaadka",
            "text": "La tasho dhakhtarkaaga, qaado tallaalka qoorgooyaha (ACWY), una qaado daawooyinkaaga warqad dhakhtar. Maalin kasta wax yar socodku wuu ku caawinayaa: aad ayaad u socon doontaa."
          },
          {
            "title": "Fiisahaaga",
            "text": "Noo soo dir baasaboorkaaga iyo sawirkaaga. Waxaan diyaarinaynaa oo gudbinaynaa fiisaha Cumrada, waxaanan kuu sheegaynaa marka uu diyaar noqdo."
          },
          {
            "title": "Lacagta iyo taleefanka",
            "text": "Wado xoogaa riyaal Sacuudi ah oo caddaan ah iyo kaar bangi. Sim kaar Sacuudi ah ama roaming ayaa kugu xiriirinaya kooxdaada iyo qoyskaaga."
          },
          {
            "title": "Kulanka hanuuninta",
            "text": "Bixitaanka ka hor waxaan la kulannaa kooxda si aan u eegno barnaamijka, cibaadooyinka, waxa la qaato iyo sida loo helo hagahaaga."
          }
        ]
      },
      "help": {
        "title": "Caawimaad inta lagu jiro *safarka*",
        "subtitle": "Weligaa kaligaa ma noqon doontid, laga bilaabo garoonka Addis Ababa ilaa aad ka soo noqoto.",
        "items": [
          {
            "title": "Hagahaagu waa kuu dhow yahay",
            "text": "Hagaha kooxdaadu wuu kula joogaa, waxaana lagu heli karaa taleefan iyo WhatsApp waqti kasta."
          },
          {
            "title": "Haddii aad xanuunsato",
            "text": "Isla markiiba u sheeg hagahaaga. Wuxuu kaa caawinayaa inaad gaarto rug caafimaad ama isbitaal, wuxuuna la xiriirayaa qoyskaaga."
          },
          {
            "title": "Haddii aad ka lumto kooxda",
            "text": "Haysto kaarka hudheelka iyo lambarka hagahaaga. Meesha aad joogto ku sii jir oo wac; booqasho kasta waxaan ku heshiinnaa meel lagu kulmo."
          },
          {
            "title": "Xafiiskayagu wuxuu jawaabaa 24/7",
            "text": "Qoyskaaga Itoobiya jooga waxay wici karaan xafiiskayaga waqti kasta si ay war ama caawimaad u helaan."
          }
        ]
      },
      "faq": [
        {
          "q": "Intee le'eg ayay socotaa safarka Cumrada caadiga ah?",
          "a": "Xirmooyinka badankoodu waa 10 ilaa 15 maalmood, oo u kala qaybsan Madiina iyo Makka. Safar kastaa wuxuu muujiyaa muddadiisa."
        },
        {
          "q": "Taariikhdayda ma dooran karaa?",
          "a": "Dooro mid ka mid ah safarrada la taxay. Haddii aad u baahan tahay taariikho kale, noo sheeg oo waan baadhnaa."
        },
        {
          "q": "Tallaal miyaan u baahanahay?",
          "a": "Shahaadada tallaalka meningitis (ACWY) badanaa waa loo baahan yahay. Xeerarka hadda jira ayaan kuu sheegnaa ka hor safarka."
        },
        {
          "q": "Maalmo ama booqasho dheeraad ah ma ku dari karaa?",
          "a": "Haa. Noo weydii maalmo dheeraad ah Madiina ama Makka, ama booqashooyin siyaaro."
        }
      ]
    },
    "hajj": {
      "season": {
        "title": "Safarka *Xajka*",
        "subtitle": "Laga bilaabo maalinta aad is-diiwaangeliso ilaa maalinta aad guriga ku soo laabato.",
        "items": [
          {
            "title": "Diiwaangeli rabitaankaaga",
            "text": "Hadda soo dir faahfaahintaada, si aad liiskayaga ugu jirto ka hor intaan xilligu furmin."
          },
          {
            "title": "Xaqiijinta rasmiga ah",
            "text": "Waxaan raacnaa habka rasmiga ah oo ku wacnaa marka taariikhaha iyo meelaha la xaqiijiyo."
          },
          {
            "title": "Dukumeenti iyo caafimaad",
            "text": "Waxaan kula eegnaa baasaboorkaaga, sawirkaaga iyo tallaalladaada."
          },
          {
            "title": "Hanuuninta",
            "text": "Kulan sharraxaya cibaadooyinka, barnaamijka iyo waxa la qaadanayo."
          },
          {
            "title": "La safar kooxdaada",
            "text": "Ku duul Sacuudi Carabiya adigoo la socda hoggaamiyaha kooxda iyo hagaha."
          },
          {
            "title": "Cibaadooyinka iyo soo laabashada",
            "text": "Maalmaha Xajka, sagootinta iyo safarka guriga."
          }
        ]
      },
      "rituals": {
        "title": "Maalmaha *Xajka*",
        "subtitle": "Hage gaaban oo tallaabooyinka ugu muhiimsan ah. Hagahaagu mid kasta wuu sharaxaa.",
        "items": [
          {
            "title": "8 Dhul Xijjah: Minaa",
            "text": "Xujaajtu waxay gashaan axraamka oo aadaan Minaa salaad iyo nasasho."
          },
          {
            "title": "9 Dhul Xijjah: Carafaat",
            "text": "Maalinta ugu muhiimsan. Ku istaag Carafaat salaad iyo ducada ilaa qorrax-dhaca."
          },
          {
            "title": "Habeenka Muzdalifa",
            "text": "U gudub Muzdalifa, tuko, nasoo oo ururi dhagaxyada yaryar."
          },
          {
            "title": "10 Dhul Xijjah: Ciid",
            "text": "Ku tuur Jamaraat al-Caqaba, gawraci, timaha jaro, kadibna dawaaf iyo sacyi samee."
          },
          {
            "title": "11 ilaa 13: Minaa",
            "text": "Maalin kasta ku tuur saddexda jamaraat oo ku sii jooja Minaa."
          },
          {
            "title": "Dawaafka sagootinta",
            "text": "Ka hor inta aadan ka bixin Makka, samee dawaafka sagootinta."
          }
        ]
      },
      "who": {
        "title": "Ka hor inta aadan *is-diiwaangelin*",
        "subtitle": "Wixii badanaa loo baahan yahay. Xeerarka sax ah ayaan xaqiijinnaa marka xilligu furmo.",
        "items": [
          {
            "title": "Caafimaad iyo awood",
            "text": "Waa inaad ku filan tahay caafimaad safar adag. Noo sheeg xaalad kasta."
          },
          {
            "title": "Baasaboor",
            "text": "Ansax ah ugu yaraan 6 bilood kadib marka aad soo laabato."
          },
          {
            "title": "Tallaallo",
            "text": "Tallaallada loo baahan yahay waxay raacaan xeerarka caafimaadka Sacuudiga. Waxaan kuu sheegnaa kuwa ay yihiin."
          },
          {
            "title": "Dumarka safraya",
            "text": "Xeerarka dumarka, maxramka iyo xaddiga da'da waxaa dejiya maamulka. Xeerka hadda jira ayaan kuu sharaxnaa."
          },
          {
            "title": "Meelaha rasmiga ah",
            "text": "Meelaha waa xaddidan yihiin oo waxaa la habeeyaa jid rasmi ah. Habka hadda jira ayaan kuu sheegnaa."
          }
        ]
      },
      "pack": {
        "title": "Liiska *Xajka*",
        "subtitle": "Fudud oo fudud ayaa ugu wanaagsan.",
        "items": [
          "Laba nooc oo axraam ah ragga; dhar fudud oo xishood leh dumarka",
          "Kab raaxo leh",
          "Agabka nadiifinta oo aan udgoon",
          "Jawaan yar oo dhabarka lagu xidho",
          "Daawooyin iyo qoraal dhakhtar",
          "Dallad fudud ama koofiyad qorraxda",
          "Taleefan, charger iyo power bank"
        ]
      },
      "faq": [
        {
          "q": "Maxay ku kala duwan yihiin Xajka iyo Cumrada?",
          "a": "Xajku wuxuu dhacaa hal mar sannadkii, maalmo go'an. Cumrada waxaa la samayn karaa xilli kasta sannadka."
        },
        {
          "q": "Dad badan ma diiwaangelin karaa?",
          "a": "Haa. Noo sheeg yaa safraya oo dhammaantood wada diiwaangelinnaa."
        },
        {
          "q": "Hage ma jiraa?",
          "a": "Haa. Kooxuhu waxay la safraan hoggaamiye khibrad leh oo sharaxa cibaadooyinka."
        },
        {
          "q": "Qof kale ma diiwaangelin karaa?",
          "a": "Haa. Isticmaal lambarkaaga taleefanka xiriirka oo ku dar faahfaahintooda."
        }
      ]
    },
    "flights": {
      "routes": {
        "title": "Halka aan *ku duulno*",
        "subtitle": "Tigidhada meelaha ay safarleydeenu ugu badan tagaan.",
        "items": [
          {
            "title": "Sacuudi Carabiya",
            "text": "Jidda iyo Madiina Cumrada iyo Xajka, iyo magaalooyin kale oo Sacuudi ah."
          },
          {
            "title": "Khaliijka",
            "text": "Dubai, Abu Dhabi iyo magaalooyin kale oo Khaliij ah, booqasho iyo shaqo."
          },
          {
            "title": "Afrika iyo Bariga Dhexe",
            "text": "Nairobi, Qaahira, Istanbul iyo kuwa kale."
          },
          {
            "title": "Yurub iyo Waqooyiga Ameerika",
            "text": "Qoysas iyo ardayda dibadda u safraya ama gurigooda soo laabanaya."
          },
          {
            "title": "Gudaha Itoobiya",
            "text": "Duulimaadyo gudaha ah oo ka bilaabma Addis Ababa una socda magaalooyinka waaweyn."
          }
        ]
      },
      "services": {
        "title": "In ka badan *tigidh*",
        "subtitle": "Wixii kale ee aan daryeelno.",
        "items": [
          {
            "title": "Qiimaha kooxda",
            "text": "Qoysas, masaajid iyo shirkado: hal ballan iyo hal qiimo."
          },
          {
            "title": "Isbeddello iyo xasuusin",
            "text": "Waan ku caawinnaa beddelka taariikhda oo ku xasuusinnaa ka hor duulimaadka."
          },
          {
            "title": "Caawimaad gaar ah",
            "text": "Caawimaad kursi-fadhi, da'yar iyo carruur ayaa la weydiisan karaa."
          },
          {
            "title": "Duulimaad iyo fiise ama hudheel",
            "text": "Tigidhkaaga, fiisaha, hudheelka iyo gaadiidka hal codsi ku soo dir."
          }
        ]
      },
      "tips": {
        "title": "Ka hor inta aadan *ballansan*",
        "subtitle": "Hubin yaryar oo waqti iyo lacag badbaadisa.",
        "items": [
          "Magac kasta u qor sida baasaboorka ku qoran",
          "Hubi in baasaboorkaagu ansax yahay 6 bilood ama ka badan",
          "Hubi xeerarka fiisaha dalka aad u socoto",
          "Weydii xaddiga boorsooyinka iyo xeerarka qiimaha",
          "Tigidhka elektarooniga ah iyo koobiga baasaboorka ku hayso taleefankaaga",
          "Garoonka goor hore gaar, gaar ahaan xilliyada mashquulka ah"
        ]
      },
      "faq": [
        {
          "q": "Qiimaha ugu wanaagsan ma heli kartaan?",
          "a": "Waxaan is barbardhignaa qiimaha jira oo kuu sheegnaa fursadaha iyo qiimahooda."
        },
        {
          "q": "Duulimaadyada Cumrada ma ballansan kartaan xirmo la'aan?",
          "a": "Haa. Soo dir taariikhaha iyo tirada safarleyda."
        },
        {
          "q": "Haddii shirkadda duulimaadku beddesho duulimaadkayga?",
          "a": "Noo sheeg. Waxaan la xiriirnaa shirkadda oo kaa caawinnaa wakhtiga cusub."
        }
      ]
    },
    "visas": {
      "types": {
        "title": "Fiisooyinka *aan hagaajinno*",
        "subtitle": "Fiisooyinka macaamiisheenna badankoodu weydiistaan.",
        "items": [
          {
            "title": "Fiisada Cumrada",
            "text": "Safarleyda leh duulimaadkooda iyo hudheelkooda, ama xirmadayada ka mid ah."
          },
          {
            "title": "Fiisada booqashada Dubai, 30 maalmood",
            "text": "Booqasho gaaban, qoys iyo ganacsi."
          },
          {
            "title": "Fiisada booqashada Dubai, 60 maalmood",
            "text": "Booqasho dheer."
          },
          {
            "title": "Fiisa kale?",
            "text": "Noo weydii. Haddii aan hagaajinno, dukumeentiyada iyo waqtiga ayaan kuu sheegnaa."
          }
        ]
      },
      "tips": {
        "title": "Ka fogow *daahitaanka*",
        "subtitle": "Daahitaanka badankiisu wuxuu ka yimaadaa dukumeenti maqan ama aan cadayn.",
        "items": [
          "Soo dir iskaanno cad oo midab buuxa ah oo bogga baasaboorka ah",
          "Hubi in magacyada iyo taariikhuhu ku sinnaadaan dukumeenti kasta",
          "Isticmaal sawir cusub oo gadaal cadaan leh",
          "Hore u codso ka hor inta aadan iibsan tigidh aan la soo celin karin",
          "Taleefankaaga furan ku hay: waan ku wacnaa haddii wax maqan yihiin",
          "Soo dir faahfaahinta dhammaan safarleyda hal codsi"
        ]
      },
      "faq": [
        {
          "q": "Xaaladda fiisadayda ma arki karaa?",
          "a": "Haa. Isticmaal lambarkaaga tixraaca bogga la socodka, ama na wac."
        },
        {
          "q": "Haddii fiisadayda la diido?",
          "a": "Sababta ayaan kuu sheegnaa marka aan ogaanno, iyo fursadaha aad leedahay."
        },
        {
          "q": "Carruurtu ma u baahan yihiin fiisa?",
          "a": "Haa, safarle kastaa wuu u baahan yahay. Soo dir baasaboorka iyo sawirka ilmo kasta."
        }
      ]
    },
    "hotels": {
      "tiers": {
        "title": "Dooro *joogistaada*",
        "subtitle": "Makka iyo Madiina, masaafada masaajidda barakeysan ayaa ugu muhiimsan.",
        "items": [
          {
            "title": "Xaramka ugu dhow",
            "text": "Socod aad u gaaban oo masjidka ah. Ku habboon safarleyda da'da ah iyo qoysaska."
          },
          {
            "title": "Raaxo leh oo dhow",
            "text": "Socod gaaban ama socod gaaban oo gaadiid ah, qiimo wanaagsan."
          },
          {
            "title": "Qiimo jaban",
            "text": "Qolal fudud oo nadiif ah safarleyda rabta inay badbaadiyaan."
          }
        ]
      },
      "rooms": {
        "title": "Noocyada *qolalka*",
        "subtitle": "Dooro qolka ku habboon kooxdaada.",
        "items": [
          {
            "title": "Keliya",
            "text": "Hal safarle, haddii la weydiisto."
          },
          {
            "title": "Laba",
            "text": "Laba safarle."
          },
          {
            "title": "Saddex",
            "text": "Saddex safarle."
          },
          {
            "title": "Afar",
            "text": "Afar safarle, kan ugu dhaqaale badbaadinta badan."
          }
        ]
      },
      "transport": {
        "title": "Gaadiid *tallaabo kasta*",
        "subtitle": "Anagu waxaan habaynaa gaadiidka, adigu waad ku raaxaysataa safarka.",
        "items": [
          {
            "title": "Gaadiidka garoonka",
            "text": "Waan ku soo dhaweynaa oo hudheelkaaga kuu gaarsiinnaa Addis Ababa, Jidda, Madiina ama Dubai."
          },
          {
            "title": "Makka iyo Madiina dhexdooda",
            "text": "Gudbin raaxo leh labada magaalo dhexdooda, baas ama tareen, iyadoo xirmada ku xiran."
          },
          {
            "title": "Booqashooyinka siyaaradda",
            "text": "Booqashooyin hage ah oo goobaha barakeysan ee Makka iyo Madiina."
          },
          {
            "title": "Gaari darawal leh",
            "text": "Magaalada, kulamada ama safar hal maalin ah."
          },
          {
            "title": "Baasas kooxeed",
            "text": "Faanas iyo baasas qoysaska, arooska, dugsiyada iyo shirkadaha."
          }
        ]
      },
      "faq": [
        {
          "q": "Hudheel ma u habayn kartaan qoyskayga Addis Ababa?",
          "a": "Haa. Soo dir taariikhaha iyo tirada martida."
        },
        {
          "q": "Cuntadu ma xalaal baa?",
          "a": "Makka iyo Madiina, haa. Cuntooyinka xirmo kasta ku jira ayaan xaqiijinnaa."
        },
        {
          "q": "Ma joogi karaa wakhti ka badan xirmada?",
          "a": "Haa. Noo weydii habeenno dheeraad ah."
        }
      ]
    },
    "tours": {
      "season": {
        "title": "*Waqtiga ugu wanaagsan* ee safarka",
        "subtitle": "Itoobiya waa safar wanaagsan xilli kasta.",
        "items": [
          {
            "title": "Oktoobar ilaa Maarso",
            "text": "Engegan oo qorrax leh. Waqtiga ugu wanaagsan socdaallada badankooda."
          },
          {
            "title": "Juun ilaa Sebtembar",
            "text": "Xilliga cagaarka: dhul cagaaran iyo booqdayaal yar."
          },
          {
            "title": "Fasaxyada",
            "text": "Ciidda iyo fasaxa dugsiyadu way mashquulaan. Hore u ballansan."
          }
        ]
      },
      "faq": [
        {
          "q": "Socdaalladu miyay xalaal ku habboon yihiin?",
          "a": "Haa. Waxaan qorsheynaa cunto xalaal ah iyo wakhtiyada salaadda safar kasta."
        },
        {
          "q": "Jidkayga ma samayn karaa?",
          "a": "Haa. Noo sheeg meelaha iyo taariikhaha, waanu qorsheynaa."
        },
        {
          "q": "Socdaalladu ma amaan baa?",
          "a": "Waxaan raacnaa talooyinka safarka rasmiga ah oo la shaqaynnaa hageyaal deegaan oo la isku halleyn karo."
        },
        {
          "q": "Dibadda ma ka ballansan karaa?",
          "a": "Haa. Soo dir codsi lambarkaaga taleefanka, oo waan kuu wacnaa meel kasta oo aad joogto."
        }
      ]
    },
    "about": {
      "values": {
        "title": "Waxa aan *u taagannahay*",
        "subtitle": "Afar qiyam oo safar kasta gadaashiisa ah.",
        "items": [
          {
            "title": "Aamin",
            "text": "Wakaalad diiwaangashan oo xafiis dhab ah leh. Had iyo jeer waad ogtahay cidda aad la macaamilayso."
          },
          {
            "title": "Daryeel",
            "text": "Hal qof ayaa ballantaada la socda oo su'aalahaaga ka jawaaba."
          },
          {
            "title": "Dhaqan xalaal ah",
            "text": "Hudheellada, cuntada iyo barnaamijku waxay ixtiraamaan qiyamka Islaamka."
          },
          {
            "title": "Caddayn",
            "text": "Hal qiimo oo cad, oo kuu la sharaxo ka hor inta aadan bixin."
          }
        ]
      },
      "promises": {
        "title": "*Ballanqaadyadeenna*",
        "subtitle": "Wixii aad naga filan karto safar kasta.",
        "items": [
          "Waxaan kuu soo wacnaa 30 daqiiqo gudahood (8:00–20:00)",
          "Qiimaha ayaan kuu sharaxnaa ka hor inta aadan bixin",
          "Lacagtaada waxaan ku xaqiijinnaa SMS",
          "Waxaan kuu sheegnaa wixii ka maqan dukumeentiyadaada",
          "Waan joognaa inta safarkaagu socdo, 24/7",
          "Waxaan dhegaysannaa jawaabtaada marka aad soo laabato"
        ]
      }
    },
    "contact": {
      "hours": {
        "title": "Saacadaha furan iyo jawaabta",
        "text": "Waxaan kuu soo wacnaa 30 daqiiqo gudahood, 8:00 ilaa 20:00, maalin kasta. Caawimaad degdeg ah, na wac ama noo qor wakhti kasta, 24/7."
      },
      "departments": {
        "title": "Cidda *aad la hadlayso*",
        "subtitle": "Noo sheeg wixii aad u baahan tahay, qofka ku habboon ayaa kuu soo wacaya.",
        "items": [
          {
            "title": "Cumrada iyo Xajka",
            "text": "Xirmooyin, taariikho, kooxo iyo is-diiwaangelin hore."
          },
          {
            "title": "Duulimaadyo",
            "text": "Qiimaha, isbeddellada iyo tigidhada."
          },
          {
            "title": "Fiisooyin",
            "text": "Dukumeentiyada, xaaladda iyo su'aalaha."
          },
          {
            "title": "Hudheello iyo gaadiid",
            "text": "Qolal, gudbin iyo gaari."
          },
          {
            "title": "Socdaallada Itoobiya",
            "text": "Jidadka, taariikhaha iyo kooxaha."
          },
          {
            "title": "Lacag-bixin iyo rasiidh",
            "text": "Su'aalo ku saabsan lacag-bixin ama rasiidh."
          }
        ]
      },
      "visit": {
        "title": "Booqo *xafiiskeena*",
        "subtitle": "Kaalay oo si toos ah nala hadal.",
        "items": [
          {
            "title": "Na hel",
            "text": "Dhismaha Kelela, Jemo 1, dabaqa 4aad, xafiiska 4. Fur khariidadda hagitaanka."
          },
          {
            "title": "La kaalay",
            "text": "Baasaboorkaaga, iyo haddii aad hayso, taariikhaha iyo fikradaha safarkaaga."
          },
          {
            "title": "Wax kasta weydii",
            "text": "Waxaan kuu sharaxnaa fursadaha iyo qiimaha, ilaalin la'aan."
          }
        ]
      },
      "emergency": {
        "title": "Degdeg, inta safarka lagu jiro",
        "text": "Haddii aad safraysid oo aad u baahan tahay caawimaad, na wac ama noo qor lambar kasta oo annaga ah, habeen iyo maalin."
      }
    }
  },
  "galleryPage": {
    "eyebrow": "Sawirro",
    "title": "Daqiiqado ka mid ah *safarradayada*",
    "subtitle": "Cumrada, Xajka, socdaallada iyo nolosha Jebel Bright, oo ay wadaagaan kooxdeenna iyo safarleydeenna.",
    "filters": "Sifee sawirrada",
    "all": "Dhammaan",
    "count": "{n} sawir",
    "cats": {
      "umrah": "Cumrada",
      "hajj": "Xajka",
      "tours": "Socdaallada Itoobiya",
      "hotels": "Hudheello",
      "travelers": "Safarleydeena",
      "team": "Kooxdeena"
    },
    "featuredTitle": "Daqiiqado *la doortay*",
    "featuredSubtitle": "Qaar ka mid ah sawirradayada aan jecelnahay.",
    "allTitle": "*Dhammaan* sawirrada",
    "allSubtitle": "Taabo sawir si aad u aragto weyn.",
    "open": "Fur sawirka: {title}",
    "close": "Xir sawirka",
    "prev": "Sawirka hore",
    "next": "Sawirka xiga",
    "position": "Sawirka {n} ee {m}",
    "sampleNote": "Sawirro tijaabo ah. Kooxdeennu waxay ku darta sawirrada wakaaladda laga soo qaaday Albaabka Shaqaalaha.",
    "ctaTitle": "Ma rabtaa inaad ku jirto sawirka xiga?",
    "ctaText": "Noo sheeg meesha aad rabto inaad aado. Waxaan kula soo xiriiraynaa faahfaahin.",
    "ask": "Qorshee safar sidan oo kale ah",
    "empty": "Sawirro weli halkan kuma jiraan.",
    "fullscreen": "Shaashad buuxda",
    "exitFullscreen": "Ka bax shaashadda buuxda",
    "browseTitle": "Ku raadi *albamka*",
    "browseSubtitle": "Dooro albam si aad u aragto sawirradiisa.",
    "thumbs": "Liiska sawirrada",
    "lens": {
      "heading": "Sawirro",
      "searchLabel": "Raadi sawirro",
      "searchPlaceholder": "Raadi sawirro, meelo ama albamo...",
      "filterButton": "Shaandhee",
      "filterCount": "Shaandhee ({n})",
      "clear": "Nadiifi",
      "albums": "Albamada",
      "featuredOnly": "Kuwa la xushay oo kaliya",
      "sort": "Kala saar",
      "sortDefault": "Habka caadiga ah",
      "sortFeatured": "Kuwa la xushay marka hore",
      "sortRandom": "Si aan kala sooc lahayn",
      "view": "Muuqaal",
      "tabAll": "Dhammaan",
      "tabFeatured": "La xushay",
      "shuffle": "Isku dhex qas",
      "loop": "Wareeg",
      "lens": "Muraayad",
      "zoomIn": "Weyii",
      "zoomOut": "Yaree",
      "zoomReset": "Dib ugu celi weynaanta 100%",
      "expand": "Balaadhi bandhigga",
      "collapse": "Xidh bandhigga balaaran",
      "canvasLabel": "Suurad-gal. Jiid si aad u sahamiso, wareeji ama farsamee si aad u weyiso. Fallaadhaha ayaa dhaqaajiya, + iyo − waa weyiyaan/yaraadiyaan, Enter wuxuu furaa sawirka dhexda ku jira.",
      "hint": "Jiid si aad u sahamiso · wareeji si aad u weyiso",
      "noMatch": "Sawir ma jiro oo ku habboon. Isku day erayo kale ama nadiifi shaandhada."
    },
    "preview": {
      "eyebrow": "Sawirro",
      "title": "Daqiiqado ka mid ah *safarradayada*",
      "subtitle": "Meelo dhab ah iyo safarley dhab ah.",
      "cta": "Arag sawirrada oo dhan"
    },
    "items": {
      "umrahMakkah": "Munaaradda Saacadda ee Makka",
      "hajjHaram": "Munaaradaha Xaramka",
      "madinahMosque": "Masjidka Nabiga ee Madiina",
      "minarets": "Munaarado cirka ku taagan",
      "hotelsMakkah": "Hudheello Xaramka agtiisa, Makka",
      "pilgrim": "Xaaji u diyaar ah Cumrada",
      "flagMadinah": "Calankeenna Madiina",
      "bale": "Buuraha Bale",
      "harar": "Harar, magaalada derbiyada leh",
      "sofOmar": "Godadka Sof Cumar"
    }
  },
  // GX-END
  notFound: {
    title: "Boggan weli ma diyaarsana",
    text: "Waxaa laga yaabaa in la raray, ama weli waan diyaarinaynaa. Na soo wac ama fariin noo soo dir, isla markiiba waan ku caawinaynaa.",
    home: "Ku noqo bogga hore",
  },
};
