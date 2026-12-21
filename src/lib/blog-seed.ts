import { Blog, BlogCategory, WebsiteSettings } from "@/models";
import { estimateReadingTimeMinutes, sanitizeBlogHtml } from "./blog-utils";

export const INITIAL_BLOG_CATEGORIES = [
  {
    name: { en: "Hajj", bn: "হজ" },
    slug: "hajj",
    description: {
      en: "Step-by-step guidance for Bangladeshi Hajj pilgrims, preparation checklists, and sacred travel tips.",
      bn: "বাংলাদেশি হজযাত্রীদের জন্য ধাপে ধাপে প্রস্তুতি গাইড ও পবিত্র সফর সংক্রান্ত পরামর্শ।",
    },
    displayOrder: 1,
    isActive: true,
  },
  {
    name: { en: "Umrah", bn: "ওমরাহ" },
    slug: "umrah",
    description: {
      en: "Essential Umrah planning advice, Makkah and Madinah etiquette, and group coordination notes.",
      bn: "ওমরাহ পরিকল্পনা, মক্কা ও মদিনায় অবস্থান এবং প্রয়োজনীয় প্রস্তুতি বিষয়ক গাইড।",
    },
    displayOrder: 2,
    isActive: true,
  },
  {
    name: { en: "Visa Information", bn: "ভিসা তথ্য" },
    slug: "visa-information",
    description: {
      en: "Document preparation checklists, verification resources, and overseas recruitment guidance.",
      bn: "ভিসা আবেদনের কাগজপত্র প্রস্তুতি, যাচাই পদ্ধতি এবং বৈদেশিক কর্মসংস্থান তথ্য।",
    },
    displayOrder: 3,
    isActive: true,
  },
  {
    name: { en: "Air Ticket", bn: "এয়ার টিকেট" },
    slug: "air-ticket",
    description: {
      en: "Smart planning strategies for international airfares, baggage rules, and PNR verification.",
      bn: "আন্তর্জাতিক এয়ার টিকেট বুকিং, লাগেজ নিয়ম ও পিএনআর যাচাই সংক্রান্ত পরামর্শ।",
    },
    displayOrder: 4,
    isActive: true,
  },
  {
    name: { en: "Tour & Travel", bn: "ট্যুর ও ভ্রমণ" },
    slug: "tour-travel",
    description: {
      en: "Curated holiday inspiration across domestic Bangladesh retreats and international getaways.",
      bn: "দেশীয় ও আন্তর্জাতিক দর্শনীয় ভ্রমণ গন্তব্য ও পারিবারিক হলিডে পরিকল্পনা।",
    },
    displayOrder: 5,
    isActive: true,
  },
  {
    name: { en: "Medical Support", bn: "মেডিকেল সাপোর্ট" },
    slug: "medical-support",
    description: {
      en: "Helpful overview on GAMCA/Wafid pre-departure medical scheduling and slip assistance.",
      bn: "বিদেশগামী যাত্রীদের গামকা/ওয়াফিদ মেডিকেল অ্যাপয়েন্টমেন্ট ও স্লিপ সহায়তা সংক্রান্ত তথ্য।",
    },
    displayOrder: 6,
    isActive: true,
  },
  {
    name: { en: "Travel Tips", bn: "ভ্রমণ টিপস" },
    slug: "travel-tips",
    description: {
      en: "Practical international packing checklists, airport readiness, and travel safety habits.",
      bn: "আন্তর্জাতিক সফরের আগে ব্যাগ গোছানো, এয়ারপোর্ট প্রস্তুতি ও নিরাপদ ভ্রমণের টিপস।",
    },
    displayOrder: 7,
    isActive: true,
  },
] as const;

interface SeedBlogInput {
  slug: string;
  categorySlug: string;
  featuredImage: string;
  imageAlt: { en: string; bn: string };
  title: { en: string; bn: string };
  shortDescription: { en: string; bn: string };
  contentHtml: { en: string; bn: string };
  authorName: string;
  tags: string[];
  daysAgo: number;
  isFeatured: boolean;
}

