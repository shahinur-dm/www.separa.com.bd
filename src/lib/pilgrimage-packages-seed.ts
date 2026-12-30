import { HajjPackage, UmrahPackage, WebsiteSettings } from "@/models";

const HAJJ_TIER_BACKFILL: Array<{
  slug: string;
  tierBadge: { en: string; bn: string };
  tierSubtitle: { en: string; bn: string };
  tierColor: "blue" | "emerald" | "purple" | "amber";
  hotelDistanceMakkahText: { en: string; bn: string };
  hotelDistanceMadinahText: { en: string; bn: string };
  flightsUpText: { en: string; bn: string };
  flightsDownText: { en: string; bn: string };
  specialServicesSummary: { en: string; bn: string };
  highlights: { en: string[]; bn: string[] };
  itinerarySummary: { en: string; bn: string };
}> = [
  {
    slug: "hajj-2028-package-1",
    tierBadge: { en: "Economy Non-Shifting", bn: "ইকোনমি নন-শিফটিং" },
    tierSubtitle: {
      en: "Balanced economy care with comfortable non-shifting hotel stay & Bengali meals",
      bn: "সহনীয় মূল্যে আরামদায়ক নন-শিফটিং হোটেল ও বাংলা খাবারসহ পূর্ণাঙ্গ হজ সেবা",
    },
    tierColor: "emerald",
    hotelDistanceMakkahText: { en: "800m–1400m (Economy Haram Zone)", bn: "৮০০–১৪০০ মিটার (হারাম জোন)" },
    hotelDistanceMadinahText: { en: "650m–1200m (Markaziyah Belt)", bn: "৬৫০–১২০০ মিটার (মারকাজিয়া জোন)" },
    flightsUpText: { en: "Direct — Saudi Airlines / Biman Bangladesh", bn: "সরাসরি — সৌদি এয়ারলাইন্স / বিমান" },
    flightsDownText: { en: "Direct — Saudi Airlines / Biman Bangladesh", bn: "সরাসরি — সৌদি এয়ারলাইন্স / বিমান" },
    specialServicesSummary: {
      en: "Ziyarah + Experienced Guide + Da'ee + Pre-Hajj Workshop",
      bn: "জিয়ারাহ + অভিজ্ঞ গাইড + দায়ী + হজ প্রশিক্ষণ কর্মশালা",
    },
    highlights: {
      en: [
        "Non-Shifting Hotel Convenience",
        "Direct Saudia / Biman Return Flight",
        "Daily 3 Bengali Meals (Breakfast, Lunch & Dinner)",
        "Pre-Hajj Manasik Training Workshop",
      ],
      bn: [
        "নন-শিফটিং হোটেল সুবিধা",
        "সৌদি/বিমান সরাসরি রিটার্ন ফ্লাইট",
        "প্রতিদিন ৩ বেলা বাংলা খাবার",
        "যাত্রাপূর্ব হজ মাসায়েল কর্মশালা",
      ],
    },
    itinerarySummary: {
      en: "Designed for pilgrims seeking a transparent, reliable 38–40 day pilgrimage from Dhaka with structured Muallim care, daily Bengali home-style meals, pre-departure training workshops, and coordinated Mina–Arafat–Muzdalifah AC transport.",
      bn: "অভিজ্ঞ মুয়াল্লিমের তত্ত্বাবধানে, প্রতিদিনের বাংলা খাবার, প্রাক-যাত্রা প্রশিক্ষণ কর্মশালা এবং মিনা-আরাফাত-মুজদালিফায় সুশৃঙ্খল এসি যাতায়াতসহ ৩৮–৪০ দিনের নির্ভরযোগ্য হজ সফর।",
    },
  },
  {
    slug: "hajj-2028-package-2",
    tierBadge: { en: "Executive / Standard", bn: "এক্সিকিউটিভ / স্ট্যান্ডার্ড" },
    tierSubtitle: {
      en: "Closer proximity near Masjid al-Haram & Masjid-e-Nabawi with dedicated Shariah care",
      bn: "মসজিদুল হারাম ও মসজিদে নববীর কাছাকাছি অবস্থান এবং সার্বক্ষণিক শরিয়াহ সহায়তা",
    },
    tierColor: "blue",
    hotelDistanceMakkahText: { en: "350m–900m Near Masjid al-Haram", bn: "৩৫০–৯০০ মিটার (হারাম শরীফের নিকটবর্তী)" },
    hotelDistanceMadinahText: { en: "250m–800m Markaziyah Hotel", bn: "২৫০–৮০০ মিটার (মারকাজিয়া হোটেল)" },
    flightsUpText: { en: "Direct — Saudi Airlines / Biman", bn: "সরাসরি — সৌদি এয়ারলাইন্স / বিমান" },
    flightsDownText: { en: "Direct — Saudi Airlines / Biman", bn: "সরাসরি — সৌদি এয়ারলাইন্স / বিমান" },
    specialServicesSummary: {
      en: "Ziyarah + Dedicated Shariah Consultant + Da'ee + Medical Team + Workshop",
      bn: "জিয়ারাহ + শরিয়াহ পরামর্শক + দায়ী + মেডিকেল টিম + প্রশিক্ষণ কর্মশালা",
    },
    highlights: {
      en: [
        "Walking Distance Near Haram & Markaziyah",
        "4-Star Hotel Buffet Breakfast + Bengali Lunch & Dinner",
        "24/7 Medical & Ground Support Team",
        "Guided Makkah & Madinah Ziyarah",
      ],
      bn: [
        "হারাম ও মারকাজিয়ায় হাঁটা দূরত্বে অবস্থান",
        "বুফে নাস্তাসহ বাংলা দুপুর ও রাতের খাবার",
        "২৪/৭ মেডিকেল ও গ্রাউন্ড সহায়তা",
        "মক্কা ও মদিনা জিয়ারাহ ট্যুর",
      ],
    },
    itinerarySummary: {
      en: "Ideal for families and elders preferring shorter walking distances to the Haram courtyard alongside 4-star hospitality, dedicated Shariah advisors, and comprehensive Ziyarah tours across Makkah and Madinah.",
      bn: "পরিবার ও প্রবীণ হাজীদের জন্য হারাম শরীফের কাছাকাছি ৪-তারকা হোটেল, শরিয়াহ পরামর্শক ও পূর্ণাঙ্গ জিয়ারাহ সুবিধাসহ জনপ্রিয় এক্সিকিউটিভ প্যাকেজ।",
    },
  },
  {
    slug: "hajj-2028-package-3",
    tierBadge: { en: "VIP Short Duration", bn: "ভিআইপি শর্ট প্যাকেজ" },
    tierSubtitle: {
      en: "Focused 20-day executive schedule with 5-star courtyard hotels & VIP Maktab hospitality",
      bn: "ব্যস্ত পেশাজীবীদের জন্য ২০ দিনের বিশেষ সময়সূচি, ৫-তারকা হোটেল ও ভিআইপি মক্তব সেবা",
    },
    tierColor: "purple",
    hotelDistanceMakkahText: { en: "0–100m Haram Courtyard 5-Star", bn: "০–১০০ মিটার (হারাম চত্বর ৫-তারকা)" },
    hotelDistanceMadinahText: { en: "0–100m Markaziyah 5-Star", bn: "০–১০০ মিটার (মারকাজিয়া ৫-তারকা)" },
    flightsUpText: { en: "Priority Direct — Saudi Airlines", bn: "অগ্রাধিকার সরাসরি — সৌদি এয়ারলাইন্স" },
    flightsDownText: { en: "Priority Direct — Saudi Airlines", bn: "অগ্রাধিকার সরাসরি — সৌদি এয়ারলাইন্স" },
    specialServicesSummary: {
      en: "VIP Maktab + Personal Shariah Advisor + Medical Escort + Private GMC / Haramain Train",
      bn: "ভিআইপি মক্তব + ব্যক্তিগত শরিয়াহ উপদেষ্টা + মেডিকেল এসকর্ট + প্রাইভেট ট্রান্সফার",
    },
    highlights: {
      en: [
        "Compact 20-Day High-Comfort Itinerary",
        "5-Star Courtyard Hotels Within 100m",
        "Private GMC / Haramain High-Speed Transfers",
        "VIP Maktab Camps & Bengali Chef Menu",
      ],
      bn: [
        "২০ দিনের সময়-সাশ্রয়ী ভিআইপি সফর",
        "১০০ মিটারের মধ্যে ৫-তারকা হোটেল",
        "প্রাইভেট জিএমসি ও হারামাইন ট্রেন যাতায়াত",
        "ভিআইপি মক্তব সেবা ও বাংলা শেফ মেনু",
      ],
    },
    itinerarySummary: {
      en: "Crafted for professionals and executives needing a focused 20-day Hajj journey without compromising 5-star courtyard comfort, private transport, and personal spiritual mentorship.",
      bn: "কম ছুটিতে সম্পূর্ণ ৫-তারকা মানের আরাম, প্রাইভেট যাতায়াত ও ব্যক্তিগত শরিয়াহ সহায়তাসহ ২০ দিনের এক্সিকিউটিভ ভিআইপি হজ প্যাকেজ।",
    },
  },
];

