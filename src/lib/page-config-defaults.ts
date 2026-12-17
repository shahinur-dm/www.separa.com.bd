export interface DefaultPageSeed {
  pageKey: string;
  routePath: string;
  title: { en: string; bn: string };
  heading: { en: string; bn: string };
  subtitle: { en: string; bn: string };
  description: { en: string; bn: string };
  hero: {
    desktopImage: string;
    mobileImage: string;
    focalPosition: "center" | "top" | "bottom" | "left" | "right";
    overlayColor: string;
    overlayOpacity: number;
    badgeText: { en: string; bn: string };
    heading: { en: string; bn: string };
    description: { en: string; bn: string };
    primaryCtaLabel: { en: string; bn: string };
    primaryCtaUrl: string;
    secondaryCtaLabel: { en: string; bn: string };
    secondaryCtaUrl: string;
  };
  searchConfig: {
    enabled: boolean;
    serviceKey: "hajj" | "umrah" | "visa" | "air-tickets" | "tours" | "medical";
    searchButtonLabel: { en: string; bn: string };
    supportedFilters: string[];
    defaultFilters: Record<string, string>;
    fieldLabels: Record<string, { en: string; bn: string }>;
    fieldPlaceholders: Record<string, { en: string; bn: string }>;
  };
  sections: Array<{
    sectionKey: string;
    heading: { en: string; bn: string };
    subtitle: { en: string; bn: string };
    bodyHtml: { en: string; bn: string };
    imageUrl: string;
    imageCaption: { en: string; bn: string };
    imageAlt: { en: string; bn: string };
    backgroundImageUrl: string;
    displayOrder: number;
    isVisible: boolean;
    ctaLabel: { en: string; bn: string };
    ctaUrl: string;
  }>;
  seo: {
    metaTitle: { en: string; bn: string };
    metaDescription: { en: string; bn: string };
    canonicalPath: string;
    ogImage: string;
    ogAlt: { en: string; bn: string };
  };
}

