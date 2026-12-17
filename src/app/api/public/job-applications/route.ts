import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { JobApplication } from "@/models/overseas";
import { PrivateDocument } from "@/models/engagement";
import { jobApplicationSchema } from "@/lib/validation/schemas";
import { generateReferenceNumber } from "@/lib/utils";
import { stripHtml } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { storeEncryptedPrivateDoc } from "@/lib/storage/private-docs";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`job-app:${ip}`, 15, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many job applications. Please try later." }, { status: 429 });
    }

    const contentType = request.headers.get("content-type") || "";
    let payload: Record<string, unknown>;
    let cvFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      payload = {
        jobId: String(formData.get("jobId") || ""),
        jobTitle: String(formData.get("jobTitle") || ""),
        countrySlug: String(formData.get("countrySlug") || ""),
        applicantName: String(formData.get("applicantName") || ""),
        mobile: String(formData.get("mobile") || ""),
        email: String(formData.get("email") || ""),
        experienceSummary: String(formData.get("experienceSummary") || ""),
        consentGiven: formData.get("consentGiven") !== "false",
        message: String(formData.get("message") || ""),
        sourcePage: String(formData.get("sourcePage") || "/visa"),
      };
      const file = formData.get("cvFile");
      if (file && file instanceof File && file.size > 0) cvFile = file;
    } else {
      payload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    }

    const parsed = jobApplicationSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    await connectDB();
    const d = parsed.data;
    const referenceNumber = generateReferenceNumber("JOB");
    const appDoc = await JobApplication.create({
      referenceNumber,
      jobId: d.jobId && d.jobId.length === 24 ? d.jobId : null,
      jobTitle: stripHtml(d.jobTitle),
      countrySlug: stripHtml(d.countrySlug),
      applicantName: stripHtml(d.applicantName),
      mobile: stripHtml(d.mobile),
      email: stripHtml(d.email || ""),
      experienceSummary: stripHtml(d.experienceSummary || ""),
      consentGiven: d.consentGiven,
      message: stripHtml(d.message || ""),
      sourcePage: stripHtml(d.sourcePage || "/visa"),
      status: "New",
    });

    if (cvFile) {
      if (!d.consentGiven) {
        return NextResponse.json({ error: "Consent is required to store CV files." }, { status: 400 });
      }
      const buf = Buffer.from(await cvFile.arrayBuffer());
      const stored = await storeEncryptedPrivateDoc({
        buffer: buf,
        originalName: cvFile.name,
        claimedMime: cvFile.type,
      });
      const privDoc = await PrivateDocument.create({
        ...stored,
        originalName: stripHtml(cvFile.name).slice(0, 150),
        documentType: "cv",
        ownerRefType: "JobApplication",
        ownerRefId: appDoc._id,
        consentGiven: true,
        consentAt: new Date(),
        retentionUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      });
      appDoc.privateCvDocId = privDoc._id;
      await appDoc.save();
    }

    return NextResponse.json(
      {
        referenceNumber: appDoc.referenceNumber,
        applicationId: String(appDoc._id),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Job application error:", err);
    const msg = err instanceof Error ? err.message : "Failed to submit job application.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
