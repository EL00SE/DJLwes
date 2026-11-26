/** True when the database won't serve us at all: the provider's "you've used
 * up your plan" refusal, or no connection. Both are needed for the plan
 * limit, because where the site is hosted Neon's refusal arrives as Prisma's
 * "Can't reach database server" (seen in the live logs), indistinguishable
 * from an outage; the "exceeded the quota" wording is what the same refusal
 * looks like from elsewhere. Matched on the message because Prisma gives
 * neither an error code. Deliberately narrow: bad queries, schema mismatches,
 * wrong credentials and the like still surface as errors. */
export function isDatabaseUnavailableError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /exceeded the (?:[a-z ]+ )?quota|can't reach database server/i.test(error.message)
  );
}