export const DEFAULT_PAGE_CONFIGS: DefaultPageSeed[] = [
  {
    pageKey: "home",
    routePath: "/",
    title: { en: "Homepage", bn: "হোম পেজ" },
    heading: { en: "Your Sacred & Global Journey Starts Here", bn: "আপনার পবিত্র ও আন্তর্জাতিক যাত্রা শুরু হোক এখান থেকেই" },
    subtitle: { en: "Shukran Air International & SEPARA Overseas", bn: "শুকরান এয়ার ইন্টারন্যাশনাল ও সিপারা ওভারসিজ" },
    description: {
      en: "Trusted Hajj 2028, Umrah packages, Expat & Umrah Special Air Fares, Overseas Recruitment, Visa Verification & Medical Support.",
      bn: "বিশ্বস্ত হজ ২০২৮, ওমরাহ প্যাকেজ, প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট, বৈদেশিক কর্মসংস্থান, ভিসা যাচাই ও মেডিকেল সাপোর্ট।",
    },
    hero: {
      desktopImage: "/images/demo/hero-hajj.webp",
      mobileImage: "/images/demo/hero-hajj.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.54,
      badgeText: { en: "SHUKRAN AIR INTERNATIONAL & SEPARA OVERSEAS", bn: "শুকরান এয়ার ইন্টারন্যাশনাল ও সিপারা ওভারসিজ" },
      heading: { en: "Trusted Hajj, Umrah, Air Tickets & Overseas Recruitment", bn: "বিশ্বস্ত হজ, ওমরাহ, এয়ার টিকেট ও বৈদেশিক কর্মসংস্থান" },
      description: {
        en: "Explore packages, search overseas opportunities, and connect with our Purana Paltan desk.",
        bn: "প্যাকেজ খুঁজুন, বিদেশে চাকরির তথ্য দেখুন এবং আমাদের পুরানা পল্টন অফিসের সাথে যোগাযোগ করুন।",
      },
      primaryCtaLabel: { en: "Explore Packages", bn: "প্যাকেজ দেখুন" },
      primaryCtaUrl: "/hajj",
      secondaryCtaLabel: { en: "WhatsApp Inquiry", bn: "হোয়াটসঅ্যাপ জিজ্ঞাসা" },
      secondaryCtaUrl: "whatsapp",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "hajj",
      searchButtonLabel: { en: "Search", bn: "খুঁজুন" },
      supportedFilters: ["year", "package", "duration", "priceRange"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "Shukran Air International & SEPARA Overseas | Home", bn: "শুকরান এয়ার ইন্টারন্যাশনাল ও সিপারা ওভারসিজ | হোম" },
      metaDescription: { en: "Hajj 2028, Umrah, Air Ticket Special Fares, Overseas Jobs, Visa Check & Medical Support.", bn: "হজ ২০২৮, ওমরাহ, স্পেশাল এয়ার টিকেট, বিদেশে চাকরি ও মেডিকেল সাপোর্ট।" },
      canonicalPath: "/",
      ogImage: "/images/demo/hero-hajj.webp",
      ogAlt: { en: "Masjid al-Haram Makkah", bn: "মসজিদুল হারাম মক্কা" },
    },
  },
  {
    pageKey: "hajj",
    routePath: "/hajj",
    title: { en: "Hajj Landing Page", bn: "হজ পেজ" },
    heading: { en: "Hajj 2028 Packages From Bangladesh", bn: "বাংলাদেশ থেকে হজ ২০২৮ প্যাকেজসমূহ" },
    subtitle: { en: "Guided by Experienced Muallim & Shariah Consultants", bn: "অভিজ্ঞ মুয়াল্লিম ও শরিয়াহ পরামর্শকের তত্ত্বাবধানে" },
    description: {
      en: "Complete pilgrimage planning with pre-registration support, transparent hotel distances from Haram, and Bengali meals.",
      bn: "প্রাক-নিবন্ধন, চূড়ান্ত নিবন্ধন, মক্কা-মদিনা হোটেলের দূরত্ব ও বাংলা খাবারসহ সম্পূর্ণ হজ সেবা।",
    },
    hero: {
      desktopImage: "/images/demo/hero-hajj.webp",
      mobileImage: "/images/demo/hero-hajj.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.55,
      badgeText: { en: "HAJJ 2028 SEASON", bn: "হজ ২০২৮ মৌসুম" },
      heading: { en: "Hajj 2028 Packages & Guided Registration", bn: "হজ ২০২৮ প্যাকেজ ও নিবন্ধন নির্দেশিকা" },
      description: {
        en: "Pre-registration, final registration, experienced Muallim guidance, Makkah & Madinah hotels, and 24/7 ground support.",
        bn: "ধাপে ধাপে প্রাক-নিবন্ধন ও চূড়ান্ত নিবন্ধন, অভিজ্ঞ মুয়াল্লিম, বাংলা খাবার এবং সার্বক্ষণিক সহায়তা।",
      },
      primaryCtaLabel: { en: "Hajj Pre-Registration", bn: "হজ প্রাক-নিবন্ধন" },
      primaryCtaUrl: "/hajj/register",
      secondaryCtaLabel: { en: "Customize Package", bn: "কাস্টমাইজ প্যাকেজ" },
      secondaryCtaUrl: "/hajj/customize",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "hajj",
      searchButtonLabel: { en: "Search Hajj", bn: "হজ খুঁজুন" },
      supportedFilters: ["year", "package", "duration", "priceRange"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "Hajj 2028 Packages & Registration | Shukran Air International", bn: "হজ ২০২৮ প্যাকেজ ও নিবন্ধন | শুকরান এয়ার ইন্টারন্যাশনাল" },
      metaDescription: { en: "Explore Hajj 2028 packages, 3-step registration process, and custom Hajj quotes.", bn: "হজ ২০২৮ প্যাকেজ, ৩ ধাপে নিবন্ধন ও কাস্টম কোটেশন।" },
      canonicalPath: "/hajj",
      ogImage: "/images/demo/hero-hajj.webp",
      ogAlt: { en: "Holy Kaaba and Masjid al-Haram", bn: "পবিত্র কাবা ও মসজিদুল হারাম" },
    },
  },
  {
    pageKey: "umrah",
    routePath: "/umrah",
    title: { en: "Umrah Landing Page", bn: "ওমরাহ পেজ" },
    heading: { en: "Best Umrah Packages From Bangladesh", bn: "বাংলাদেশ থেকে সেরা ওমরাহ প্যাকেজসমূহ" },
    subtitle: { en: "Scheduled 14-Day, Monthly & Family Umrah Plans", bn: "১৪ দিনের, মাসিক ও ফ্যামিলি ওমরাহ প্যাকেজ" },
    description: {
      en: "Saudi Airlines options, 700–800m Haram hotels, Bengali meals, Ziyarah city tour, Da'ee guide, and Shukran Umrah Gift Pack.",
      bn: "সৌদি এয়ারলাইন্স, হারাম থেকে ৭০০–৮০০ মিটার দূরত্বে হোটেল, বাংলা খাবার, জিয়ারাহ ট্যুর ও শুকরান গিফট প্যাক।",
    },
    hero: {
      desktopImage: "/images/demo/hero-umrah.webp",
      mobileImage: "/images/demo/hero-umrah.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.54,
      badgeText: { en: "GUIDED UMRAH JOURNEY", bn: "পরিচালিত ওমরাহ যাত্রা" },
      heading: { en: "Umrah Packages & Custom Umrah Planner", bn: "শান্তিপূর্ণ ও সুশৃঙ্খল ওমরাহ প্যাকেজ" },
      description: {
        en: "Select a scheduled 14-day or monthly group package, or build your own in 5 simple steps.",
        bn: "১৪ দিনের নির্ধারিত গ্রুপ প্যাকেজ বেছে নিন অথবা ৫ ধাপে নিজের মতো ওমরাহ প্ল্যান তৈরি করুন।",
      },
      primaryCtaLabel: { en: "Request Custom Umrah", bn: "কাস্টম ওমরাহ কোটেশন" },
      primaryCtaUrl: "/umrah/customize",
      secondaryCtaLabel: { en: "WhatsApp Inquiry", bn: "হোয়াটসঅ্যাপ জিজ্ঞাসা" },
      secondaryCtaUrl: "whatsapp",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "umrah",
      searchButtonLabel: { en: "Search Umrah", bn: "ওমরাহ খুঁজুন" },
      supportedFilters: ["month", "package", "duration", "distance", "priceRange"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "Umrah Packages & Custom Umrah Builder | Shukran Air International", bn: "ওমরাহ প্যাকেজ ও কাস্টম বিল্ডার" },
      metaDescription: { en: "14-day, monthly, and custom Umrah packages with Makkah & Madinah hotel distances.", bn: "১৪ দিনের ওমরাহ, মাসিক ও কাস্টম ওমরাহ প্যাকেজ।" },
      canonicalPath: "/umrah",
      ogImage: "/images/demo/hero-umrah.webp",
      ogAlt: { en: "Masjid an-Nabawi Madinah", bn: "মসজিদে নববী মদিনা" },
    },
  },
  {
    pageKey: "visa",
    routePath: "/visa",
    title: { en: "Visa Information & Overseas Jobs", bn: "ভিসা তথ্য ও বিদেশে চাকরি" },
    heading: { en: "Overseas Jobs, Visa Information & Verification Hub", bn: "বিদেশে চাকরি, ভিসা তথ্য ও যাচাই কেন্দ্র" },
    subtitle: { en: "SEPARA Overseas Recruitment (RL-2445)", bn: "সিপারা ওভারসিজ রিক্রুটমেন্ট (RL-2445)" },
    description: {
      en: "Country-wise employment for Kuwait, Maldives, Saudi Arabia, Italy, official visa check portals, help desk, and B2B employer demands.",
      bn: "কুয়েত, মালদ্বীপ, সৌদি আরব, ইতালিতে বৈদেশিক কর্মসংস্থান, অফিশিয়াল ভিসা যাচাই ও কর্পোরেট নিয়োগ।",
    },
    hero: {
      desktopImage: "/images/demo/hero-overseas.webp",
      mobileImage: "/images/demo/hero-overseas.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.56,
      badgeText: { en: "SEPARA OVERSEAS • RL-2445", bn: "সিপারা ওভারসিজ • RL-2445" },
      heading: { en: "Your Gateway to Verified Overseas Careers", bn: "বিশ্বস্ত বৈদেশিক কর্মসংস্থান ও ভিসা সেবা" },
      description: {
        en: "Select a destination country to explore live job vacancies, duty hours, salary, visa requirements, and official verification links.",
        bn: "দেশ নির্বাচন করে চাকরির পদ, বেতন, ডিউটি সময়, ভিসা তথ্য এবং অফিশিয়াল যাচাই পোর্টাল দেখুন।",
      },
      primaryCtaLabel: { en: "Visa Check Hub", bn: "ভিসা চেক হাব" },
      primaryCtaUrl: "/visa/verification",
      secondaryCtaLabel: { en: "Employer Demand", bn: "এমপ্লয়ার ডিমান্ড" },
      secondaryCtaUrl: "/visa/corporate-clients",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "visa",
      searchButtonLabel: { en: "Search Jobs", bn: "চাকরি খুঁজুন" },
      supportedFilters: ["country", "position", "visaCategory"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "Visa Information & Overseas Jobs | SEPARA Overseas", bn: "ভিসা তথ্য ও বিদেশে চাকরি | সিপারা ওভারসিজ" },
      metaDescription: { en: "Country-wise overseas recruitment for Kuwait, Maldives, Saudi Arabia, Italy, and official visa check hub.", bn: "কুয়েত, মালদ্বীপ, সৌদি আরব ও ইতালির চাকরি ও ভিসা যাচাই।" },
      canonicalPath: "/visa",
      ogImage: "/images/demo/hero-overseas.webp",
      ogAlt: { en: "International airport departure lounge", bn: "আন্তর্জাতিক বিমানবন্দর লাউঞ্জ" },
    },
  },
  {
    pageKey: "air-tickets",
    routePath: "/air-tickets",
    title: { en: "Air Ticket Special Fare", bn: "স্পেশাল এয়ার টিকেট" },
    heading: { en: "Expat Special Fare & Umrah Group Air Tickets", bn: "প্রবাসী স্পেশাল ফেয়ার ও ওমরাহ এয়ার টিকেট" },
    subtitle: { en: "DAC – JED / MED / RUH / DMM Scheduled Group Fares", bn: "ঢাকা থেকে জেদ্দা, মদিনা, রিয়াদ ও দাম্মাম" },
    description: {
      en: "Admin-maintained special work-visa and Umrah fares backed by official money receipts and airline PNR verification support.",
      bn: "অফিশিয়াল মানি রিসিট ও পিএনআর যাচাই সহায়তাসহ প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট।",
    },
    hero: {
      desktopImage: "/images/demo/hero-airticket.webp",
      mobileImage: "/images/demo/hero-airticket.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.56,
      badgeText: { en: "EXPAT & UMRAH SPECIAL AIR FARES", bn: "প্রবাসী ও ওমরাহ স্পেশাল ফেয়ার" },
      heading: { en: "Expat & Umrah Special Air Ticket Fares", bn: "প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট" },
      description: {
        en: "Discover fixed-date Saudi Airlines and carrier group fares with instant WhatsApp booking and safe transaction assurance.",
        bn: "নির্ধারিত তারিখের গ্রুপ এয়ার টিকেট খুঁজুন এবং হোয়াটসঅ্যাপের মাধ্যমে দ্রুত বুকিং করুন।",
      },
      primaryCtaLabel: { en: "Safe Transaction Guarantee", bn: "নিরাপদ লেনদেনের নিশ্চয়তা" },
      primaryCtaUrl: "/air-tickets#safe-transaction",
      secondaryCtaLabel: { en: "WhatsApp Book", bn: "হোয়াটসঅ্যাপ বুকিং" },
      secondaryCtaUrl: "whatsapp",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "air-tickets",
      searchButtonLabel: { en: "Search Fares", bn: "ফেয়ার খুঁজুন" },
      supportedFilters: ["origin", "destination", "departureDate", "returnDate", "airline", "category"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "Expat & Umrah Special Air Tickets | Shukran Air International", bn: "প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট" },
      metaDescription: { en: "Search DAC-JED/MED/RUH/DMM expat and Umrah special fares with instant WhatsApp booking.", bn: "প্রবাসী ও ওমরাহ স্পেশাল এয়ার টিকেট সময়সূচি।" },
      canonicalPath: "/air-tickets",
      ogImage: "/images/demo/hero-airticket.webp",
      ogAlt: { en: "Commercial passenger airplane takeoff", bn: "বাণিজ্যিক যাত্রীবাহী বিমান" },
    },
  },
  {
    pageKey: "tours",
    routePath: "/tours",
    title: { en: "Tour Packages", bn: "ট্যুর প্যাকেজ" },
    heading: { en: "Domestic & International Tour Packages", bn: "দেশীয় ও আন্তর্জাতিক ট্যুর প্যাকেজ" },
    subtitle: { en: "Cox's Bazar, Kuakata, Malaysia, Maldives & Singapore", bn: "কক্সবাজার, কুয়াকাটা, মালয়েশিয়া, মালদ্বীপ ও সিঙ্গাপুর" },
    description: {
      en: "Curated holiday packages with transparent hotel ratings, AC bus or air transport, sightseeing, and full day-by-day itineraries.",
      bn: "স্বচ্ছ হোটেল মান, এয়ার বা এসি বাস পরিবহন, সাইটসিইং ও দিনভিত্তিক ভ্রমণ সূচিসহ হলিডে প্যাকেজ।",
    },
    hero: {
      desktopImage: "/images/demo/hero-tours.webp",
      mobileImage: "/images/demo/hero-tours.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.5,
      badgeText: { en: "DOMESTIC & INTERNATIONAL HOLIDAYS", bn: "দেশীয় ও আন্তর্জাতিক হলিডে" },
      heading: { en: "Curated Domestic & International Tour Packages", bn: "দেশীয় ও আন্তর্জাতিক ভ্রমণ প্যাকেজ" },
      description: {
        en: "Explore Cox's Bazar, Kuakata, Kuala Lumpur, Maldives, and Singapore with reliable coordination from Dhaka.",
        bn: "কক্সবাজার, কুয়াকাটা, কুয়ালালামপুর, মালদ্বীপ ও সিঙ্গাপুর ভ্রমণের প্যাকেজ খুঁজুন।",
      },
      primaryCtaLabel: { en: "Domestic Tours", bn: "দেশীয় ট্যুর" },
      primaryCtaUrl: "/tours?category=domestic",
      secondaryCtaLabel: { en: "International Tours", bn: "আন্তর্জাতিক ট্যুর" },
      secondaryCtaUrl: "/tours?category=international",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "tours",
      searchButtonLabel: { en: "Search Tours", bn: "ট্যুর খুঁজুন" },
      supportedFilters: ["category", "destination", "duration"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "Domestic & International Tour Packages | Shukran Air International", bn: "দেশীয় ও আন্তর্জাতিক ট্যুর প্যাকেজ" },
      metaDescription: { en: "Book Cox's Bazar, Kuakata, Malaysia, Maldives, and Singapore tour packages.", bn: "কক্সবাজার, কুয়াকাটা, মালয়েশিয়া, মালদ্বীপ ও সিঙ্গাপুর ট্যুর।" },
      canonicalPath: "/tours",
      ogImage: "/images/demo/hero-tours.webp",
      ogAlt: { en: "Maldives island resort jetty", bn: "মালদ্বীপ রিসোর্ট" },
    },
  },
  {
    pageKey: "medical-support",
    routePath: "/medical-support",
    title: { en: "Medical Support", bn: "মেডিকেল সাপোর্ট" },
    heading: { en: "GAMCA Medical Support & Wafid Assistance", bn: "গামকা মেডিকেল সাপোর্ট ও ওয়াফিদ সহায়তা" },
    subtitle: { en: "Zero Harassment & Full Transparency for Expat Workers", bn: "বিদেশগামী কর্মীদের জন্য শূন্য হয়রানি ও সম্পূর্ণ স্বচ্ছতা" },
    description: {
      en: "Dedicated assistance for GAMCA medical tests, slip booking, fit card tracking, and direct Wafid status verification.",
      bn: "গামকা মেডিকেল টেস্ট, স্লিপ বুকিং, ফিট কার্ড সহায়তা এবং সরাসরি অফিশিয়াল ওয়াফিদ স্ট্যাটাস যাচাই।",
    },
    hero: {
      desktopImage: "/images/demo/hero-medical.webp",
      mobileImage: "/images/demo/hero-medical.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.56,
      badgeText: { en: "MEDICAL FOR EXPAT WORKERS", bn: "বিদেশগামী কর্মীদের মেডিকেল সহায়তা" },
      heading: { en: "GAMCA Medical Support & Wafid Verification", bn: "গামকা মেডিকেল সাপোর্ট ও ওয়াফিদ সহায়তা" },
      description: {
        en: "Transparent step-by-step guidance for GAMCA slips, diagnostic preparation, and official Wafid fit card verification.",
        bn: "কোনো হয়রানি ছাড়া গামকা স্লিপ, মেডিকেল টেস্ট প্রস্তুতি এবং অফিশিয়াল ওয়াফিদ ফিট কার্ড যাচাই।",
      },
      primaryCtaLabel: { en: "Book Medical via WhatsApp", bn: "হোয়াটসঅ্যাপে মেডিকেল বুক" },
      primaryCtaUrl: "whatsapp",
      secondaryCtaLabel: { en: "Verify on Wafid.com", bn: "Wafid.com-এ যাচাই" },
      secondaryCtaUrl: "https://wafid.com/",
    },
    searchConfig: {
      enabled: true,
      serviceKey: "medical",
      searchButtonLabel: { en: "Find Support", bn: "সেবা খুঁজুন" },
      supportedFilters: ["serviceType"],
      defaultFilters: {},
      fieldLabels: {},
      fieldPlaceholders: {},
    },
    sections: [],
    seo: {
      metaTitle: { en: "GAMCA Medical Support & Wafid Assistance | SEPARA Overseas", bn: "গামকা মেডিকেল সাপোর্ট | সিপারা ওভারসিজ" },
      metaDescription: { en: "GAMCA Medical, Test, Slip, and Fit Card support with official Wafid links.", bn: "গামকা মেডিকেল স্লিপ, টেস্ট ও ফিট কার্ড সহায়তা।" },
      canonicalPath: "/medical-support",
      ogImage: "/images/demo/hero-medical.webp",
      ogAlt: { en: "Modern diagnostic medical facility", bn: "আধুনিক মেডিকেল সেন্টার" },
    },
  },
  {
    pageKey: "hajj-register",
    routePath: "/hajj/register",
    title: { en: "Hajj Registration", bn: "হজ নিবন্ধন" },
    heading: { en: "Hajj 3-Step Registration & Encrypted NID/Passport Intake", bn: "৩ ধাপে হজ নিবন্ধন ও এনআইডি/পাসপোর্ট জমা" },
    subtitle: { en: "Pre-Registration, Final Registration & Post-Registration Training", bn: "প্রাক-নিবন্ধন, চূড়ান্ত নিবন্ধন ও প্রশিক্ষণ" },
    description: { en: "Secure encrypted document intake for Hajj registration assistance.", bn: "নিরাপদ এনক্রিপ্টেড ডকুমেন্ট জমা ও হজ নিবন্ধন সহায়তা।" },
    hero: {
      desktopImage: "/images/demo/hajj-hotel.webp",
      mobileImage: "/images/demo/hajj-hotel.webp",
      focalPosition: "center",
      overlayColor: "#062B5B",
      overlayOpacity: 0.6,
      badgeText: { en: "STEP 1, 2 & 3 HAJJ REGISTRATION", bn: "ধাপ ১, ২ ও ৩ হজ নিবন্ধন" },
      heading: { en: "Hajj Registration & Secure Document Intake", bn: "হজ নিবন্ধন ও সুরক্ষিত ডকুমেন্ট জমা" },
      description: { en: "Submit pre-registration or final registration forms with encrypted NID & passport uploads.", bn: "সম্মতিসহ এনক্রিপ্টেড এনআইডি ও পাসপোর্ট কপি জমা দিন।" },
      primaryCtaLabel: { en: "View Hajj Packages", bn: "হজ প্যাকেজ দেখুন" },
      primaryCtaUrl: "/hajj",
      secondaryCtaLabel: { en: "WhatsApp Support", bn: "হোয়াটসঅ্যাপ সহায়তা" },
      secondaryCtaUrl: "whatsapp",
    },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Hajj Registration | Shukran Air International", bn: "হজ নিবন্ধন" }, metaDescription: { en: "Hajj 3-step registration intake.", bn: "হজ নিবন্ধন আবেদন।" }, canonicalPath: "/hajj/register", ogImage: "/images/demo/hajj-hotel.webp", ogAlt: { en: "Makkah hotel", bn: "মক্কা হোটেল" } },
  },
  {
    pageKey: "hajj-history",
    routePath: "/hajj/history",
    title: { en: "Hajj History & Reviews", bn: "হজ ইতিহাস ও রিভিউ" },
    heading: { en: "Previous Hajj Groups & Pilgrim Reviews", bn: "পূর্ববর্তী হজ গ্রুপ ও হাজীদের মতামত" },
    subtitle: { en: "Photos, Testimonials & Video Highlights", bn: "ছবি, অভিজ্ঞতা ও ভিডিও" },
    description: { en: "Completed Hajj journeys and pilgrim experiences.", bn: "পূর্ববর্তী হজ যাত্রা ও সম্মানিত হাজীদের অভিজ্ঞতা।" },
    hero: { desktopImage: "/images/demo/gallery-sendoff.webp", mobileImage: "/images/demo/gallery-sendoff.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.58, badgeText: { en: "HAJJ HISTORY", bn: "হজ ইতিহাস" }, heading: { en: "Hajj History & Pilgrim Reviews", bn: "হজ ইতিহাস ও রিভিউ" }, description: { en: "Read pilgrim experiences and watch group send-offs.", bn: "হাজীদের অভিজ্ঞতা পড়ুন ও ভিডিও দেখুন।" }, primaryCtaLabel: { en: "Hajj Packages", bn: "হজ প্যাকেজ" }, primaryCtaUrl: "/hajj", secondaryCtaLabel: { en: "Photo Gallery", bn: "ফটো গ্যালারি" }, secondaryCtaUrl: "/company/gallery" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Hajj History & Reviews", bn: "হজ ইতিহাস ও রিভিউ" }, metaDescription: { en: "Hajj pilgrim feedback and history.", bn: "হজ ইতিহাস ও রিভিউ।" }, canonicalPath: "/hajj/history", ogImage: "/images/demo/gallery-sendoff.webp", ogAlt: { en: "Pilgrim departure", bn: "হাজী বিদায়" } },
  },
  {
    pageKey: "umrah-customize",
    routePath: "/umrah/customize",
    title: { en: "Custom Umrah Builder", bn: "কাস্টম ওমরাহ বিল্ডার" },
    heading: { en: "5-Step Custom Umrah Package Builder", bn: "৫ ধাপে কাস্টম ওমরাহ প্যাকেজ বিল্ডার" },
    subtitle: { en: "Tailored Hotels, Flights & Distance (0–800m)", bn: "পছন্দের হোটেল দূরত্ব (০–৮০০ মিটার) ও ফ্লাইট" },
    description: { en: "Design your family or individual Umrah package.", bn: "পরিবার বা একক ওমরাহ যাত্রার জন্য কাস্টম কোটেশন।" },
    hero: { desktopImage: "/images/demo/hajj-hotel.webp", mobileImage: "/images/demo/hajj-hotel.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.58, badgeText: { en: "CUSTOM UMRAH", bn: "কাস্টম ওমরাহ" }, heading: { en: "Custom Umrah Package Builder", bn: "কাস্টম ওমরাহ প্যাকেজ বিল্ডার" }, description: { en: "Select dates, travelers, hotel distance, and meals.", bn: "তারিখ, যাত্রী, হোটেলের দূরত্ব ও খাবার নির্বাচন করুন।" }, primaryCtaLabel: { en: "Umrah Packages", bn: "ওমরাহ প্যাকেজ" }, primaryCtaUrl: "/umrah", secondaryCtaLabel: { en: "WhatsApp", bn: "হোয়াটসঅ্যাপ" }, secondaryCtaUrl: "whatsapp" },
    searchConfig: { enabled: false, serviceKey: "umrah", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Custom Umrah Builder", bn: "কাস্টম ওমরাহ বিল্ডার" }, metaDescription: { en: "5-step Umrah quote builder.", bn: "৫ ধাপে ওমরাহ বিল্ডার।" }, canonicalPath: "/umrah/customize", ogImage: "/images/demo/hajj-hotel.webp", ogAlt: { en: "Makkah hotel suite", bn: "মক্কা হোটেল" } },
  },
  {
    pageKey: "visa-verification",
    routePath: "/visa/verification",
    title: { en: "Visa & Document Verification Hub", bn: "ভিসা ও ডকুমেন্ট যাচাই কেন্দ্র" },
    heading: { en: "Online Visa & Document Verification Directory", bn: "অনলাইন ভিসা ও ডকুমেন্ট যাচাই ডিরেক্টরি" },
    subtitle: { en: "Saudi Arabia, Malaysia, Maldives, Singapore, Kuwait & GAMCA/BMET/PCC/Tasheer", bn: "অফিশিয়াল সরকারি ও অনুমোদিত পোর্টালসমূহ" },
    description: { en: "Verify visas, GAMCA medical status, Police Clearance, BMET, and Tasheer safely on official portals.", bn: "সরাসরি সরকারি পোর্টালে ভিসা ও ডকুমেন্ট যাচাই করুন।" },
    hero: { desktopImage: "/images/demo/hero-overseas.webp", mobileImage: "/images/demo/hero-overseas.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.56, badgeText: { en: "OFFICIAL VERIFICATION HUB", bn: "ভেরিফিকেশন হাব" }, heading: { en: "Visa & Document Verification Hub", bn: "ভিসা ও ডকুমেন্ট যাচাই কেন্দ্র" }, description: { en: "Direct links to official government portals.", bn: "অফিশিয়াল সরকারি পোর্টালের সরাসরি লিংক।" }, primaryCtaLabel: { en: "Overseas Jobs", bn: "বিদেশে চাকরি" }, primaryCtaUrl: "/visa", secondaryCtaLabel: { en: "Help Desk", bn: "হেল্প ডেস্ক" }, secondaryCtaUrl: "/visa/help-desk" },
    searchConfig: { enabled: false, serviceKey: "visa", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Visa & Document Verification Hub", bn: "ভিসা ও ডকুমেন্ট যাচাই" }, metaDescription: { en: "Official visa and clearance verification links.", bn: "ভিসা ও ডকুমেন্ট যাচাই পোর্টাল।" }, canonicalPath: "/visa/verification", ogImage: "/images/demo/hero-overseas.webp", ogAlt: { en: "Visa verification", bn: "ভিসা যাচাই" } },
  },
  {
    pageKey: "help-desk",
    routePath: "/visa/help-desk",
    title: { en: "Passenger Help Desk", bn: "যাত্রী হেল্প ডেস্ক" },
    heading: { en: "Passenger Help Desk & Outbound Guidance", bn: "যাত্রী হেল্প ডেস্ক ও যাত্রা নির্দেশনা" },
    subtitle: { en: "Checklists, Airport Instructions & FAQs", bn: "কাগজপত্রের তালিকা, বিমানবন্দর নির্দেশনা ও প্রশ্নোত্তর" },
    description: { en: "Guidance for outbound overseas workers and travelers.", bn: "বিদেশগামী কর্মী ও যাত্রীদের জন্য নির্দেশনা।" },
    hero: { desktopImage: "/images/demo/company-office.webp", mobileImage: "/images/demo/company-office.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.58, badgeText: { en: "PASSENGER HELP DESK", bn: "যাত্রী হেল্প ডেস্ক" }, heading: { en: "Passenger Help Desk", bn: "যাত্রী হেল্প ডেস্ক" }, description: { en: "Outbound worker checklists and airport instructions.", bn: "যাত্রাপূর্ব চেকলিস্ট ও বিমানবন্দর সহায়তা।" }, primaryCtaLabel: { en: "Contact Office", bn: "অফিসে যোগাযোগ" }, primaryCtaUrl: "/contact", secondaryCtaLabel: { en: "WhatsApp", bn: "হোয়াটসঅ্যাপ" }, secondaryCtaUrl: "whatsapp" },
    searchConfig: { enabled: false, serviceKey: "visa", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Passenger Help Desk", bn: "যাত্রী হেল্প ডেস্ক" }, metaDescription: { en: "Outbound worker help desk and FAQs.", bn: "যাত্রী হেল্প ডেস্ক।" }, canonicalPath: "/visa/help-desk", ogImage: "/images/demo/company-office.webp", ogAlt: { en: "Help desk", bn: "হেল্প ডেস্ক" } },
  },
  {
    pageKey: "corporate-clients",
    routePath: "/visa/corporate-clients",
    title: { en: "Corporate Clients & Employer Demand", bn: "কর্পোরেট ক্লায়েন্ট ও এমপ্লয়ার ডিমান্ড" },
    heading: { en: "Global Corporate Clients & B2B Manpower Demand", bn: "গ্লোবাল কর্পোরেট ক্লায়েন্ট ও কর্মী চাহিদাপত্র" },
    subtitle: { en: "Maldives Resorts & International Employers", bn: "মালদ্বীপ রিসোর্ট ও আন্তর্জাতিক নিয়োগদাতা" },
    description: { en: "Submit B2B employer demands for 10, 20, 50+ or custom workers.", bn: "১০, ২০, ৫০+ বা কাস্টম সংখ্যক কর্মীর চাহিদাপত্র জমা দিন।" },
    hero: { desktopImage: "/images/demo/overseas-hospitality.webp", mobileImage: "/images/demo/overseas-hospitality.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.56, badgeText: { en: "B2B RECRUITMENT", bn: "বিটুবি নিয়োগ" }, heading: { en: "Global Corporate Clients & Employer Demand", bn: "কর্পোরেট ক্লায়েন্ট ও এমপ্লয়ার ডিমান্ড" }, description: { en: "Trusted recruitment partner for hospitality, construction, and facility employers.", bn: "আন্তর্জাতিক নিয়োগদাতাদের বিশ্বস্ত রিক্রুটমেন্ট পার্টনার।" }, primaryCtaLabel: { en: "Success History", bn: "সফলতার গল্প" }, primaryCtaUrl: "/visa/success-history", secondaryCtaLabel: { en: "Contact Desk", bn: "যোগাযোগ" }, secondaryCtaUrl: "/contact" },
    searchConfig: { enabled: false, serviceKey: "visa", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Global Corporate Clients & Employer Demand", bn: "কর্পোরেট ক্লায়েন্ট" }, metaDescription: { en: "Submit international B2B worker demands.", bn: "এমপ্লয়ার ডিমান্ড ফর্ম।" }, canonicalPath: "/visa/corporate-clients", ogImage: "/images/demo/overseas-hospitality.webp", ogAlt: { en: "Hospitality workforce", bn: "হসপিটালিটি কর্মী" } },
  },
  {
    pageKey: "success-stories",
    routePath: "/visa/success-history",
    title: { en: "Success History & Reviews", bn: "সফলতার ইতিহাস" },
    heading: { en: "Overseas Deployment Success History", bn: "বৈদেশিক কর্মী প্রেরণের সফল ইতিহাস" },
    subtitle: { en: "Worker Placements, Photos & Testimonials", bn: "কর্মী প্রেরণের ছবি ও মতামত" },
    description: { en: "Deployment highlights and worker feedback.", bn: "সফল কর্মী প্রেরণের গল্প ও রিভিউ।" },
    hero: { desktopImage: "/images/demo/gallery-deployment.webp", mobileImage: "/images/demo/gallery-deployment.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.56, badgeText: { en: "SUCCESS HISTORY", bn: "সফলতার গল্প" }, heading: { en: "Success History & Deployments", bn: "সফলতার গল্প ও কর্মী প্রেরণ" }, description: { en: "Country-wise placements and verified testimonials.", bn: "দেশভিত্তিক কর্মী প্রেরণ ও মতামত।" }, primaryCtaLabel: { en: "Browse Jobs", bn: "চাকরি দেখুন" }, primaryCtaUrl: "/visa", secondaryCtaLabel: { en: "Corporate Clients", bn: "কর্পোরেট ক্লায়েন্ট" }, secondaryCtaUrl: "/visa/corporate-clients" },
    searchConfig: { enabled: false, serviceKey: "visa", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Success History & Reviews", bn: "সফলতার গল্প" }, metaDescription: { en: "Overseas worker deployment stories.", bn: "কর্মী প্রেরণের সফলতার গল্প।" }, canonicalPath: "/visa/success-history", ogImage: "/images/demo/gallery-deployment.webp", ogAlt: { en: "Skilled workforce", bn: "দক্ষ কর্মী" } },
  },
  {
    pageKey: "company",
    routePath: "/company",
    title: { en: "About Us & Company Profile", bn: "আমাদের সম্পর্কে" },
    heading: { en: "About Shukran Air International & SEPARA Overseas", bn: "শুকরান এয়ার ইন্টারন্যাশনাল ও সিপারা ওভারসিজ সম্পর্কে" },
    subtitle: { en: "Trusted Travel, Hajj, Umrah & Overseas Workforce Solutions", bn: "বিশ্বস্ত ট্রাভেল, হজ, ওমরাহ ও বৈদেশিক কর্মসংস্থান প্রতিষ্ঠান" },
    description: { en: "Operating from 55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000.", bn: "৫৫বি নোয়াখালী টাওয়ার (লিফট ১২), পুরানা পল্টন, ঢাকা-১০০০ থেকে পরিচালিত।" },
    hero: { desktopImage: "/images/demo/company-office.webp", mobileImage: "/images/demo/company-office.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.56, badgeText: { en: "COMPANY PROFILE", bn: "প্রতিষ্ঠান পরিচিতি" }, heading: { en: "About Shukran Air International & SEPARA Overseas", bn: "প্রতিষ্ঠানের পরিচিতি ও প্রোফাইল" }, description: { en: "Transparent pilgrimage, ticketing, holiday, and overseas recruitment care.", bn: "স্বচ্ছ হজ, ওমরাহ, টিকেটিং, ট্যুর ও বৈদেশিক কর্মসংস্থান সেবা।" }, primaryCtaLabel: { en: "Management Board", bn: "ব্যবস্থাপনা পর্ষদ" }, primaryCtaUrl: "/company/management", secondaryCtaLabel: { en: "Photo Gallery", bn: "ফটো গ্যালারি" }, secondaryCtaUrl: "/company/gallery" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "About Us | Shukran Air International & SEPARA Overseas", bn: "আমাদের সম্পর্কে" }, metaDescription: { en: "Company profile, management board, licenses, and gallery.", bn: "প্রতিষ্ঠানের প্রোফাইল, ব্যবস্থাপনা পর্ষদ ও লাইসেন্স।" }, canonicalPath: "/company", ogImage: "/images/demo/company-office.webp", ogAlt: { en: "Travel agency consultation office", bn: "ট্রাভেল এজেন্সি অফিস" } },
  },
  {
    pageKey: "management",
    routePath: "/company/management",
    title: { en: "Management Board", bn: "ব্যবস্থাপনা পর্ষদ" },
    heading: { en: "Our Management Board & Leadership", bn: "আমাদের ব্যবস্থাপনা পর্ষদ" },
    subtitle: { en: "Chairman, Directors, Shariah Consultants & Reservation Team", bn: "চেয়ারম্যান, পরিচালকবৃন্দ, শরিয়াহ পরামর্শক ও রিজার্ভেশন টিম" },
    description: { en: "12 dedicated leadership and operational positions.", bn: "প্রতিষ্ঠানের নেতৃত্ব ও পরিচালনা পর্ষদ।" },
    hero: { desktopImage: "/images/demo/company-office.webp", mobileImage: "/images/demo/company-office.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.58, badgeText: { en: "LEADERSHIP", bn: "নেতৃত্ব" }, heading: { en: "Management Board", bn: "ব্যবস্থাপনা পর্ষদ" }, description: { en: "Leadership and Shariah governance.", bn: "পরিচালনা ও শরিয়াহ পর্ষদ।" }, primaryCtaLabel: { en: "Company Profile", bn: "প্রতিষ্ঠান পরিচিতি" }, primaryCtaUrl: "/company", secondaryCtaLabel: { en: "Contact Us", bn: "যোগাযোগ" }, secondaryCtaUrl: "/contact" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Management Board", bn: "ব্যবস্থাপনা পর্ষদ" }, metaDescription: { en: "Management board of Shukran Air International & SEPARA Overseas.", bn: "ব্যবস্থাপনা পর্ষদ।" }, canonicalPath: "/company/management", ogImage: "/images/demo/company-office.webp", ogAlt: { en: "Management office", bn: "অফিস" } },
  },
  {
    pageKey: "photo-gallery",
    routePath: "/company/gallery",
    title: { en: "Photo Gallery", bn: "ফটো গ্যালারি" },
    heading: { en: "Photo Gallery & Albums", bn: "ফটো গ্যালারি ও অ্যালবাম" },
    subtitle: { en: "Pilgrim Send-Offs, Deployments & Tours", bn: "হাজী বিদায়, কর্মী প্রেরণ ও ট্যুর" },
    description: { en: "Browse categorized albums with full-screen lightbox.", bn: "অ্যালবাম অনুযায়ী ছবি দেখুন।" },
    hero: { desktopImage: "/images/demo/gallery-sendoff.webp", mobileImage: "/images/demo/gallery-sendoff.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.55, badgeText: { en: "PHOTO GALLERY", bn: "ফটো গ্যালারি" }, heading: { en: "Photo Gallery & Albums", bn: "ফটো গ্যালারি" }, description: { en: "Explore our curated travel and deployment photo albums.", bn: "আমাদের কার্যক্রমের ছবির অ্যালবাম দেখুন।" }, primaryCtaLabel: { en: "Video Gallery", bn: "ভিডিও গ্যালারি" }, primaryCtaUrl: "/company/videos", secondaryCtaLabel: { en: "Company Profile", bn: "প্রতিষ্ঠান" }, secondaryCtaUrl: "/company" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Photo Gallery", bn: "ফটো গ্যালারি" }, metaDescription: { en: "Photo gallery albums.", bn: "ফটো গ্যালারি।" }, canonicalPath: "/company/gallery", ogImage: "/images/demo/gallery-sendoff.webp", ogAlt: { en: "Photo gallery", bn: "ফটো গ্যালারি" } },
  },
  {
    pageKey: "video-gallery",
    routePath: "/company/videos",
    title: { en: "Video Gallery", bn: "ভিডিও গ্যালারি" },
    heading: { en: "Company Activities & Video Gallery", bn: "প্রতিষ্ঠানের কার্যক্রম ও ভিডিও গ্যালারি" },
    subtitle: { en: "YouTube & Facebook Highlights", bn: "ইউটিউব ও ফেসবুক ভিডিও" },
    description: { en: "Watch send-offs, office directions, and customer testimonials.", bn: "হাজী বিদায়, অফিসের দিকনির্দেশনা ও গ্রাহক মতামত দেখুন।" },
    hero: { desktopImage: "/images/demo/gallery-deployment.webp", mobileImage: "/images/demo/gallery-deployment.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.55, badgeText: { en: "VIDEO GALLERY", bn: "ভিডিও গ্যালারি" }, heading: { en: "Video Gallery", bn: "ভিডিও গ্যালারি" }, description: { en: "Company activities and testimonials.", bn: "কার্যক্রম ও ভিডিও।" }, primaryCtaLabel: { en: "Photo Gallery", bn: "ফটো গ্যালারি" }, primaryCtaUrl: "/company/gallery", secondaryCtaLabel: { en: "Contact", bn: "যোগাযোগ" }, secondaryCtaUrl: "/contact" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Video Gallery", bn: "ভিডিও গ্যালারি" }, metaDescription: { en: "Company activities video gallery.", bn: "ভিডিও গ্যালারি।" }, canonicalPath: "/company/videos", ogImage: "/images/demo/gallery-deployment.webp", ogAlt: { en: "Video gallery", bn: "ভিডিও গ্যালারি" } },
  },
  {
    pageKey: "contact",
    routePath: "/contact",
    title: { en: "Contact Us", bn: "যোগাযোগ করুন" },
    heading: { en: "Contact Shukran Air International & SEPARA Overseas", bn: "যোগাযোগ করুন" },
    subtitle: { en: "55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000", bn: "৫৫বি নোয়াখালী টাওয়ার (লিফট ১২), পুরানা পল্টন, ঢাকা-১০০০" },
    description: { en: "Call, WhatsApp, visit our Dhaka office, or submit an online inquiry.", bn: "ফোন, হোয়াটসঅ্যাপ বা অনলাইন ইনকোয়ারি ফর্মের মাধ্যমে যোগাযোগ করুন।" },
    hero: { desktopImage: "/images/demo/company-office.webp", mobileImage: "/images/demo/company-office.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.56, badgeText: { en: "CONTACT & HEAD OFFICE", bn: "প্রধান কার্যালয়" }, heading: { en: "Contact Us", bn: "আমাদের সাথে যোগাযোগ করুন" }, description: { en: "Hotline & WhatsApp: +880 1805-051199", bn: "হটলাইন ও হোয়াটসঅ্যাপ: +880 1805-051199" }, primaryCtaLabel: { en: "WhatsApp Inquiry", bn: "হোয়াটসঅ্যাপ" }, primaryCtaUrl: "whatsapp", secondaryCtaLabel: { en: "Company Profile", bn: "প্রতিষ্ঠান" }, secondaryCtaUrl: "/company" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Contact Us | Shukran Air International & SEPARA Overseas", bn: "যোগাযোগ | শুকরান ও সিপারা" }, metaDescription: { en: "Contact Purana Paltan Dhaka office.", bn: "পুরানা পল্টন ঢাকা অফিস।" }, canonicalPath: "/contact", ogImage: "/images/demo/company-office.webp", ogAlt: { en: "Purana Paltan Office", bn: "পুরানা পল্টন অফিস" } },
  },
  {
    pageKey: "policies",
    routePath: "/policies",
    title: { en: "Policies & Terms", bn: "নীতিমালা ও শর্তাবলী" },
    heading: { en: "Privacy Policy, Terms & Refund Info", bn: "গোপনীয়তা নীতি, শর্তাবলী ও রিফান্ড তথ্য" },
    subtitle: { en: "Transparent Documentation & Client Protection", bn: "স্বচ্ছ ডকুমেন্টেশন ও গ্রাহক সুরক্ষা" },
    description: { en: "Privacy, booking terms, and airline refund/reissue guidelines.", bn: "গোপনীয়তা নীতি ও বুকিং শর্তাবলী।" },
    hero: { desktopImage: "/images/demo/company-office.webp", mobileImage: "/images/demo/company-office.webp", focalPosition: "center", overlayColor: "#062B5B", overlayOpacity: 0.6, badgeText: { en: "POLICIES", bn: "নীতিমালা" }, heading: { en: "Privacy, Terms & Refund Policy", bn: "নীতিমালা ও শর্তাবলী" }, description: { en: "How we protect documents and handle bookings.", bn: "ডকুমেন্ট সুরক্ষা ও বুকিং নীতিমালা।" }, primaryCtaLabel: { en: "Contact Us", bn: "যোগাযোগ" }, primaryCtaUrl: "/contact", secondaryCtaLabel: { en: "Home", bn: "হোম" }, secondaryCtaUrl: "/" },
    searchConfig: { enabled: false, serviceKey: "hajj", searchButtonLabel: { en: "Search", bn: "খুঁজুন" }, supportedFilters: [], defaultFilters: {}, fieldLabels: {}, fieldPlaceholders: {} },
    sections: [],
    seo: { metaTitle: { en: "Policies & Terms", bn: "নীতিমালা ও শর্তাবলী" }, metaDescription: { en: "Privacy, terms, and refund guidelines.", bn: "গোপনীয়তা ও রিফান্ড নীতি।" }, canonicalPath: "/policies", ogImage: "/images/demo/company-office.webp", ogAlt: { en: "Policies", bn: "নীতিমালা" } },
  },
];
