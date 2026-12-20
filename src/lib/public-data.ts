import type mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { seedInitialDatabase } from "@/lib/seed-data";
import {
  WebsiteSettings,
  Navigation,
  HomepageSection,
  Banner,
  Service,
  HajjPackage,
  UmrahPackage,
  Country,
  VisaInformation,
  OverseasJob,
  VerificationLink,
  HelpDesk,
  CorporateClient,
  AirTicket,
  TourPackage,
  MedicalService,
  TeamMember,
  GalleryAlbum,
  MediaAsset,
  Video,
  Review,
  SuccessStory,
  Accreditation,
  PageContent,
  SEOSettings,
  PageConfig,
  Airline,
  UmrahGroup,
  HajjQuota,
} from "@/models";
import { DEFAULT_PAGE_CONFIGS } from "@/lib/page-config-defaults";
import {
  DEFAULT_HERO_SERVICES,
  DEFAULT_FOOTER_QUICK_LINKS,
  ENHANCED_VERIFICATION_PRESETS,
  ADDITIONAL_VERIFICATION_LINKS,
} from "@/lib/portal-defaults";

let seedingPromise: Promise<void> | null = null;
let upgradePromise: Promise<void> | null = null;

async function runIdempotentPortalUpgrade() {
  // 1. Ensure horizontal Shukran + SEPARA logo URLs exist if not yet set by admin
  await WebsiteSettings.updateOne(
    {
      key: "primary",
      $or: [{ shukranLogoUrl: { $exists: false } }, { shukranLogoUrl: "" }],
    },
    {
      $set: {
        shukranLogoUrl: "/images/brand/shukran-logo.png",
        shukranLogoAlt: { en: "Shukran Air International", bn: "শুকরান এয়ার ইন্টারন্যাশনাল" },
        separaLogoUrl: "/images/brand/separa-logo.png",
        separaLogoAlt: { en: "SEPARA Overseas (RL-2445)", bn: "সিপারা ওভারসিজ (RL-2445)" },
      },
    }
  );

  // 2. Ensure the 6 mandatory Hero Service Shortcuts exist (never overwrite edited titles/icons/routes)
  const heroSvcCount = await Service.countDocuments({ placement: "hero-shortcut" });
  if (heroSvcCount === 0) {
    for (const svc of DEFAULT_HERO_SERVICES) {
      await Service.updateOne(
        { slug: svc.slug },
        { $setOnInsert: svc },
        { upsert: true }
      );
    }
  }

  // 3. Ensure the 12 Footer Quick Links exist (never overwrite edited links)
  const quickLinkCount = await Navigation.countDocuments({ location: "footer-quick-link" });
  if (quickLinkCount === 0) {
    await Navigation.insertMany(DEFAULT_FOOTER_QUICK_LINKS);
  }

  // 4. Enrich existing VerificationLink items with step-by-step fields without overwriting edits
  for (const preset of ENHANCED_VERIFICATION_PRESETS) {
    await VerificationLink.updateMany(
      {
        portalUrl: preset.portalUrl,
        $or: [{ sourceReference: { $exists: false } }, { sourceReference: "" }],
      },
      {
        $set: {
          serviceType: preset.serviceType,
          visaCategory: preset.visaCategory,
          sourceReference: preset.sourceReference,
          passportRequirements: preset.passportRequirements,
          requiredDocuments: preset.requiredDocuments,
          instructionSteps: preset.instructionSteps,
        },
      }
    );
  }

  // 5. Add new official verification resources (Italy, Ami Probashi, e-Passport) if missing
  for (const extra of ADDITIONAL_VERIFICATION_LINKS) {
    const exists = await VerificationLink.countDocuments({ portalUrl: extra.portalUrl });
    if (exists === 0) {
      await VerificationLink.create(extra);
    }
  }

  // 6. Ensure Maldives & Italy appear in Verification Hub country selector
  await Country.updateMany(
    { slug: { $in: ["maldives", "italy"] } },
    { $set: { isVerificationVisible: true } }
  );
}

export async function ensureConnectedAndSeeded() {
  await connectDB();
  const count = await WebsiteSettings.countDocuments();
  if (count === 0) {
    if (!seedingPromise) {
      seedingPromise = seedInitialDatabase()
        .then(() => runIdempotentPortalUpgrade())
        .finally(() => {
          seedingPromise = null;
        });
    }
    await seedingPromise;
  } else {
    const [pageCfgCount, heroSvcCount, quickLinkCount] = await Promise.all([
      PageConfig.countDocuments(),
      Service.countDocuments({ placement: "hero-shortcut" }),
      Navigation.countDocuments({ location: "footer-quick-link" }),
    ]);
    if (pageCfgCount === 0) {
      for (const cfg of DEFAULT_PAGE_CONFIGS) {
        await PageConfig.updateOne(
          { pageKey: cfg.pageKey },
          { $setOnInsert: { ...cfg, status: "published", isPublished: true, hasUnpublishedChanges: false } },
          { upsert: true }
        );
      }
    }
    if (heroSvcCount === 0 || quickLinkCount === 0) {
      if (!upgradePromise) {
        upgradePromise = runIdempotentPortalUpgrade().finally(() => {
          upgradePromise = null;
        });
      }
      await upgradePromise;
    }
  }
}

