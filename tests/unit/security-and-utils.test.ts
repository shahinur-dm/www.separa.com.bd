import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  encryptBuffer,
  decryptBuffer,
  signToken,
  verifySignedToken,
  sanitizeObject,
  stripHtml,
} from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { detectImageMimeFromMagic } from "@/lib/storage/media";
import { detectPrivateDocMime, scanUploadedBuffer } from "@/lib/storage/private-docs";
import {
  localizeField,
  formatCurrency,
  buildWhatsAppUrl,
  generateReferenceNumber,
  slugify,
} from "@/lib/utils";
import { DEFAULT_ROLES, hasPermission } from "@/lib/auth/permissions";

describe("Security & Cryptography", () => {
  it("hashes and verifies passwords with scrypt", async () => {
    const hash = await hashPassword("StrongPass!2026");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(await verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("encrypts and decrypts private documents with AES-256-GCM", () => {
    const plain = Buffer.from("Sensitive NID & Passport Payload 123456");
    const { encrypted, iv, authTag } = encryptBuffer(plain);
    expect(encrypted.equals(plain)).toBe(false);
    const decrypted = decryptBuffer(encrypted, iv, authTag);
    expect(decrypted.toString("utf8")).toBe(plain.toString("utf8"));
  });

  it("signs and verifies short-lived tokens and rejects tampered tokens", () => {
    const token = signToken({ docId: "abc", adminId: "u1" }, 120, "test-secret-1234567890123456789012");
    const valid = verifySignedToken<{ docId: string; adminId: string }>(
      token,
      "test-secret-1234567890123456789012"
    );
    expect(valid?.docId).toBe("abc");

    const tampered = `${token.slice(0, -2)}xx`;
    expect(verifySignedToken(tampered, "test-secret-1234567890123456789012")).toBeNull();
  });

  it("sanitizes NoSQL injection operators and prototype keys", () => {
    const dirty = {
      name: "Test",
      $gt: "",
      nested: { $ne: null, safe: 1, "a.b": 2 },
      __proto__: { admin: true },
    };
    const clean = sanitizeObject(dirty) as Record<string, unknown>;
    expect("$gt" in clean).toBe(false);
    expect((clean.nested as Record<string, unknown>).safe).toBe(1);
    expect("$ne" in (clean.nested as Record<string, unknown>)).toBe(false);
    expect("a.b" in (clean.nested as Record<string, unknown>)).toBe(false);
  });

  it("strips HTML tags cleanly", () => {
    expect(stripHtml('<script>alert(1)</script>Hello <b>World</b>')).toBe("alert(1)Hello World");
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 10000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});

describe("File Magic Bytes & Scanner", () => {
  it("detects PNG, JPEG, and PDF signatures and rejects executables", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const pdf = Buffer.from("%PDF-1.7 sample");
    const exe = Buffer.from([0x4d, 0x5a, 0x90, 0x00]);

    expect(detectImageMimeFromMagic(png)).toBe("image/png");
    expect(detectImageMimeFromMagic(jpg)).toBe("image/jpeg");
    expect(detectImageMimeFromMagic(exe)).toBeNull();
    expect(detectPrivateDocMime(pdf)).toBe("application/pdf");
    expect((await scanUploadedBuffer(exe, "application/pdf")).clean).toBe(false);
    expect((await scanUploadedBuffer(pdf, "application/pdf")).clean).toBe(true);
  });
});

describe("Localization, Formatting & RBAC", () => {
  it("falls back to English when Bengali field is empty", () => {
    expect(localizeField({ en: "Hajj 2028", bn: "" }, "bn")).toBe("Hajj 2028");
    expect(localizeField({ en: "Hajj 2028", bn: "হজ ২০২৮" }, "bn")).toBe("হজ ২০২৮");
  });

  it("formats BDT currency and builds WhatsApp deep links", () => {
    expect(formatCurrency(150000, "BDT", "en")).toContain("150,000");
    const wa = buildWhatsAppUrl("+880 1805-051199", "Hello DAC-JED");
    expect(wa).toBe("https://wa.me/8801805051199?text=Hello%20DAC-JED");
    expect(generateReferenceNumber("bkg")).toMatch(/^BKG-\d{8}-[A-F0-9]{6}$/);
    expect(slugify("Hajj 2028 — Package 1!")).toBe("hajj-2028-package-1");
  });

  it("verifies RBAC role permission boundaries", () => {
    const superAdmin = DEFAULT_ROLES.find((r) => r.slug === "super-admin")!;
    const support = DEFAULT_ROLES.find((r) => r.slug === "support-staff")!;
    expect(hasPermission(superAdmin.permissions, "access_private_docs")).toBe(true);
    expect(hasPermission(superAdmin.permissions, "manage_users")).toBe(true);
    expect(hasPermission(support.permissions, "view")).toBe(true);
    expect(hasPermission(support.permissions, "delete")).toBe(false);
    expect(hasPermission(support.permissions, "access_private_docs")).toBe(false);
  });
});
