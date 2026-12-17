import { connectDB, disconnectDB } from "../lib/db";
import { seedInitialDatabase } from "../lib/seed-data";

async function main() {
  if (process.env.NODE_ENV === "production" && !process.argv.includes("--force")) {
    console.error("Refusing to run development seed script in production without --force.");
    process.exit(1);
  }

  await connectDB();
  const result = await seedInitialDatabase();
  console.log(result.seeded ? "Database seeded with initial demonstration data." : "Database already seeded.");
  await disconnectDB();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