export async function seedExpandedPilgrimagePackages(): Promise<void> {
  // 1. Ensure 4th Hajj Package (Premium Baitullah View per ShukranHajjUmrah.com / Screenshot 5) exists
  const package4Exists = await HajjPackage.countDocuments({ slug: "hajj-2028-package-4" });
  if (package4Exists === 0) {
    await HajjPackage.updateOne(
      { slug: "hajj-2028-package-4" },
      {
        $setOnInsert: {
          title: {
            en: "Hajj 2028 — Package 4 (Premium Baitullah View)",
            bn: "হজ ২০২৮ — প্যাকেজ ৪ (প্রিমিয়াম বাইতুল্লাহ ভিউ)",
          },
          slug: "hajj-2028-package-4",
          packageCode: "HAJJ-2028-P4",
          hajjYear: "2028",
          durationDays: 40,
          departureDate: new Date("2028-04-21"),
          returnDate: new Date("2028-05-30"),
          airline: { en: "Saudi Airlines / Biman Bangladesh (Direct)", bn: "সৌদি এয়ারলাইন্স / বিমান বাংলাদেশ (সরাসরি)" },
          flightDetails: { en: "Direct Dhaka–Jeddah–Dhaka Up & Down Flights", bn: "ঢাকা–জেদ্দা–ঢাকা সরাসরি যাওয়া-আসার ফ্লাইট" },
          makkahHotel: { en: "5-Star Baitullah View Tower Hotel (Makkah)", bn: "৫-তারকা বাইতুল্লাহ ভিউ টাওয়ার হোটেল (মক্কা)" },
          madinahHotel: { en: "5-Star Markaziyah Northern Courtyard Hotel (Madinah)", bn: "৫-তারকা মারকাজিয়া নর্দার্ন হোটেল (মদিনা)" },
          makkahDistanceMeters: 350,
          madinahDistanceMeters: 450,
          hotelRating: 5,
          roomSharing: { en: "Double / Twin Premium Suite", bn: "ডাবল / টুইন প্রিমিয়াম স্যুট" },
          mealPlan: { en: "Full Board: Breakfast, Lunch & Dinner (Buffet + Bengali)", bn: "ফুল বোর্ড: সকাল, দুপুর ও রাতের বুফে ও বাংলা খাবার" },
          transportation: { en: "Luxury AC Coach & Haramain Express Coordination", bn: "লাক্সারি এসি কোচ ও হারামাইন এক্সপ্রেস সমন্বয়" },
          includedServices: {
            en: [
              "Hajj Visa & Official Logistics Processing",
              "Direct Up & Down Flights (SV / Biman)",
              "5-Star Baitullah View Makkah Hotel (300–400m)",
              "5-Star Madinah Hotel (400–500m)",
              "Breakfast, Lunch & Dinner Daily",
              "Guided Ziyarah + Dedicated Da'ee + Pre-Hajj Workshop",
            ],
            bn: [
              "হজ ভিসা ও অফিশিয়াল লজিস্টিকস সহায়তা",
              "সরাসরি যাওয়া-আসার ফ্লাইট (সৌদিয়া/বিমান)",
              "মক্কায় ৫-তারকা বাইতুল্লাহ ভিউ হোটেল (৩০০–৪০০ মিটার)",
              "মদিনায় ৫-তারকা হোটেল (৪০০–৫০০ মিটার)",
              "প্রতিদিন সকাল, দুপুর ও রাতের খাবার",
              "জিয়ারাহ + গাইড + দায়ী + হজ প্রশিক্ষণ কর্মশালা",
            ],
          },
          excludedServices: {
            en: ["Qurbani / Hadi Coupon", "Personal shopping expenses"],
            bn: ["কুরবানি / হাদি কুপন", "ব্যক্তিগত কেনাকাটা"],
          },
          price: 1550000,
          currency: "BDT",
          availabilityText: { en: "Premium Allocation Open (Sample Reference)", bn: "প্রিমিয়াম বরাদ্দ চলমান (নমুনা রেট)" },
          availableSeats: 20,
          terms: {
            en: "Pricing subject to official Saudi Ministry of Hajj 2028 circulars and hotel tower room selection.",
            bn: "মূল্য ২০২৮ সালের সৌদি হজ মন্ত্রণালয়ের নীতিমালা ও রুম ক্যাটাগরি সাপেক্ষে নির্ধারিত।",
          },
          coverImage: "/images/demo/hajj-hotel.webp",
          galleryImages: ["/images/demo/hajj-hotel.webp", "/images/demo/hero-hajj.webp"],
          tierBadge: { en: "Premium Baitullah View", bn: "প্রিমিয়াম বাইতুল্লাহ ভিউ" },
          tierSubtitle: {
            en: "38/40-day complete luxury Baitullah-view stay with full-board dining & workshop care",
            bn: "৩৮/৪০ দিনের প্রিমিয়াম বাইতুল্লাহ ভিউ হোটেল, ফুল-বোর্ড খাবার ও বিশেষজ্ঞ গাইড সুবিধা",
          },
          tierColor: "amber",
          hotelDistanceMakkahText: { en: "300–400m (Baitullah View)", bn: "৩০০–৪০০ মিটার (বাইতুল্লাহ ভিউ)" },
          hotelDistanceMadinahText: { en: "400–500m (Markaziyah)", bn: "৪০০–৫০০ মিটার (মারকাজিয়া)" },
          flightsUpText: { en: "Direct — SV / Biman", bn: "সরাসরি — সৌদিয়া / বিমান" },
          flightsDownText: { en: "Direct — SV / Biman", bn: "সরাসরি — সৌদিয়া / বিমান" },
          specialServicesSummary: {
            en: "Ziyarah + Guide + Da'ee + Pre-Hajj Workshop",
            bn: "জিয়ারাহ + গাইড + দায়ী + হজ কর্মশালা",
          },
          highlights: {
            en: [
              "5-Star Baitullah Courtyard View Hospitality",
              "38–40 Days Complete Non-Shifting Stay",
              "Direct Saudia / Biman Up & Down Flights",
              "Full-Board Breakfast, Lunch & Dinner + Ziyarah",
            ],
            bn: [
              "৫-তারকা বাইতুল্লাহ ভিউ হোটেল",
              "৩৮–৪০ দিনের সম্পূর্ণ নন-শিফটিং অবস্থান",
              "সৌদিয়া/বিমান সরাসরি ফ্লাইট",
              "সকাল-দুপুর-রাতের খাবার ও জিয়ারাহ ট্যুর",
            ],
          },
          itinerarySummary: {
            en: "Flagship full-duration Hajj program featuring iconic Baitullah-view 5-star suites in Makkah, close Madinah courtyard access, uninterrupted non-shifting stay, full-board meals, and interactive pre-Hajj training workshops.",
            bn: "মক্কায় বাইতুল্লাহ ভিউ ৫-তারকা হোটেল ও মদিনায় হারামের সন্নিকটে আবাসন, তিন বেলা মানসম্মত খাবার, সরাসরি ফ্লাইট ও হজ কর্মশালাসমৃদ্ধ আমাদের ফ্ল্যাগশিপ হজ প্যাকেজ।",
          },
          isFeatured: true,
          isPublished: true,
          displayOrder: 4,
          isDemo: true,
        },
      },
      { upsert: true }
    );
  }

  // Backfill rich landing-page metadata on packages 1-3 ONLY when missing (preserves admin edits)
  for (const item of HAJJ_TIER_BACKFILL) {
    await HajjPackage.updateOne(
      {
        slug: item.slug,
        $or: [{ "tierBadge.en": { $exists: false } }, { "tierBadge.en": "" }],
      },
      {
        $set: {
          tierBadge: item.tierBadge,
          tierSubtitle: item.tierSubtitle,
          tierColor: item.tierColor,
          hotelDistanceMakkahText: item.hotelDistanceMakkahText,
          hotelDistanceMadinahText: item.hotelDistanceMadinahText,
          flightsUpText: item.flightsUpText,
          flightsDownText: item.flightsDownText,
          specialServicesSummary: item.specialServicesSummary,
          highlights: item.highlights,
          itinerarySummary: item.itinerarySummary,
        },
      }
    );
  }

  // 2. Seed the 4 Special Ramadan & Customized Umrah packages (Screenshot 4 / ShukranHajjUmrah.com) once
  const settings = await WebsiteSettings.findOne({ key: "primary" }).select("pilgrimageV2Seeded").lean();
  if (!settings?.pilgrimageV2Seeded) {
    const specialUmrahPackages = [
      {
        title: {
          en: "Rahmat Umrah Package — Ramadan (First 14 Days)",
          bn: "রহমত ওমরাহ প্যাকেজ — রমজান (প্রথম ১৪ দিন)",
        },
        slug: "rahmat-umrah-ramadan-first-14-days",
        category: "ramadan",
        travelMonth: { en: "Ramadan (First Ashra)", bn: "রমজান (প্রথম ১০ দিন)" },
        expectedDateLabel: { en: "06 Feb 2027 (Expected)", bn: "০৬ ফেব্রুয়ারি ২০২৭ (সম্ভাব্য)" },
        durationDays: 14,
        departureDate: new Date("2027-02-06"),
        returnDate: new Date("2027-02-20"),
        airline: { en: "Saudi Airlines (Direct) / US-Bangla", bn: "সৌদি এয়ারলাইন্স / ইউএস-বাংলা" },
        flightType: "direct",
        flightDetails: {
          en: "Premium: Direct Saudi Airlines | Standard: Direct US-Bangla",
          bn: "প্রিমিয়াম: সরাসরি সৌদি এয়ারলাইন্স | স্ট্যান্ডার্ড: ইউএস-বাংলা",
        },
        flightsUpText: {
          en: "Premium: Direct Saudi Airlines | Standard: US-Bangla",
          bn: "প্রিমিয়াম: সরাসরি সৌদিয়া | স্ট্যান্ডার্ড: ইউএস-বাংলা",
        },
        flightsDownText: {
          en: "Premium: Direct Saudi Airlines | Standard: US-Bangla",
          bn: "প্রিমিয়াম: সরাসরি সৌদিয়া | স্ট্যান্ডার্ড: ইউএস-বাংলা",
        },
        makkahHotel: {
          en: "Premium 500–700m Walk / Standard 24H Shuttle Hotel",
          bn: "প্রিমিয়াম ৫০০–৭০০ মিটার / স্ট্যান্ডার্ড ২৪ ঘণ্টা শাটল হোটেল",
        },
        madinahHotel: {
          en: "Premium 500–700m Walk / Standard 24H Shuttle Hotel",
          bn: "প্রিমিয়াম ৫০০–৭০০ মিটার / স্ট্যান্ডার্ড ২৪ ঘণ্টা শাটল হোটেল",
        },
        makkahDistanceMeters: 600,
        madinahDistanceMeters: 600,
        makkahDistanceText: {
          en: "Premium Distance 500–700m • Standard: 24H Shuttle Bus",
          bn: "প্রিমিয়াম: ৫০০–৭০০ মিটার • স্ট্যান্ডার্ড: ২৪ ঘণ্টা শাটল বাস",
        },
        madinahDistanceText: {
          en: "Premium Distance 500–700m • Standard: 24H Shuttle Bus",
          bn: "প্রিমিয়াম: ৫০০–৭০০ মিটার • স্ট্যান্ডার্ড: ২৪ ঘণ্টা শাটল বাস",
        },
        hotelRating: 4,
        breakfastIncluded: true,
        lunchIncluded: false,
        dinnerIncluded: true,
        bengaliMealInfo: {
          en: "Included (Iftar + Dinner + Sehari) in Premium",
          bn: "প্রিমিয়ামে ইফতার + ডিনার + সেহরি অন্তর্ভুক্ত",
        },
        umrahTraining: true,
        cityTourZiyarah: true,
        daeeGuide: true,
        giftPack: true,
        airportTransfer: true,
        visaSupport: true,
        includedServices: {
          en: [
            "Umrah Visa Processing & Insurance",
            "Direct Flights Up & Down (Saudi Airlines / US-Bangla)",
            "Iftar + Dinner + Sehari (Premium Tier)",
            "Umrah Training Workshop + Ziyarah + Guide + Da'ee",
            "Shukran Special Umrah Gift Pack",
          ],
          bn: [
            "ওমরাহ ভিসা ও ইন্স্যুরেন্স সহায়তা",
            "সরাসরি যাওয়া-আসার ফ্লাইট (সৌদিয়া / ইউএস-বাংলা)",
            "ইফতার + রাতের খাবার + সেহরি (প্রিমিয়াম প্যাকেজে)",
            "ওমরাহ প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী",
            "শুকরান স্পেশাল ওমরাহ গিফট প্যাক",
          ],
        },
        excludedServices: {
          en: ["Meals in Standard tier (Optional)", "Personal laundry & shopping"],
          bn: ["স্ট্যান্ডার্ড প্যাকেজে খাবার অন্তর্ভুক্ত নয়", "ব্যক্তিগত খরচ"],
        },
        price: 185000,
        standardPrice: 165000,
        premiumPriceNote: { en: "Included Food (Iftar + Dinner + Sehari)", bn: "খাবার অন্তর্ভুক্ত (ইফতার+ডিনার+সেহরি)" },
        standardPriceNote: { en: "Food Not Included (24H Shuttle)", bn: "খাবার ছাড়া (২৪ ঘণ্টা শাটল বাস)" },
        tierBadge: { en: "Ramadan Special", bn: "রমজান স্পেশাল" },
        tierSubtitle: {
          en: "First 14 Days of Ramadan — Spiritual Welcome of Mercy (Rahmat)",
          bn: "রমজানের প্রথম ১৪ দিন — রহমতের বরকতময় সময় ওমরাহ সফর",
        },
        tierColor: "emerald",
        specialServicesSummary: {
          en: "Training + Ziyarah + Guide + Da'ee + Shukran Special Umrah Gift",
          bn: "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট প্যাক",
        },
        highlights: {
          en: [
            "Premium BDT 1,85,000 (Food Included) & Standard BDT 1,65,000",
            "Direct Saudi Airlines / US-Bangla Return Ticket",
            "500–700m Walking Distance or 24H Shuttle Access",
            "Pre-Departure Training, Ziyarah & Shukran Gift Pack",
          ],
          bn: [
            "প্রিমিয়াম ১,৮৫,০০০ টাকা (খাবারসহ) ও স্ট্যান্ডার্ড ১,৬৫,০০০ টাকা",
            "সৌদিয়া/ইউএস-বাংলা সরাসরি রিটার্ন ফ্লাইট",
            "৫০০–৭০০ মিটার দূরত্ব অথবা ২৪ ঘণ্টা শাটল বাস",
            "প্রশিক্ষণ, জিয়ারাহ ও শুকরান স্পেশাল ওমরাহ গিফট",
          ],
        },
        itinerarySummary: {
          en: "Begin the blessed month of Ramadan inside Masjid al-Haram and Masjid-e-Nabawi with organized Bangladeshi Iftar, Dinner & Sehari arrangements, group Ziyarah, and dedicated Da'ee mentorship.",
          bn: "পবিত্র রমজানের সূচনা মক্কা ও মদিনায় কাটানোর জন্য পরিপূর্ণ ইফতার, সেহরি, জিয়ারাহ ও অভিজ্ঞ দায়ীর দিকনির্দেশনাসহ ১৪ দিনের রহমত ওমরাহ প্যাকেজ।",
        },
        currency: "BDT",
        availableCapacity: 40,
        terms: {
          en: "Sample schedule & expected Ramadan 2027 dates; confirmed upon moon sighting and airline seat lock.",
          bn: "সম্ভাব্য রমজান ২০২৭ সময়সূচি; চাঁদ দেখা ও ফ্লাইট প্রাপ্যতা সাপেক্ষে চূড়ান্ত।",
        },
        coverImage: "/images/demo/hero-umrah.webp",
        galleryImages: ["/images/demo/hero-umrah.webp", "/images/demo/hero-hajj.webp"],
        isFeatured: true,
        isPublished: true,
        displayOrder: 4,
        isDemo: true,
      },
      {
        title: {
          en: "Magfirat Umrah Package — Ramadan (Middle 14 Days)",
          bn: "মাগফিরাত ওমরাহ প্যাকেজ — রমজান (মধ্যবর্তী ১৪ দিন)",
        },
        slug: "magfirat-umrah-ramadan-middle-14-days",
        category: "ramadan",
        travelMonth: { en: "Ramadan (Middle Ashra)", bn: "রমজান (মধ্যবর্তী ১০ দিন)" },
        expectedDateLabel: { en: "16 Feb 2027 (Expected)", bn: "১৬ ফেব্রুয়ারি ২০২৭ (সম্ভাব্য)" },
        durationDays: 14,
        departureDate: new Date("2027-02-16"),
        returnDate: new Date("2027-03-02"),
        airline: { en: "Saudi Airlines (Direct) / US-Bangla", bn: "সৌদি এয়ারলাইন্স / ইউএস-বাংলা" },
        flightType: "direct",
        flightDetails: {
          en: "Premium: Direct Saudi Airlines | Standard: Direct US-Bangla",
          bn: "প্রিমিয়াম: সরাসরি সৌদিয়া | স্ট্যান্ডার্ড: ইউএস-বাংলা",
        },
        flightsUpText: { en: "Premium: Direct Saudi Airlines | Standard: US-Bangla", bn: "সৌদিয়া / ইউএস-বাংলা সরাসরি" },
        flightsDownText: { en: "Premium: Direct Saudi Airlines | Standard: US-Bangla", bn: "সৌদিয়া / ইউএস-বাংলা সরাসরি" },
        makkahHotel: { en: "Premium 500–700m / Standard 24H Shuttle Hotel", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার / স্ট্যান্ডার্ড ২৪ ঘণ্টা শাটল" },
        madinahHotel: { en: "Premium 500–700m / Standard 24H Shuttle Hotel", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার / স্ট্যান্ডার্ড ২৪ ঘণ্টা শাটল" },
        makkahDistanceMeters: 600,
        madinahDistanceMeters: 600,
        makkahDistanceText: { en: "Premium 500–700m • Standard: 24H Shuttle Bus", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার • ২৪ ঘণ্টা শাটল" },
        madinahDistanceText: { en: "Premium 500–700m • Standard: 24H Shuttle Bus", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার • ২৪ ঘণ্টা শাটল" },
        hotelRating: 4,
        breakfastIncluded: true,
        lunchIncluded: false,
        dinnerIncluded: true,
        bengaliMealInfo: { en: "Included (Iftar + Dinner + Sehari) in Premium", bn: "প্রিমিয়ামে ইফতার + ডিনার + সেহরি অন্তর্ভুক্ত" },
        umrahTraining: true,
        cityTourZiyarah: true,
        daeeGuide: true,
        giftPack: true,
        airportTransfer: true,
        visaSupport: true,
        includedServices: {
          en: [
            "Umrah Visa & Health Insurance Support",
            "Direct Saudi Airlines / US-Bangla Return Ticket",
            "Bengali Iftar + Dinner + Sehari (Premium)",
            "Training Workshop + Ziyarah + Guide + Da'ee + Shukran Gift",
          ],
          bn: [
            "ওমরাহ ভিসা ও ইন্স্যুরেন্স",
            "সরাসরি রিটার্ন এয়ার টিকেট",
            "বাংলা ইফতার + ডিনার + সেহরি (প্রিমিয়াম)",
            "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট",
          ],
        },
        excludedServices: {
          en: ["Meals in Standard tier", "Personal expenses"],
          bn: ["স্ট্যান্ডার্ড প্যাকেজে খাবার অন্তর্ভুক্ত নয়", "ব্যক্তিগত খরচ"],
        },
        price: 190000,
        standardPrice: 175000,
        premiumPriceNote: { en: "Included Food (Iftar + Dinner + Sehari)", bn: "খাবার অন্তর্ভুক্ত (ইফতার+ডিনার+সেহরি)" },
        standardPriceNote: { en: "Food Not Included (24H Shuttle)", bn: "খাবার ছাড়া (২৪ ঘণ্টা শাটল)" },
        tierBadge: { en: "Ramadan Magfirat", bn: "রমজান মাগফিরাত" },
        tierSubtitle: {
          en: "Middle 14 Days of Ramadan — Focused Worship & Guided Ziyarah",
          bn: "রমজানের মধ্যবর্তী ১৪ দিন — ইবাদত ও জিয়ারাহর পরিপূর্ণ সময়",
        },
        tierColor: "blue",
        specialServicesSummary: {
          en: "Training + Ziyarah + Guide + Da'ee + Shukran Special Umrah Gift",
          bn: "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট",
        },
        highlights: {
          en: [
            "Premium BDT 1,90,000 (Food Included) & Standard BDT 1,75,000",
            "Direct Up & Down Flights Included",
            "Makkah & Madinah Guided Historical Ziyarah",
            "Shukran Umrah Gift Pack + Ground Escort",
          ],
          bn: [
            "প্রিমিয়াম ১,৯০,০০০ টাকা (খাবারসহ) ও স্ট্যান্ডার্ড ১,৭৫,০০০ টাকা",
            "সরাসরি যাওয়া-আসার ফ্লাইট",
            "মক্কা ও মদিনা ঐতিহাসিক জিয়ারাহ",
            "শুকরান ওমরাহ গিফট প্যাক",
          ],
        },
        itinerarySummary: {
          en: "Well-paced 14-day middle Ramadan program combining calm mosque access in Makkah and Madinah with structured Bengali Iftar/Sehari meals and scholar-led Ziyarah sessions.",
          bn: "মক্কা ও মদিনায় শান্তিপূর্ণ ইবাদত, বাংলা ইফতার-সেহরি ও আলেমদের তত্ত্বাবধানে ১৪ দিনের মাগফিরাত ওমরাহ।",
        },
        currency: "BDT",
        availableCapacity: 36,
        terms: {
          en: "Subject to seat lock & hotel confirmation for Ramadan 2027.",
          bn: "রমজান ২০২৭ আসন ও হোটেল প্রাপ্যতা সাপেক্ষে প্রযোজ্য।",
        },
        coverImage: "/images/demo/service-umrah.webp",
        galleryImages: ["/images/demo/service-umrah.webp", "/images/demo/hero-umrah.webp"],
        isFeatured: true,
        isPublished: true,
        displayOrder: 5,
        isDemo: true,
      },
      {
        title: {
          en: "Ramadan Najat Umrah Package (Last 14 Days)",
          bn: "রমজান নাজাত ওমরাহ প্যাকেজ (শেষ ১৪ দিন)",
        },
        slug: "ramadan-najat-umrah-last-14-days",
        category: "ramadan",
        travelMonth: { en: "Ramadan (Last Ashra / Lailatul Qadr)", bn: "রমজান (শেষ দশক / লাইলাতুল কদর)" },
        expectedDateLabel: { en: "26 Feb 2027 (Expected)", bn: "২৬ ফেব্রুয়ারি ২০২৭ (সম্ভাব্য)" },
        durationDays: 14,
        departureDate: new Date("2027-02-26"),
        returnDate: new Date("2027-03-12"),
        airline: { en: "Saudi Airlines (Direct) / US-Bangla", bn: "সৌদি এয়ারলাইন্স / ইউএস-বাংলা" },
        flightType: "direct",
        flightDetails: {
          en: "Premium: Direct Saudi Airlines | Standard: Direct US-Bangla",
          bn: "প্রিমিয়াম: সরাসরি সৌদিয়া | স্ট্যান্ডার্ড: ইউএস-বাংলা",
        },
        flightsUpText: { en: "Premium: Direct Saudi Airlines | Standard: US-Bangla", bn: "সৌদিয়া / ইউএস-বাংলা সরাসরি" },
        flightsDownText: { en: "Premium: Direct Saudi Airlines | Standard: US-Bangla", bn: "সৌদিয়া / ইউএস-বাংলা সরাসরি" },
        makkahHotel: { en: "Premium 500–700m / Standard 24H Shuttle Hotel", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার / স্ট্যান্ডার্ড ২৪ ঘণ্টা শাটল" },
        madinahHotel: { en: "Premium 500–700m / Standard 24H Shuttle Hotel", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার / স্ট্যান্ডার্ড ২৪ ঘণ্টা শাটল" },
        makkahDistanceMeters: 550,
        madinahDistanceMeters: 550,
        makkahDistanceText: { en: "Premium 500–700m • Standard: 24H Shuttle Bus", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার • ২৪ ঘণ্টা শাটল" },
        madinahDistanceText: { en: "Premium 500–700m • Standard: 24H Shuttle Bus", bn: "প্রিমিয়াম ৫০০–৭০০ মিটার • ২৪ ঘণ্টা শাটল" },
        hotelRating: 4,
        breakfastIncluded: true,
        lunchIncluded: false,
        dinnerIncluded: true,
        bengaliMealInfo: { en: "Included (Iftar + Dinner + Sehari) in Premium", bn: "প্রিমিয়ামে ইফতার + ডিনার + সেহরি অন্তর্ভুক্ত" },
        umrahTraining: true,
        cityTourZiyarah: true,
        daeeGuide: true,
        giftPack: true,
        airportTransfer: true,
        visaSupport: true,
        includedServices: {
          en: [
            "Last Ashra & Lailatul Qadr Spiritual Stay",
            "Direct Saudi Airlines / US-Bangla Return Flight",
            "Iftar + Dinner + Sehari (Premium Tier)",
            "Training + Ziyarah + Guide + Da'ee + Shukran Gift",
          ],
          bn: [
            "শেষ দশক ও লাইলাতুল কদরের ফজিলতপূর্ণ সফর",
            "সরাসরি যাওয়া-আসার ফ্লাইট",
            "ইফতার + ডিনার + সেহরি (প্রিমিয়াম)",
            "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট",
          ],
        },
        excludedServices: {
          en: ["Meals in Standard tier", "Personal shopping"],
          bn: ["স্ট্যান্ডার্ড প্যাকেজে খাবার অন্তর্ভুক্ত নয়", "ব্যক্তিগত খরচ"],
        },
        price: 210000,
        standardPrice: 190000,
        premiumPriceNote: { en: "Included Food (Iftar + Dinner + Sehari)", bn: "খাবার অন্তর্ভুক্ত (ইফতার+ডিনার+সেহরি)" },
        standardPriceNote: { en: "Food Not Included (24H Shuttle)", bn: "খাবার ছাড়া (২৪ ঘণ্টা শাটল)" },
        tierBadge: { en: "Last 14 Days • Najat", bn: "শেষ ১৪ দিন • নাজাত" },
        tierSubtitle: {
          en: "Final 14 Days Including Lailatul Qadr & Eid Preparation",
          bn: "লাইলাতুল কদরসহ রমজানের শেষ ১৪ দিনের বিশেষ নাজাত ওমরাহ",
        },
        tierColor: "purple",
        specialServicesSummary: {
          en: "Training + Ziyarah + Guide + Da'ee + Shukran Special Umrah Gift",
          bn: "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট",
        },
        highlights: {
          en: [
            "Experience Lailatul Qadr in the Haramain",
            "Premium BDT 2,10,000 (Food Included) & Standard BDT 1,90,000",
            "Dedicated Da'ee, Ground Transfers & Pre-Trip Workshop",
            "Includes Shukran Special Umrah Gift Pack",
          ],
          bn: [
            "মক্কা-মদিনায় লাইলাতুল কদর ও ইতিকাফের পরিবেশ",
            "প্রিমিয়াম ২,১০,০০০ টাকা (খাবারসহ) ও স্ট্যান্ডার্ড ১,৯০,০০০ টাকা",
            "অভিজ্ঞ দায়ী, ট্রান্সফার ও কর্মশালা",
            "শুকরান স্পেশাল ওমরাহ গিফট প্যাক",
          ],
        },
        itinerarySummary: {
          en: "Spend the sacred final nights of Ramadan seeking Laylat al-Qadr at Masjid al-Haram and Masjid-e-Nabawi with full meal & ground coordination handled by our team.",
          bn: "রমজানের শেষ দশকের বরকতময় রাতগুলো মক্কা-মদিনায় কাটানোর জন্য পরিপূর্ণ লজিস্টিক, খাবার ও দায়ী গাইডসহ নাজাত ওমরাহ প্যাকেজ।",
        },
        currency: "BDT",
        availableCapacity: 30,
        terms: {
          en: "High-demand Last Ashra seats; early confirmation recommended.",
          bn: "শেষ দশকের উচ্চ চাহিদাসম্পন্ন আসন; অগ্রিম বুকিং আবশ্যক।",
        },
        coverImage: "/images/demo/hero-hajj.webp",
        galleryImages: ["/images/demo/hero-hajj.webp", "/images/demo/hero-umrah.webp"],
        isFeatured: true,
        isPublished: true,
        displayOrder: 6,
        isDemo: true,
      },
      {
        title: {
          en: "Customized Umrah Package — Family / Group (5★ & Standard)",
          bn: "কাস্টমাইজড ওমরাহ প্যাকেজ — ফ্যামিলি / গ্রুপ (৫★ ও স্ট্যান্ডার্ড)",
        },
        slug: "customized-umrah-package-family-group",
        category: "family",
        travelMonth: { en: "Flexible Family & Group Dates", bn: "পরিবার ও গ্রুপের পছন্দের তারিখ" },
        expectedDateLabel: { en: "16 Feb 2027 (Flexible)", bn: "১৬ ফেব্রুয়ারি ২০২৭ (নমনীয়)" },
        durationDays: 14,
        departureDate: new Date("2027-02-16"),
        returnDate: new Date("2027-03-02"),
        airline: { en: "Saudi Airlines (Direct) / US-Bangla", bn: "সৌদি এয়ারলাইন্স / ইউএস-বাংলা" },
        flightType: "direct",
        flightDetails: {
          en: "Premium 5★ Direct Saudi Airlines | Standard US-Bangla",
          bn: "প্রিমিয়াম ৫★ সরাসরি সৌদিয়া | স্ট্যান্ডার্ড ইউএস-বাংলা",
        },
        flightsUpText: { en: "Premium: Direct Saudi Airlines | Standard: US-Bangla", bn: "সৌদিয়া / ইউএস-বাংলা সরাসরি" },
        flightsDownText: { en: "Premium: Direct Saudi Airlines | Standard: US-Bangla", bn: "সৌদিয়া / ইউএস-বাংলা সরাসরি" },
        makkahHotel: { en: "Premium 5★ Near Haram / Standard 24H Shuttle Hotel", bn: "প্রিমিয়াম ৫★ হারাম সংলগ্ন / স্ট্যান্ডার্ড শাটল" },
        madinahHotel: { en: "Premium 5★ Markaziyah / Standard 24H Shuttle Hotel", bn: "প্রিমিয়াম ৫★ মারকাজিয়া / স্ট্যান্ডার্ড শাটল" },
        makkahDistanceMeters: 500,
        madinahDistanceMeters: 500,
        makkahDistanceText: { en: "Premium 5★ 500–700m • Standard: 24H Shuttle Bus", bn: "প্রিমিয়াম ৫★ ৫০০–৭০০ মিটার • ২৪ ঘণ্টা শাটল" },
        madinahDistanceText: { en: "Premium 5★ 500–700m • Standard: 24H Shuttle Bus", bn: "প্রিমিয়াম ৫★ ৫০০–৭০০ মিটার • ২৪ ঘণ্টা শাটল" },
        hotelRating: 5,
        breakfastIncluded: true,
        lunchIncluded: false,
        dinnerIncluded: true,
        bengaliMealInfo: { en: "Included (Iftar + Dinner + Sehari / Full Board Option)", bn: "ইফতার + ডিনার + সেহরি / ফুল বোর্ড সুবিধা" },
        umrahTraining: true,
        cityTourZiyarah: true,
        daeeGuide: true,
        giftPack: true,
        airportTransfer: true,
        visaSupport: true,
        includedServices: {
          en: [
            "Custom Rooming & Departure Scheduling",
            "Premium 5-Star or Value Standard Options",
            "Direct Flights Up & Down",
            "Training + Ziyarah + Guide + Da'ee + Shukran Umrah Gift",
          ],
          bn: [
            "পরিবার বা গ্রুপ অনুযায়ী কাস্টম তারিখ ও রুম সুবিধা",
            "প্রিমিয়াম ৫-তারকা অথবা সাশ্রয়ী স্ট্যান্ডার্ড অপশন",
            "সরাসরি যাওয়া-আসার ফ্লাইট",
            "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট",
          ],
        },
        excludedServices: {
          en: ["Personal shopping & extra nights if not requested"],
          bn: ["ব্যক্তিগত কেনাকাটা"],
        },
        price: 260000,
        standardPrice: 175000,
        premiumPriceNote: { en: "Premium 5★ Package", bn: "প্রিমিয়াম ৫★ প্যাকেজ" },
        standardPriceNote: { en: "Standard Package", bn: "স্ট্যান্ডার্ড প্যাকেজ" },
        tierBadge: { en: "Custom Family / Group", bn: "কাস্টম ফ্যামিলি / গ্রুপ" },
        tierSubtitle: {
          en: "Tailored 5-Star or Standard Family & Corporate Umrah Journey",
          bn: "পরিবার ও গ্রুপের জন্য ৫-তারকা অথবা স্ট্যান্ডার্ড কাস্টম ওমরাহ",
        },
        tierColor: "amber",
        specialServicesSummary: {
          en: "Training + Ziyarah + Guide + Da'ee + Shukran Special Umrah Gift",
          bn: "প্রশিক্ষণ + জিয়ারাহ + গাইড + দায়ী + শুকরান গিফট",
        },
        highlights: {
          en: [
            "Premium 5★ BDT 2,60,000 & Standard BDT 1,75,000",
            "Private or Family Room Arrangements",
            "Direct Saudi Airlines / US-Bangla Flight Options",
            "Full 5-Step Custom Builder Available",
          ],
          bn: [
            "প্রিমিয়াম ৫★ ২,৬০,০০০ টাকা ও স্ট্যান্ডার্ড ১,৭৫,০০০ টাকা",
            "প্রাইভেট বা ফ্যামিলি রুম ব্যবস্থা",
            "সৌদিয়া/ইউএস-বাংলা সরাসরি ফ্লাইট",
            "৫-ধাপের কাস্টম ওমরাহ বিল্ডার সুবিধা",
          ],
        },
        itinerarySummary: {
          en: "Flexible custom family or group itinerary letting you select preferred airlines, 5-star or standard rooms, meal preferences, and private airport & Ziyarah transfers.",
          bn: "পরিবার বা গ্রুপের চাহিদা অনুযায়ী এয়ারলাইন্স, ৫-তারকা বা স্ট্যান্ডার্ড রুম, খাবার ও প্রাইভেট ট্রান্সফার কাস্টমাইজ করার সুবিধা।",
        },
        currency: "BDT",
        availableCapacity: 25,
        terms: {
          en: "Custom rates adjust dynamically based on exact family size, season, and room configuration.",
          bn: "পরিবারের সদস্য সংখ্যা, মৌসুম ও রুম অনুযায়ী চূড়ান্ত মূল্য নির্ধারিত হবে।",
        },
        coverImage: "/images/demo/hajj-hotel.webp",
        galleryImages: ["/images/demo/hajj-hotel.webp", "/images/demo/hero-umrah.webp"],
        isFeatured: true,
        isPublished: true,
        displayOrder: 7,
        isDemo: true,
      },
    ];

    for (const pkg of specialUmrahPackages) {
      await UmrahPackage.updateOne({ slug: pkg.slug }, { $setOnInsert: pkg }, { upsert: true });
    }

    await WebsiteSettings.updateOne({ key: "primary" }, { $set: { pilgrimageV2Seeded: true } });
  }
}
