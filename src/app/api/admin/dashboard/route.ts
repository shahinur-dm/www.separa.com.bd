import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth/session";
import {
  HajjPackage,
  UmrahPackage,
  TourPackage,
  OverseasJob,
  AirTicket,
  BookingRequest,
  Inquiry,
  JobApplication,
  EmployerDemand,
  CustomPackageRequest,
  HajjRegistration,
  MediaAsset,
  ActivityLog,
  WebsiteSettings,
} from "@/models";

export async function GET() {
  const auth = await requireAdminApi("view");
  if (!auth.ok) return auth.response;

  await connectDB();

  const [
    totalHajjPackages,
    totalUmrahPackages,
    totalTourPackages,
    activeJobListings,
    activeAirTickets,
    newBookingRequests,
    newInquiries,
    totalJobApplications,
    totalEmployerDemands,
    pendingCustomQuotes,
    totalHajjRegistrations,
    totalMediaAssets,
    recentBookings,
    recentInquiries,
    recentActivities,
    settings,
  ] = await Promise.all([
    HajjPackage.countDocuments(),
    UmrahPackage.countDocuments(),
    TourPackage.countDocuments(),
    OverseasJob.countDocuments({ isActive: true, isPublished: true }),
    AirTicket.countDocuments({ isPublished: true }),
    BookingRequest.countDocuments({ status: "New" }),
    Inquiry.countDocuments({ status: "New" }),
    JobApplication.countDocuments(),
    EmployerDemand.countDocuments(),
    CustomPackageRequest.countDocuments({ status: "New" }),
    HajjRegistration.countDocuments(),
    MediaAsset.countDocuments(),
    BookingRequest.find().sort({ createdAt: -1 }).limit(5).lean(),
    Inquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
    WebsiteSettings.findOne({ key: "primary" }).select("whatsappClicksCount defaultHajjYear").lean(),
  ]);

  return NextResponse.json({
    stats: {
      totalHajjPackages,
      totalUmrahPackages,
      totalTourPackages,
      activeJobListings,
      activeAirTickets,
      newBookingRequests,
      newInquiries,
      totalJobApplications,
      totalEmployerDemands,
      pendingCustomQuotes,
      totalHajjRegistrations,
      totalMediaAssets,
      whatsappClicksCount: settings?.whatsappClicksCount || 0,
      defaultHajjYear: settings?.defaultHajjYear || "2028",
    },
    recentBookings,
    recentInquiries,
    recentActivities,
  });
}
