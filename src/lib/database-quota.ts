/** True only for the database provider's "you've used up your plan"
 * refusal (Neon: "Your account or project has exceeded the quota", and its
 * "...the compute time quota" / "...the data transfer quota" variants).
 * Matched on the message because Prisma surfaces it with no error code of
 * its own. Deliberately narrow: every other failure should still surface as
 * an error rather than be papered over with the stand-in page. */
export function isDatabaseQuotaError(error: unknown): boolean {
  return error instanceof Error && /exceeded the (?:[a-z ]+ )?quota/i.test(error.message);
}
