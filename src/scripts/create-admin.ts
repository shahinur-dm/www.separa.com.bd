import { connectDB, disconnectDB } from "../lib/db";
import { hashPassword } from "../lib/security/crypto";
import { AdminUser, Role, Permission, PERMISSION_KEYS } from "../models/auth";
import { DEFAULT_ROLES } from "../lib/auth/permissions";

async function main() {
  const email = (process.argv[2] || process.env.INITIAL_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.argv[3] || process.env.INITIAL_ADMIN_PASSWORD || "";
  const name = process.argv[4] || process.env.INITIAL_ADMIN_NAME || "Super Administrator";

  if (!email || !password || password.length < 8) {
    console.error(
      "Usage: npm run create-admin -- <email> <password(min 8 chars)> [name]\nOr set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD in .env."
    );
    process.exit(1);
  }

  await connectDB();

  for (const key of PERMISSION_KEYS) {
    await Permission.updateOne(
      { key },
      { $setOnInsert: { key, label: key.replace(/_/g, " ").toUpperCase() } },
      { upsert: true }
    );
  }
  for (const role of DEFAULT_ROLES) {
    await Role.updateOne({ slug: role.slug }, { $setOnInsert: { ...role, isSystem: true } }, { upsert: true });
  }

  const passwordHash = await hashPassword(password);
  const existing = await AdminUser.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = name;
    existing.roleSlug = "super-admin";
    existing.roleName = "Super Admin";
    existing.isActive = true;
    existing.failedLoginAttempts = 0;
    existing.lockedUntil = null;
    await existing.save();
    console.log(`Updated Super Admin account: ${email}`);
  } else {
    await AdminUser.create({
      name,
      email,
      passwordHash,
      roleSlug: "super-admin",
      roleName: "Super Admin",
      isActive: true,
    });
    console.log(`Created Super Admin account: ${email}`);
  }

  await disconnectDB();
}

main().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
