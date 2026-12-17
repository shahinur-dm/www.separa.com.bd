import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { getEnv } from "@/lib/env";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export function detectImageMimeFromMagic(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  // GIF: GIF87a or GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return "image/gif";
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // AVIF / HEIF ftyp box
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") return "image/avif";
  return null;
}

export interface ProcessedImageResult {
  filename: string;
  originalName: string;
  url: string;
  webpUrl: string;
  avifUrl: string;
  thumbnailUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
}

export async function processAndStoreImage(
  inputBuffer: Buffer,
  originalName: string,
  claimedMime: string
): Promise<ProcessedImageResult> {
  const env = getEnv();

  if (inputBuffer.length > env.maxImageUploadBytes) {
    throw new Error(`Image exceeds maximum limit of ${env.maxImageUploadBytes / (1024 * 1024)} MB`);
  }

  const detectedMime = detectImageMimeFromMagic(inputBuffer);
  if (!detectedMime || !ALLOWED_IMAGE_MIME.has(detectedMime)) {
    throw new Error(`Unsupported or invalid image format (${claimedMime || "unknown"})`);
  }

  const baseId = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const safeSubdir = new Date().toISOString().slice(0, 7); // YYYY-MM
  const targetDir = path.resolve(process.cwd(), env.uploadDir, safeSubdir);
  await fs.mkdir(targetDir, { recursive: true });

  const pipeline = sharp(inputBuffer, { failOn: "error" }).rotate();
  const meta = await pipeline.metadata();
  const origW = meta.width || 1200;
  const origH = meta.height || 800;

  // Resize if wider than 1920px while strictly preserving original aspect ratio
  const resized = sharp(inputBuffer).rotate().resize({
    width: 1920,
    height: 1920,
    fit: "inside",
    withoutEnlargement: true,
  });

  const webpFilename = `${baseId}.webp`;
  const avifFilename = `${baseId}.avif`;
  const thumbFilename = `${baseId}-thumb.webp`;

  const [webpInfo] = await Promise.all([
    resized.clone().webp({ quality: 82 }).toFile(path.join(targetDir, webpFilename)),
    resized.clone().avif({ quality: 65 }).toFile(path.join(targetDir, avifFilename)),
    sharp(inputBuffer)
      .rotate()
      .resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(targetDir, thumbFilename)),
  ]);

  const urlPrefix = `/api/media/${safeSubdir}`;

  return {
    filename: webpFilename,
    originalName,
    url: `${urlPrefix}/${webpFilename}`,
    webpUrl: `${urlPrefix}/${webpFilename}`,
    avifUrl: `${urlPrefix}/${avifFilename}`,
    thumbnailUrl: `${urlPrefix}/${thumbFilename}`,
    mimeType: detectedMime,
    sizeBytes: webpInfo.size,
    width: webpInfo.width || origW,
    height: webpInfo.height || origH,
  };
}

export async function removeStoredMediaFiles(urls: string[]): Promise<void> {
  const env = getEnv();
  const rootDir = path.resolve(process.cwd(), env.uploadDir);

  for (const url of urls) {
    if (!url || !url.startsWith("/api/media/")) continue;
    const relPath = url.replace("/api/media/", "");
    const resolved = path.resolve(rootDir, relPath);
    if (!resolved.startsWith(rootDir)) continue;
    await fs.unlink(resolved).catch(() => {});
  }
}
