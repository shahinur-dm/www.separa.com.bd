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
} from "@/models";

let seedingPromise: Promise<void> | null = null;

export async function ensureConnectedAndSeeded() {
  await connectDB();
  const count = await WebsiteSettings.countDocuments();
  if (count === 0) {
    if (!seedingPromise) {
      seedingPromise = seedInitialDatabase()
        .then(() => {})
        .finally(() => {
          seedingPromise = null;
        });
    }
    await seedingPromise;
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
  const [settings, navigation] = await Promise.all([
    WebsiteSettings.findOne({ key: "primary" }).lean(),
    Navigation.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
  ]);
  return {
    settings: serializeDoc(settings),
    navigation: serializeDoc(navigation),
  };
}

export async function getHomepageData() {
  await ensureConnectedAndSeeded();
  const now = new Date();
  const [sections, banners, services, hajjPackages, umrahPackages, tourPackages, videos, accreditations] =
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
      Service.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
      HajjPackage.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(4).lean(),
      UmrahPackage.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(4).lean(),
      TourPackage.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(6).lean(),
      Video.find({ isPublished: true }).sort({ isFeatured: -1, displayOrder: 1 }).limit(4).lean(),
      Accreditation.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    ]);

  return serializeDoc({
    sections,
    banners,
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
  const [settings, packages, reviews, whyChooseUs, albums] = await Promise.all([
    WebsiteSettings.findOne({ key: "primary" }).lean(),
    HajjPackage.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Review.find({ isPublished: true, category: "hajj" }).sort({ displayOrder: 1 }).lean(),
    PageContent.findOne({ pageKey: "hajj", sectionKey: "why-choose-us" }).lean(),
    GalleryAlbum.find({ isPublished: true, category: "hajj" }).sort({ displayOrder: 1 }).lean(),
  ]);
  return serializeDoc({ settings, packages, reviews, whyChooseUs, albums });
}

export async function getUmrahModuleData() {
  await ensureConnectedAndSeeded();
  const [packages, reviews, whyChooseUs] = await Promise.all([
    UmrahPackage.find({ isPublished: true }).sort({ displayOrder: 1 }).lean(),
    Review.find({ isPublished: true, category: "umrah" }).sort({ displayOrder: 1 }).lean(),
    PageContent.findOne({ pageKey: "umrah", sectionKey: "why-choose-us" }).lean(),
  ]);
  return serializeDoc({ packages, reviews, whyChooseUs });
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
