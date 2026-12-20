import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { detectImageMimeFromMagic } from "./media";

export const FAVICON_PNG_SPECS = [
  { name: "favicon-16x16.png", size: 16, flattenWhite: false },
  { name: "favicon-32x32.png", size: 32, flattenWhite: false },
  { name: "favicon-48x48.png", size: 48, flattenWhite: false },
  { name: "apple-touch-icon.png", size: 180, flattenWhite: true },
  { name: "icon-192x192.png", size: 192, flattenWhite: false },
  { name: "icon-512x512.png", size: 512, flattenWhite: false },
] as const;

export type FaviconAssetName =
  | "favicon.ico"
  | (typeof FAVICON_PNG_SPECS)[number]["name"];

export type FaviconBundleBuffers = Record<FaviconAssetName, Buffer>;

export const MAX_FAVICON_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Checks if buffer starts with standard ICO signature (00 00 01 00). */
export function isIcoBuffer(buf: Buffer): boolean {
  return (
    buf.length >= 22 &&
    buf[0] === 0 &&
    buf[1] === 0 &&
    buf[2] === 1 &&
    buf[3] === 0
  );
}

/** Checks if buffer is an XML/SVG vector document. */
export function isSvgBuffer(buf: Buffer): boolean {
  const head = buf.subarray(0, 512).toString("utf8").trimStart();
  return head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"));
}

/** Extracts the highest-resolution embedded PNG frame from a multi-image ICO file. */
export function extractLargestPngFromIco(buf: Buffer): Buffer | null {
  if (!isIcoBuffer(buf)) return null;
  const count = buf.readUInt16LE(4);
  if (count <= 0 || buf.length < 6 + count * 16) return null;

  let best: { size: number; slice: Buffer } | null = null;
  for (let i = 0; i < count; i++) {
    const entryOffset = 6 + i * 16;
    const rawW = buf[entryOffset] || 256;
    const rawH = buf[entryOffset + 1] || 256;
    const bytesInRes = buf.readUInt32LE(entryOffset + 8);
    const imageOffset = buf.readUInt32LE(entryOffset + 12);
    if (
      bytesInRes <= 8 ||
      imageOffset < 6 + count * 16 ||
      imageOffset + bytesInRes > buf.length
    ) {
      continue;
    }
    const slice = buf.subarray(imageOffset, imageOffset + bytesInRes);
    // PNG magic check inside ICO directory entry
    if (slice[0] === 0x89 && slice[1] === 0x50 && slice[2] === 0x4e && slice[3] === 0x47) {
      const dim = Math.max(rawW, rawH);
      if (!best || dim > best.size) {
        best = { size: dim, slice: Buffer.from(slice) };
      }
    }
  }
  return best ? best.slice : null;
}

/** Packs multiple PNG buffers (16x16, 32x32, 48x48) into a standard Windows/browser .ico binary. */
export function encodePngsToIco(entries: Array<{ size: number; png: Buffer }>): Buffer {
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirTotal = dirEntrySize * entries.length;
  const totalBytes =
    headerSize + dirTotal + entries.reduce((sum, item) => sum + item.png.length, 0);

  const out = Buffer.alloc(totalBytes);
  out.writeUInt16LE(0, 0); // Reserved
  out.writeUInt16LE(1, 2); // Type 1 = ICO
  out.writeUInt16LE(entries.length, 4);

  let dataOffset = headerSize + dirTotal;
  entries.forEach((entry, index) => {
    const dirPos = headerSize + index * dirEntrySize;
    const dimByte = entry.size >= 256 ? 0 : entry.size;
    out[dirPos] = dimByte;
    out[dirPos + 1] = dimByte;
    out[dirPos + 2] = 0; // Palette count
    out[dirPos + 3] = 0; // Reserved
    out.writeUInt16LE(1, dirPos + 4); // Color planes
    out.writeUInt16LE(32, dirPos + 6); // Bits per pixel
    out.writeUInt32LE(entry.png.length, dirPos + 8);
    out.writeUInt32LE(dataOffset, dirPos + 12);

    entry.png.copy(out, dataOffset);
    dataOffset += entry.png.length;
  });

  return out;
}

