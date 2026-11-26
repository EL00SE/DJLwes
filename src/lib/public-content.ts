import { cache } from "react";
import { revalidateTag, unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ABOUT_CONTENT_ID } from "@/lib/about-content";
import { isDatabaseUnavailableError } from "@/lib/database-unavailable";
import { STAND_IN_CONTENT } from "@/lib/stand-in-content";

// Everything the public pages show, served from a saved copy so that
// visitors (and bots) don't query the database. The database sleeps after
// five idle minutes and its free plan is billed by time awake: querying on
// every visit kept it up around the clock, used the month's allowance and
// took the site down. Public pages must read through getPublicContent(),
// never from prisma directly.

const CACHE_TAG = "public-content";

// Admin saves refresh the copy immediately (refreshPublicContent below);
// this is only the safety net for anything that changes the database some
// other way. At most one database wake-up per hour.
const MAX_AGE_SECONDS = 60 * 60;

const eventFields = {
  id: true,
  title: true,
  description: true,
  date: true,
  location: true,
  coverImage: true,
  coverImageFocalPoint: true,
} as const;

// One loader for the whole public site, so a refresh wakes the database
// once. Dates become strings here because the saved copy is JSON.
async function readFromDatabase() {
  const [activeEvent, pastEvents, about] = await Promise.all([
    prisma.event.findFirst({
      where: { isActive: true },
      select: {
        ...eventFields,
        buyLink: true,
        soldOut: true,
        buyDisclaimer: true,
        entryRequirements: true,
        lineup: true,
        ticketTypes: {
          orderBy: { priceCents: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            priceCents: true,
            quantityRemaining: true,
            quantityTotal: true,
          },
        },
      },
    }),
    prisma.event.findMany({
      where: { isActive: false },
      orderBy: { date: "desc" },
      select: {
        ...eventFields,
        galleryItems: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, type: true, url: true, caption: true, focalPoint: true },
        },
      },
    }),
    prisma.aboutContent.findUnique({
      where: { id: ABOUT_CONTENT_ID },
      select: { bio: true, photos: true, instagramPosts: true },
    }),
  ]);

  return {
    activeEvent: activeEvent && { ...activeEvent, date: activeEvent.date.toISOString() },
    pastEvents: pastEvents.map((event) => ({ ...event, date: event.date.toISOString() })),
    about: about ?? { bio: "", photos: [] as string[], instagramPosts: [] as string[] },
  };
}

export type StoredContent = Awaited<ReturnType<typeof readFromDatabase>>;

// Bump the key whenever the shape returned above changes: the saved copy
// outlives deployments.
const readSavedCopy = unstable_cache(readFromDatabase, ["public-content-v1"], {
  tags: [CACHE_TAG],
  revalidate: MAX_AGE_SECONDS,
});

function withDates(content: StoredContent) {
  return {
    activeEvent: content.activeEvent && {
      ...content.activeEvent,
      date: new Date(content.activeEvent.date),
    },
    pastEvents: content.pastEvents.map((event) => ({ ...event, date: new Date(event.date) })),
    about: content.about,
  };
}

/** The public site's content. When the database is unavailable (plan limit
 * reached, or unreachable) an existing saved copy keeps being served — Next
 * does that by itself when a refresh fails. Only when there's no saved copy
 * to serve does this fall back to the built-in stand-in, flagged by
 * `isStandIn`. Any other database error is thrown as usual. The stand-in is
 * never saved, so real content returns as soon as the database does. */
export const getPublicContent = cache(async function getPublicContent() {
  try {
    // One retry, so a single dropped connection (a database still waking
    // up) doesn't put the stand-in in front of someone.
    const content = await readSavedCopy().catch((error) => {
      if (!isDatabaseUnavailableError(error)) throw error;
      return readSavedCopy();
    });
    return { ...withDates(content), isStandIn: false };
  } catch (error) {
    if (!isDatabaseUnavailableError(error)) throw error;
    console.error("Database unavailable and no saved copy: serving the stand-in page.", error);
    return { ...withDates(STAND_IN_CONTENT), isStandIn: true };
  }
});

/** Call after any admin change to events, tickets, gallery or About, so the
 * next visit loads it fresh. */
export function refreshPublicContent() {
  revalidateTag(CACHE_TAG, { expire: 0 });
}
