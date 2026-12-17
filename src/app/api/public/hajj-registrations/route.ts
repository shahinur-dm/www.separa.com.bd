import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { HajjRegistration } from "@/models/pilgrimage";
import { PrivateDocument } from "@/models/engagement";
import { hajjRegistrationSchema } from "@/lib/validation/schemas";
import { generateReferenceNumber } from "@/lib/utils";
import { stripHtml } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { storeEncryptedPrivateDoc } from "@/lib/storage/private-docs";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`hajj-reg:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    }

    const formData = await request.formData();
    const payload = {
      stepStage: String(formData.get("stepStage") || "pre-registration"),
      fullName: String(formData.get("fullName") || ""),
      phone: String(formData.get("phone") || ""),
      email: String(formData.get("email") || ""),
      nidNumber: String(formData.get("nidNumber") || ""),
      passportNumber: String(formData.get("passportNumber") || ""),
      district: String(formData.get("district") || ""),
      packageSlug: String(formData.get("packageSlug") || ""),
      notes: String(formData.get("notes") || ""),
      consentGiven: formData.get("consentGiven") === "true",
      sourcePage: String(formData.get("sourcePage") || "/hajj/register"),
    };

    const parsed = hajjRegistrationSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    await connectDB();
    const d = parsed.data;
    const referenceNumber = generateReferenceNumber("HREG");
    const consentAt = new Date();
    const retentionUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year configurable retention

    const registration = await HajjRegistration.create({
      referenceNumber,
      stepStage: d.stepStage,
      fullName: stripHtml(d.fullName),
      phone: stripHtml(d.phone),
      email: stripHtml(d.email || ""),
      nidLast4: d.nidNumber ? stripHtml(d.nidNumber).slice(-4) : "",
      passportLast4: d.passportNumber ? stripHtml(d.passportNumber).slice(-4) : "",
      district: stripHtml(d.district || ""),
      packageSlug: stripHtml(d.packageSlug || ""),
      notes: stripHtml(d.notes || ""),
      consentGiven: true,
      consentAt,
      sourcePage: stripHtml(d.sourcePage || "/hajj/register"),
      status: "New",
    });

    const docIds = [];
    const fileEntries: Array<{ field: string; type: "nid" | "passport" }> = [
      { field: "nidFile", type: "nid" },
      { field: "passportFile", type: "passport" },
    ];

    for (const entry of fileEntries) {
      const file = formData.get(entry.field);
      if (file && file instanceof File && file.size > 0) {
        const buf = Buffer.from(await file.arrayBuffer());
        const stored = await storeEncryptedPrivateDoc({
          buffer: buf,
          originalName: file.name,
          claimedMime: file.type,
        });
        const privDoc = await PrivateDocument.create({
          ...stored,
          originalName: stripHtml(file.name).slice(0, 150),
          documentType: entry.type,
          ownerRefType: "HajjRegistration",
          ownerRefId: registration._id,
          consentGiven: true,
          consentAt,
          retentionUntil,
        });
        docIds.push(privDoc._id);
      }
    }

    if (docIds.length > 0) {
      registration.privateDocumentIds = docIds;
      await registration.save();
    }

    return NextResponse.json(
      {
        referenceNumber: registration.referenceNumber,
        registrationId: String(registration._id),
        documentsEncryptedCount: docIds.length,
        disclaimer:
          "Agency submission recorded. Official Government Hajj Pre-Registration / Final Registration is processed via authorized Ministry of Religious Affairs channels.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Hajj registration error:", err);
    const msg = err instanceof Error ? err.message : "Failed to submit Hajj registration.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