/** Validates uploaded favicon image bytes and produces all 7 resized web/app icon files. */
export async function generateFaviconBundle(
  inputBuffer: Buffer
): Promise<FaviconBundleBuffers> {
  if (inputBuffer.length === 0 || inputBuffer.length > MAX_FAVICON_UPLOAD_BYTES) {
    throw new Error("Favicon file must be between 1 byte and 5 MB.");
  }

  let normalizedInput = inputBuffer;
  const isSvg = isSvgBuffer(inputBuffer);
  if (isIcoBuffer(inputBuffer)) {
    const extracted = extractLargestPngFromIco(inputBuffer);
    if (!extracted) {
      throw new Error(
        "Legacy BMP-only ICO files are not supported. Upload a modern PNG-encoded ICO, PNG, SVG, WebP, or JPG."
      );
    }
    normalizedInput = extracted;
  } else if (!isSvg) {
    const mime = detectImageMimeFromMagic(inputBuffer);
    if (!mime) {
      throw new Error("Unsupported image format. Please upload PNG, SVG, JPG, WebP, or ICO.");
    }
  }

  // Render vector/raster cleanly onto a 512x512 master canvas first
  const master = isSvg
    ? await sharp(normalizedInput, { density: 300 })
        .resize(512, 512, {
          fit: "contain",
          background: { r: 255, g: 255, b: 255, alpha: 0 },
          kernel: "lanczos3",
        })
        .png()
        .toBuffer()
    : await sharp(normalizedInput, { failOn: "error" })
        .rotate()
        .resize(512, 512, {
          fit: "contain",
          background: { r: 255, g: 255, b: 255, alpha: 0 },
          kernel: "lanczos3",
        })
        .png()
        .toBuffer();

  const entries = await Promise.all(
    FAVICON_PNG_SPECS.map(async (spec) => {
      let pipeline = sharp(master).resize(spec.size, spec.size, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
        kernel: "lanczos3",
      });
      if (spec.flattenWhite) {
        pipeline = pipeline.flatten({ background: "#FFFFFF" });
      }
      const png = await pipeline.png({ compressionLevel: 9 }).toBuffer();
      return [spec.name, png] as const;
    })
  );

  const byName = Object.fromEntries(entries) as Record<
    (typeof FAVICON_PNG_SPECS)[number]["name"],
    Buffer
  >;

  const icoBuffer = encodePngsToIco([
    { size: 16, png: byName["favicon-16x16.png"] },
    { size: 32, png: byName["favicon-32x32.png"] },
    { size: 48, png: byName["favicon-48x48.png"] },
  ]);

  return {
    "favicon.ico": icoBuffer,
    ...byName,
  };
}

/**
 * Extracts the iconic blue 'S + swoosh + airplane' emblem from the original SEPARA logo
 * without squeezing tiny wordmarks, placing it on a crisp rounded white badge for browser clarity.
 */
export async function buildDefaultBrandFaviconSource(
  separaLogoPath = path.resolve(process.cwd(), "public/images/brand/separa-logo.png")
): Promise<Buffer> {
  const { data, info } = await sharp(separaLogoPath)
    .extract({ left: 0, top: 0, width: 112, height: 76 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * 4;
      // Remove adjacent 'E' stem (x >= 85, y >= 28) and bottom text region (y >= 74)
      if ((x >= 85 && y >= 28) || y >= 74) {
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = 0;
        continue;
      }

      const r = data[idx] ?? 255;
      const g = data[idx + 1] ?? 255;
      const b = data[idx + 2] ?? 255;
      const minC = Math.min(r, g, b);
      const spread = Math.max(r, g, b) - minC;
      if (r > 236 && g > 236 && b > 236) {
        data[idx + 3] = 0;
      } else if (minC > 205 && spread < 18) {
        data[idx + 3] = Math.round(((236 - minC) / 31) * 255);
      }
    }
  }

  const cleanMark = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim()
    .png()
    .toBuffer();

  const meta = await sharp(cleanMark).metadata();
  const markW = meta.width || 110;
  const markH = meta.height || 74;

  // Slightly trim inner margins so mark occupies ~78% of 512px badge width for strong legibility at 16px
  const targetW = 404;
  const targetH = Math.round((markH / markW) * targetW);
  const scaledMark = await sharp(cleanMark)
    .resize(targetW, targetH, { kernel: "lanczos3" })
    .png()
    .toBuffer();

  const badgeSvg = Buffer.from(
    `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="496" height="496" rx="112" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="14"/>
    </svg>`
  );

  const compositeTop = Math.round((512 - targetH) / 2) - 4;
  const compositeLeft = Math.round((512 - targetW) / 2);

  return sharp(badgeSvg)
    .composite([{ input: scaledMark, left: compositeLeft, top: Math.max(16, compositeTop) }])
    .png()
    .toBuffer();
}

export async function writeDefaultFaviconsToPublic(): Promise<void> {
  const sourcePng = await buildDefaultBrandFaviconSource();
  const bundle = await generateFaviconBundle(sourcePng);
  const publicDir = path.resolve(process.cwd(), "public");

  await Promise.all(
    (Object.keys(bundle) as FaviconAssetName[]).map((name) =>
      fs.writeFile(path.join(publicDir, name), bundle[name])
    )
  );

  const manifest = {
    name: "Shukran Air International & SEPARA Overseas",
    short_name: "Shukran & SEPARA",
    description:
      "Hajj 2028, Umrah Packages, Visa Information, Air Ticket Special Fares, Tour Packages & Medical Support.",
    start_url: "/en",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0057D9",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };

  await fs.writeFile(
    path.join(publicDir, "site.webmanifest"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );
}
