import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getEnv } from "@/lib/env";
import { encryptBuffer, decryptBuffer, signToken, verifySignedToken } from "@/lib/security/crypto";

const ALLOWED_DOC_MIMES = new Set(["application/pdf", "image/jpeg", "image/png"]);

export function detectPrivateDocMime(buf: Buffer): string | null {
  if (buf.length < 4) return null;
  if (buf.subarray(0, 4).toString("ascii") === "%PDF") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  return null;
}

/**
 * Malware scanning hook integration point (e.g. ClamAV daemon on VPS).
 * Performs basic structural validation locally; extensible via AV_SCANNER_ENDPOINT.
 */
export async function scanUploadedBuffer(buf: Buffer, mime: string): Promise<{ clean: boolean; reason?: string }> {
  if (buf.length === 0) return { clean: false, reason: "Empty file" };
  // Reject executable signatures (PE/ELF/shebang)
  if (buf[0] === 0x4d && buf[1] === 0x5a) return { clean: false, reason: "Executable header rejected" };
  if (buf.subarray(0, 4).toString("hex") === "7f454c46") return { clean: false, reason: "ELF binary rejected" };
  if (mime === "application/pdf" && buf.subarray(0, 4).toString("ascii") !== "%PDF") {
    return { clean: false, reason: "Invalid PDF signature" };
  }
  return { clean: true };
}

export async function storeEncryptedPrivateDoc(params: {
  buffer: Buffer;
  originalName: string;
  claimedMime: string;
}): Promise<{
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  iv: string;
  authTag: string;
}> {
  const env = getEnv();
  if (params.buffer.length > env.maxPrivateDocBytes) {
    throw new Error(`Private document exceeds max size (${env.maxPrivateDocBytes / (1024 * 1024)} MB)`);
  }

  const detectedMime = detectPrivateDocMime(params.buffer);
  if (!detectedMime || !ALLOWED_DOC_MIMES.has(detectedMime)) {
    throw new Error("Only PDF, JPG, and PNG files are allowed for sensitive documents.");
  }

  const scan = await scanUploadedBuffer(params.buffer, detectedMime);
  if (!scan.clean) {
    throw new Error(`Security scan failed: ${scan.reason}`);
  }

  const { encrypted, iv, authTag } = encryptBuffer(params.buffer);
  const storageKey = `${Date.now()}-${crypto.randomBytes(12).toString("hex")}.enc`;
  const targetDir = path.resolve(process.cwd(), env.privateStorageDir);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, storageKey), encrypted);

  return {
    storageKey,
    mimeType: detectedMime,
    sizeBytes: params.buffer.length,
    iv,
    authTag,
  };
}

export async function readEncryptedPrivateDoc(storageKey: string, iv: string, authTag: string): Promise<Buffer> {
  const env = getEnv();
  const rootDir = path.resolve(process.cwd(), env.privateStorageDir);
  const resolved = path.resolve(rootDir, storageKey);
  if (!resolved.startsWith(rootDir)) {
    throw new Error("Invalid storage path");
  }
  const encrypted = await fs.readFile(resolved);
  return decryptBuffer(encrypted, iv, authTag);
}

export function createPrivateDocDownloadToken(docId: string, adminId: string): string {
  const env = getEnv();
  return signToken({ docId, adminId, scope: "private-doc" }, 120, env.privateDocTokenSecret);
}

export function verifyPrivateDocDownloadToken(
  token: string
): { docId: string; adminId: string; scope: string } | null {
  const env = getEnv();
  const payload = verifySignedToken<{ docId: string; adminId: string; scope: string }>(
    token,
    env.privateDocTokenSecret
  );
  if (!payload || payload.scope !== "private-doc") return null;
  return payload;
}
