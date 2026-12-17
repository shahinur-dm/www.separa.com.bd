import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { EmployerDemand } from "@/models/overseas";
import { employerDemandSchema } from "@/lib/validation/schemas";
import { generateReferenceNumber } from "@/lib/utils";
import { sanitizeObject, stripHtml } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rl = checkRateLimit(`emp-demand:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = employerDemandSchema.safeParse(sanitizeObject(raw));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    await connectDB();
    const d = parsed.data;
    const referenceNumber = generateReferenceNumber("EMP");

    const created = await EmployerDemand.create({
      referenceNumber,
      companyName: stripHtml(d.companyName),
      country: stripHtml(d.country),
      companyAddress: stripHtml(d.companyAddress || ""),
      contactPerson: stripHtml(d.contactPerson),
      designation: stripHtml(d.designation || ""),
      email: stripHtml(d.email),
      phoneOrWhatsapp: stripHtml(d.phoneOrWhatsapp),
      jobCategory: stripHtml(d.jobCategory),
      workerPreset: d.workerPreset,
      requiredWorkers: d.requiredWorkers,
      salaryDetails: stripHtml(d.salaryDetails || ""),
      contractDuration: stripHtml(d.contractDuration || ""),
      additionalRequirements: stripHtml(d.additionalRequirements || ""),
      sourcePage: stripHtml(d.sourcePage || "/visa/corporate-clients"),
      status: "New",
    });

    return NextResponse.json(
      {
        referenceNumber: created.referenceNumber,
        demandId: String(created._id),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Employer demand error:", err);
    return NextResponse.json({ error: "Failed to submit employer demand." }, { status: 500 });
  }
}
