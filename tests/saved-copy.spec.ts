import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";
import { isDatabaseQuotaError } from "../src/lib/database-quota";
import { formatEventDate, formatEventTime } from "../src/lib/format";
import { STAND_IN_CONTENT } from "../src/lib/stand-in-content";

// Source and pure-function checks (no browser, no database). They guard the
// two things that keep the site inside the database's free allowance and up
// when it runs out — see src/lib/public-content.ts.

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

test.describe("database limit stand-in", () => {
  test("recognizes the provider's limit refusals, however they're worded", () => {
    for (const message of [
      "Invalid `prisma.event.findFirst()` invocation:\n\nError querying the database: ERROR: Your account or project has exceeded the quota. Upgrade your plan to increase limits.",
      "Your account or project has exceeded the compute time quota. Upgrade your plan to increase limits.",
      "Your project has exceeded the data transfer quota.",
    ]) {
      expect(isDatabaseQuotaError(new Error(message))).toBe(true);
    }
  });

  test("leaves every other failure alone", () => {
    for (const error of [
      new Error("Can't reach database server at `db.example.com:5432`"),
      new Error("The column `Event.soldOut` does not exist in the current database."),
      new Error("Timed out fetching a new connection from the connection pool"),
      "exceeded the quota",
      null,
    ]) {
      expect(isDatabaseQuotaError(error)).toBe(false);
    }
  });

  test("never offers tickets for sale", () => {
    const event = STAND_IN_CONTENT.activeEvent!;
    expect(event.soldOut).toBe(true);
    expect(event.buyLink).toBeNull();
    expect(formatEventDate(new Date(event.date))).toBe("Thursday, October 29, 2026");
    expect(formatEventTime(new Date(event.date))).toBe("9:00 PM");
  });
});

test.describe("saved copy", () => {
  // A public page querying the database itself is what let ordinary visitors
  // keep it awake all month.
  test("public pages never query the database directly", () => {
    for (const path of ["src/app/page.tsx", "src/app/past-events/page.tsx", "src/app/layout.tsx"]) {
      const source = readFileSync(path, "utf8");
      expect(source, path).not.toContain("@/lib/prisma");
      expect(source, path).not.toContain("getAboutContent");
    }
  });

  // Otherwise an admin's change wouldn't appear for up to an hour — including
  // marking an event sold out.
  test("every admin change to public content refreshes the saved copy", () => {
    const writes =
      /\b(?:prisma|tx)\.(?:event|ticketType|galleryItem|aboutContent)\.(?:create|createMany|update|updateMany|delete|deleteMany|upsert)\(|\bsetActiveEvent\(|\bupdateAboutContent\(/;
    const writers = [...sourceFiles("src/app/api/admin"), ...sourceFiles("src/app/admin")].filter((path) =>
      writes.test(readFileSync(path, "utf8"))
    );
    expect(writers.length).toBeGreaterThanOrEqual(9);
    for (const path of writers) {
      expect(readFileSync(path, "utf8"), path).toContain("refreshPublicContent()");
    }
  });
});