const INITIAL_DEMO_BLOGS: SeedBlogInput[] = [
  {
    slug: "complete-hajj-preparation-guide-for-bangladeshi-pilgrims",
    categorySlug: "hajj",
    featuredImage: "/images/demo/hero-hajj.webp",
    imageAlt: {
      en: "Pilgrims gathered near Masjid al-Haram in Makkah for Hajj",
      bn: "মক্কায় মসজিদুল হারাম প্রাঙ্গণে হজযাত্রীদের দৃশ্য",
    },
    title: {
      en: "Complete Hajj Preparation Guide for Bangladeshi Pilgrims",
      bn: "বাংলাদেশি হজযাত্রীদের জন্য পূর্ণাঙ্গ হজ প্রস্তুতি গাইড",
    },
    shortDescription: {
      en: "A practical roadmap covering spiritual readiness, essential travel documents, packing essentials, and coordination with your Muallim team before departure.",
      bn: "বিদেশ যাত্রার আগে মানসিক ও ধর্মীয় প্রস্তুতি, প্রয়োজনীয় কাগজপত্র, ব্যাগ গোছানো এবং মুয়াল্লিম টিমের সাথে সমন্বয়ের সম্পূর্ণ নির্দেশিকা।",
    },
    authorName: "Shukran Hajj Guidance Desk",
    tags: ["Hajj", "Bangladesh Pilgrims", "Pre-Registration", "Checklist"],
    daysAgo: 2,
    isFeatured: true,
    contentHtml: {
      en: `
        <h2>1. Spiritual and Mental Readiness</h2>
        <p>Preparing for Hajj begins long before boarding your flight from Dhaka. Taking time to learn the rituals (Manasik), attending orientation sessions with experienced Muallims and Shariah consultants, and cultivating patience for large gatherings helps ensure a calm and fulfilling pilgrimage.</p>
        <h2>2. Document Organization Checklist</h2>
        <p>Keeping copies of every critical document in both printed and digital form saves valuable time during airport transit and hotel check-in:</p>
        <ul>
          <li><strong>Valid Machine-Readable Passport &amp; NID Copy:</strong> Verify spelling matches all agency registration forms cleanly.</li>
          <li><strong>Pre-Registration &amp; Final Registration Records:</strong> Store official tracking printouts safely in a dedicated waterproof travel pouch.</li>
          <li><strong>Vaccination &amp; Health Records:</strong> Keep approved vaccination cards and current physician prescriptions in your cabin bag.</li>
        </ul>
        <h2>3. Smart Ihram &amp; Climate Packing</h2>
        <table>
          <thead>
            <tr><th>Category</th><th>Recommended Items</th><th>Travel Tip</th></tr>
          </thead>
          <tbody>
            <tr><td>Clothing</td><td>2 sets of comfortable cotton Ihram, modest daily wear, soft walking sandals</td><td>Carry one spare Ihram in hand luggage</td></tr>
            <tr><td>Health Care</td><td>Refillable water bottle, umbrella, unscented moisturizing balm, personal medicines</td><td>Keep medicines in original labeled strips</td></tr>
            <tr><td>Identification</td><td>Agency ID lanyard, emergency contact card, small shoulder bag</td><td>Include hotel name &amp; Muallim phone number</td></tr>
          </tbody>
        </table>
        <blockquote>Consistent hydration, comfortable footwear, and staying connected with your assigned Shukran group coordinator make navigating busy rituals significantly smoother.</blockquote>
        <h3>How Shukran Air International Supports You</h3>
        <p>From step-by-step pre-registration support and pre-departure training to Makkah and Madinah ground assistance and Bengali meals, our dedicated Muallim team guides pilgrims at every milestone.</p>
      `,
      bn: `
        <h2>১. মানসিক ও আধ্যাত্মিক প্রস্তুতি</h2>
        <p>পবিত্র হজের যাত্রা শুরু হয় ঢাকা থেকে ফ্লাইটের অনেক আগেই। অভিজ্ঞ মুয়াল্লিম ও শরিয়াহ পরামর্শকদের পরিচালিত প্রশিক্ষণ কর্মশালায় অংশগ্রহণ করে হজের মাসায়েল জানা এবং ধৈর্য ও সহনশীলতার অনুশীলন করলে সফরটি অনেক সহজ ও প্রশান্তিদায়ক হয়।</p>
        <h2>২. প্রয়োজনীয় কাগজপত্র গুছিয়ে রাখা</h2>
        <p>মূল কাগজপত্রের পাশাপাশি কয়েক কপি ফটোকপি ও ডিজিটাল স্ক্যান সংরক্ষণ করা উচিত:</p>
        <ul>
          <li><strong>বৈধ পাসপোর্ট ও জাতীয় পরিচয়পত্রের কপি:</strong> নিবন্ধনের নামের বানানের সাথে পাসপোর্টের তথ্য মিলিয়ে নিন।</li>
          <li><strong>প্রাক-নিবন্ধন ও চূড়ান্ত নিবন্ধনের প্রমাণপত্র:</strong> নির্ধারিত ট্র্যাকিং নম্বরসহ কপিগুলো ওয়াটারপ্রুফ ফোল্ডারে রাখুন।</li>
          <li><strong>টিকা কার্ড ও চিকিৎসকের ব্যবস্থাপত্র:</strong> নিয়মিত সেব্য ওষুধ ও ব্যবস্থাপত্র সবসময় হ্যান্ডব্যাগে রাখুন।</li>
        </ul>
        <blockquote>পর্যাপ্ত পানি পান, আরামদায়ক জুতা ব্যবহার এবং আপনার নির্ধারিত মুয়াল্লিম ও গ্রুপ সমন্বয়কারীর সাথে সার্বক্ষণিক যোগাযোগ রাখা হজের দিনগুলোতে অত্যন্ত সহায়ক।</blockquote>
      `,
    },
  },
  {
    slug: "essential-tips-for-first-time-umrah-pilgrims",
    categorySlug: "umrah",
    featuredImage: "/images/demo/hero-umrah.webp",
    imageAlt: {
      en: "Peaceful mosque architecture for Umrah pilgrims in Makkah and Madinah",
      bn: "মক্কা ও মদিনায় ওমরাহ যাত্রীদের ইবাদতের পরিবেশ",
    },
    title: {
      en: "Essential Tips for First-Time Umrah Pilgrims",
      bn: "প্রথমবার ওমরাহ যাত্রীদের জন্য জরুরি পরামর্শ",
    },
    shortDescription: {
      en: "Helpful guidance on Miqat preparation, hotel distance planning, Bengali meal arrangements, Ziyarah etiquette, and conserving energy during Tawaf and Sa'i.",
      bn: "মিকাত প্রস্তুতি, হোটেলের দূরত্ব বিবেচনা, বাংলা খাবার, জিয়ারাহ শিষ্টাচার এবং তাওয়াফ ও সাঈ করার সময় সুস্থ থাকার কার্যকর পরামর্শ।",
    },
    authorName: "Mawlana Advisory Team",
    tags: ["Umrah", "First-Time Pilgrim", "Ziyarah", "Makkah"],
    daysAgo: 5,
    isFeatured: true,
    contentHtml: {
      en: `
        <h2>Understanding Miqat and Entering Ihram</h2>
        <p>First-time Umrah travelers often wonder when to wear Ihram garments. When flying from Dhaka toward Jeddah before proceeding to Makkah, pilgrims normally dress in Ihram prior to boarding or carefully monitor airline announcements before crossing the Miqat boundary.</p>
        <h2>Choosing Comfortable Hotel Distance</h2>
        <p>Evaluating hotel proximity carefully—whether close to the Haram courtyard or within a comfortable shuttle/walking radius such as 700–800 meters—is especially valuable when traveling with elderly parents or children.</p>
        <h3>Key On-Ground Habits</h3>
        <ul>
          <li>Rest briefly after arriving at your hotel and stay hydrated with Zamzam water before starting Tawaf.</li>
          <li>Use a lightweight drawstring bag for keeping sandals securely with you inside the mosque.</li>
          <li>Attend group Ziyarah briefings led by your Da'ee guide to appreciate historical sites in Makkah and Madinah.</li>
        </ul>
        <p>Looking to tailor dates, hotel star rating, or family room sharing? Try our 5-step Custom Umrah Builder or message our team directly on WhatsApp.</p>
      `,
      bn: `
        <h2>মিকাত ও ইহরাম বাঁধার নিয়ম বোঝা</h2>
        <p>প্রথমবার ওমরাহ যাত্রীদের জন্য ফ্লাইটের পূর্বেই ইহরামের কাপড় পরিধান ও মিকাত অতিক্রমের পূর্বে নিয়ত করার প্রস্তুতি জেনে নেওয়া অত্যন্ত গুরুত্বপূর্ণ। আমাদের ওমরাহ প্রশিক্ষণ সেশনে মুয়াল্লিমগণ প্রতিটি ধাপ পরিষ্কারভাবে বুঝিয়ে দেন।</p>
        <h2>হোটেলের দূরত্ব ও পারিবারিক সুবিধা</h2>
        <p>বয়স্ক বাবা-মা বা পরিবারের শিশুদের নিয়ে সফরের ক্ষেত্রে হারাম শরীফ থেকে হোটেলের দূরত্ব (যেমন ৭০০–৮০০ মিটার বা কাছাকাছি শাটল সুবিধা) এবং বাংলা খাবারের ব্যবস্থা আগে থেকেই নিশ্চিত করে নেওয়া ভালো।</p>
        <ul>
          <li>হোটেলে পৌঁছে হালকা বিশ্রাম নিয়ে পর্যাপ্ত পানি পান করে তাওয়াফ শুরু করুন।</li>
          <li>মসজিদে প্রবেশের সময় জুতা রাখার জন্য আলাদা ছোট কাপড়ের ব্যাগ সাথে রাখুন।</li>
          <li>দায়ী ও অভিজ্ঞ গাইডের সাথে মক্কা-মদিনার ঐতিহাসিক জিয়ারাহ স্থানগুলো পরিদর্শন করুন।</li>
        </ul>
      `,
    },
  },
  {
    slug: "visa-application-document-checklist",
    categorySlug: "visa-information",
    featuredImage: "/images/demo/hero-overseas.webp",
    imageAlt: {
      en: "International airport departure gate and travel passport documentation",
      bn: "আন্তর্জাতিক বিমানবন্দর ও ভিসা আবেদন ডকুমেন্ট প্রস্তুতি",
    },
    title: {
      en: "Visa Application Document Checklist",
      bn: "ভিসা আবেদনের প্রয়োজনীয় কাগজপত্রের চেকলিস্ট",
    },
    shortDescription: {
      en: "Avoid common delays by organizing your passport validity, photographs, employment records, and verification references cleanly before submitting an application.",
      bn: "ভিসা প্রক্রিয়াকরণে অহেতুক বিলম্ব এড়াতে পাসপোর্টের মেয়াদ, ছবি, চাকরির অভিজ্ঞতার কাগজপত্র এবং যাচাই তথ্য সঠিকভাবে প্রস্তুত রাখুন।",
    },
    authorName: "SEPARA Overseas Visa Desk",
    tags: ["Visa", "Checklist", "BMET", "Overseas Jobs"],
    daysAgo: 9,
    isFeatured: false,
    contentHtml: {
      en: `
        <h2>Why Clean Documentation Matters</h2>
        <p>Whether applying for an overseas employment visa through SEPARA Overseas or a tourist/visit visa, mismatched spellings, blurry scans, or insufficient passport validity are the most frequent reasons applications are paused for clarification.</p>
        <h2>Core Checklist Before Submission</h2>
        <ol>
          <li><strong>Passport Validity:</strong> Check your passport has generous remaining validity and blank visa pages before booking appointments.</li>
          <li><strong>Recent Studio Photographs:</strong> Keep fresh matte-finish passport photos meeting background size guidelines.</li>
          <li><strong>Identity &amp; Civil Documents:</strong> NID card, birth certificate (when applicable), and clean photocopies.</li>
          <li><strong>Skill / Experience Records:</strong> Updated CV, trade certificates, or previous employer letters for overseas work categories.</li>
        </ol>
        <h2>Always Verify Through Official Portals</h2>
        <p>Passengers should only trust genuine government or authorized portals to verify MOFA status, Tasheer fingerprint appointments, BMET cards, and Police Clearance. Visit our dedicated <strong>Visa Verification Hub</strong> for direct official portal links.</p>
      `,
      bn: `
        <h2>সঠিক কাগজপত্র কেন গুরুত্বপূর্ণ</h2>
        <p>বৈদেশিক কর্মসংস্থান কিংবা ভ্রমণ ভিসার আবেদনের সময় পাসপোর্টের তথ্যে অমিল, অস্পষ্ট স্ক্যান বা অপর্যাপ্ত মেয়াদ থাকলে প্রক্রিয়াকরণে অপ্রয়োজনীয় বিলম্ব হতে পারে।</p>
        <h2>আবেদনের পূর্বে মূল চেকলিস্ট</h2>
        <ol>
          <li><strong>পাসপোর্টের মেয়াদ:</strong> পর্যাপ্ত মেয়াদ এবং খালি পৃষ্ঠা আছে কি না তা যাচাই করুন।</li>
          <li><strong>সাম্প্রতিক পাসপোর্ট সাইজ ছবি:</strong> নির্ধারিত ব্যাকগ্রাউন্ড ও মাপের পরিষ্কার ছবি প্রস্তুত রাখুন।</li>
          <li><strong>পরিচয়পত্র ও অভিজ্ঞতার সনদ:</strong> এনআইডি কপি, আপডেটেড সিভি এবং প্রযোজ্য ক্ষেত্রে কাজের অভিজ্ঞতার সনদ সংযুক্ত করুন।</li>
        </ol>
        <p>মোফা, বিএমইটি, পুলিশ ক্লিয়ারেন্স ও তাশির তথ্য যাচাইয়ের জন্য সবসময় আমাদের ভিসা ভেরিফিকেশন হাব থেকে নির্ধারিত সরকারি পোর্টাল ব্যবহার করুন।</p>
      `,
    },
  },
  {
    slug: "how-to-find-affordable-international-air-tickets",
    categorySlug: "air-ticket",
    featuredImage: "/images/demo/hero-airticket.webp",
    imageAlt: {
      en: "Commercial airliner climbing above clouds at golden hour",
      bn: "আন্তর্জাতিক ফ্লাইট ও সাশ্রয়ী এয়ার টিকেট বুকিং",
    },
    title: {
      en: "How to Find Affordable International Air Tickets",
      bn: "সাশ্রয়ী আন্তর্জাতিক এয়ার টিকেট পাওয়ার কার্যকর উপায়",
    },
    shortDescription: {
      en: "Practical planning tips on flexible travel windows, expat worker fare options, baggage allowance comparisons, and verifying your PNR with an official money receipt.",
      bn: "নমনীয় ভ্রমণ তারিখ, প্রবাসী স্পেশাল ফেয়ার, লাগেজ সুবিধা তুলনা এবং অফিশিয়াল মানি রিসিটসহ পিএনআর যাচাইয়ের সহজ কৌশল।",
    },
    authorName: "Shukran Ticketing Desk",
    tags: ["Air Ticket", "Expat Fare", "PNR Verification", "Aviation"],
    daysAgo: 12,
    isFeatured: false,
    contentHtml: {
      en: `
        <h2>Plan Around Peak Travel Windows</h2>
        <p>Airfares between Dhaka and major Middle East or Southeast Asian hubs fluctuate seasonally around school holidays, Ramadan, and peak workforce deployment months. Comparing nearby departure dates can uncover noticeably better cabin value.</p>
        <h2>Compare Total Value, Not Just Base Fare</h2>
        <ul>
          <li><strong>Checked Baggage Allowance:</strong> Expat special fares and Umrah fares often include structured baggage allowances—always confirm piece and weight rules in writing before payment.</li>
          <li><strong>Direct vs. Transit Comfort:</strong> Factor in layover duration and airport transit requirements when selecting one-stop routes.</li>
          <li><strong>Reissue &amp; Cancellation Transparency:</strong> Ask for written airline fare rules prior to ticket confirmation.</li>
        </ul>
        <blockquote>Every ticket arranged through Shukran Air International includes PNR verification guidance and an official office money receipt for your complete peace of mind.</blockquote>
      `,
      bn: `
        <h2>সঠিক সময়ে ভ্রমণ পরিকল্পনা করুন</h2>
        <p>ঢাকা থেকে মধ্যপ্রাচ্য বা দক্ষিণ-পূর্ব এশিয়ার রুটগুলোতে ছুটির মৌসুম ও রমজানের সময় চাহিদার কারণে ভাড়া পরিবর্তিত হয়। কয়েক দিন আগে-পরের তারিখ তুলনা করলে প্রায়ই সাশ্রয়ী বিকল্প পাওয়া যায়।</p>
        <h2>শুধু মূল ভাড়া নয়, পুরো সুবিধা তুলনা করুন</h2>
        <ul>
          <li><strong>লাগেজ লিমিট:</strong> প্রবাসী ও ওমরাহ টিকেটে নির্ধারিত ব্যাগেজ ওজন আগেই নিশ্চিত হয়ে নিন।</li>
          <li><strong>সরাসরি বনাম ট্রানজিট ফ্লাইট:</strong> যাত্রার সময় ও ট্রানজিট সুবিধার সাথে সামঞ্জস্য রেখে ফ্লাইট বেছে নিন।</li>
          <li><strong>পিএনআর ও মানি রিসিট:</strong> টিকেট কনফার্মেশনের পর অফিশিয়াল মানি রিসিট গ্রহণ ও এয়ারলাইন ওয়েবসাইটে পিএনআর যাচাই করুন।</li>
        </ul>
      `,
    },
  },
  {
    slug: "top-domestic-and-international-holiday-destinations",
    categorySlug: "tour-travel",
    featuredImage: "/images/demo/hero-tours.webp",
    imageAlt: {
      en: "Scenic turquoise waters and coastal villas on an international tour",
      bn: "দেশীয় ও আন্তর্জাতিক জনপ্রিয় ভ্রমণ গন্তব্যের দৃশ্য",
    },
    title: {
      en: "Top Domestic and International Holiday Destinations",
      bn: "দেশীয় ও আন্তর্জাতিক জনপ্রিয় ভ্রমণ গন্তব্যসমূহ",
    },
    shortDescription: {
      en: "Explore relaxing coastal escapes in Cox's Bazar and Kuakata alongside vibrant international city and island getaways in Malaysia, Maldives, and Singapore.",
      bn: "কক্সবাজার ও কুয়াকাটার সমুদ্রসৈকত থেকে শুরু করে মালয়েশিয়া, মালদ্বীপ ও সিঙ্গাপুরের মনোমুগ্ধকর ভ্রমণ গন্তব্যের পরিচিতি।",
    },
    authorName: "Shukran Holidays Team",
    tags: ["Tours", "Cox's Bazar", "Maldives", "Malaysia", "Singapore"],
    daysAgo: 16,
    isFeatured: false,
    contentHtml: {
      en: `
        <h2>Refreshing Domestic Retreats in Bangladesh</h2>
        <p>Short weekend or family breaks closer to home remain deeply popular throughout the year:</p>
        <ul>
          <li><strong>Cox's Bazar:</strong> Long sandy coastlines, Marine Drive scenery, and family-friendly beachfront hotels.</li>
          <li><strong>Kuakata:</strong> Known for serene sunrise and sunset vistas over the Bay of Bengal in a quieter atmosphere.</li>
        </ul>
        <h2>Popular International Destinations from Dhaka</h2>
        <ul>
          <li><strong>Malaysia:</strong> Kuala Lumpur's skyline, Genting Highlands breezes, and family amusement parks.</li>
          <li><strong>Maldives:</strong> Clear turquoise lagoons, island transfers, and tranquil resort stays.</li>
          <li><strong>Singapore:</strong> Modern waterfront gardens, clean urban transit, and Sentosa family attractions.</li>
        </ul>
        <p>Browse our dedicated <strong>Tour Package</strong> section to compare inclusions, hotel ratings, transport, and transparent itineraries.</p>
      `,
      bn: `
        <h2>দেশের ভেতরে প্রশান্তিদায়ক ভ্রমণ গন্তব্য</h2>
        <ul>
          <li><strong>কক্সবাজার:</strong> দীর্ঘ সমুদ্রসৈকত, মেরিন ড্রাইভ এবং পরিবারের উপযোগী মানসম্মত রিসোর্ট ও হোটেল।</li>
          <li><strong>কুয়াকাটা:</strong> একই স্থানে সূর্যোদয় ও সূর্যাস্ত উপভোগ করার জন্য শান্ত পরিবেশের দারুণ গন্তব্য।</li>
        </ul>
        <h2>ঢাকা থেকে জনপ্রিয় আন্তর্জাতিক ট্যুর</h2>
        <ul>
          <li><strong>মালয়েশিয়া:</strong> কুয়ালালামপুর সিটি ট্যুর, গেন্টিং হাইল্যান্ডস ও আকর্ষণীয় বিনোদন কেন্দ্র।</li>
          <li><strong>মালদ্বীপ:</strong> স্বচ্ছ নীল জলরাশি, দ্বীপ ভ্রমণ ও প্রশান্তির অবকাশ।</li>
          <li><strong>সিঙ্গাপুর:</strong> আধুনিক নগর বিন্যাস, গার্ডেনস বাই দ্য বে ও সেন্তোসা দ্বীপ।</li>
        </ul>
      `,
    },
  },
  {
    slug: "essential-travel-preparation-tips",
    categorySlug: "travel-tips",
    featuredImage: "/images/demo/hero-medical.webp",
    imageAlt: {
      en: "Modern clinical and pre-departure travel readiness consultation",
      bn: "বিদেশ যাত্রার আগে মেডিকেল ও ভ্রমণ প্রস্তুতি পরামর্শ",
    },
    title: {
      en: "Essential Travel Preparation Tips",
      bn: "আন্তর্জাতিক ভ্রমণের আগে প্রয়োজনীয় প্রস্তুতি টিপস",
    },
    shortDescription: {
      en: "Smart pre-departure reminders covering luggage weight planning, overseas medical slip organization, local SIM/roaming readiness, and airport arrival timing.",
      bn: "ব্যাগেজ ওজন নির্ধারণ, বিদেশগামী মেডিকেল স্লিপ সংরক্ষণ, মোবাইল কানেক্টিভিটি এবং বিমানবন্দরে সময়মতো পৌঁছানোর জরুরি টিপস।",
    },
    authorName: "Passenger Support Desk",
    tags: ["Travel Tips", "Medical Support", "Packing", "Airport"],
    daysAgo: 21,
    isFeatured: false,
    contentHtml: {
      en: `
        <h2>48 Hours Before Your International Flight</h2>
        <p>A calm final check two days before travel eliminates last-minute airport stress:</p>
        <ul>
          <li>Weigh both checked suitcases and cabin carry-on luggage at home to avoid excess baggage surprises.</li>
          <li>Keep liquid toiletries below standard cabin restrictions inside transparent pouches, and pack power banks strictly inside hand luggage.</li>
          <li>Organize printed air tickets, hotel vouchers, passport copies, and GAMCA/Wafid medical slips (when applicable) inside a cabin organizer.</li>
        </ul>
        <h2>Stay Connected Upon Landing</h2>
        <p>Save your agency coordinator's WhatsApp number, hotel address, and airport pickup instructions offline on your phone so you can access directions immediately after landing even before connecting to Wi-Fi.</p>
      `,
      bn: `
        <h2>আন্তর্জাতিক ফ্লাইটের ৪৮ ঘণ্টা আগে করণীয়</h2>
        <ul>
          <li>বাসা থেকেই চেক-ইন এবং কেবিন লাগেজের ওজন মেপে নিন যেন এয়ারপোর্টে অতিরিক্ত ওজনের ঝামেলা না হয়।</li>
          <li>পাওয়ার ব্যাংক ও মূল্যবান কাগজপত্র কখনোই বড় লাগেজে দেবেন না—সবসময় হ্যান্ডব্যাগে রাখুন।</li>
          <li>টিকেট প্রিন্ট কপি, হোটেল বুকিং তথ্য এবং প্রযোজ্য ক্ষেত্রে গামকা/ওয়াফিদ মেডিকেল স্লিপ সহজে হাতের কাছে রাখুন।</li>
        </ul>
        <p>গন্তব্যে পৌঁছানোর সাথে সাথে যোগাযোগের সুবিধার জন্য এজেন্সি সমন্বয়কারীর হোয়াটসঅ্যাপ নম্বর ও হোটেলের ঠিকানা মোবাইলে অফলাইনে সংরক্ষণ করে রাখুন।</p>
      `,
    },
  },
];

