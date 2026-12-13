import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL?.trim() ?? "";
if (!url) {
  console.log("migrate: no DATABASE_URL, skipping");
  process.exit(0);
}

execSync("npx prisma migrate deploy", { stdio: "inherit" });
