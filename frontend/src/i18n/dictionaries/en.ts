// Source dictionary: every other language must have exactly these keys (enforced by the Dictionary type).
// Placeholders such as {n} are filled with fmt() from i18n/format.ts.
export const en = {
  meta: {
    title: "Jebel Bright Travel Agency | Umrah, Hajj, Flights and Visas in Addis Ababa",
    description:
      "Ethiopia's first halal tourism company, in Addis Ababa: Umrah and Hajj packages, flight tickets, Umrah and Dubai visas, tours across Ethiopia, hotels and transport.",
  },
  common: {
    skipToContent: "Skip to content",
    call: "Call",
    callUs: "Call us 24/7",
    chat: "Chat",
    chatWithUs: "Chat with us",
    toggleBar: "Hide or show the bottom bar",
    installApp: "Install Jebel app",
    installTip: "To install: tap Share, then Add to Home Screen.",
    installOther: "Installing works in Chrome (Android) or Safari (iPhone). Open this page there, then choose Install app or Add to Home Screen.",
    readyToGo: "Ready to go?",
    planMyTrip: "Plan my trip",
    request: "Request",
    getPrice: "Request details",
    language: "Language",
    chooseLanguage: "Choose your language",
    menu: "Menu",
    home: "Home",
    breadcrumb: "Breadcrumb",
    close: "Close",
    sample: "Sample",
    telegram: "Telegram",
    whatsapp: "WhatsApp",
    trackBooking: "Track my booking",
    learnMore: "Learn more",
    days: "{n} days",
    whatsappGreeting: "Hello Jebel Bright, I would like to ask about a trip.",
  },
  nav: {
    umrah: "Umrah",
    hajj: "Hajj",
    flights: "Flights",
    visas: "Visas",
    tours: "Tours",
    hotelsTransport: "Hotels & transport",
    gallery: "Gallery",
    about: "About us",
    contact: "Contact",
  },
  // The home page's first screen: who the agency is and what travelling with it means. The two sentences of the
  // headline sit on two lines; the *accented* word is sky.
  hero: {
    eyebrow: "Ethiopia's first halal tourism company",
    title: "Travel with *faith*.",
    titleSecond: "Explore with purpose.",
    lead: "Every journey has a meaning.",
    subtitle:
      "Discover meaningful travel experiences across Ethiopia and beyond, thoughtfully designed around your faith, comfort and values.",
    primary: "Explore our journeys",
    secondary: "Plan your trip",
    // What makes the trips different, in a few words each (shown under the buttons).
    values: { stays: "Halal-friendly stays", prayer: "Time for every prayer", guides: "Multilingual guides" },
    // The pilgrim picture of the About section (home and About pages).
    imageAlt: "A pilgrim in ihram with his luggage, and a plane taking off",
  },
  services: {
    eyebrow: "Our services",
    title: "What do you *need?*",
    subtitle: "Choose a service. We contact you with the details and take care of the rest.",
    popular: "Most requested",
    items: {
      umrah: { title: "Umrah", text: "Packages with visa, flights, hotels near the Haram and a guide." },
      hajj: { title: "Hajj", text: "Register early for the coming season." },
      flights: { title: "Flight tickets", text: "Domestic and international flights." },
      visas: { title: "Visas", text: "Umrah visa and Dubai visit visa." },
      tours: { title: "Tours in Ethiopia", text: "Short trips to discover our country." },
      hotels: { title: "Hotels", text: "Makkah, Madinah, Dubai and Addis Ababa." },
      transport: { title: "Transport", text: "Airport transfers and cars with a driver." },
      help: { title: "Not sure what you need?", text: "Talk to us. We will guide you step by step." },
    },
  },
  umrah: {
    eyebrow: "Umrah",
    title: "Umrah, *prepared for you*",
    subtitle: "Visa, flights, hotels near the Haram, transport and a guide. You choose the date, we take care of the rest.",
    sampleNote: "Preview content: hotels and programme are examples until the agency confirms them.",
    trust: {
      licensed: "Licensed agency",
      halal: "Halal at every step",
      guide: "Guide with every group",
      support: "Support 24/7",
    },
    plan: {
      title: "Plan your *trip*",
      subtitle: "Three quick choices, then we contact you with the details. No payment now.",
      step1: "Choose a departure",
      step2: "Choose a room",
      step3: "Who is travelling?",
      full: "Full",
      fullHelp: "No seats left",
      rooms: {
        quad: {
          title: "Quad room",
          text: "Shared by 4 travelers",
        },
        triple: {
          title: "Triple room",
          text: "Shared by 3 travelers",
        },
        double: {
          title: "Double room",
          text: "Shared by 2 travelers",
        },
      },
      adults: "Adults",
      adultsHelp: "12 years and older",
      children: "Children",
      childrenHelp: "2 to 11 years",
      infants: "Infants",
      infantsHelp: "Under 2 years, with an adult",
      add: "Add one",
      remove: "Remove one",
      seatsLimit: "This departure has {n} seats left: up to {n} travelers (adults and children).",
      noDepartures: "No departure dates are listed right now. Tell us when you would like to travel and we call you with the options.",
      summary: {
        title: "Your choice",
        departure: "Departure",
        room: "Room",
        travelers: "Travelers",
        cta: "Request details",
        noPayment: "No payment now. We call you within 30 minutes (8:00–20:00).",
        call: "Or call us",
      },
    },
    included: {
      title: "What is *included*",
      subtitle: "Everything for the journey, in one package.",
      items: {
        visa: {
          title: "Umrah visa",
          text: "We prepare and submit it for you.",
        },
        flights: {
          title: "Flights",
          text: "Return tickets from Addis Ababa.",
        },
        hotels: {
          title: "Hotels",
          text: "In Makkah and Madinah, close to the holy mosques.",
        },
        transport: {
          title: "Transport",
          text: "Airport and city transfers by bus.",
        },
        guide: {
          title: "Guide",
          text: "Travels with your group and helps at every step.",
        },
      },
      notTitle: "Not included",
      not: ["Personal spending and shopping", "Optional extra visits", "Meals not listed in the programme"],
    },
    itinerary: {
      title: "Day by *day*",
      subtitle: "A typical programme. The final plan is confirmed for each departure.",
      days: [
        {
          title: "Departure from Addis Ababa",
          text: "Meet at the airport, check in with your guide and fly to Saudi Arabia.",
        },
        {
          title: "Arrival and Madinah",
          text: "Transfer to your hotel near the Prophet's Mosque and rest.",
        },
        {
          title: "Madinah: prayers and visits",
          text: "Pray in the Prophet's Mosque and visit the Rawdah, Quba and Uhud with the guide.",
        },
        {
          title: "To Makkah and Umrah",
          text: "Travel to Makkah, enter ihram, then perform Umrah: tawaf, sa'i and cutting the hair.",
        },
        {
          title: "Makkah: prayers and free time",
          text: "Pray at the Haram, visit the holy sites and use your free time.",
        },
        {
          title: "Farewell and return",
          text: "Farewell tawaf, transfer to the airport and fly home.",
        },
      ],
    },
    // The Makkah and Madinah guide: what the days there are for, where the hotel is, and the ziyarah places.
    cities: {
      title: "The two holy *cities*",
      subtitle: "Where your days are spent, what you do there, and where you stay.",
      stayLabel: "Your hotel",
      visitsLabel: "Ziyarah: places to visit",
      makkah: {
        name: "Makkah",
        title: "Your worship comes first",
        text: "We take care of transfers, check-in and timings, so your days are for tawaf, prayer and the Quran.",
        stay: "Walking distance to the Haram. The exact distance is shown for each departure.",
        visits: ["Jabal al-Nour and the Cave of Hira", "Jabal Thawr", "Arafat", "Mina", "Muzdalifah"],
      },
      madinah: {
        name: "Madinah",
        title: "A gentler pace",
        text: "Days of prayer in the Prophet's Mosque, a visit to the Rawdah, and time to rest before or after Makkah.",
        stay: "Close to the Prophet's Mosque, easy for the five daily prayers.",
        visits: ["The Rawdah", "Quba Mosque", "Mount Uhud", "Masjid al-Qiblatayn"],
      },
    },
    // The lines over the two full-width photos between the chapters.
    bands: { makkah: "Every rite is explained before you arrive, and your guide walks it with you.", madinah: "In Madinah the days slow down: prayer, reflection and rest." },
    documents: {
      title: "Documents *you need*",
      subtitle: "We check everything with you before we submit it.",
      items: ["A passport valid for at least 6 months after your return", "A recent photo with a white background", "A meningitis vaccination certificate"],
    },
    price: {
      title: "How price and payment *work*",
      text: "Prices change with dates, hotels and flights, so we do not show one here. Send your request and we call you with the exact price, usually within 30 minutes (8:00–20:00). If you accept, you pay a deposit by bank transfer, mobile money or at our office.",
    },
    faqTitle: "Questions about *Umrah*",
    cta: {
      title: "Ready to go, or just have a question?",
      text: "Our team answers every day from 8:00 to 20:00, and chat is open any time.",
    },
  },
  servicePage: {
    how: "How it works",
    stepsTitle: "How it *works*",
    docsTitle: "Documents *you need*",
    docsSubtitle: "We check everything with you before we send it.",
    faqTitle: "Common *questions*",
    price: {
      title: "How price and payment *work*",
      text: "We do not show prices online. Send your request and we call you with the exact price, usually within 30 minutes (8:00–20:00). If you accept, you pay by bank transfer, mobile money or at our office.",
    },
  },
  servicePages: {
    hajj: {
      eyebrow: "Hajj",
      title: "Hajj, *step by step*",
      subtitle: "Register your interest early. We guide you through every stage once the season opens.",
      cta: "Register interest",
      highlights: [
        {
          title: "Early registration",
          text: "Send your interest now, so we contact you first when the season opens.",
        },
        {
          title: "Guidance at every step",
          text: "One person explains the process, the documents and the dates.",
        },
        {
          title: "Travel with a guide",
          text: "Groups travel together with an experienced guide.",
        },
        {
          title: "Halal care",
          text: "Hotels, meals and the programme respect Islamic practice.",
        },
      ],
      steps: [
        {
          title: "Register your interest",
          text: "Send a short request with your name and phone number.",
        },
        {
          title: "We contact you",
          text: "When the official process is confirmed, we call you with the details and the price.",
        },
        {
          title: "We prepare together",
          text: "We check your documents and take care of the travel arrangements.",
        },
      ],
      docs: ["A passport valid for at least 6 months after your return", "A recent photo with a white background", "Other documents: we tell you the exact list when the season opens"],
      faq: [
        {
          q: "When can I register for Hajj?",
          a: "You can send your interest today. We contact everyone who registered as soon as the official process and dates are confirmed.",
        },
        {
          q: "Do I pay now?",
          a: "No. You pay only after we call you with the details and you accept.",
        },
        {
          q: "Can my family travel together?",
          a: "Yes. Tell us how many people are travelling and we plan it together.",
        },
      ],
    },
    flights: {
      eyebrow: "Flights",
      title: "Flights, *without the hassle*",
      subtitle: "Tickets to Jeddah, Madinah, Dubai and wherever you need to go, domestic and international.",
      cta: "Ask about flights",
      highlights: [
        {
          title: "Domestic and international",
          text: "Addis Ababa to the world, and flights inside Ethiopia.",
        },
        {
          title: "Pilgrim routes",
          text: "Jeddah, Madinah and more, for Umrah, Hajj and visits.",
        },
        {
          title: "An answer within 30 minutes",
          text: "We check fares and call you back, 8:00–20:00.",
        },
        {
          title: "Help before and after",
          text: "Changes, questions and reminders handled by one team.",
        },
      ],
      steps: [
        {
          title: "Tell us the trip",
          text: "Route, dates, number of passengers and any preferred airline.",
        },
        {
          title: "We check fares and call",
          text: "We compare the options and contact you with the details.",
        },
        {
          title: "Accept and pay",
          text: "Pay by bank transfer, mobile money or at our office, and receive your e-ticket.",
        },
      ],
      docs: ["A passport for international flights, with names written exactly as in it", "Your phone number, so we can reach you", "Travel dates and, if you have one, a preferred airline"],
      faq: [
        {
          q: "Can I change or cancel a ticket?",
          a: "Rules depend on the airline and the fare. We tell you before you pay.",
        },
        {
          q: "How do I receive my ticket?",
          a: "We send the e-ticket by SMS or email as soon as the payment is confirmed.",
        },
        {
          q: "Can you book flights for a group?",
          a: "Yes. Tell us how many people are travelling and the dates.",
        },
      ],
    },
    visas: {
      eyebrow: "Visas",
      title: "Visas, *prepared for you*",
      subtitle: "Umrah visa and Dubai visit visa. We check your documents and keep you updated.",
      cta: "Apply for a visa",
      highlights: [
        {
          title: "Umrah visa",
          text: "For people with their own flights and hotels.",
        },
        {
          title: "Dubai visit visa",
          text: "For visits of 30 or 60 days.",
        },
        {
          title: "We check your documents",
          text: "We tell you what is missing before we submit.",
        },
        {
          title: "Clear updates",
          text: "You know the status at every step.",
        },
      ],
      steps: [
        {
          title: "Choose the visa and send your documents",
          text: "Tell us which visa you need and send your passport and photo.",
        },
        {
          title: "We check and send the price",
          text: "We review everything and contact you with the details.",
        },
        {
          title: "We submit and keep you updated",
          text: "You receive your visa file as soon as it is ready.",
        },
      ],
      docs: ["A passport valid for at least 6 months", "A recent photo with a white background", "Other documents: the list depends on the visa, and we tell you"],
      faq: [
        {
          q: "How long does a visa take?",
          a: "It depends on the visa and the season. We give you the expected time when you ask.",
        },
        {
          q: "Can I apply for my family?",
          a: "Yes. Send a request with each traveler's details.",
        },
        {
          q: "Do I need a flight and a hotel for the Umrah visa?",
          a: "We tell you what applies to your case. Many people choose our full Umrah package, which includes everything.",
        },
      ],
    },
    hotels: {
      eyebrow: "Hotels & transport",
      title: "Hotels and transport, *arranged for you*",
      subtitle: "Rooms in Makkah, Madinah, Dubai and Addis Ababa, plus airport transfers and cars with a driver.",
      cta: "Ask about hotels",
      highlights: [
        {
          title: "Hotels near the Haram",
          text: "In Makkah and Madinah, close to the holy mosques.",
        },
        {
          title: "Dubai and Addis Ababa",
          text: "Hotels for business, family visits and stopovers.",
        },
        {
          title: "Airport transfers",
          text: "We meet you and take you to your hotel.",
        },
        {
          title: "Car with a driver",
          text: "For the city, for trips, or for a whole group.",
        },
      ],
      steps: [
        {
          title: "Tell us what you need",
          text: "City, dates, number of guests, and your budget or preferred area.",
        },
        {
          title: "We check and call",
          text: "We compare the options and contact you with the details.",
        },
        {
          title: "Accept and receive your voucher",
          text: "After you accept and pay, you receive your confirmation.",
        },
      ],
      docs: ["The guests' names, as in their passports", "Check-in and check-out dates, or the date and time of your transfer", "Your phone number, so we can reach you"],
      faq: [
        {
          q: "Can I book only a hotel, without a package?",
          a: "Yes. Send a request with the city and dates, and we contact you with the details and the price.",
        },
        {
          q: "How far is the hotel from the Haram?",
          a: "We tell you the exact distance for each hotel, so you can choose.",
        },
        {
          q: "Can you arrange transport for a group?",
          a: "Yes. Tell us the number of people, the places and the date.",
        },
      ],
    },
  },
  aboutPage: {
    subtitle: "A modern travel company in Addis Ababa, serving travelers abroad and across Ethiopia.",
    storyTitle: "Our *story*",
    missionTitle: "Our mission",
    mission: "To give high-quality halal travel services that bring value and happiness to every customer, and make every trip meaningful and comfortable.",
    visionTitle: "Our vision",
    vision: "To become a leading halal travel company, well known in Ethiopia and Africa for quality, trust and Islamic values.",
    servicesTitle: "What we *do*",
    servicesSubtitle: "Every service you need for the journey, from one team.",
    quote: "The world is a collection of stories. Go out and create yours.",
    quoteBy: "Our CEO",
  },
  faqPage: {
    eyebrow: "FAQ",
    subtitle: "Quick answers about Umrah, Hajj, flights, visas, hotels and transport. Cannot find yours? Call or chat with us.",
    browse: "Browse the questions",
    general: "General and Umrah",
    topics: "Topics",
  },
  track: {
    title: "Track your *booking*",
    subtitle: "Enter the reference number we sent you and the phone number you used.",
    reference: "Reference number",
    referenceHelp: "For example JB-26-483920. It is in the message we sent you.",
    submit: "Track",
    sampleHint: "Want to see how it looks?",
    trySample: "Show a sample booking",
    notFound: "We could not find this booking yet. Check the reference number, or call us and we will help right away.",
    note: "Preview: online tracking opens soon with our new system. Until then, call or message us with your reference number.",
    sampleTitle: "Sample booking",
    stages: {
      received: "Request",
      priced: "Price",
      accepted: "Acceptance",
      deposit: "Deposit",
      documents: "Documents",
      visa: "Visa",
      tickets: "Tickets",
      ready: "Ready to travel",
    },
    done: "Done",
    current: "In progress",
    next: "Next",
    updateTitle: "Latest update",
    sampleUpdate: "We have received your documents and your visa is being prepared. We will message you as soon as it is ready.",
    help: "Questions about your booking?",
    another: "Check another booking",
  },
  legal: {
    eyebrow: "Legal",
    note: "We are preparing this page. The final text will be published here soon.",
    help: "In the meantime, call or chat with us and we will gladly explain.",
  },
  request: {
    // The placeholder of the details field for each service that has one.
    examples: {
      umrah: "e.g. Umrah in Ramadan for 2 people",
      hajj: "e.g. Hajj 1448 for my parents",
      visas: "e.g. Dubai visit visa, 30 days",
      flights: "e.g. Addis Ababa to Jeddah, 12 January",
      hotels: "e.g. Makkah, 5 nights near the Haram",
    },
    eyebrow: "Request",
    title: "Tell us what you *need*",
    subtitle: "Share a few details about your trip. We contact you with everything you need to decide, including the price, usually within 30 minutes (8:00–20:00).",
    stepLabel: "Step {n} of {total}",
    steps: {
      need: "Your request",
      contact: "Your contact",
    },
    service: "Service",
    details: "What do you need?",
    detailsHelp: "Dates, places, number of people. A few words are enough.",
    name: "Your name",
    phone: "Phone number",
    phoneHelp: "We reach you on this number, for example +251 91 123 4567.",
    email: "Email (optional)",
    language: "Language we should use",
    time: "Best time to reach you",
    times: {
      any: "Any time, 8:00–20:00",
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening",
    },
    via: "How should we reach you?",
    vias: {
      call: "Phone call",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    consent: "I agree that Jebel Bright Travel may contact me about this request.",
    next: "Continue",
    back: "Back",
    call: "Call us instead",
    errors: {
      required: "Please fill this in.",
      phone: "Enter a valid phone number.",
      consent: "Please agree to continue.",
      network: "We could not reach our server. Check your connection and try again, or call us.",
      tooMany: "You sent several requests in a short time. Please wait a little, or call us.",
      server: "Something went wrong and your request was not sent. Please try again, or call us.",
      invalid: "Please check your phone number and the details, then try again.",
    },
    moreOptions: "More options: email, language, best time",
    send: "Send my request",
    sending: "Sending...",
    doneTitle: "We received your request",
    doneText: "We contact you with the details, including the price, usually within 30 minutes (8:00–20:00). No payment is needed now.",
    doneReference: "Your reference number",
    note: "We use your phone number only to contact you about this request.",
    nextTitle: "What happens next",
    n1: "We read your request",
    n2: "We contact you with the details",
    n3: "You decide. No payment now.",
    helpTitle: "Prefer to talk?",
  },
  // What search engines show for each page (title and description), written with the words people search for; the brand ends every title.
  seo: {
    umrah: { title: "Umrah Packages from Addis Ababa, Ethiopia | Jebel Bright Travel", description: "Book your Umrah from Addis Ababa: visa, flights, hotels near the Haram, transport and a guide, all arranged by Jebel Bright Travel Agency. Ask for your dates." },
    hajj: { title: "Hajj Registration and Packages from Ethiopia | Jebel Bright Travel", description: "Register your interest in Hajj early. Jebel Bright Travel Agency in Addis Ababa guides you through every stage once the season opens." },
    flights: { title: "Flight Tickets from Addis Ababa: Jeddah, Madinah, Dubai | Jebel Bright", description: "Domestic and international flight tickets from Addis Ababa to Jeddah, Madinah, Dubai and more, booked with Jebel Bright Travel Agency." },
    visas: { title: "Umrah Visa and Dubai Visa from Ethiopia | Jebel Bright Travel", description: "We prepare your Umrah visa and Dubai visit visa: your documents checked and every step explained, by one team in Addis Ababa." },
    hotels: { title: "Hotels in Makkah, Madinah and Dubai, Airport Transfers | Jebel Bright", description: "Hotel rooms in Makkah, Madinah, Dubai and Addis Ababa, plus airport transfers and cars with a driver, arranged by Jebel Bright Travel Agency." },
    tours: { title: "Guided Tours in Ethiopia from Addis Ababa | Jebel Bright Travel", description: "Explore Ethiopia the halal way: 14 journeys from Wenchi Crater Lake and the Bale Mountains to Harar, the Danakil Depression and Awash, planned in Addis Ababa. Ask for your dates." },
    gallery: { title: "Photos of Our Umrah, Hajj and Ethiopia Tours | Jebel Bright Travel", description: "Real moments from Umrah, Hajj and tours with Jebel Bright Travel Agency, shared by our team and our travelers." },
    about: { title: "About Jebel Bright Travel Agency, Addis Ababa", description: "Meet the team behind Jebel Bright Travel Agency in Addis Ababa: a modern travel company serving travelers abroad and across Ethiopia." },
    faq: { title: "Umrah, Hajj, Visa and Flight Questions Answered | Jebel Bright Travel", description: "Answers to common questions about Umrah, Hajj, visas, flights, hotels and transport from Addis Ababa." },
    contact: { title: "Contact and Visit Our Office in Addis Ababa | Jebel Bright Travel", description: "Call, chat on WhatsApp or Telegram, or visit our office in Jemo 1, Addis Ababa. We answer 24/7." },
    request: { title: "Request Umrah, Hajj, Flight or Visa Details | Jebel Bright Travel", description: "Share a few details about your trip and our team in Addis Ababa will contact you, usually within 30 minutes (8:00-20:00)." },
  },
  // The team section of the About page: the photos of the whole team sliding sideways, and a short line under them.
  team: {
    eyebrow: "Our team",
    title: "The people *behind your journey*.",
    text: "Meet the whole Jebel Bright team: the guides who travel with you and the staff at our Addis Ababa desk who prepare every step. One team, from your first call to your safe return home.",
    alt: "Members of the Jebel Bright team",
  },
  // The Addis Ababa office section of the home page: three photos sliding sideways, and a short line under them.
  office: {
    eyebrow: "Addis Ababa office",
    title: "A real desk *you can visit*.",
    text: "Walk into our reception for quotes, orientation, and clear next steps — the same team that coordinates your Makkah and Madinah journey.",
    // [0] describes the reception desk photo, [1] every photo of the team
    alts: ["Our reception desk in Addis Ababa with the Ethiopian and Jebel Bright flags", "The Jebel Bright team in front of the agency sign"],
  },
  announcements: {
    eyebrow: "News and announcements",
    title: "Announcements *from our office*",
    subtitle: "New rounds, orientation calls and offers for all our services. Tap a poster to see it in full.",
    cta: "Register interest",
    more: "See all services",
    open: "View: {title}",
    items: {
      umrahDec: "Special Umrah package: 3 days in Madinah, 7 days in Makkah. December 2–12",
      umrahOct: "Special Umrah package: 3 days in Madinah, 7 days in Makkah. October 14–24",
      umrahAug: "Special summer Umrah package: 3 days in Madinah, 7 days in Makkah. August 12–22",
      family: "Special family Umrah package: 3 days in Madinah, 7 days in Makkah. June 25 – July 5",
    },
  },
  videos: {
    eyebrow: "Watch before you travel",
    title: "See our *trips*",
    subtitle: "Real moments from our Umrah and Hajj groups. Watch, then plan your own journey.",
    play: "Play video: {title}",
    close: "Close video",
    cta: "I want a trip like this",
    dataNote: "The first video starts quietly when you reach it. Other videos load only when you tap them, to save your mobile data.",
    pause: "Pause video",
    resume: "Resume video",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    openOn: "Open on {platform}",
    playerProblem: "This video could not be played here.",
    sampleNotice: "The agency's own trip video will play here.",
    categories: { umrah: "Umrah", hajj: "Hajj", tours: "Tours", story: "Traveler story" },
    items: {
      umrahGroup: "Our Umrah group in Makkah",
      madinah: "Arriving in Madinah",
      hajj: "Hajj: our pilgrims' journey",
      harar: "A day in Harar",
      family: "A family's first Umrah",
    },
  },
  departures: {
    eyebrow: "Umrah",
    title: "Next Umrah *departures*",
    subtitle: "Every departure has limited seats. Send a request and we contact you with the details.",
    departs: "Departs",
    seatsLeft: "{n} seats left",
    fewSeats: "Only {n} seats left",
    full: "Full",
    hotelDistance: "Makkah hotel {n} m from the Haram",
    includes: "Included",
    include: { visa: "Visa", flights: "Flights", hotels: "Hotels", transport: "Transport", guide: "Guide" },
    cta: "Request details",
    all: "See all Umrah packages",
  },
  why: {
    title: "Why travel with *Jebel Bright*",
    items: {
      licensed: { title: "Licensed and trusted", text: "A registered travel agency with a real office in Addis Ababa." },
      support: { title: "Support 24/7", text: "Before, during and after your trip, someone always answers." },
      halal: { title: "Halal at every step", text: "Every trip respects Islamic practice, from hotels to meals." },
      personal: { title: "Clear and personal", text: "One person follows your booking and explains every step." },
    },
  },
  how: {
    title: "How it *works*",
    subtitle: "Four simple steps. No account needed.",
    steps: {
      choose: { title: "Choose and request", text: "Pick a package or tell us what you need." },
      call: { title: "We contact you with the details", text: "Usually within 30 minutes, from 8:00 to 20:00." },
      pay: { title: "Accept and pay", text: "Pay a deposit by bank transfer, mobile money or at our office." },
      prepare: { title: "We prepare everything", text: "Visa, tickets and hotels. You get updates by SMS." },
    },
  },
  about: {
    eyebrow: "About Jebel Bright",
    title: "Halal journeys, *planned with care*",
    text: "Jebel Bright Travel Agency is a modern travel company in Addis Ababa. We plan Umrah, Hajj, flights, visas, hotels and tours for travelers going abroad and across Ethiopia, with quality, trust and Islamic values at every step.",
    mission: "Our mission: high-quality halal travel that brings value and happiness to every customer and makes every trip meaningful and comfortable.",
    cta: "More about us",
    visit: "Visit our office",
    flagAlt: "The Jebel Bright flag and mug on a chair in the courtyard of the Prophet's Mosque in Madinah",
  },
  // Tours inside Ethiopia: the home section, the Tours page and each package's page (the packages themselves are in the database).
  tours: {
    eyebrow: "Discover Ethiopia",
    title: "Explore Ethiopia, *the Halal Way.*",
    subtitle: "Discover the beauty of Ethiopia through thoughtfully curated journeys across breathtaking landscapes, rich cultural heritage, historic destinations and unforgettable natural experiences.",
    homeTitle: "Discover *Ethiopia* with us",
    homeSubtitle: "Day trips and longer journeys, from crater lakes and wildlife to the walled city of Harar.",
    count: "{n} journeys",
    range: "From day trips to {n}-day expeditions",
    listTitle: "Tour packages",
    scopeLabel: "Where to",
    domestic: "Domestic",
    international: "International",
    filterLabel: "Filter by type",
    all: "All",
    themes: {
      nature: "Nature & adventure",
      wildlife: "Wildlife & safari",
      culture: "Culture & heritage",
      relax: "Relax & scenic",
    },
    view: "View details",
    book: "Book now",
    fullDay: "Full day",
    daysOneNight: "{d} days / 1 night",
    daysNights: "{d} days / {n} nights",
    rated: "Rated {r} out of 5",
    noPhoto: "Photo coming soon",
    more: "More places we visit",
    andMore: "and more",
    viewAll: "View all journeys",
    custom: {
      title: "Somewhere else in mind?",
      text: "Tell us the places and dates, and we plan the route with you.",
      cta: "Plan a custom trip",
    },
    halal: {
      title: "Travel *the halal way*",
      items: [
        {
          title: "Prayer and meals, planned with you",
          text: "Tell us your needs when you ask. We confirm what each trip can arrange before you book.",
        },
        {
          title: "Families and groups",
          text: "Tell us who is travelling: a family weekend, friends, a school or a mosque group.",
        },
        {
          title: "Help from our team",
          text: "Our team in Addis Ababa answers 24/7, before and during your trip.",
        },
      ],
    },
    intl: {
      title: "Journeys *beyond Ethiopia*",
      subtitle: "Pilgrimage, visas, flights and stays abroad, arranged by the same team.",
      open: "Explore",
      ask: "Ask about another destination",
      askDetails: "A trip outside Ethiopia",
    },
    detail: {
      experience: "The experience",
      includes: "Experience includes",
      why: "Why choose this trip?",
      plan: "Plan this trip",
      planText: "Tell us your dates, who is travelling and any prayer or meal needs. We contact you with the details. No payment now.",
      whatsapp: "Ask on WhatsApp",
      message: "Hello Jebel Bright, I would like to ask about this trip: {trip}",
      call: "Call us",
      location: "Location",
      duration: "Duration",
      type: "Type of trip",
      rating: "Rating",
      prayerTitle: "Prayer and meals",
      prayerText: "Tell us your needs and we confirm what this trip can arrange before you book.",
      credit: "Photo: {credit}",
      related: "More journeys",
      all: "All journeys",
    },
  },
  testimonials: {
    title: "What our *travelers* say",
    eyebrow: "Traveler stories",
    subtitle: "Pilgrims and travelers tell their journey in their own words.",
    watch: "Play story: {name}",
    items: {
      one: { quote: "Everything was organised from the visa to the hotel. My mother performed Umrah in peace.", name: "Traveler name", detail: "Addis Ababa · Umrah" },
      two: { quote: "They called me back the same day and explained every step. I felt cared for.", name: "Traveler name", detail: "Adama · Flight ticket" },
      three: { quote: "Our group leader was with us all the time. We will travel with them again.", name: "Traveler name", detail: "Jimma · Umrah" },
    },
  },
  faq: {
    title: "Questions people *ask*",
    all: "See all questions",
    items: {
      price: { q: "Why are prices not shown on the website?", a: "Prices change with dates, hotels and flights. Send a request and we call you with the exact price for your trip, usually within 30 minutes." },
      documents: { q: "What documents do I need for Umrah?", a: "A passport valid for at least 6 months after your return, a recent photo with a white background, and a meningitis vaccination certificate. We check everything with you." },
      pay: { q: "How do I pay?", a: "After you accept the price, pay a deposit by bank transfer, mobile money or at our office, then send us the receipt. We confirm by SMS." },
      family: { q: "Can I book for my parents or family?", a: "Yes. Use your phone number as the contact and add each traveler. Many of our pilgrims are booked by their children." },
      support: { q: "Will you help me during the trip?", a: "Yes. Our team answers 24/7, and Umrah and Hajj groups travel with a guide." },
    },
  },
  contact: {
    title: "Talk to *us*",
    subtitle: "Call, chat or visit our office. We answer 24/7.",
    phone: "Phone",
    chatTitle: "Chat",
    chatText: "Send us a message on Telegram or WhatsApp.",
    office: "Office",
    openMap: "Open in Google Maps",
    mapHint: "Tap the map to zoom and move around",
    email: "Email",
  },
  footer: {
    tagline: "Travel with faith. Explore with purpose.",
    licensed: "Licensed travel agency",
    services: "Services",
    company: "Company",
    help: "Help",
    faq: "FAQ",
    terms: "Terms",
    privacy: "Privacy",
    refunds: "Refund policy",
    languages: "Languages",
    rights: "© Jebel Bright Travel Agency. All rights reserved.",
  },
  // GX-BEGIN: the extra content of every tab (extras) and the gallery texts (galleryPage)
  "extras": {
    "onThisPage": "On this page",
    "umrah": {
      "levels": {
        "title": "Choose your *level*",
        "subtitle": "The same care in every package. The difference is the hotel and the season.",
        "items": [
          {
            "title": "Economy",
            "text": "Good value. Comfortable hotels a short walk or ride from the Haram."
          },
          {
            "title": "Standard",
            "text": "Our most popular package. Hotels close to the Haram, with a guide for the group."
          },
          {
            "title": "Ramadan Umrah",
            "text": "The blessed month, with the closest hotels. Seats go fast, so ask early."
          }
        ]
      },
      "rituals": {
        "title": "The Umrah, *step by step*",
        "subtitle": "What you will do, in order. Your guide is with you at every step.",
        "items": [
          {
            "title": "Ihram",
            "text": "At the miqat you make the intention and put on the ihram. Say the talbiyah."
          },
          {
            "title": "Tawaf",
            "text": "Walk seven rounds around the Kaaba, then pray two rak'ahs."
          },
          {
            "title": "Sa'i",
            "text": "Walk seven times between Safa and Marwa."
          },
          {
            "title": "Cut the hair",
            "text": "Men shave or trim the hair; women trim a small part. Your Umrah is complete."
          },
          {
            "title": "Visit Madinah",
            "text": "Pray in the Prophet's Mosque and visit the Rawdah and the historic sites."
          }
        ]
      },
      "who": {
        "title": "Who can *travel*",
        "subtitle": "Families, groups and people travelling alone are all welcome.",
        "items": [
          {
            "title": "Families",
            "text": "Rooms for families, and places for children on request."
          },
          {
            "title": "Women",
            "text": "Women travel with family or in a women's group. We explain the current rules."
          },
          {
            "title": "Elderly travelers",
            "text": "A calmer pace, close hotels and wheelchair help on request."
          },
          {
            "title": "Groups and organisations",
            "text": "Mosques, companies and friends: one plan and one guide for everyone."
          }
        ]
      },
      "pack": {
        "title": "What to *pack*",
        "subtitle": "A short list to start with. Your guide sends the full list before you fly.",
        "items": [
          "Ihram clothes for men; modest, loose clothes for women",
          "Comfortable sandals or shoes for walking",
          "A small bag to carry to the Haram",
          "Unscented soap and toiletries",
          "Your own medicines, with a doctor's note",
          "Your passport and a printed copy",
          "A phone charger and a power bank",
          "A prayer mat and a small dua book"
        ]
      },
      "prepare": {
        "title": "Before you *travel*",
        "subtitle": "Four things to settle in the weeks before departure. We help with each one.",
        "items": [
          {
            "title": "Health",
            "text": "See your doctor, get the meningitis (ACWY) vaccination and pack your medicines with a doctor's note. Walking a little every day helps: you will walk a lot."
          },
          {
            "title": "Your visa",
            "text": "Send us your passport and photo. We prepare and submit the Umrah visa and tell you as soon as it is ready."
          },
          {
            "title": "Money and phone",
            "text": "Bring some Saudi riyals in cash and a bank card. A Saudi SIM card or roaming keeps you in touch with your group and family."
          },
          {
            "title": "Orientation meeting",
            "text": "Before departure we meet the group to go through the programme, the rites, what to pack and how to reach your guide."
          }
        ]
      },
      "help": {
        "title": "Help during your *trip*",
        "subtitle": "You are never on your own, from the airport in Addis Ababa to your return.",
        "items": [
          {
            "title": "Your guide, close by",
            "text": "Your group's guide stays with you and can be reached by phone and WhatsApp at any time."
          },
          {
            "title": "If you feel unwell",
            "text": "Tell your guide straight away. They help you reach a clinic or hospital and stay in touch with your family."
          },
          {
            "title": "If you get separated",
            "text": "Keep the hotel card and your guide's number with you. Stay where you are and call; we agree a meeting point for every visit."
          },
          {
            "title": "Our office answers 24/7",
            "text": "Your family in Ethiopia can call our office at any time for news or help."
          }
        ]
      },
      "faq": [
        {
          "q": "How long is a typical Umrah trip?",
          "a": "Most packages are 10 to 15 days, shared between Madinah and Makkah. Each departure shows its length."
        },
        {
          "q": "Can I choose my own dates?",
          "a": "Choose one of the listed departures. If you need other dates, tell us and we check."
        },
        {
          "q": "Do I need a vaccination?",
          "a": "A meningitis (ACWY) certificate is normally needed. We tell you the current rules before you travel."
        },
        {
          "q": "Can I add extra days or visits?",
          "a": "Yes. Ask us for extra days in Madinah or Makkah, or for ziyarah visits."
        }
      ]
    },
    "hajj": {
      "season": {
        "title": "The Hajj *journey*",
        "subtitle": "From the day you register to the day you come home.",
        "items": [
          {
            "title": "Register your interest",
            "text": "Send your details now, so you are on our list before the season opens."
          },
          {
            "title": "Official confirmation",
            "text": "We follow the official process and call you as soon as dates and places are confirmed."
          },
          {
            "title": "Documents and health",
            "text": "We check your passport, photo and vaccinations with you."
          },
          {
            "title": "Orientation",
            "text": "A meeting that explains the rites, the programme and what to pack."
          },
          {
            "title": "Travel with your group",
            "text": "Fly to Saudi Arabia with your group leader and guide."
          },
          {
            "title": "The rites and the return",
            "text": "The days of Hajj, the farewell and the journey home."
          }
        ]
      },
      "rituals": {
        "title": "The days of *Hajj*",
        "subtitle": "A short guide to the main steps. Your guide explains each one.",
        "items": [
          {
            "title": "8 Dhul Hijjah: Mina",
            "text": "Pilgrims enter ihram and go to Mina for prayer and rest."
          },
          {
            "title": "9 Dhul Hijjah: Arafat",
            "text": "The most important day. Stand at Arafat in prayer and dua until sunset."
          },
          {
            "title": "The night at Muzdalifah",
            "text": "Travel to Muzdalifah, pray, rest and collect the pebbles."
          },
          {
            "title": "10 Dhul Hijjah: Eid",
            "text": "Stone Jamarat al-Aqaba, offer the sacrifice, cut the hair, then tawaf and sa'i."
          },
          {
            "title": "11 to 13: Mina",
            "text": "Stone the three jamarat each day and stay in Mina."
          },
          {
            "title": "Farewell tawaf",
            "text": "Before you leave Makkah, perform the farewell tawaf."
          }
        ]
      },
      "who": {
        "title": "Before you *register*",
        "subtitle": "What is usually needed. We confirm the exact rules when the season opens.",
        "items": [
          {
            "title": "Health and ability",
            "text": "You should be well enough for a demanding journey. Tell us about any condition."
          },
          {
            "title": "Passport",
            "text": "Valid for at least 6 months after your return."
          },
          {
            "title": "Vaccinations",
            "text": "The required vaccinations follow the Saudi health rules. We tell you which ones."
          },
          {
            "title": "Women travelling",
            "text": "Rules for women, mahram and age limits are set by the authorities. We explain the current rule."
          },
          {
            "title": "Official places",
            "text": "Places are limited and organised through official channels. We tell you the current process."
          }
        ]
      },
      "pack": {
        "title": "Hajj *packing list*",
        "subtitle": "Light and simple is best.",
        "items": [
          "Two sets of ihram for men; simple, modest clothes for women",
          "Comfortable sandals",
          "Unscented toiletries",
          "A small backpack",
          "Medicines and a doctor's note",
          "A light umbrella or a hat for the sun",
          "A phone, a charger and a power bank"
        ]
      },
      "faq": [
        {
          "q": "What is the difference between Hajj and Umrah?",
          "a": "Hajj takes place once a year, on fixed days. Umrah can be performed at any time of the year."
        },
        {
          "q": "Can I register several people?",
          "a": "Yes. Tell us who is travelling and we register everyone together."
        },
        {
          "q": "Will there be a guide?",
          "a": "Yes. Groups travel with an experienced leader who explains the rites."
        },
        {
          "q": "Can I register someone else?",
          "a": "Yes. Use your phone number as the contact and add their details."
        }
      ]
    },
    "flights": {
      "routes": {
        "title": "Where we *fly*",
        "subtitle": "Tickets to the places our travelers go most.",
        "items": [
          {
            "title": "Saudi Arabia",
            "text": "Jeddah and Madinah for Umrah and Hajj, and other Saudi cities."
          },
          {
            "title": "The Gulf",
            "text": "Dubai, Abu Dhabi and other Gulf cities, for visits and work."
          },
          {
            "title": "Africa and the Middle East",
            "text": "Nairobi, Cairo, Istanbul and more."
          },
          {
            "title": "Europe and North America",
            "text": "For families and students travelling abroad or coming home."
          },
          {
            "title": "Inside Ethiopia",
            "text": "Domestic flights from Addis Ababa to the main cities."
          }
        ]
      },
      "services": {
        "title": "More than a *ticket*",
        "subtitle": "What we also take care of.",
        "items": [
          {
            "title": "Group fares",
            "text": "Families, mosques and companies: one booking and one price."
          },
          {
            "title": "Changes and reminders",
            "text": "We help with date changes and remind you before you fly."
          },
          {
            "title": "Special assistance",
            "text": "Wheelchair, elderly and child assistance can be requested."
          },
          {
            "title": "Flight plus visa or hotel",
            "text": "Put your ticket, visa, hotel and transfer in one request."
          }
        ]
      },
      "tips": {
        "title": "Before you *book*",
        "subtitle": "Small checks that save time and money.",
        "items": [
          "Write every name exactly as in the passport",
          "Check that your passport is valid for 6 months or more",
          "Check the visa rules of the country you are going to",
          "Ask about the baggage allowance and the fare rules",
          "Keep your e-ticket and a passport copy on your phone",
          "Arrive at the airport early, especially in busy seasons"
        ]
      },
      "faq": [
        {
          "q": "Can you find the best fare?",
          "a": "We compare the available fares and tell you the options with the price."
        },
        {
          "q": "Can you book flights for Umrah without a package?",
          "a": "Yes. Send the dates and the number of travelers."
        },
        {
          "q": "What if the airline changes my flight?",
          "a": "Tell us. We contact the airline and help you with the new time."
        }
      ]
    },
    "visas": {
      "types": {
        "title": "Visas we *handle*",
        "subtitle": "The visas most of our customers ask for.",
        "items": [
          {
            "title": "Umrah visa",
            "text": "For travelers with their own flights and hotels, or as part of our package."
          },
          {
            "title": "Dubai visit visa, 30 days",
            "text": "For short visits, family and business."
          },
          {
            "title": "Dubai visit visa, 60 days",
            "text": "For longer visits."
          },
          {
            "title": "Another visa?",
            "text": "Ask us. If we handle it, we tell you the documents and the time."
          }
        ]
      },
      "tips": {
        "title": "Avoid *delays*",
        "subtitle": "Most delays come from missing or unclear documents.",
        "items": [
          "Send clear, full-colour scans of the passport page",
          "Make sure names and dates match on every document",
          "Use a recent photo with a white background",
          "Apply early, before you buy non-refundable tickets",
          "Keep your phone on: we call if something is missing",
          "Send all travelers' details in one request"
        ]
      },
      "faq": [
        {
          "q": "Can I check the status of my visa?",
          "a": "Yes. Use your reference number on the tracking page, or call us."
        },
        {
          "q": "What if my visa is refused?",
          "a": "We tell you the reason as soon as we know it, and the options you have."
        },
        {
          "q": "Do children need a visa?",
          "a": "Yes, every traveler needs one. Send each child's passport and photo."
        }
      ]
    },
    "hotels": {
      "tiers": {
        "title": "Choose your *stay*",
        "subtitle": "In Makkah and Madinah, the distance to the holy mosques matters most.",
        "items": [
          {
            "title": "Closest to the Haram",
            "text": "A very short walk to the mosque. Ideal for elderly travelers and families."
          },
          {
            "title": "Comfortable and near",
            "text": "A short walk or a short ride, with good value."
          },
          {
            "title": "Budget friendly",
            "text": "Simple, clean rooms for travelers who want to save."
          }
        ]
      },
      "rooms": {
        "title": "Room *types*",
        "subtitle": "Choose the room that suits your group.",
        "items": [
          {
            "title": "Single",
            "text": "One traveler, on request."
          },
          {
            "title": "Double",
            "text": "Two travelers."
          },
          {
            "title": "Triple",
            "text": "Three travelers."
          },
          {
            "title": "Quad",
            "text": "Four travelers, the most economical."
          }
        ]
      },
      "transport": {
        "title": "Transport for *every step*",
        "subtitle": "We arrange the ride, you enjoy the trip.",
        "items": [
          {
            "title": "Airport transfers",
            "text": "We meet you and take you to your hotel in Addis Ababa, Jeddah, Madinah or Dubai."
          },
          {
            "title": "Between Makkah and Madinah",
            "text": "A comfortable transfer between the two cities, by bus or train depending on the package."
          },
          {
            "title": "Ziyarah visits",
            "text": "Guided visits to the holy sites in Makkah and Madinah."
          },
          {
            "title": "Car with a driver",
            "text": "For the city, for meetings or for a day trip."
          },
          {
            "title": "Group buses",
            "text": "Vans and buses for families, weddings, schools and companies."
          }
        ]
      },
      "faq": [
        {
          "q": "Can you arrange a hotel for my family in Addis Ababa?",
          "a": "Yes. Send the dates and the number of guests."
        },
        {
          "q": "Is the food halal?",
          "a": "In Makkah and Madinah, yes. We confirm the meals included in each package."
        },
        {
          "q": "Can I stay longer than the package?",
          "a": "Yes. Ask us for extra nights."
        }
      ]
    },
    "tours": {
      "season": {
        "title": "Best *time to go*",
        "subtitle": "Ethiopia is a good trip in every season.",
        "items": [
          {
            "title": "October to March",
            "text": "Dry and sunny. The best time for most tours."
          },
          {
            "title": "June to September",
            "text": "The green season: lush landscapes and fewer visitors."
          },
          {
            "title": "Holidays",
            "text": "Eid and school holidays are busy. Book early."
          }
        ]
      },
      "faq": [
        {
          "q": "Are the tours halal-friendly?",
          "a": "Yes. We plan halal meals and prayer times into every trip."
        },
        {
          "q": "Can I make my own route?",
          "a": "Yes. Tell us the places and the dates, and we plan it."
        },
        {
          "q": "Are the tours safe?",
          "a": "We follow official travel advice and work with trusted local guides."
        },
        {
          "q": "Can I book from abroad?",
          "a": "Yes. Send a request with your phone number and we call you, wherever you are."
        }
      ]
    },
    "about": {
      "values": {
        "title": "What we *stand for*",
        "subtitle": "Four values behind every trip.",
        "items": [
          {
            "title": "Trust",
            "text": "A registered agency with a real office. You always know who you are dealing with."
          },
          {
            "title": "Care",
            "text": "One person follows your booking and answers your questions."
          },
          {
            "title": "Halal practice",
            "text": "Hotels, meals and the programme respect Islamic values."
          },
          {
            "title": "Clarity",
            "text": "One clear price, explained before you pay."
          }
        ]
      },
      "promises": {
        "title": "Our *promises*",
        "subtitle": "What you can expect from us on every trip.",
        "items": [
          "We call you back within 30 minutes (8:00–20:00)",
          "We explain the price before you pay",
          "We confirm your payment by SMS",
          "We tell you what is missing in your documents",
          "We stay reachable during your trip, 24/7",
          "We listen to your feedback when you return"
        ]
      }
    },
    "contact": {
      "hours": {
        "title": "Opening and answering times",
        "text": "We call you back within 30 minutes, between 8:00 and 20:00, every day. For urgent help, call or message us at any time, 24/7."
      },
      "departments": {
        "title": "Who to *talk to*",
        "subtitle": "Tell us what you need and the right person calls you.",
        "items": [
          {
            "title": "Umrah and Hajj",
            "text": "Packages, dates, groups and pre-registration."
          },
          {
            "title": "Flights",
            "text": "Fares, changes and tickets."
          },
          {
            "title": "Visas",
            "text": "Documents, status and questions."
          },
          {
            "title": "Hotels and transport",
            "text": "Rooms, transfers and cars."
          },
          {
            "title": "Tours in Ethiopia",
            "text": "Routes, dates and groups."
          },
          {
            "title": "Payments and receipts",
            "text": "Questions about a payment or a receipt."
          }
        ]
      },
      "visit": {
        "title": "Visit our *office*",
        "subtitle": "Come and talk in person.",
        "items": [
          {
            "title": "Find us",
            "text": "Kelela Building, Jemo 1, 4th floor, office 4. Open the map for directions."
          },
          {
            "title": "Bring",
            "text": "Your passport and, if you have them, your dates and travel ideas."
          },
          {
            "title": "Ask anything",
            "text": "We explain the options and the price, with no obligation."
          }
        ]
      },
      "emergency": {
        "title": "Urgent, during a trip",
        "text": "If you are travelling and need help, call or message us on any of our numbers, day or night."
      }
    }
  },
  "galleryPage": {
    "eyebrow": "Gallery",
    "title": "Moments from *our journeys*",
    "subtitle": "Umrah, Hajj, tours and life at Jebel Bright, shared by our team and our travelers.",
    "filters": "Filter photos",
    "all": "All",
    "count": "{n} photos",
    "cats": {
      "umrah": "Umrah",
      "hajj": "Hajj",
      "tours": "Tours in Ethiopia",
      "hotels": "Hotels",
      "travelers": "Our travelers",
      "team": "Our team"
    },
    "featuredTitle": "Featured *moments*",
    "featuredSubtitle": "A few of our favourite shots.",
    "allTitle": "All *photos*",
    "allSubtitle": "Tap a photo to see it larger.",
    "open": "Open photo: {title}",
    "close": "Close photo",
    "prev": "Previous photo",
    "next": "Next photo",
    "position": "Photo {n} of {m}",
    "sampleNote": "Preview photos. Our team adds the agency's own photos from the Staff Portal.",
    "ctaTitle": "Want to be in the next photo?",
    "ctaText": "Tell us where you want to go. We contact you with the details.",
    "ask": "Plan a trip like this",
    "empty": "No photos here yet.",
    "fullscreen": "Full screen",
    "exitFullscreen": "Exit full screen",
    "browseTitle": "Browse by *album*",
    "browseSubtitle": "Pick an album to see its photos.",
    "thumbs": "Photo list",
    "lens": {
      "heading": "Gallery",
      "searchLabel": "Search photos",
      "searchPlaceholder": "Search photos, places or albums...",
      "filterButton": "Filters",
      "filterCount": "Filters ({n})",
      "clear": "Clear",
      "albums": "Albums",
      "featuredOnly": "Featured only",
      "sort": "Sort",
      "sortDefault": "Default order",
      "sortFeatured": "Featured first",
      "sortRandom": "Random",
      "view": "View",
      "tabAll": "All",
      "tabFeatured": "Featured",
      "shuffle": "Shuffle",
      "loop": "Loop",
      "lens": "Lens",
      "zoomIn": "Zoom in",
      "zoomOut": "Zoom out",
      "zoomReset": "Reset zoom to 100%",
      "expand": "Expand gallery",
      "collapse": "Close expanded gallery",
      "canvasLabel": "Photo canvas. Drag to explore, scroll or pinch to zoom. Arrow keys move, plus and minus zoom, Enter opens the photo in the middle.",
      "hint": "Drag to explore · scroll or pinch to zoom",
      "noMatch": "No photos match. Try other words or clear the filters."
    },
    "preview": {
      "eyebrow": "Gallery",
      "title": "Moments from *our trips*",
      "subtitle": "Real places and real travelers.",
      "cta": "See the full gallery"
    },
    "items": {
      "umrahMakkah": "The Clock Tower in Makkah",
      "hajjHaram": "Minarets of the Haram",
      "madinahMosque": "The Prophet's Mosque in Madinah",
      "minarets": "Minarets against the sky",
      "hotelsMakkah": "Hotels beside the Haram, Makkah",
      "pilgrim": "A pilgrim, ready for Umrah",
      "flagMadinah": "Our flag in Madinah",
      "bale": "The Bale Mountains",
      "harar": "Harar, the walled city",
      "sofOmar": "The Sof Omar Caves"
    }
  },
  // GX-END
  notFound: {
    title: "This page is not ready yet",
    text: "It may have moved, or we are still preparing it. Call or chat with us and we will help you right away.",
    home: "Back to the home page",
  },
};

export type Dictionary = typeof en;