export async function seedInitialBlogs(): Promise<void> {
  // Always ensure default categories exist without overwriting edits
  for (const cat of INITIAL_BLOG_CATEGORIES) {
    await BlogCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }

  const settings = await WebsiteSettings.findOne({ key: "primary" }).select("blogSeeded").lean();
  if (settings?.blogSeeded) {
    return;
  }

  const existingBlogCount = await Blog.countDocuments();
  if (existingBlogCount === 0) {
    const categoryMap = new Map<string, { en: string; bn: string }>(
      INITIAL_BLOG_CATEGORIES.map((c) => [c.slug, c.name])
    );
    const now = Date.now();

    for (const item of INITIAL_DEMO_BLOGS) {
      const cleanEn = sanitizeBlogHtml(item.contentHtml.en);
      const cleanBn = sanitizeBlogHtml(item.contentHtml.bn);
      const readingTime = estimateReadingTimeMinutes(cleanEn || cleanBn);
      const categoryName = categoryMap.get(item.categorySlug) || {
        en: item.categorySlug,
        bn: item.categorySlug,
      };

      await Blog.updateOne(
        { slug: item.slug },
        {
          $setOnInsert: {
            slug: item.slug,
            title: item.title,
            categorySlug: item.categorySlug,
            categoryName,
            featuredImage: item.featuredImage,
            imageAlt: item.imageAlt,
            shortDescription: item.shortDescription,
            contentHtml: { en: cleanEn, bn: cleanBn },
            authorName: item.authorName,
            tags: item.tags,
            publishedAt: new Date(now - item.daysAgo * 86400 * 1000),
            isFeatured: item.isFeatured,
            status: "published",
            seoMetaTitle: item.title,
            seoMetaDescription: item.shortDescription,
            ogImage: item.featuredImage,
            readingTimeMinutes: readingTime,
          },
        },
        { upsert: true }
      );
    }
  }

  await WebsiteSettings.updateOne({ key: "primary" }, { $set: { blogSeeded: true } });
}
