import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { PrivateDocument } from "@/models/engagement";
import { getAdminSession, logAdminActivity } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import {
  createPrivateDocDownloadToken,
  readEncryptedPrivateDoc,
  verifyPrivateDocDownloadToken,
} from "@/lib/storage/private-docs";

/**
 * Generates short-lived download token or streams decrypted private document
 * strictly for authenticated administrators with `access_private_docs` permission.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const token = request.nextUrl.searchParams.get("token");
    const mode = request.nextUrl.searchParams.get("mode"); // "token" returns short-lived signed URL

    const admin = await getAdminSession();
    if (!admin || !hasPermission(admin.permissions, "access_private_docs")) {
      return NextResponse.json(
        { error: "Forbidden: private document access requires access_private_docs permission." },
        { status: admin ? 403 : 401, headers: { "X-Robots-Tag": "noindex, nofollow" } }
      );
    }

    await connectDB();
    const doc = await PrivateDocument.findOne({ _id: id, isDeleted: false });
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (mode === "token") {
      const signed = createPrivateDocDownloadToken(String(doc._id), admin.userId);
      return NextResponse.json(
        {
          downloadUrl: `/api/admin/private-docs/${doc._id}?token=${encodeURIComponent(signed)}`,
          expiresInSeconds: 120,
        },
        { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } }
      );
    }

    if (token) {
      const verified = verifyPrivateDocDownloadToken(token);
      if (!verified || verified.docId !== String(doc._id) || verified.adminId !== admin.userId) {
        return NextResponse.json({ error: "Invalid or expired download token" }, { status: 403 });
      }
    }

    const decrypted = await readEncryptedPrivateDoc(doc.storageKey, doc.iv, doc.authTag);
    doc.accessCount += 1;
    doc.lastAccessedAt = new Date();
    await doc.save();

    await logAdminActivity({
      admin,
      action: "ACCESS_PRIVATE_DOC",
      module: "private-documents",
      targetId: String(doc._id),
      summary: `Accessed encrypted ${doc.documentType.toUpperCase()} document (${doc.ownerRefType})`,
    });

    return new NextResponse(new Uint8Array(decrypted), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(doc.originalName)}"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Private document access error:", err);
    return NextResponse.json({ error: "Failed to retrieve private document" }, { status: 500 });
  }
}
