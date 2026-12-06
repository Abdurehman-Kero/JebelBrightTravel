// Afaan Oromoo. AI-assisted DRAFT: must be reviewed by a native speaker before launch (decision Q2).
import type { Dictionary } from "./en";

export const om: Dictionary = {
  meta: {
    title: "Jebel Bright Travel Agency | Umraa, Hajjii, Xiyyaaraa fi Viizaa Finfinnee",
    description:
      "Dhaabbata turizimii halaalaa isa jalqabaa Itoophiyaa, Finfinnee keessatti: paakeejii Umraa fi Hajjii, tikeetii xiyyaaraa, viizaa Umraa fi Dubai, daawwannaa Itoophiyaa keessaa, hoteela fi geejjiba.",
  },
  common: {
    skipToContent: "Gara qabiyyeetti darbaa",
    call: "Bilbilaa",
    callUs: "Nu bilbilaa 24/7",
    chat: "Ergaa",
    chatWithUs: "Ergaa nuuf ergaa",
    toggleBar: "Gabatee gadii dhoksi ykn agarsiisi",
    installApp: "Appii Jebel buufadhaa",
    installTip: "Buusuuf: Share tuqaa, ittis Add to Home Screen filadhaa.",
    installOther: "Buusuun Chrome (Android) ykn Safari (iPhone) irratti hojjata. Fuula kana achi baneetanii Install app ykn Add to Home Screen filadhaa.",
    readyToGo: "Qophiidhaa?",
    planMyTrip: "Imala koo qopheessaa",
    request: "Gaafadhaa",
    getPrice: "Odeeffannoo gaafadhaa",
    language: "Afaan",
    chooseLanguage: "Afaan filadhaa",
    menu: "Filannoo",
    home: "Fuula jalqabaa",
    breadcrumb: "Karaa fuula",
    close: "Cufaa",
    sample: "Fakkeenya",
    telegram: "Telegram",
    whatsapp: "WhatsApp",
    trackBooking: "Qabsiisa koo hordofaa",
    learnMore: "Dabalata baradhaa",
    days: "Guyyaa {n}",
    whatsappGreeting: "Akkam Jebel Bright, waa'ee imalaa gaafachuun barbaada.",
  },
  nav: {
    umrah: "Umraa",
    hajj: "Hajjii",
    flights: "Xiyyaara",
    visas: "Viizaa",
    tours: "Daawwannaa",
    hotelsTransport: "Hoteela fi geejjiba",
    gallery: "Gaalarii",
    about: "Waa'ee keenya",
    contact: "Nu quunnamaa",
  },
  // The home page's first screen: who the agency is and what travelling with it means. The two sentences of the
  // headline sit on two lines; the *accented* word is sky.
  hero: {
    eyebrow: "Dhaabbata turizimii halaalaa isa jalqabaa Itoophiyaa",
    title: "*Amantiidhaan* imalaa.",
    titleSecond: "Kaayyoodhaan daawwadhaa.",
    lead: "Imalli hundi hiika qaba.",
    subtitle:
      "Imala hiika qabu Itoophiyaa keessaa fi isa ol argadhaa; amantii, mijaa'ina fi duudhaalee keessan irratti hundaa'ee of eeggannoon qophaa'e.",
    primary: "Imaloota keenya ilaalaa",
    secondary: "Imala keessan karoorfadhaa",
    // What makes the trips different, in a few words each (shown under the buttons).
    values: { stays: "Bakka bultii halaalaa", prayer: "Yeroo salaata hundaaf", guides: "Qajeelchitoota afaanota hedduu" },
    imageAlt: "Hujjaajaa uffata ihraamaa uffate meeshaa isaa wajjin, fi xiyyaara ka'aa jiru",
  },
  services: {
    eyebrow: "Tajaajila keenya",
    title: "Maal *barbaaddu?*",
    subtitle: "Tajaajila filadhaa. Odeeffannoo guutuu waliin isin quunnamna, kan hafe nu irra jira.",
    popular: "Baay'ee kan gaafatamu",
    items: {
      umrah: { title: "Umraa", text: "Paakeejii viizaa, xiyyaaraa, hoteela Haramitti dhiyoo fi qajeelchaa qabu." },
      hajj: { title: "Hajjii", text: "Waqtii dhufuuf dursaatii galmaa'aa." },
      flights: { title: "Tikeetii xiyyaaraa", text: "Imala xiyyaaraa biyya keessaa fi biyya alaa." },
      visas: { title: "Viizaa", text: "Viizaa Umraa fi viizaa daawwannaa Dubai." },
      tours: { title: "Daawwannaa Itoophiyaa", text: "Imala gabaabaa biyya keenya ittiin barannu." },
      hotels: { title: "Hoteela", text: "Makkaa, Madiinaa, Dubai fi Finfinnee." },
      transport: { title: "Geejjiba", text: "Geejjiba buufata xiyyaaraa fi konkolaataa konkolaachisaa wajjin." },
      help: { title: "Maal akka barbaaddan hin beektu?", text: "Nu haasofsiisaa. Tarkaanfii tarkaanfiin isin qajeelchina." },
    },
  },
  umrah: {
    eyebrow: "Umraa",
    title: "Umraa, *isiniif qophaa'e*",
    subtitle: "Viizaa, xiyyaara, hoteela Haramatti dhiyoo, geejjiba fi qajeelchaa. Isin guyyaa filadhaa, nuti kan hafe ni goonna.",
    sampleNote: "Gabaasa ilaalchaa: hoteeloonni fi sagantaan fakkeenya qofa dha, hamma dhaabbanni mirkaneessutti.",
    trust: {
      licensed: "Dhaabbata hayyama qabu",
      halal: "Tarkaanfii hundaan halaala",
      guide: "Garee hundaan qajeelchaa",
      support: "Deeggarsa 24/7",
    },
    plan: {
      title: "Imala keessan *karoorfadhaa*",
      subtitle: "Filannoo ariifataa sadii, itti aansuun odeeffannoo waliin isin quunnamna. Amma kaffaltiin hin jiru.",
      step1: "Guyyaa imalaa filadhaa",
      step2: "Kutaa filadhaa",
      step3: "Eenyutu imala?",
      full: "Guutameera",
      fullHelp: "Teessoon hin hafne",
      rooms: {
        quad: {
          title: "Kutaa nama 4",
          text: "Imaltoota 4 waliin",
        },
        triple: {
          title: "Kutaa nama 3",
          text: "Imaltoota 3 waliin",
        },
        double: {
          title: "Kutaa nama 2",
          text: "Imaltoota 2 waliin",
        },
      },
      adults: "Ga'eessota",
      adultsHelp: "Umurii waggaa 12 fi isaa ol",
      children: "Daa'imman",
      childrenHelp: "Umurii waggaa 2 hanga 11",
      infants: "Dafqaa",
      infantsHelp: "Umurii waggaa 2 gadi, ga'eessa waliin",
      add: "Tokko dabalaa",
      remove: "Tokko hir'isaa",
      seatsLimit: "Imalli kun teessoo {n} qaba: imaltoota (ga'eessotaa fi daa'imman) hanga {n}.",
      noDepartures: "Ammaaf guyyaan ba'umsaa tokko illee hin tarreeffamne. Yeroo imaluu barbaaddan nutti himaa, filannoowwan wajjin isiniif waamna.",
      summary: {
        title: "Filannoo keessan",
        departure: "Imala",
        room: "Kutaa",
        travelers: "Imaltoota",
        cta: "Odeeffannoo gaafadhaa",
        noPayment: "Amma kaffaltiin hin jiru. Daqiiqaa 30 keessatti isin bilbillna (8:00–20:00).",
        call: "Yookaan nu bilbilaa",
      },
    },
    included: {
      title: "Kan *dabalatu*",
      subtitle: "Waan imalaaf barbaachisu hundi, paakeejii tokko keessatti.",
      items: {
        visa: {
          title: "Viizaa Umraa",
          text: "Nuti isiniif qopheessinee ergina.",
        },
        flights: {
          title: "Xiyyaara",
          text: "Tikeetii deebii Finfinnee irraa.",
        },
        hotels: {
          title: "Hoteela",
          text: "Makkaa fi Madiinaa, masjiiddota qulqulluutti dhiyoo.",
        },
        transport: {
          title: "Geejjiba",
          text: "Buufata xiyyaaraa fi magaalaa keessatti baasii.",
        },
        guide: {
          title: "Qajeelchaa",
          text: "Garee keessan waliin imalee tarkaanfii hundaan gargaara.",
        },
      },
      notTitle: "Kan hin dabalatamne",
      not: ["Baasii dhuunfaa fi bitaa", "Daawwannaa dabalataa filannoo", "Nyaata sagantaa keessatti hin tarreeffamne"],
    },
    itinerary: {
      title: "Guyyaa *guyyaan*",
      subtitle: "Sagantaa idilee. Karoorri dhumaa imala hundaaf ni mirkanaa'a.",
      days: [
        {
          title: "Finfinnee irraa imaluu",
          text: "Buufata xiyyaaraatti walgahaa, qajeelchaa waliin galmaa'aa, gara Saudii Arabiyaa balali'aa.",
        },
        {
          title: "Dhufuu fi Madiinaa",
          text: "Hoteela Masjiida Nabawiitti dhiyoo deemaa, boqodhaa.",
        },
        {
          title: "Madiinaa: salaataa fi daawwannaa",
          text: "Masjiida Nabawii keessatti salaadaa, Rawdaa, Qubaa fi Uhud qajeelchaa waliin daawwadhaa.",
        },
        {
          title: "Makkaa fi Umraa",
          text: "Makkaa deemaa, ihraama of uffisaa, achiis Umraa raawwadhaa: xawaafa, sa'ii fi rifeensa kutuu.",
        },
        {
          title: "Makkaa: salaataa fi yeroo bilisaa",
          text: "Haramatti salaadaa, bakkeewwan qulqulluu daawwadhaa, yeroo bilisaa fayyadamaa.",
        },
        {
          title: "Nagaa gaaffachuu fi deebi'uu",
          text: "Xawaafa nagaa, buufata xiyyaaraatti deemaa, gara manaa balali'aa.",
        },
      ],
    },
    // The Makkah and Madinah guide: what the days there are for, where the hotel is, and the ziyarah places.
    cities: {
      title: "Magaalota qulqulluu *lamaan*",
      subtitle: "Guyyoota keessan achitti dabarsitan, waan achitti hojjettan fi bakka bultan.",
      stayLabel: "Hoteela keessan",
      visitsLabel: "Ziyaaraa: bakkeewwan daawwatamuu danda'an",
      makkah: {
        name: "Makkaa",
        title: "Ibaadaan keessan dursa",
        text: "Geejjiba, galmee hoteelaa fi yeroo nuti qindeessina; guyyoonni keessan xawaafa, salaataa fi Qur'aaniif ta'u.",
        stay: "Haramatti miilaan dhiyoo. Fageenyi sirrii imala hundaaf ni agarsiifama.",
        visits: ["Jabal an-Nuur fi Holqa Hiraa", "Jabal Sawr", "Arafaa", "Minaa", "Muzdalifaa"],
      },
      madinah: {
        name: "Madiinaa",
        title: "Saffisa tasgabbaa'aa",
        text: "Guyyoota salaataa Masjiida Nabiyyii keessatti, daawwannaa Rawdaa, fi yeroo boqonnaa Makkaa dura ykn booda.",
        stay: "Masjiida Nabawiitti dhiyoo, salaata guyyaa shanaaf mijataa.",
        visits: ["Rawdaa", "Masjiida Qubaa", "Tulluu Uhud", "Masjiida Qiblatayn"],
      },
    },
    // The lines over the two full-width photos between the chapters.
    bands: { makkah: "Sirni hundi utuu hin gahin dura isiniif ibsama, qajeelchaan keessanis isin wajjin raawwata.", madinah: "Madiinaa keessatti guyyoonni ni tasgabbaa'u: salaata, yaada fi boqonnaa." },
    documents: {
      title: "Sanadoota *barbaachisan*",
      subtitle: "Osoo hin ergin dura waliin ni mirkaneessina.",
      items: ["Paaspoortii erga deebitee ji'a 6 ol tajaajilu", "Suuraa haaraa duubni addaan situ", "Waraqaa talaalii meningitisii"],
    },
    price: {
      title: "Gatii fi kaffaltiin akkamitti *hojjetu*",
      text: "Gatiin guyyaa, hoteela fi xiyyaaraan ni jijjiirama, kanaaf asitti hin agarsiifnu. Gaaffii keessan ergaa, gatii sirrii waliin isin bilbillna, yeroo baay'ee daqiiqaa 30 keessatti (8:00–20:00). Yoo fudhattan, dippoozitii baankiin, maallaqa bilbilaan yookaan waajjira keenyatti kaffaltu.",
    },
    faqTitle: "Gaaffilee waa'ee *Umraa*",
    cta: {
      title: "Imaluuf qophiidhaa, yookaan gaaffii qabduu?",
      text: "Gareen keenya guyyaa guyyaan 8:00 hanga 20:00 deebisa, marii immoo yeroo kamiyyuu banaadha.",
    },
  },
  servicePage: {
    how: "Akkamitti hojjeta",
    stepsTitle: "Akkamitti *hojjeta*",
    docsTitle: "Sanadoota *barbaachisan*",
    docsSubtitle: "Osoo hin ergin dura waliin ni mirkaneessina.",
    faqTitle: "Gaaffilee *baay'ee gaafataman*",
    price: {
      title: "Gatii fi kaffaltiin akkamitti *hojjetu*",
      text: "Gatii toora interneetii irratti hin agarsiifnu. Gaaffii keessan ergaa, gatii sirrii waliin isin bilbillna, yeroo baay'ee daqiiqaa 30 keessatti (8:00–20:00). Yoo fudhattan, baankiin, maallaqa bilbilaan yookaan waajjira keenyatti kaffaltu.",
    },
  },
  servicePages: {
    hajj: {
      eyebrow: "Hajjii",
      title: "Hajjii, *tarkaanfii tarkaanfiin*",
      subtitle: "Fedhii keessan dafii galmeessaa. Yeroon yeroo banamu tarkaanfii hundaan isin qajeelchina.",
      cta: "Fedhii galmeessaa",
      highlights: [
        {
          title: "Galmee durii",
          text: "Amma fedhii keessan ergaa, yeroon yeroo banamu duraan isin bilbillina.",
        },
        {
          title: "Tarkaanfii hundaan qajeelfama",
          text: "Nama tokkoo adeemsa, sanadoota fi guyyaa ibsa.",
        },
        {
          title: "Qajeelchaa waliin imal",
          text: "Gareen qajeelchaa muuxannoo qabu waliin waliin imala.",
        },
        {
          title: "Kunuunsa halaalaa",
          text: "Hoteelli, nyaannii fi sagantaan duudhaa Islaamaa eegu.",
        },
      ],
      steps: [
        {
          title: "Fedhii keessan galmeessaa",
          text: "Maqaa fi lakkoofsa bilbilaa keessan waliin gaaffii gabaabaa ergaa.",
        },
        {
          title: "Nuti isin bilbillina",
          text: "Adeemsi ofiisaalaa yeroo mirkanaa'u, ibsa fi gatii waliin isin bilbillina.",
        },
        {
          title: "Waliin qophaa'a",
          text: "Sanadoota keessan ni mirkaneessina, qophiin imalaa nuti ni kunuunsina.",
        },
      ],
      docs: ["Paaspoortii erga deebitee ji'a 6 ol tajaajilu", "Suuraa haaraa duubni addaan situ", "Sanadoota biroo: yeroon yeroo banamu tarree sirrii isinitti hima"],
      faq: [
        {
          q: "Hajjiif yoom galmaa'uu danda'a?",
          a: "Har'a fedhii keessan erguu dandeessu. Adeemsi ofiisaalaa fi guyyaan yeroo mirkanaa'u warra galmaa'an hunda ni bilbillina.",
        },
        {
          q: "Amma nan kaffala?",
          a: "Lakki. Ibsa waliin isin bilbillee erga isin fudhattanii booda qofa kaffaltu.",
        },
        {
          q: "Maatiin koo waliin imaluu danda'aa?",
          a: "Eeyyee. Namoota meeqa akka imalan nutti himaa, waliin karoorfanna.",
        },
      ],
    },
    flights: {
      eyebrow: "Xiyyaara",
      title: "Xiyyaara, *rakkoo malee*",
      subtitle: "Tikeetii Jiddaa, Madiinaa, Dubaayii fi bakka barbaaddan hundaaf, biyya keessaa fi biyya alaa.",
      cta: "Waa'ee xiyyaaraa gaafadhaa",
      highlights: [
        {
          title: "Biyya keessaa fi alaa",
          text: "Finfinnee gara addunyaatti, fi xiyyaara Itiyoophiyaa keessaa.",
        },
        {
          title: "Karaa hajjitootaa",
          text: "Jiddaa, Madiinaa fi kan biroo, Umraa, Hajjii fi daawwannaaf.",
        },
        {
          title: "Deebii daqiiqaa 30 keessatti",
          text: "Gatii ilaalle isin bilbillina, 8:00–20:00.",
        },
        {
          title: "Dura fi booda gargaarsa",
          text: "Jijjiirama, gaaffii fi yaadachiisa gareen tokko ni hojjeta.",
        },
      ],
      steps: [
        {
          title: "Imala nutti himaa",
          text: "Karaa, guyyaa, lakkoofsa imaltootaa fi xiyyaara filattan.",
        },
        {
          title: "Gatii ilaalle bilbillina",
          text: "Filannoowwan wal bira qabnee odeeffannoo waliin isin quunnamna.",
        },
        {
          title: "Fudhadhaa kaffalaa",
          text: "Baankiin, maallaqa bilbilaan yookaan waajjira keenyatti kaffalaa, tikeetii elektiroonikii argadhaa.",
        },
      ],
      docs: ["Xiyyaara biyya alaatiif paaspoortii, maqaan akkuma isa keessa jirutti barreeffame", "Lakkoofsa bilbilaa keessan, isin argachuuf", "Guyyaa imalaa fi, yoo qabaattan, xiyyaara filattan"],
      faq: [
        {
          q: "Tikeetii jijjiiruu yookaan haquu danda'aa?",
          a: "Seerri xiyyaara fi gatii irratti hundaa'a. Osoo hin kaffalin dura isinitti hima.",
        },
        {
          q: "Tikeetii koo akkamitti argadha?",
          a: "Kaffaltiin erga mirkanaa'ee booda tikeetii elektiroonikii SMS yookaan imeeliin isin erginna.",
        },
        {
          q: "Garee tokkoof xiyyaara qabachuu dandeessuu?",
          a: "Eeyyee. Namoota meeqa akka imalan fi guyyaa nutti himaa.",
        },
      ],
    },
    visas: {
      eyebrow: "Viizaa",
      title: "Viizaa, *isiniif qophaa'e*",
      subtitle: "Viizaa Umraa fi viizaa daawwannaa Dubaayii. Sanadoota keessan ni mirkaneessina, odeeffannoo isiniif kennina.",
      cta: "Viizaaf iyyadhaa",
      highlights: [
        {
          title: "Viizaa Umraa",
          text: "Warra xiyyaarafi hoteela mataa isaanii qabaniif.",
        },
        {
          title: "Viizaa daawwannaa Dubaayii",
          text: "Daawwannaa guyyaa 30 yookaan 60 ti.",
        },
        {
          title: "Sanadoota keessan ni mirkaneessina",
          text: "Osoo hin galchin dura waan hanqate isinitti hima.",
        },
        {
          title: "Odeeffannoo ifa ta'e",
          text: "Tarkaanfii hundaan haala isaa ni beektu.",
        },
      ],
      steps: [
        {
          title: "Viizaa filadhaa, sanadoota ergaa",
          text: "Viizaa kam akka barbaaddan nutti himaa, paaspoortii fi suuraa ergaa.",
        },
        {
          title: "Mirkaneessinee gatii ergina",
          text: "Hunda ilaalnee odeeffannoo waliin isin quunnamna.",
        },
        {
          title: "Galchinee odeeffannoo isiniif kennina",
          text: "Faayiliin viizaa yeroo qophaa'u isin ga'a.",
        },
      ],
      docs: ["Paaspoortii yoo xiqqaate ji'a 6 tajaajilu", "Suuraa haaraa duubni addaan situ", "Sanadoota biroo: tarreen viizaarratti hundaa'a, nuti isinitti hima"],
      faq: [
        {
          q: "Viizaan yeroo hammamii fudhata?",
          a: "Viizaa fi yeroo irratti hundaa'a. Yeroo gaafattan yeroo eegamu isinitti hima.",
        },
        {
          q: "Maatiif iyyachuu danda'aa?",
          a: "Eeyyee. Odeeffannoo imaltoota hundaa waliin gaaffii ergaa.",
        },
        {
          q: "Viizaa Umraaf xiyyaaraa fi hoteelli na barbaachisaa?",
          a: "Haala keessaniin waan ta'u isinitti himna. Namoonni baay'een paakeejii Umraa keenya guutuu kan hunda of keessaa qabu filatu.",
        },
      ],
    },
    hotels: {
      eyebrow: "Hoteela fi geejjiba",
      title: "Hoteela fi geejjiba, *isiniif qophaa'e*",
      subtitle: "Kutaalee Makkaa, Madiinaa, Dubaayii fi Finfinnee keessatti, akkasumas geejjiba buufata xiyyaaraa fi konkolaataa konkolaachisaa waliin.",
      cta: "Waa'ee hoteelaa gaafadhaa",
      highlights: [
        {
          title: "Hoteela Haramatti dhiyoo",
          text: "Makkaa fi Madiinaa keessatti, masjiiddota qulqulluutti dhiyoo.",
        },
        {
          title: "Dubaayii fi Finfinnee",
          text: "Hoteela daldalaaf, daawwannaa maatii fi dhaabbannaaf.",
        },
        {
          title: "Geejjiba buufata xiyyaaraa",
          text: "Isin simannee gara hoteela keessanitti geessina.",
        },
        {
          title: "Konkolaataa konkolaachisaa waliin",
          text: "Magaalaaf, imalaaf yookaan gareef guutuuf.",
        },
      ],
      steps: [
        {
          title: "Waan barbaaddan nutti himaa",
          text: "Magaalaa, guyyaa, lakkoofsa keessummaa fi baajata yookaan naannoo filattan.",
        },
        {
          title: "Ilaalle isin bilbillina",
          text: "Filannoowwan wal bira qabnee odeeffannoo waliin isin quunnamna.",
        },
        {
          title: "Fudhadhaa, fooyyaa'ina argadhaa",
          text: "Erga fudhattanii kaffaltanii booda mirkaneessa argattu.",
        },
      ],
      docs: ["Maqaa keessummaa, akkuma paaspoortii isaanii keessa jiruutti", "Guyyaa seenuu fi bahuu, yookaan guyyaa fi sa'aatii geejjibaa", "Lakkoofsa bilbilaa keessan, isin argachuuf"],
      faq: [
        {
          q: "Hoteela qofa, paakeejii malee qabachuu danda'aa?",
          a: "Eeyyee. Magaalaa fi guyyoota ibsuun gaaffii ergaa, odeeffannoo fi gatii waliin isin quunnamna.",
        },
        {
          q: "Hoteelli Haramarraa fageenya hammamii?",
          a: "Hoteela hundaaf fageenya sirrii isinitti himna, akka filattaniif.",
        },
        {
          q: "Garee tokkoof geejjiba qopheessuu dandeessuu?",
          a: "Eeyyee. Lakkoofsa namootaa, bakkeewwan fi guyyaa nutti himaa.",
        },
      ],
    },
  },
  aboutPage: {
    subtitle: "Dhaabbata imalaa ammayyaawaa Finfinnee keessa jiru, imaltoota biyya alaa fi Itiyoophiyaa keessaa tajaajilu.",
    storyTitle: "Seenaa *keenya*",
    missionTitle: "Ergama keenya",
    mission: "Tajaajila imalaa halaalaa qulqullina olaanaa qabu, maamila hundaaf faayidaa fi gammachuu fidu kennuu, imala hundas hiika qabeessaa fi mijataa taasisuu.",
    visionTitle: "Mul'ata keenya",
    vision: "Dhaabbata imalaa halaalaa kan durfamu ta'uu, Itiyoophiyaa fi Afrikaa keessatti qulqullina, amanamummaa fi duudhaa Islaamaatiin beekamuu.",
    servicesTitle: "Waan *hojjannu*",
    servicesSubtitle: "Tajaajila imalaaf barbaachisu hundi, gareen tokko irraa.",
    quote: "Addunyaan walitti qabama seenaa ti. Ba'aa, kan keessan uumaa.",
    quoteBy: "CEO keenya",
  },
  faqPage: {
    eyebrow: "Gaaffilee",
    subtitle: "Deebii dafaa waa'ee Umraa, Hajjii, xiyyaaraa, viizaa, hoteelaa fi geejjibaa. Kan keessan hin argine? Nu bilbilaa yookaan nu waliin mari'adhaa.",
    browse: "Gaaffilee ilaalaa",
    general: "Waliigalaa fi Umraa",
    topics: "Mata duree",
  },
  track: {
    title: "Qabsiisa keessan *hordofaa*",
    subtitle: "Lakkoofsa wabii nuti isiniif erginee fi lakkoofsa bilbilaa itti fayyadamtan galchaa.",
    reference: "Lakkoofsa wabii",
    referenceHelp: "Fakkeenyaaf JB-26-483920. Ergaa nuti isiniif erginee keessa jira.",
    submit: "Hordofaa",
    sampleHint: "Akkamitti akka fakkaatu arguu barbaaddu?",
    trySample: "Qabsiisa fakkeenyaa agarsiisaa",
    notFound: "Qabsiisni kun amma hin argamne. Lakkoofsa wabii mirkaneessaa, yookaan nu bilbilaa, battaluma isin gargaarra.",
    note: "Ilaalcha: hordoffiin toora interneetii yeroo dhiyootti sirna haaraa keenyaan banama. Hamma sana lakkoofsa wabii keessan waliin nu bilbilaa yookaan nuuf barreessaa.",
    sampleTitle: "Qabsiisa fakkeenyaa",
    stages: {
      received: "Gaaffii",
      priced: "Gatii",
      accepted: "Fudhatama",
      deposit: "Dippoozitii",
      documents: "Sanadoota",
      visa: "Viizaa",
      tickets: "Tikeetii",
      ready: "Imalaaf qophaa'aadha",
    },
    done: "Xumurameera",
    current: "Adeemsarra jira",
    next: "Itti aanu",
    updateTitle: "Odeeffannoo dhumaa",
    sampleUpdate: "Sanadoota keessan fudhanneerra, viizaan keessanis qophaa'aa jira. Yeroo qophaa'u ergaa isiniif erguna.",
    help: "Waa'ee qabsiisa keessanii gaaffii qabduu?",
    another: "Qabsiisa biraa mirkaneessaa",
  },
  legal: {
    eyebrow: "Seeraa",
    note: "Fuulli kun ni qophaa'aa jira. Barreeffamni xumuraa yeroo dhiyootti as maxxanfama.",
    help: "Yeroo ammaa nu bilbilaa yookaan nu waliin mari'adhaa, gammachuudhaan ibsina.",
  },
  request: {
    // The placeholder of the details field for each service that has one.
    examples: {
      umrah: "Fakkeenyaaf: Umraa Ramadaanaa nama 2f",
      hajj: "Fakkeenyaaf: Hajjii 1448 warra kootiif",
      visas: "Fakkeenyaaf: viizaa daawwannaa Dubai, guyyaa 30",
      flights: "Fakkeenyaaf: Finfinnee irraa Jiddaa, Amajjii 12",
      hotels: "Fakkeenyaaf: Makkaa, halkan 5 Haramitti dhiyoo",
    },
    eyebrow: "Gaaffii",
    title: "Waan *barbaaddan* nutti himaa",
    subtitle: "Waa'ee imala keessanii odeeffannoo muraasa nuuf qoodaa. Murteessuuf waan isin barbaachisu hunda, gatii dabalatee, isin quunnamna; yeroo baay'ee daqiiqaa 30 keessatti (sa'aatii 8:00–20:00).",
    stepLabel: "Tarkaanfii {n} kan {total}",
    steps: {
      need: "Gaaffii keessan",
      contact: "Bilbila keessan",
    },
    service: "Tajaajila",
    details: "Maal barbaaddu?",
    detailsHelp: "Guyyaa, bakka fi lakkoofsa namootaa. Jecha muraasa qofa barbaachisa.",
    name: "Maqaa keessan",
    phone: "Lakkoofsa bilbilaa",
    phoneHelp: "Lakkoofsa kanaan isin quunnamna, fakkeenyaaf +251 91 123 4567.",
    email: "Imeelii (barbaachisaa miti)",
    language: "Afaan itti fayyadamnu",
    time: "Yeroo isin quunnamuuf mijataa",
    times: {
      any: "Yeroo kamiyyuu, 8:00–20:00",
      morning: "Ganama",
      afternoon: "Waaree booda",
      evening: "Galgala",
    },
    via: "Akkamitti isin quunnamnu?",
    vias: {
      call: "Bilbila",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    consent: "Jebel Bright Travel waa'ee gaaffii kanaa naaf bilbiluu danda'a jedheen walii nan galla.",
    next: "Itti fufaa",
    back: "Duubatti",
    call: "Yookaan nu bilbilaa",
    errors: {
      required: "Maaloo kana guutaa.",
      phone: "Lakkoofsa bilbilaa sirrii galchaa.",
      consent: "Itti fufuuf maaloo walii galaa.",
      network: "Sarvara keenya qunnamuu hin dandeenye. Walqunnamtii keessan ilaalaatii deebi'aa yaalaa, yookaan nu waamaa.",
      tooMany: "Yeroo gabaabaa keessatti gaaffii baay'ee ergitaniirtu. Mee xiqqoo eegaa, yookaan nu waamaa.",
      server: "Rakkoon uumame; gaaffiin keessan hin ergamne. Deebi'aa yaalaa, yookaan nu waamaa.",
      invalid: "Lakkoofsa bilbilaa fi bal'ina gaaffii keessanii ilaalaatii deebi'aa yaalaa.",
    },
    moreOptions: "Filannoo dabalataa: imeelii, afaan, yeroo",
    send: "Gaaffii koo ergi",
    sending: "Ergaa jira...",
    doneTitle: "Gaaffii keessan fudhanneerra",
    doneText: "Odeeffannoo gatii dabalatee waliin isin quunnamna, yeroo baay'ee daqiiqaa 30 keessatti (sa'aatii 8:00–20:00). Amma kaffaltiin hin barbaachisu.",
    doneReference: "Lakkoofsi wabii keessanii",
    note: "Lakkoofsa bilbilaa keessan waa'ee gaaffii kanaa isin quunnamuuf qofa fayyadamna.",
    nextTitle: "Itti aansee maal ta'a",
    n1: "Gaaffii keessan dubbifna",
    n2: "Odeeffannoo waliin isin quunnamna",
    n3: "Isin murteessitu. Amma kaffaltii hin jiru.",
    helpTitle: "Dubbachuu barbaaddu?",
  },
  // What search engines show for each page (title and description), written with the words people search for; the brand ends every title.
  seo: {
    umrah: { title: "Paakeejii Umraa Finfinneerraa | Jebel Bright Travel", description: "Umraa keessan Finfinneerraa ajajaa: viizaa, xiyyaara, hoteela Haramatti dhiyoo, geejjiba fi qajeelchaa. Hunda Jebel Bright Travel Agency qopheessa." },
    hajj: { title: "Galmee Hajjii fi Paakeejii Itoophiyaarraa | Jebel Bright Travel", description: "Fedhii Hajjii keessan duraan galmeessaa. Jebel Bright Travel Agency Finfinnee keessatti yeroo eegaluu tarkaanfii hunda irratti isin qajeelcha." },
    flights: { title: "Tikeetii Xiyyaaraa Finfinneerraa: Jeddaa, Madiinaa, Dubaayi | Jebel Bright", description: "Tikeetii xiyyaaraa Finfinneerraa gara Jeddaa, Madiinaa, Dubaayi fi bakka biraa deemtanii; keessaa fi alaa. Jebel Bright Travel Agency." },
    visas: { title: "Viizaa Umraa fi Viizaa Dubaayi Itoophiyaarraa | Jebel Bright Travel", description: "Viizaa Umraa fi viizaa daawwannaa Dubaayi isiniif qopheessina: sanadoota keessan ilaalla, haala hunda isiniif ibsina." },
    hotels: { title: "Hoteela Makkaa, Madiinaa fi Dubaayi, Geejjiba Buufata Xiyyaaraa | Jebel Bright", description: "Kutaa hoteelaa Makkaa, Madiinaa, Dubaayi fi Finfinnee keessatti, geejjiba buufata xiyyaaraa fi konkolaataa konkolaachisaa waliin. Jebel Bright Travel Agency." },
    tours: { title: "Daawwannaa Itoophiyaa Qajeelchaan Finfinneerraa | Jebel Bright Travel", description: "Itoophiyaa karaa halaalaatiin daawwadhaa: imaloota 14, Haroo Wancii fi Gaarreen Baalee irraa hanga Harar, Danaakil fi Awaashitti, Finfinnee irraa. Guyyaa keessan gaafadhaa." },
    gallery: { title: "Suuraa Umraa, Hajjii fi Daawwannaa Keenya | Jebel Bright Travel", description: "Yeroowwan dhugaa Umraa, Hajjii fi daawwannaa Jebel Bright Travel Agency irraa, garee keenyaa fi imaltoota keenyaan qooddataman." },
    about: { title: "Waa'ee Jebel Bright Travel Agency, Finfinnee", description: "Garee Jebel Bright Travel Agency Finfinnee keessa jiru beekaa: dhaabbata imalaa ammayyaa imaltoota biyya alaa fi Itoophiyaa keessaaf tajaajilu." },
    faq: { title: "Gaaffilee Umraa, Hajjii, Viizaa fi Xiyyaaraa | Jebel Bright Travel", description: "Deebii gaaffilee baay'ee gaafataman Umraa, Hajjii, viizaa, xiyyaara, hoteela fi geejjiba Finfinneerraa." },
    contact: { title: "Nu Quunnamaa fi Waajjira Finfinnee Daawwadhaa | Jebel Bright Travel", description: "Bilbilaa, WhatsApp ykn Telegram irratti nu quunnamaa, ykn waajjira keenya Jemo 1, Finfinnee dhufaa. Sa'aatii 24 deebii kenna." },
    request: { title: "Odeeffannoo Umraa, Hajjii, Xiyyaaraa ykn Viizaa Gaafadhaa | Jebel Bright", description: "Odeeffannoo muraasa imala keessanii nuuf qoodaa; gareen keenya Finfinnee jiru yeroo baay'ee daqiiqaa 30 keessatti (sa'aatii 8:00-20:00) isin quunnama." },
  },
  // The team section of the About page: the photos of the whole team sliding sideways, and a short line under them.
  team: {
    eyebrow: "Garee keenya",
    title: "Namoota *imala keessan duuba jiran*.",
    text: "Garee Jebel Bright guutuu beekaa: qajeeltonni isin waliin imalan fi hojjettoonni teessoo keenya Finfinnee jiran tarkaanfii hunda isiniif qopheessan. Garee tokko, bilbila jalqabaa irraa hanga gara mana keessan nagaan deebi'uutti.",
    alt: "Miseensota garee Jebel Bright",
  },
  // The Addis Ababa office section of the home page: three photos sliding sideways, and a short line under them.
  office: {
    eyebrow: "Waajjira Finfinnee",
    title: "Teessoo dhugaa *isin ziyaaran dandeessan*.",
    text: "Gara simannaa keenyaa dhufaa: gatii, qajeelfama fi tarkaanfii itti aanu ifa ta'e argattu. Garee isin imala Makkaa fi Madiinaa isiniif qindeessu isuma.",
    // [0] describes the reception desk photo, [1] every photo of the team
    alts: ["Teessoon simannaa keenyaa Finfinneetti, ibsaa Itoophiyaa fi Jebel Bright waliin", "Garee Jebel Bright mallattoo waajjiraa duratti"],
  },
  announcements: {
    eyebrow: "Oduu fi beeksisa",
    title: "Beeksisa *waajjira keenyaa*",
    subtitle: "Marsaawwan haaraa, waamicha qajeelfamaa fi dhiyeessii tajaajila keenya hundaaf. Beeksisa tuqiitii guutuu ta'ee ilaalaa.",
    cta: "Fedhii keessan galmeessaa",
    more: "Tajaajila hunda ilaalaa",
    open: "Ilaalaa: {title}",
    items: {
      umrahDec: "Paakeejii Umraa addaa: guyyaa 3 Madiinaa, guyyaa 7 Makkaa. Mudde 2–12",
      umrahOct: "Paakeejii Umraa addaa: guyyaa 3 Madiinaa, guyyaa 7 Makkaa. Onkoloolessa 14–24",
      umrahAug: "Paakeejii Umraa addaa kan gannaa: guyyaa 3 Madiinaa, guyyaa 7 Makkaa. Hagayya 12–22",
      family: "Paakeejii Umraa addaa kan maatii: guyyaa 3 Madiinaa, guyyaa 7 Makkaa. Waxabajjii 25 – Adoolessa 5",
    },
  },
  videos: {
    eyebrow: "Osoo hin imaliin dura ilaalaa",
    title: "Imala keenya *ilaalaa*",
    subtitle: "Yeroo dhugaa garee Umraa fi Hajjii keenyaa. Ilaalaa, achiis imala keessan karoorfadhaa.",
    play: "Viidiyoo taphachiisaa: {title}",
    close: "Viidiyoo cufaa",
    cta: "Imala akkasii barbaada",
    dataNote: "Viidiyoon jalqabaa yeroo ga'tan callisaan eegala. Viidiyoowwan kaan yeroo tuqxan qofa fe'amu, daataa bilbilaa qusachuuf.",
    pause: "Viidiyoo dhaabaa",
    resume: "Viidiyoo itti fufsiisaa",
    soundOn: "Sagalee banii",
    soundOff: "Sagalee cufaa",
    fullscreen: "Iskiriinii guutuu",
    exitFullscreen: "Iskiriinii guutuu keessaa ba'aa",
    openOn: "{platform} irratti banaa",
    playerProblem: "Viidiyoon kun asitti hin taphatamne.",
    sampleNotice: "Viidiyoon imala dhaabbatichaa as irratti ni taphata.",
    categories: { umrah: "Umraa", hajj: "Hajjii", tours: "Daawwannaa", story: "Seenaa imalaa" },
    items: {
      umrahGroup: "Garee Umraa keenya Makkaa keessatti",
      madinah: "Madiinaa gahuu",
      hajj: "Hajjii: imala hujjaajota keenyaa",
      harar: "Guyyaa tokko Harar keessatti",
      family: "Umraa jalqabaa maatii tokkoo",
    },
  },
  departures: {
    eyebrow: "Umraa",
    title: "Imala Umraa *itti aanu*",
    subtitle: "Imala hundaaf teessoon murtaa'eera. Gaaffii ergaa, odeeffannoo waliin isin quunnamna.",
    departs: "Ka'umsa",
    seatsLeft: "Teessoo {n} hafe",
    fewSeats: "Teessoo {n} qofatu hafe",
    full: "Guutameera",
    hotelDistance: "Hoteelli Makkaa Haram irraa meetira {n}",
    includes: "Kan of keessaa qabu",
    include: { visa: "Viizaa", flights: "Xiyyaara", hotels: "Hoteela", transport: "Geejjiba", guide: "Qajeelchaa" },
    cta: "Odeeffannoo gaafadhaa",
    all: "Paakeejii Umraa hunda ilaalaa",
  },
  why: {
    title: "Maaliif *Jebel Bright* waliin imaltu",
    items: {
      licensed: { title: "Hayyama qabna, amanamoodha", text: "Dhaabbata imalaa galmaa'e, waajjira dhugaa Finfinnee keessaa qabu." },
      support: { title: "Deeggarsa 24/7", text: "Imala dura, yeroo imalaa fi booda, yeroo hunda namni deebisu jira." },
      halal: { title: "Halaal tarkaanfii hundaan", text: "Imalli hundi barsiisa Islaamaa kabaja, hoteela irraa hanga nyaataatti." },
      personal: { title: "Ifaa fi dhuunfaa", text: "Namni tokko qabsiisa keessan hordofee tarkaanfii hunda isiniif ibsa." },
    },
  },
  how: {
    title: "Akkamitti *hojjata*",
    subtitle: "Tarkaanfii salphaa afur. Herrega banuu hin barbaachisu.",
    steps: {
      choose: { title: "Filadhaa gaafadhaa", text: "Paakeejii filadhaa ykn waan barbaaddan nutti himaa." },
      call: { title: "Odeeffannoo waliin isin quunnamna", text: "Yeroo baay'ee daqiiqaa 30 keessatti, 8:00 hanga 20:00." },
      pay: { title: "Fudhadhaa kaffalaa", text: "Kaffaltii jalqabaa baankiin, maallaqa moobaayilaatiin ykn waajjira keenyatti kaffalaa." },
      prepare: { title: "Hunda ni qopheessina", text: "Viizaa, tikeetii fi hoteela. Odeeffannoo SMS'n argattu." },
    },
  },
  about: {
    eyebrow: "Waa'ee Jebel Bright",
    title: "Imala halaalaa, *kunuunsaan qophaa'e*",
    text: "Jebel Bright Travel Agency dhaabbata imalaa ammayyaawaa Finfinnee keessa jiru dha. Imala Umraa, Hajjii, tikeetii xiyyaaraa, viizaa, hoteelaa fi daawwannaa warra biyya alaatti fi Itiyoophiyaa keessatti imalaniif ni qopheessina; tarkaanfii hundaan qulqullina, amanamummaa fi duudhaa Islaamaa eegna.",
    mission: "Ergama keenya: tajaajila imalaa halaalaa qulqullina olaanaa qabu, maamila hundaaf faayidaa fi gammachuu fidu, imala hundas hiika qabeessaa fi mijataa taasisu.",
    cta: "Waa'ee keenya dabalata",
    visit: "Waajjira keenya daawwadhaa",
    flagAlt: "Chaappaa Jebel Bright fi mugii teessoo irra kan jiru, daandii Masjiida Nabawii Madiinaa keessatti",
  },
  // Tours inside Ethiopia: the home section, the Tours page and each package's page (the packages themselves are in the database).
  tours: {
    eyebrow: "Itoophiyaa daawwadhaa",
    title: "Itoophiyaa *karaa halaalaatiin* daawwadhaa.",
    subtitle: "Bareedina Itoophiyaa imaloota of eeggannoon qophaa'aniin argadhaa: lafa ajaa'ibaa, hambaa aadaa badhaadhaa, bakkeewwan seenaa fi muuxannoo uumamaa hin dagatamne.",
    homeTitle: "*Itoophiyaa* nu waliin daawwadhaa",
    homeSubtitle: "Imala guyyaa tokkoo fi imala dheeraa: haroo volkaanoo fi bineensota irraa hanga magaalaa dallaa Hararitti.",
    count: "Imaloota {n}",
    range: "Imala guyyaa tokkoo irraa hanga imala guyyaa {n}",
    listTitle: "Paakeejota daawwannaa",
    scopeLabel: "Eessatti",
    domestic: "Biyya keessa",
    international: "Biyya alaa",
    filterLabel: "Gosaan gingilchaa",
    all: "Hunda",
    themes: {
      nature: "Uumama fi jabeenya",
      wildlife: "Bineensota fi safaarii",
      culture: "Aadaa fi hambaa",
      relax: "Boqonnaa fi bareedina",
    },
    view: "Bal'ina ilaalaa",
    book: "Amma galmaa'aa",
    fullDay: "Guyyaa guutuu",
    daysOneNight: "Guyyaa {d} / halkan 1",
    daysNights: "Guyyaa {d} / halkan {n}",
    rated: "5 keessaa {r}",
    noPhoto: "Suuraan dhiyootti ni dhufa",
    more: "Bakkeewwan dabalataa kan daawwannu",
    andMore: "fi kan biroo",
    viewAll: "Imaloota hunda ilaalaa",
    custom: {
      title: "Bakka biraa yaaddan?",
      text: "Bakkaa fi guyyaa nutti himaa; karaa isa isin waliin karoorfanna.",
      cta: "Imala addaa karoorfadhaa",
    },
    halal: {
      title: "*Karaa halaalaatiin* imalaa",
      items: [
        {
          title: "Salaataa fi nyaata, isin waliin karoorfanna",
          text: "Yeroo gaafattan fedhii keessan nutti himaa. Osoo hin galmaa'in dura imalli hundi maal qopheessuu akka danda'u mirkaneessina.",
        },
        {
          title: "Maatii fi gareewwan",
          text: "Eenyu akka imalu nutti himaa: maatii, michoota, mana barumsaa ykn garee masjiidaa.",
        },
        {
          title: "Gargaarsa garee keenyaa",
          text: "Gareen keenya Finfinnee jiru imala dura fi yeroo imalaa 24/7 deebisa.",
        },
      ],
    },
    intl: {
      title: "Imaloota *Itoophiyaan alatti*",
      subtitle: "Hajjii fi Umraa, viizaa, xiyyaaraa fi bultii biyya alaa, garee tokkoon qophaa'a.",
      open: "Ilaalaa",
      ask: "Waa'ee bakka biraa gaafadhaa",
      askDetails: "Imala Itoophiyaan alaa",
    },
    detail: {
      experience: "Muuxannoo",
      includes: "Muuxannoon kan of keessaa qabu",
      why: "Imala kana maaliif filattu?",
      plan: "Imala kana karoorfadhaa",
      planText: "Guyyaa, eenyu akka imalu fi fedhii salaataa ykn nyaataa nutti himaa. Bal'ina isaa wajjin isin quunnamna. Ammaaf kaffaltiin hin jiru.",
      whatsapp: "WhatsAppiin gaafadhaa",
      message: "Akkam Jebel Bright, waa'ee imala kanaa gaafachuu barbaada: {trip}",
      call: "Nuuf bilbilaa",
      location: "Bakka",
      duration: "Turtii",
      type: "Gosa imalaa",
      rating: "Sadarkaa",
      prayerTitle: "Salaataa fi nyaata",
      prayerText: "Fedhii keessan nutti himaa; osoo hin galmaa'in dura imalli kun maal qopheessuu akka danda'u mirkaneessina.",
      credit: "Suuraa: {credit}",
      related: "Imaloota biroo",
      all: "Imaloota hunda",
    },
  },
  testimonials: {
    title: "*Imaltoonni* keenya maal jedhu",
    eyebrow: "Oduu imaltootaa",
    subtitle: "Hajjitoonnii fi imaltoonni imala isaanii dubbii mataa isaaniitiin ibsu.",
    watch: "Oduu taphachiisaa: {name}",
    items: {
      one: { quote: "Viizaa irraa hanga hoteelaatti hundi qindaa'ee ture. Haati koo nagaan Umraa raawwatte.", name: "Maqaa imalaa", detail: "Finfinnee · Umraa" },
      two: { quote: "Guyyuma sana deebisanii na bilbilanii tarkaanfii hunda naaf ibsan. Akka naaf yaadan natti dhagahame.", name: "Maqaa imalaa", detail: "Adaamaa · Tikeetii xiyyaaraa" },
      three: { quote: "Hogganaan garee keenyaa yeroo hunda nu bira ture. Ammas isaan waliin imalla.", name: "Maqaa imalaa", detail: "Jimmaa · Umraa" },
    },
  },
  faq: {
    title: "Gaaffiilee namoonni *gaafatan*",
    all: "Gaaffiilee hunda ilaalaa",
    items: {
      price: { q: "Gatiin maaliif marsariitii irratti hin mul'atu?", a: "Gatiin guyyaa, hoteela fi xiyyaaraan jijjiirama. Gaaffii ergaa, gatii sirrii imala keessanii isiniif bilbilla, yeroo baay'ee daqiiqaa 30 keessatti." },
      documents: { q: "Umraaf sanadoota maalii na barbaachisa?", a: "Paaspoortii deebi'uu keessan booda yoo xiqqaate ji'a 6 hojjetu, suuraa haaraa duuba adii qabu, fi ragaa talaallii mansaa (meningitis). Hunda isin waliin ni mirkaneessina." },
      pay: { q: "Akkamittan kaffala?", a: "Erga gatii fudhattanii booda, kaffaltii jalqabaa baankiin, maallaqa moobaayilaatiin ykn waajjira keenyatti kaffalaa nagahee nuuf ergaa. SMS'n isiniif mirkaneessina." },
      family: { q: "Maatii ykn warra kootiif qabsiisuu nan danda'aa?", a: "Eeyyee. Lakkoofsa bilbila keessanii akka quunnamtiitti fayyadamiitii imalaa tokkoon tokkoon dabalaa. Hujjaajota keenya baay'een ijoollee isaaniitiin qabsiifamu." },
      support: { q: "Yeroo imalaa na gargaartuu?", a: "Eeyyee. Gareen keenya 24/7 deebisa, gareewwan Umraa fi Hajjii qajeelchaa wajjin imalu." },
    },
  },
  contact: {
    title: "Nu *quunnamaa*",
    subtitle: "Bilbilaa, ergaa ergaa ykn waajjira keenya dhufaa. 24/7 ni deebisna.",
    phone: "Bilbila",
    chatTitle: "Ergaa",
    chatText: "Telegram ykn WhatsApp irratti ergaa nuuf ergaa.",
    office: "Waajjira",
    openMap: "Google Maps irratti banaa",
    mapHint: "Kaartaa tuqaa; guddisaa, xiqqeessaa fi naannoo ilaalaa",
    email: "Imeelii",
  },
  footer: {
    tagline: "Amantiidhaan imalaa. Kaayyoodhaan daawwadhaa.",
    licensed: "Dhaabbata imalaa hayyama qabu",
    services: "Tajaajilawwan",
    company: "Dhaabbata",
    help: "Gargaarsa",
    faq: "Gaaffilee",
    terms: "Haala tajaajilaa",
    privacy: "Iccitii",
    refunds: "Imaammata deebisaa",
    languages: "Afaanota",
    rights: "© Jebel Bright Travel Agency. Mirgi hundi seeraan eegamaa dha.",
  },
  // GX-BEGIN: the extra content of every tab (extras) and the gallery texts (galleryPage)
  "extras": {
    "onThisPage": "Fuula kana irratti",
    "umrah": {
      "levels": {
        "title": "Sadarkaa keessan *filadhaa*",
        "subtitle": "Xiyyeeffannoon walfakkaata paakeejii hundumaa keessatti. Garaagarummaan hoteelaa fi yeroodha.",
        "items": [
          {
            "title": "Hir'aa",
            "text": "Gatii gaarii. Hoteela mijataa Haramii irraa fageenya gabaabaa."
          },
          {
            "title": "Idilee",
            "text": "Paakeejii baay'ee jaallatamu. Hoteela Haramitti dhihoo, geggeessaa garee wajjin."
          },
          {
            "title": "Umraa Ramadaanaa",
            "text": "Ji'a eebbifamaa, hoteela dhihoo wajjin. Teessoon ariitiin dhumata, kanaaf duraan gaafadhaa."
          }
        ]
      },
      "rituals": {
        "title": "Umraan *tarkaanfii tarkaanfiin*",
        "subtitle": "Wanta isin raawwattan tartiibaan. Geggeessaan keessan tarkaanfii hunda irratti isin wajjin jira.",
        "items": [
          {
            "title": "Ihraam",
            "text": "Miiqaatitti niyyaa godhii ihraama uffadhaa. Talbiyaa jedhaa."
          },
          {
            "title": "Xawaaf",
            "text": "Ka'abaa marsaa torba naanna'ii, ergasii rak'aa lama kadhadhaa."
          },
          {
            "title": "Sa'ii",
            "text": "Safaa fi Marwaa gidduu al torba deemaa."
          },
          {
            "title": "Rifeensa muruu",
            "text": "Dhiironni rifeensa haxxifatu yookaan murtu; dubartoonni xiqqoo murtu. Umraan keessan xumurameera."
          },
          {
            "title": "Madiinaa daawwachuu",
            "text": "Masjiida Nabiyyii keessatti kadhadhaa, Rawdaa fi bakkeewwan seenaa daawwadhaa."
          }
        ]
      },
      "who": {
        "title": "Eenyutu *imaluu* danda'a",
        "subtitle": "Maatiin, gareewwanii fi kan ofumaa imalan hundi ni simatamu.",
        "items": [
          {
            "title": "Maatii",
            "text": "Kutaa maatiif, fi bakka daa'immaniif yoo gaafatame."
          },
          {
            "title": "Dubartoota",
            "text": "Dubartoonni maatii wajjin yookaan garee dubartootaa keessatti imalu. Seera ammaa isiniif ibsina."
          },
          {
            "title": "Imaltoota jaarsolii",
            "text": "Saffisa tasgabbaa'aa, hoteela dhihoo fi gargaarsa teessoo geejjibaa yoo gaafatame."
          },
          {
            "title": "Gareewwanii fi dhaabbileen",
            "text": "Masjiidoota, kaampanoota fi michoota: karoora tokko fi geggeessaa tokko hundaaf."
          }
        ]
      },
      "pack": {
        "title": "Maal *qabattu*",
        "subtitle": "Tarreeffama gabaabaa jalqabaaf. Geggeessaan keessan tarreeffama guutuu osoo hin ba'in isin ergaa.",
        "items": [
          "Uffata ihraamaa dhiirotaaf; uffata of-danda'ee bal'aa dubartootaaf",
          "Kophee mijataa deemuuf",
          "Korojoo xiqqaa Haramitti baatamu",
          "Saamunaa fi meeshaalee qulqullinaa fooyya hin qabne",
          "Qoricha keessan, ragaa ogeessa fayyaa wajjin",
          "Paaspoortii keessan fi koppii maxxanfame",
          "Chaarjarii bilbilaa fi paawar baankii",
          "Sajjaadaa fi kitaaba duʼaa xiqqaa"
        ]
      },
      "prepare": {
        "title": "Imala *dura*",
        "subtitle": "Torbanoota ka'umsaa dura waan afur xumuruu qabdan. Tokkoon tokkoon isaanii irratti isin gargaarra.",
        "items": [
          {
            "title": "Fayyaa",
            "text": "Ogeessa fayyaa mul'adhaa, talaallii meningitis (ACWY) fudhadhaa, qorichoota keessan xalayaa doktoraa wajjin qabadhaa. Guyyaa guyyaan xiqqoo deemuun isin gargaara: baay'ee deemtu."
          },
          {
            "title": "Viizaa keessan",
            "text": "Paaspoortii fi suuraa keessan nuuf ergaa. Viizaa Umraa qopheessinee galchina, akkuma qophaa'eenis isinitti himna."
          },
          {
            "title": "Maallaqa fi bilbila",
            "text": "Riyaalii Saa'udii muraasa callaan fi kaardii baankii qabadhaa. Siimii Saa'udii ykn roomingiin garee fi maatii keessan wajjin isin quunnamsiisa."
          },
          {
            "title": "Walgahii qajeelfamaa",
            "text": "Ka'umsa dura garee wajjin walgahuun sagantaa, sirnoota, waan qabattan fi akkaataa qajeelchaa keessan itti quunnamtan ilaalla."
          }
        ]
      },
      "help": {
        "title": "Gargaarsa yeroo *imalaa*",
        "subtitle": "Buufata xiyyaaraa Finfinnee irraa hanga deebi'utti, gonkumaa kophaa keessan hin jirtan.",
        "items": [
          {
            "title": "Qajeelchaan keessan isin bira jira",
            "text": "Qajeelchaan garee keessanii isin wajjin jiraata, yeroo kamiyyuu bilbilaa fi WhatsAppiin argama."
          },
          {
            "title": "Yoo dhukkubsattan",
            "text": "Battalumatti qajeelchaa keessanitti himaa. Kilinikii ykn hospitaala akka geessan isin gargaara, maatii keessan wajjinis wal quunnama."
          },
          {
            "title": "Yoo garee irraa addaan baatan",
            "text": "Kaardii hoteelaa fi lakkoofsa qajeelchaa keessanii of harkaa qabadhaa. Bakkuma jirtanitti turaatii bilbilaa; daawwannaa hundaaf bakka walitti dhufeenyaa waliigalla."
          },
          {
            "title": "Waajjirri keenya 24/7 deebisa",
            "text": "Maatiin keessan Itoophiyaa keessa jiru oduu ykn gargaarsaaf yeroo kamiyyuu waajjira keenya bilbiluu danda'u."
          }
        ]
      },
      "faq": [
        {
          "q": "Imalli Umraa idilee yeroo hammam fudhata?",
          "a": "Paakeejiin baay'een guyyaa 10 hanga 15, Madiinaa fi Makkaa gidduutti hirmaata. Imalli hunduu dheerina isaa agarsiisa."
        },
        {
          "q": "Guyyaa ofiin filachuu nan danda'aa?",
          "a": "Imala tarreeffame keessaa tokko filadhaa. Guyyaa biraa yoo barbaaddan nutti himaa, ni ilaalla."
        },
        {
          "q": "Talaalliin na barbaachisaa?",
          "a": "Ragaan talaalii meningitis (ACWY) yeroo baay'ee ni barbaachisa. Seera ammaa osoo hin imalin isin beeksifna."
        },
        {
          "q": "Guyyaa yookaan daawwannaa dabaluu nan danda'aa?",
          "a": "Eeyyee. Guyyaa dabalataa Madiinaa yookaan Makkaa, yookaan daawwannaa ziyaaraa nu gaafadhaa."
        }
      ]
    },
    "hajj": {
      "season": {
        "title": "Imala *Hajjii*",
        "subtitle": "Guyyaa galmaa'ee hanga guyyaa gara manaa deebi'utti.",
        "items": [
          {
            "title": "Fedhii keessan galmeessaa",
            "text": "Odeeffannoo keessan amma ergaa, yeroon osoo hin banamin tarree keenya irra jirtu."
          },
          {
            "title": "Mirkaneessa sirna",
            "text": "Adeemsa sirnaawaa hordofna, guyyaa fi bakkeen yeroo mirkanaa'u isin bilbilla."
          },
          {
            "title": "Sanadootaa fi fayyaa",
            "text": "Paaspoortii, suuraa fi talaalli keessan isin wajjin ilaalla."
          },
          {
            "title": "Qajeelfama",
            "text": "Wal-nama'iinsi sirna Hajjii, sagantaa fi waan qabatamu ibsu."
          },
          {
            "title": "Garee keessan wajjin imalaa",
            "text": "Geggeessaa garee fi qajeelchaa wajjin gara Saawud Arabiyaa balali'aa."
          },
          {
            "title": "Sirna fi deebi'uu",
            "text": "Guyyoota Hajjii, ilaachisaa fi imala gara manaa."
          }
        ]
      },
      "rituals": {
        "title": "Guyyoota *Hajjii*",
        "subtitle": "Qajeelfama gabaabaa tarkaanfiiwwan ijoo. Geggeessaan keessan tokkoon tokkoon ibsa.",
        "items": [
          {
            "title": "8 Zulhijjaa: Minaa",
            "text": "Hajjitoonni ihraama seenanii kadhannaa fi boqonnaaf Minaa deemu."
          },
          {
            "title": "9 Zulhijjaa: Arafaat",
            "text": "Guyyaa caalaatti barbaachisaa. Hanga magariisaatti Arafaatitti kadhannaa fi duʼaa dhaabbadhaa."
          },
          {
            "title": "Halkan Muzdalifaa",
            "text": "Muzdalifaatti imalii, kadhadhaa, boqodhaa, dhagaa xixiqqoo funaanaa."
          },
          {
            "title": "10 Zulhijjaa: Iidii",
            "text": "Jamaaraat al-Aqabaa dhagaa darbadhaa, aarsaa dhiyeessaa, rifeensa muraa, ergasii xawaafii fi sa'ii godhaa."
          },
          {
            "title": "11 hanga 13: Minaa",
            "text": "Guyyaa hunda jamaaraata sadan dhagaa darbadhaa, Minaa keessa turaa."
          },
          {
            "title": "Xawaafa gallaa",
            "text": "Makkaa osoo hin baatin xawaafa gallaa raawwadhaa."
          }
        ]
      },
      "who": {
        "title": "Osoo hin galmaa'in *dura*",
        "subtitle": "Wanta yeroo baay'ee barbaachisu. Seera sirrii yeroon banamu mirkaneessina.",
        "items": [
          {
            "title": "Fayyaa fi dandeettii",
            "text": "Imala ulfaataaf fayyaa gaarii qabaachuu qabdu. Dhukkuba kamiyyuu nutti himaa."
          },
          {
            "title": "Paaspoortii",
            "text": "Erga deebi'ee ji'a 6 ol-tau."
          },
          {
            "title": "Talaalliiwwan",
            "text": "Talaalliiwwan barbaachisan seera fayyaa Saawud hordofu. Isaan kam akka ta'an isin beeksifna."
          },
          {
            "title": "Dubartoota imalan",
            "text": "Seerri dubartootaa, mahramii fi daangaan umurii abbootii taayitaatiin kaa'ama. Seera ammaa isiniif ibsina."
          },
          {
            "title": "Bakkeewwan sirnaawaa",
            "text": "Bakkeen daangeffamaa fi karaa sirnaawaatiin qindaa'a. Adeemsa ammaa isin beeksifna."
          }
        ]
      },
      "pack": {
        "title": "Tarreeffama *Hajjii*",
        "subtitle": "Salphaa fi ulfaatina hin qabne ni gaariidha.",
        "items": [
          "Ihraama lama dhiirotaaf; uffata salphaa of-danda'ee dubartootaaf",
          "Kophee mijataa",
          "Meeshaalee qulqullinaa fooyya hin qabne",
          "Korojoo duubaa xiqqaa",
          "Qorichaa fi ragaa ogeessa fayyaa",
          "Calaqqisa salphaa yookaan koonyaa aduu irraa",
          "Bilbila, chaarjarii fi paawar baankii"
        ]
      },
      "faq": [
        {
          "q": "Hajjii fi Umraan maal garaagara?",
          "a": "Hajjiin yeroo tokko waggaatti guyyoota murtaa'aniitti ta'a. Umraan yeroo waggaa kamiyyuu raawwatama."
        },
        {
          "q": "Namoota baay'ee galmeessuu nan danda'aa?",
          "a": "Eeyyee. Eenyutu imaluu akka danda'u nutti himaa, hunda waliin galmeessina."
        },
        {
          "q": "Geggeessaan ni jiraa?",
          "a": "Eeyyee. Gareewwan geggeessaa muuxannoo qabuun, sirna ibsuun imalu."
        },
        {
          "q": "Nama biraa galmeessuu nan danda'aa?",
          "a": "Eeyyee. Lakkoofsa bilbila keessan quunnamtii godhaa, odeeffannoo isaanii dabalaa."
        }
      ]
    },
    "flights": {
      "routes": {
        "title": "Eessa *balallu*",
        "subtitle": "Tikeetii bakka imaltoonni keenya baay'ee deeman.",
        "items": [
          {
            "title": "Saawud Arabiyaa",
            "text": "Jiddaa fi Madiinaa Umraa fi Hajjiif, magaalota Saawud kaanis."
          },
          {
            "title": "Gulf",
            "text": "Dubaayi, Abu Dhaabii fi magaalota Gulf kaan, daawwannaa fi hojiif."
          },
          {
            "title": "Afrikaa fi Giddugaleessa Bahaa",
            "text": "Naayiroobii, Kaayiroo, Istaanbuul fi kanneen biroo."
          },
          {
            "title": "Awurooppaa fi Ameerikaa Kaaba",
            "text": "Maatii fi barattoota biyyaa ala imalan yookaan gara manaa deebi'anii."
          },
          {
            "title": "Itoophiyaa keessa",
            "text": "Balaliiwwan biyya keessaa Finfinneerraa gara magaalota guguddootti."
          }
        ]
      },
      "services": {
        "title": "Tikeetii *caalaa*",
        "subtitle": "Wanta kaan nuti raawwannu.",
        "items": [
          {
            "title": "Gatii garee",
            "text": "Maatii, masjiidoota fi kaampanoota: qabsiisa tokko fi gatii tokko."
          },
          {
            "title": "Jijjiirraa fi yaadachiisa",
            "text": "Guyyaa jijjiiruu isin gargaarra, osoo hin balaliin isin yaadachiifna."
          },
          {
            "title": "Gargaarsa addaa",
            "text": "Gargaarsi teessoo geejjibaa, jaarsolii fi daa'immanii gaafatamuu danda'a."
          },
          {
            "title": "Xiyyaara fi viizaa yookaan hoteela",
            "text": "Tikeetii, viizaa, hoteela fi geejjiba gaaffii tokkoon kaa'aa."
          }
        ]
      },
      "tips": {
        "title": "Osoo hin qabsiisin *dura*",
        "subtitle": "Qorannoo xixiqqaa yeroo fi maallaqa qusatu.",
        "items": [
          "Maqaa hunda akkuma paaspoortii keessa jiruun barreessaa",
          "Paaspoortiin keessan ji'a 6 ol-tau mirkaneeffadhaa",
          "Seera viizaa biyya deemtan ilaalaa",
          "Hammaa miidhaa fi seera gatii gaafadhaa",
          "Tikeetii elektiroonikii fi koppii paaspoortii bilbila keessan irra kaa'aa",
          "Xiyyaara buufata irra ariitiin gahaa, keessumaa yeroo hojii guddaa"
        ]
      },
      "faq": [
        {
          "q": "Gatii gaarii argachuu dandeessuu?",
          "a": "Gatiiwwan jiran wal-bira qabnee filannoowwan gatii wajjin isin beeksifna."
        },
        {
          "q": "Paakeejii malee xiyyaara Umraa qabsiisuu dandeessuu?",
          "a": "Eeyyee. Guyyaa fi baay'ina imaltootaa ergaa."
        },
        {
          "q": "Qaamni xiyyaaraa balaliia koo yoo jijjiire?",
          "a": "Nutti himaa. Qaama xiyyaaraa quunnamnee yeroo haaraa irratti isin gargaarra."
        }
      ]
    },
    "visas": {
      "types": {
        "title": "Viizaa *nuti hojjennu*",
        "subtitle": "Viizaa maamiltoonni keenya baay'een gaafatan.",
        "items": [
          {
            "title": "Viizaa Umraa",
            "text": "Imaltoota xiyyaaraa fi hoteela mataa isaanii qabaniif, yookaan paakeejii keenya keessatti."
          },
          {
            "title": "Viizaa daawwannaa Dubaayi, guyyaa 30",
            "text": "Daawwannaa gabaabaa, maatii fi hojiif."
          },
          {
            "title": "Viizaa daawwannaa Dubaayi, guyyaa 60",
            "text": "Daawwannaa dheeraaf."
          },
          {
            "title": "Viizaa biraa?",
            "text": "Nu gaafadhaa. Yoo hojjenne, sanadoota fi yeroo isin beeksifna."
          }
        ]
      },
      "tips": {
        "title": "Turtii *irraa of eegaa*",
        "subtitle": "Turtiin baay'een sanada hir'ate yookaan ifa hin taane irraa dhufa.",
        "items": [
          "Suuraa paaspoortii ifa fi halluu guutuu ergaa",
          "Maqaa fi guyyaan sanada hunda irratti wal-fakkaatu mirkaneessaa",
          "Suuraa haaraa duubbee adii qabu fayyadamaa",
          "Dafii itti galchaa, tikeetii deebi'u hin dandeenye osoo hin bitatin",
          "Bilbila keessan banaa qabaa: wanti yoo hir'ate isin bilbilla",
          "Odeeffannoo imaltoota hunda gaaffii tokkoon ergaa"
        ]
      },
      "faq": [
        {
          "q": "Haala viizaa koo ilaaluu nan danda'aa?",
          "a": "Eeyyee. Lakkoofsa wabii keessan fuula hordoffii irratti fayyadamaa, yookaan nu bilbilaa."
        },
        {
          "q": "Viizaan koo yoo didame?",
          "a": "Sababa isaa yeroo beekne, fi filannoo qabdan isin beeksifna."
        },
        {
          "q": "Daa'imni viizaa barbaadaa?",
          "a": "Eeyyee, imaltuun hundi barbaada. Paaspoortii fi suuraa daa'ima tokkoon tokkoo ergaa."
        }
      ]
    },
    "hotels": {
      "tiers": {
        "title": "Teessuma keessan *filadhaa*",
        "subtitle": "Makkaa fi Madiinaa keessatti, fageenyi masjiida qulqulluu irraa baay'ee barbaachisaadha.",
        "items": [
          {
            "title": "Haramitti kan caalu dhihoo",
            "text": "Masjiidatti deemsa baay'ee gabaabaa. Imaltoota jaarsolii fi maatiif gaarii."
          },
          {
            "title": "Mijataa fi dhihoo",
            "text": "Deemsa gabaabaa yookaan geejjiba gabaabaa, gatii gaarii wajjin."
          },
          {
            "title": "Gatii laafaa",
            "text": "Kutaa salphaa fi qulqulluu imaltoota qusachuu barbaadaniif."
          }
        ]
      },
      "rooms": {
        "title": "Gosa *kutaa*",
        "subtitle": "Kutaa garee keessan wajjin dhufu filadhaa.",
        "items": [
          {
            "title": "Tokko",
            "text": "Imaltuu tokko, yoo gaafatame."
          },
          {
            "title": "Lama",
            "text": "Imaltoota lama."
          },
          {
            "title": "Sadii",
            "text": "Imaltoota sadii."
          },
          {
            "title": "Afur",
            "text": "Imaltoota afur, kan caalu qusannaa."
          }
        ]
      },
      "transport": {
        "title": "Geejjiba *tarkaanfii hundaaf*",
        "subtitle": "Nuti geejjiba qopheessina; isin imala keessan irratti xiyyeeffadhaa.",
        "items": [
          {
            "title": "Geejjiba buufataa",
            "text": "Isin simannee hoteelatti isin geessina, Finfinnee, Jiddaa, Madiinaa yookaan Dubaayitti."
          },
          {
            "title": "Makkaa fi Madiinaa gidduu",
            "text": "Geejjiba mijataa magaalota lamaan gidduu, bas yookaan bubbee, paakeejii irratti hundaa'ee."
          },
          {
            "title": "Daawwannaa ziyaaraa",
            "text": "Bakkeewwan qulqulluu Makkaa fi Madiinaa geggeessaan daawwachuu."
          },
          {
            "title": "Konkolaataa konkolaachisaa wajjin",
            "text": "Magaalaaf, wal-gahiitiif yookaan imala guyyaa tokkoof."
          },
          {
            "title": "Baasii garee",
            "text": "Veenii fi baasii maatii, cidha, mana barumsaa fi kaampanootaaf."
          }
        ]
      },
      "faq": [
        {
          "q": "Hoteela maatii kootiif Finfinnee keessatti qopheessuu dandeessuu?",
          "a": "Eeyyee. Guyyaa fi baay'ina keessummaa ergaa."
        },
        {
          "q": "Nyaanni halaala?",
          "a": "Makkaa fi Madiinaa keessatti, eeyyee. Nyaata paakeejii hunda keessa jiru mirkaneessina."
        },
        {
          "q": "Paakeejii caalaa turuu nan danda'aa?",
          "a": "Eeyyee. Halkan dabalataa nu gaafadhaa."
        }
      ]
    },
    "tours": {
      "season": {
        "title": "Yeroo *deemuuf gaarii*",
        "subtitle": "Itoophiyaan yeroo hunda imala gaarii dha.",
        "items": [
          {
            "title": "Onkoloolessa hanga Bitootessaa",
            "text": "Gogaa fi aduun ba'aa. Yeroo imala baay'eef gaarii."
          },
          {
            "title": "Waxabajjii hanga Fuulbanaa",
            "text": "Yeroo magariisaa: lafti magariisa'aa fi daawwattoonni xiqqoo."
          },
          {
            "title": "Ayyaanota",
            "text": "Iidii fi boqonnaa manneen barnootaa hojii guddaa qaba. Dafii qabsiisaa."
          }
        ]
      },
      "faq": [
        {
          "q": "Imalli halaalaaf mijataa?",
          "a": "Eeyyee. Nyaata halaalaa fi yeroo kadhannaa imala hunda keessatti karoorfna."
        },
        {
          "q": "Karaa mataa koo hojjechuu nan danda'aa?",
          "a": "Eeyyee. Bakkeewwan fi guyyaa nutti himaa, nuti karoorfna."
        },
        {
          "q": "Imalli nageenya qabaa?",
          "a": "Gorsa imalaa sirnaawaa hordofna, geggeessitoota naannoo amansiisaa wajjin hojjenna."
        },
        {
          "q": "Biyya alaa irraa qabsiisuu nan danda'aa?",
          "a": "Eeyyee. Gaaffii lakkoofsa bilbila keessan wajjin ergaa, eessa jirtus isin bilbillina."
        }
      ]
    },
    "about": {
      "values": {
        "title": "Wanta nuti *dhaabbannu*",
        "subtitle": "Duubdeebii imala hunda: gatii afur.",
        "items": [
          {
            "title": "Amanamummaa",
            "text": "Dhaabbata galmaa'e waajjira dhugaa qabu. Eenyu waliin hojjechaa akka jirtan yeroo hunda beektu."
          },
          {
            "title": "Of-eeggannoo",
            "text": "Nama tokko qabsiisa keessan hordofa, gaaffii keessanis deebisa."
          },
          {
            "title": "Gocha halaalaa",
            "text": "Hoteela, nyaataa fi sagantaan duudhaa Islaamaa kabaja."
          },
          {
            "title": "Ifummaa",
            "text": "Gatii ifa tokko, osoo hin kaffalin ibsame."
          }
        ]
      },
      "promises": {
        "title": "Abdii *keenya*",
        "subtitle": "Imala hunda irratti wanta nu irraa eegdu.",
        "items": [
          "Daqiiqaa 30 keessatti isin deebisna (8:00–20:00)",
          "Gatii osoo hin kaffalin isiniif ibsina",
          "Kaffaltii keessan ergaa SMS tiin mirkaneessina",
          "Sanada keessan keessatti wanta hir'ate isin beeksifna",
          "Yeroo imala keessanii, 24/7 argamoo ta'a",
          "Yeroo deebitan yaada keessan dhaggeeffanna"
        ]
      }
    },
    "contact": {
      "hours": {
        "title": "Yeroo banuu fi deebisuu",
        "text": "Guyyaa hunda daqiiqaa 30 keessatti, sa'aatii 8:00 hanga 20:00, isin deebisna. Gargaarsa ariifachiisaaf yeroo kamiyyuu, 24/7, nu bilbilaa yookaan nuuf barreessaa."
      },
      "departments": {
        "title": "Eenyu waliin *dubbattu*",
        "subtitle": "Wanta barbaaddan nutti himaa, namni sirrii isin bilbila.",
        "items": [
          {
            "title": "Umraa fi Hajjii",
            "text": "Paakeejii, guyyaa, gareewwanii fi dursa galmeessuu."
          },
          {
            "title": "Xiyyaara",
            "text": "Gatii, jijjiirraa fi tikeetii."
          },
          {
            "title": "Viizaa",
            "text": "Sanadoota, haala fi gaaffilee."
          },
          {
            "title": "Hoteelaa fi geejjiba",
            "text": "Kutaa, geejjiba fi konkolaataa."
          },
          {
            "title": "Imala Itoophiyaa",
            "text": "Karaa, guyyaa fi gareewwan."
          },
          {
            "title": "Kaffaltii fi ragaa",
            "text": "Gaaffii kaffaltii yookaan ragaa irratti."
          }
        ]
      },
      "visit": {
        "title": "Waajjira keenya *daawwadhaa*",
        "subtitle": "Kottaa iddoo dubbannee.",
        "items": [
          {
            "title": "Nu argadhaa",
            "text": "Ijaarsa Kelelaa, Jemoo 1, lafa 4ffaa, waajjira 4. Kaartaa banaa daandii argachuuf."
          },
          {
            "title": "Fidaa",
            "text": "Paaspoortii keessan, fi yoo qabaattan, guyyaa fi yaada imala keessan."
          },
          {
            "title": "Waan barbaaddan gaafadhaa",
            "text": "Filannoo fi gatii isiniif ibsina, dirqamni hin jiru."
          }
        ]
      },
      "emergency": {
        "title": "Ariifachiisaa, yeroo imalaa",
        "text": "Yoo imaltanii gargaarsa barbaaddan, lakkoofsa keenya kamiin iyyuu halkanii fi guyyaa nu bilbilaa yookaan nuuf barreessaa."
      }
    }
  },
  "galleryPage": {
    "eyebrow": "Gaalarii",
    "title": "Yeroo *imala keenyaa*",
    "subtitle": "Umraa, Hajjii, imala fi jireenya Jebel Bright, garee keenyaa fi imaltoota keenyaan hiruu.",
    "filters": "Suuraa calleessaa",
    "all": "Hunda",
    "count": "Suuraa {n}",
    "cats": {
      "umrah": "Umraa",
      "hajj": "Hajjii",
      "tours": "Imala Itoophiyaa",
      "hotels": "Hoteela",
      "travelers": "Imaltoota keenya",
      "team": "Garee keenya"
    },
    "featuredTitle": "Yeroo *filatamaa*",
    "featuredSubtitle": "Suuraa nuti jaallannu muraasa.",
    "allTitle": "Suuraa *hunda*",
    "allSubtitle": "Suuraa tuqaa guddifamee argamuuf.",
    "open": "Suuraa banaa: {title}",
    "close": "Suuraa cufaa",
    "prev": "Suuraa dura",
    "next": "Suuraa itti aanu",
    "position": "Suuraa {n} kan {m}",
    "sampleNote": "Suuraa fakkeenyaa. Garee keenya suuraa dhaabbataa Poortaalii Hojjettootaa irraa dabala.",
    "ctaTitle": "Suuraa itti aanu keessa ta'uu barbaaddu?",
    "ctaText": "Eessa deemuu akka barbaaddan nutti himaa. Odeeffannoo waliin isin quunnamna.",
    "ask": "Imala akkasii karoorfadhaa",
    "empty": "Suuraan asitti hin jiru.",
    "fullscreen": "Iskiriinii guutuu",
    "exitFullscreen": "Iskiriinii guutuu keessaa ba'aa",
    "browseTitle": "Albaama *filadhaa*",
    "browseSubtitle": "Albaama filadhaa suuraa isaa ilaalaa.",
    "thumbs": "Tarree suuraa",
    "lens": {
      "heading": "Gaalarii",
      "searchLabel": "Suuraa barbaadaa",
      "searchPlaceholder": "Suuraa, bakka yookaan albaama barbaadaa...",
      "filterButton": "Calleessaa",
      "filterCount": "Calleessaa ({n})",
      "clear": "Haqaa",
      "albums": "Albaamawwan",
      "featuredOnly": "Filatamoo qofa",
      "sort": "Tartiiba",
      "sortDefault": "Tartiiba jalqabaa",
      "sortFeatured": "Filatamoon dura",
      "sortRandom": "Akka tasaa",
      "view": "Ilaalcha",
      "tabAll": "Hunda",
      "tabFeatured": "Filatamoo",
      "shuffle": "Makaa",
      "loop": "Marsaa",
      "lens": "Lensii",
      "zoomIn": "Guddisaa",
      "zoomOut": "Xiqqeessaa",
      "zoomReset": "Guddina 100% irratti deebisaa",
      "expand": "Gaalarii bal'isaa",
      "collapse": "Gaalarii bal'ate cufaa",
      "canvasLabel": "Waraqaa suuraa. Sakatta'uuf harkisaa; guddisuuf yookaan xiqqeessuuf scroll gochaa yookaan quba lamaan qabaa. Xiyyoonni ni sochoosu, + fi − ni guddisu/xiqqeessu, Enter suuraa gidduu jiru ni bana.",
      "hint": "Sakatta'uuf harkisaa · guddisuuf scroll gochaa",
      "noMatch": "Suuraan tokko iyyuu hin argamne. Jechoota biraa yaalaa yookaan calleessaa haqaa."
    },
    "preview": {
      "eyebrow": "Gaalarii",
      "title": "Yeroo *imala keenyaa*",
      "subtitle": "Bakkeewwan dhugaa fi imaltoota dhugaa.",
      "cta": "Gaalarii guutuu ilaalaa"
    },
    "items": {
      "umrahMakkah": "Daayaa Sa'aatii Makkaa",
      "hajjHaram": "Minaaraa Haramii",
      "madinahMosque": "Masjiida Nabiyyii Madiinaa",
      "minarets": "Minaaraa samii irratti",
      "hotelsMakkah": "Hoteela Haramii cinaa, Makkaa",
      "pilgrim": "Hajjaa Umraaf qophaa'e",
      "flagMadinah": "Alaabaan keenya Madiinaa",
      "bale": "Tulluu Baale",
      "harar": "Harar, magaalaa dallaa qabu",
      "sofOmar": "Holqa Sof Umar"
    }
  },
  // GX-END
  notFound: {
    title: "Fuulli kun ammaaf hin qophoofne",
    text: "Bakka biraatti godaanee ta'uu danda'a, ykn ammallee qopheessaa jirra. Nu bilbilaa ykn ergaa nuuf ergaa, battaluma isin gargaarra.",
    home: "Gara fuula jalqabaatti deebi'aa",
  },
};
