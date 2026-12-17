import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { connectDB, disconnectDB } from "@/lib/db";
import { seedInitialDatabase } from "@/lib/seed-data";
import {
  Service,
  TeamMember,
  Accreditation,
  VerificationLink,
  UmrahPackage,
  BookingRequest,
  CustomPackageRequest,
  HajjRegistration,
  JobApplication,
  EmployerDemand,
  Inquiry,
  PrivateDocument,
  AdminUser,
} from "@/models";
import { storeEncryptedPrivateDoc, readEncryptedPrivateDoc } from "@/lib/storage/private-docs";
import { hashPassword, verifyPassword } from "@/lib/security/crypto";
import { generateReferenceNumber } from "@/lib/utils";

describe("MongoDB Integration & Business Workflows", () => {
  beforeAll(async () => {
    process.env.USE_IN_MEMORY_DB = "true";
    process.env.PRIVATE_STORAGE_DIR = "./storage/test-private";
    await connectDB();
    await seedInitialDatabase();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  it("seeds all required collections idempotently with blueprint fidelity", async () => {
    const secondRun = await seedInitialDatabase();
    expect(secondRun.seeded).toBe(false);

    expect(await Service.countDocuments()).toBe(8);
    expect(await TeamMember.countDocuments()).toBe(12);
    expect(await Accreditation.countDocuments()).toBe(5);
    expect(await VerificationLink.countDocuments()).toBe(9);
    expect(await UmrahPackage.countDocuments()).toBeGreaterThanOrEqual(3);
  });

  it("executes full Umrah package + booking + status update lifecycle", async () => {
    const pkg = await UmrahPackage.create({
      title: { en: "Integration Test Umrah", bn: "টেস্ট ওমরাহ" },
      slug: `test-umrah-${Date.now()}`,
      category: "14-day",
      durationDays: 14,
      price: 155000,
      isPublished: true,
    });

    const booking = await BookingRequest.create({
      referenceNumber: generateReferenceNumber("BKG"),
      bookingType: "umrah",
      itemId: String(pkg._id),
      itemSlug: pkg.slug,
      itemTitle: pkg.title.en,
      customerName: "Tariq Ahmed",
      phone: "+8801711000000",
      travelersCount: 2,
      status: "New",
    });

    expect(booking.referenceNumber).toMatch(/^BKG-/);

    const updated = await BookingRequest.findByIdAndUpdate(
      booking._id,
      { $set: { status: "Confirmed", adminNotes: "Verified by desk" } },
      { new: true }
    );
    expect(updated?.status).toBe("Confirmed");
    expect(updated?.adminNotes).toBe("Verified by desk");
  });

  it("persists CustomPackageRequest, EmployerDemand, and Contact Inquiry", async () => {
    const custom = await CustomPackageRequest.create({
      referenceNumber: generateReferenceNumber("CUM"),
      packageType: "umrah",
      fullName: "Nadia Rahman",
      phone: "+8801811223344",
      durationDays: 14,
      adults: 2,
      children: 1,
      makkahDistanceMeters: 500,
      madinahDistanceMeters: 400,
    });
    expect(custom.makkahDistanceMeters).toBe(500);

    const demand = await EmployerDemand.create({
      referenceNumber: generateReferenceNumber("EMP"),
      companyName: "Resort Partner MV",
      country: "Maldives",
      contactPerson: "Hassan",
      email: "hr@resort.mv",
      phoneOrWhatsapp: "+9607778889",
      jobCategory: "Housekeeping",
      workerPreset: "20",
      requiredWorkers: 20,
    });
    expect(demand.requiredWorkers).toBe(20);

    const inquiry = await Inquiry.create({
      referenceNumber: generateReferenceNumber("INQ"),
      name: "Kamal Hossain",
      phone: "+8801911000011",
      message: "Please share Hajj 2028 pre-registration schedule.",
    });
    expect(inquiry.status).toBe("New");
  });

  it("encrypts and stores NID/Passport private documents separately from public media", async () => {
    const fakePdf = Buffer.from("%PDF-1.4\nPrivate Passport Scan Content");
    const stored = await storeEncryptedPrivateDoc({
      buffer: fakePdf,
      originalName: "passport-scan.pdf",
      claimedMime: "application/pdf",
    });

    const privDoc = await PrivateDocument.create({
      ...stored,
      originalName: "passport-scan.pdf",
      documentType: "passport",
      ownerRefType: "HajjRegistration",
      consentGiven: true,
      consentAt: new Date(),
      retentionUntil: new Date(Date.now() + 86400000),
    });

    const reg = await HajjRegistration.create({
      referenceNumber: generateReferenceNumber("HREG"),
      stepStage: "pre-registration",
      fullName: "Mahmudul Hasan",
      phone: "+8801700112233",
      consentGiven: true,
      consentAt: new Date(),
      privateDocumentIds: [privDoc._id],
    });
    expect(reg.privateDocumentIds).toHaveLength(1);

    const decrypted = await readEncryptedPrivateDoc(privDoc.storageKey, privDoc.iv, privDoc.authTag);
    expect(decrypted.toString("utf8")).toContain("Private Passport Scan Content");
  });

  it("stores JobApplication and verifies AdminUser credentials", async () => {
    const jobApp = await JobApplication.create({
      referenceNumber: generateReferenceNumber("JOB"),
      jobTitle: "Waiter",
      countrySlug: "kuwait",
      applicantName: "Sajib Mia",
      mobile: "+8801611002233",
    });
    expect(jobApp.status).toBe("New");

    const admin = await AdminUser.create({
      name: "Test Admin",
      email: `testadmin-${Date.now()}@example.com`,
      passwordHash: await hashPassword("AdminPass123!"),
      roleSlug: "super-admin",
      roleName: "Super Admin",
    });
    expect(await verifyPassword("AdminPass123!", admin.passwordHash)).toBe(true);
  });
});
