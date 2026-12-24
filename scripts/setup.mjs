import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
try {
  writeFileSync(
    ".env.local",
    "ADMIN_TOKEN=" + randomBytes(32).toString("hex") + "\n",
    { mode: 0o600, flag: "wx" },
  );
  console.log("Created .env.local. Keep ADMIN_TOKEN private.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log(
    "Preserved existing .env.local. Check ADMIN_TOKEN before using /admin/.",
  );
}