export type Serialized<T> = T extends Date
  ? string
  : T extends mongoose.Types.ObjectId
    ? string
    : T extends Array<infer U>
      ? Serialized<U>[]
      : T extends object
        ? { [K in keyof T]: Serialized<T[K]> }
        : T;

export function serializeDoc<T>(doc: T): Serialized<T> {
  return JSON.parse(JSON.stringify(doc)) as Serialized<T>;
}

export async function getSiteShellData() {
  await ensureConnectedAndSeeded();
  const [settings, navigation, footerQuickLinks] = await Promise.all([
    WebsiteSettings.findOne({ key: "primary" }).lean(),
    Navigation.find({ isActive: true, location: { $in: ["header", "footer"] } })
      .sort({ displayOrder: 1 })
      .lean(),
    Navigation.find({ isActive: true, location: "footer-quick-link" })
      .sort({ displayOrder: 1 })
      .lean(),
  ]);
  return {
    settings: serializeDoc(settings),
    navigation: serializeDoc(navigation),
    footerQuickLinks: serializeDoc(footerQuickLinks),
  };
}

export async function getHomepageData() {
  await ensureConnectedAndSeeded();
  const now = new Date();
  const [sections, banners, heroServices, services, hajjPackages, umrahPackages, tourPackages, videos, accreditations] =
    await Promise.all([
      HomepageSection.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
      Banner.find({
        isActive: true,
        $and: [
          { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
          { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
        ],
      })
        .sort({ displayOrder: 1 })
        .lean(),
      Service.find({ isPublished: true, placement: "hero-shortcut" }).sort({ displayOrder: 1 }).lean(),
      Service.find({ isPublished: true, placement: { $ne: "hero-shortcut" } }).sort({ displayOrder: 1 }).lean(),
      HajjPackage.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(4).lean(),
      UmrahPackage.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(4).lean(),
      TourPackage.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(6).lean(),
      Video.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(4).lean(),
      Accreditation.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    ]);

  return serializeDoc({
    sections,
    banners,
    heroServices,
    services,
    hajjPackages,
    umrahPackages,
    tourPackages,
    videos,
    accreditations,
  });
}

export async function getHajjModuleData() {
  await ensureConnectedAndSeeded();
  const settings = await WebsiteSettings.findOne({ key: "primary" }).lean();
  const hajjYear = settings?.defaultHajjYear || "2028";
  const [packages, reviews, whyChooseUs, albums, quotaDoc] = await Promise.all([
    HajjPackage.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Review.find({ isPublished: true, category: "hajj" }).sort({ displayOrder: 1 }).lean(),
    PageContent.findOne({ pageKey: "hajj", sectionKey: "why-choose-us" }).lean(),
    GalleryAlbum.find({ isPublished: true, category: "hajj" }).sort({ displayOrder: 1 }).lean(),
    HajjQuota.findOne({ hajjYear }).select("hajjYear totalQuota confirmedCount -_id").lean(),
  ]);
  const quotaAvailability = quotaDoc
    ? {
        hajjYear: quotaDoc.hajjYear,
        isRegistrationOpen: quotaDoc.confirmedCount < quotaDoc.totalQuota,
        remainingQuota: Math.max(0, quotaDoc.totalQuota - quotaDoc.confirmedCount),
      }
    : null;
  return serializeDoc({ settings, packages, reviews, whyChooseUs, albums, quotaAvailability });
}

export async function getUmrahModuleData() {
  await ensureConnectedAndSeeded();
  const [packages, reviews, whyChooseUs, publicGroups] = await Promise.all([
    UmrahPackage.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Review.find({ isPublished: true, category: "umrah" }).sort({ displayOrder: 1 }).lean(),
    PageContent.findOne({ pageKey: "umrah", sectionKey: "why-choose-us" }).lean(),
    UmrahGroup.find({
      showAvailabilityPublicly: true,
      status: { $in: ["Active", "Sold Out"] },
      packageSlug: { $ne: "" },
    })
      .select("packageSlug groupCode groupName departureDate totalCapacity confirmedSeats status -_id")
      .sort({ departureDate: 1 })
      .lean(),
  ]);

  const groupMap = new Map<
    string,
    Array<{
      groupCode: string;
      groupName: string;
      departureDate?: Date | null;
      availableSeats: number;
      isSoldOut: boolean;
    }>
  >();
  for (const g of publicGroups) {
    const arr = groupMap.get(g.packageSlug) || [];
    const avail = Math.max(0, g.totalCapacity - g.confirmedSeats);
    arr.push({
      groupCode: g.groupCode,
      groupName: g.groupName,
      departureDate: g.departureDate,
      availableSeats: avail,
      isSoldOut: g.status === "Sold Out" || avail === 0,
    });
    groupMap.set(g.packageSlug, arr);
  }

  const enrichedPackages = packages.map((p) => ({
    ...p,
    publicDepartures: groupMap.get(p.slug) || [],
  }));

  return serializeDoc({ packages: enrichedPackages, reviews, whyChooseUs });
}

export async function getVisaRecruitmentData() {
  await ensureConnectedAndSeeded();
  const [countries, visaInfos, jobs, verifications, helpDesk, corporateClients, stories, reviews] =
    await Promise.all([
      Country.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      VisaInformation.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      OverseasJob.find({ isPublished: true, isActive: true }).sort({ displayOrder: 1 }).lean(),
      VerificationLink.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      HelpDesk.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      CorporateClient.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      SuccessStory.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      Review.find({ isPublished: true, category: "overseas" }).sort({ displayOrder: 1 }).lean(),
    ]);

  return serializeDoc({
    countries,
    visaInfos,
    jobs,
    verifications,
    helpDesk,
    corporateClients,
    stories,
    reviews,
  });
}

export async function getAirTicketsData() {
  await ensureConnectedAndSeeded();
  const [tickets, safeTransaction] = await Promise.all([
    AirTicket.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    PageContent.findOne({ pageKey: "air-tickets", sectionKey: "safe-transaction" }).lean(),
  ]);
  return serializeDoc({ tickets, safeTransaction });
}

export async function getToursData() {
  await ensureConnectedAndSeeded();
  const [tours, reviews] = await Promise.all([
    TourPackage.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Review.find({ isPublished: true, category: "tour" }).sort({ displayOrder: 1 }).lean(),
  ]);
  return serializeDoc({ tours, reviews });
}

export async function getMedicalSupportData() {
  await ensureConnectedAndSeeded();
  const [services, zeroHarassment, reviews, videos] = await Promise.all([
    MedicalService.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    PageContent.findOne({ pageKey: "medical", sectionKey: "zero-harassment" }).lean(),
    Review.find({ isPublished: true, category: { $in: ["medical", "overseas"] } }).sort({ displayOrder: 1 }).lean(),
    Video.find({ isPublished: true }).sort({ displayOrder: 1 }).limit(2).lean(),
  ]);
  return serializeDoc({ services, zeroHarassment, reviews, videos });
}

export async function getCompanyData() {
  await ensureConnectedAndSeeded();
  const [aboutUs, team, accreditations, albums, assets, videos, reviews, stories] = await Promise.all([
    PageContent.findOne({ pageKey: "company", sectionKey: "about-us" }).lean(),
    TeamMember.find({ isPublished: true, isActive: true }).sort({ displayOrder: 1 }).lean(),
    Accreditation.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    GalleryAlbum.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    MediaAsset.find().sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Video.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Review.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    SuccessStory.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
  ]);
  return serializeDoc({ aboutUs, team, accreditations, albums, assets, videos, reviews, stories });
}

export async function getSeoForRoute(routeKey: string) {
  await ensureConnectedAndSeeded();
  const seo = await SEOSettings.findOne({ routeKey }).lean();
  return serializeDoc(seo);
}

export async function getPageConfig(pageKey: string) {
  await ensureConnectedAndSeeded();
  const cfg = await PageConfig.findOne({ pageKey, isPublished: true }).lean();
  if (cfg) return serializeDoc(cfg);
  const fallback = DEFAULT_PAGE_CONFIGS.find((c) => c.pageKey === pageKey) || DEFAULT_PAGE_CONFIGS[0];
  return serializeDoc(fallback);
}

export async function getSearchCatalogData() {
  await ensureConnectedAndSeeded();
  const [hajjPkgs, umrahPkgs, countries, jobs, visaInfos, tickets, airlines, tours, medicals] =
    await Promise.all([
      HajjPackage.find({ isPublished: true }).select("slug title hajjYear durationDays price").sort({ displayOrder: 1 }).lean(),
      UmrahPackage.find({ isPublished: true }).select("slug title travelMonth durationDays makkahDistanceMeters price").sort({ displayOrder: 1 }).lean(),
      Country.find({ isPublished: true, isJobTabVisible: true }).select("slug name flagEmoji").sort({ displayOrder: 1 }).lean(),
      OverseasJob.find({ isPublished: true, isActive: true }).select("slug title countrySlug").sort({ displayOrder: 1 }).lean(),
      VisaInformation.find({ isPublished: true }).select("countrySlug visaType").lean(),
      AirTicket.find({ isPublished: true }).select("origin destination category airlineCode").lean(),
      Airline.find({ isActive: true }).select("code name").sort({ displayOrder: 1 }).lean(),
      TourPackage.find({ isPublished: true }).select("slug category destination duration").sort({ displayOrder: 1 }).lean(),
      MedicalService.find({ isPublished: true }).select("slug serviceType title").sort({ displayOrder: 1 }).lean(),
    ]);

  return serializeDoc({
    hajjPkgs,
    umrahPkgs,
    countries,
    jobs,
    visaInfos,
    tickets,
    airlines,
    tours,
    medicals,
  });
}
