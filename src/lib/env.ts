import crypto from "crypto";

function getDevFallbackSecret(label: string): string {
  const globalStore = globalThis as unknown as { __devSecrets?: Record<string, string> };
  if (!globalStore.__devSecrets) globalStore.__devSecrets = {};
  if (!globalStore.__devSecrets[label]) {
    globalStore.__devSecrets[label] = crypto
      .createHash("sha256")
      .update(`shukran-separa-local-${label}-${process.cwd()}`)
      .digest("hex");
  }
  return globalStore.__devSecrets[label];
}

export function getEnv() {
  const isProd = process.env.NODE_ENV === "production";
  const useInMemoryDb = process.env.USE_IN_MEMORY_DB === "true";

  return {
    nodeEnv: process.env.NODE_ENV || "development",
    isProd,
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
    siteName: process.env.NEXT_PUBLIC_SITE_NAME || "Shukran Air International & SEPARA Overseas",
    mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/shukran_separa",
    useInMemoryDb,
    sessionSecret: process.env.SESSION_SECRET || getDevFallbackSecret("session"),
    privateDocEncryptionKey: process.env.PRIVATE_DOC_ENCRYPTION_KEY || getDevFallbackSecret("doc-enc"),
    privateDocTokenSecret: process.env.PRIVATE_DOC_TOKEN_SECRET || getDevFallbackSecret("doc-token"),
    storageDriver: (process.env.STORAGE_DRIVER || "local") as "local" | "s3",
    uploadDir:
      process.env.UPLOAD_DIR ||
      (process.env.VERCEL === "1" ? "/tmp/shukran-uploads" : "./storage/uploads"),
    privateStorageDir:
      process.env.PRIVATE_STORAGE_DIR ||
      (process.env.VERCEL === "1" ? "/tmp/shukran-private" : "./storage/private"),
    maxImageUploadBytes: Number(process.env.MAX_IMAGE_UPLOAD_MB || 10) * 1024 * 1024,
    maxPrivateDocBytes: Number(process.env.MAX_PRIVATE_DOC_MB || 8) * 1024 * 1024,
  };
}

export function assertProductionRuntimeSecrets() {
  const isProd = process.env.NODE_ENV === "production";
  const useInMemoryDb = process.env.USE_IN_MEMORY_DB === "true";
  if (!isProd || useInMemoryDb) return;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required in production.");
  }
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET (min 32 chars) is required in production.");
  }
  if (!process.env.PRIVATE_DOC_ENCRYPTION_KEY || process.env.PRIVATE_DOC_ENCRYPTION_KEY.length < 32) {
    throw new Error("PRIVATE_DOC_ENCRYPTION_KEY (min 32 chars) is required in production.");
  }
}
