import type { StoredContent } from "@/lib/public-content";

/** The homepage as it normally looked, shown only while the database is
 * unavailable (plan limit reached) AND there's no saved copy to serve (see
 * public-content.ts). It's a snapshot taken on 2026-10-27, so it does not
 * follow later changes made in the admin — update it here if this page ever
 * needs to show something newer. Past events aren't included: that page
 * says it's briefly unavailable instead. */
export const STAND_IN_CONTENT: StoredContent = {
  activeEvent: {
    id: "stand-in",
    title: "HALLOWEEN: هالو وين؟ 🎃",
    description: [
      "This Halloween…",
      "the night gets darker.",
      "The music gets heavier.",
      "And the memories get dangerous. 🩸",
      "",
      "📅 DATE: 29/10/26  THURSDAY",
      "🕘 OPEN DOORS: 21:00",
      "",
      "🎧 ON THE DECKS",
      "💿 DJ LWES",
      "💿 DJ CARLOS",
      "",
      "🕸️ HALLOWEEN: OLD SCHOOL EDITION",
      "The biggest throwbacks, old-school anthems, guilty pleasures, club classics & all the songs you forgot you loved.",
      "",
      "No boring moments.",
      "No safe choices.",
      "Just one night to lose yourself. 🩸🪩",
      "",
      "📍 OLD SCHOOL CLUB",
      "",
      "NO REFUNDS - you can use the ticket for the next event contact us!",
    ].join("\n"),
    // 21:00 in Israel on 29 October (standard time, UTC+2).
    date: "2026-10-29T19:00:00.000Z",
    location: "OLD SCHOOL CLUB, HAIFA",
    coverImage:
      "https://svinpin88ugsom5w.public.blob.vercel-storage.com/Hallo%20ween-pzIcLZYpZrtlcIg3og9DbX5vM6dRqs.png",
    coverImageFocalPoint: "50% 50%",
    buyLink: null,
    soldOut: true,
    buyDisclaimer: null,
    entryRequirements: "COSTUMES ONLY\nID'S REQUIRED\nMIXED GROUPS\n18+",
    lineup: "DJ LWES\nDJ CARLOS",
    ticketTypes: [],
  },
  pastEvents: [],
  about: {
    bio: "DJ Lwes has spent the last few years building Etfe El Boiler from a one-room warehouse night into Haifa's home for deep, hypnotic house — low lights, loud subs, no phones on the floor. Every set is a slow build: no big drops, no filler, just a room that locks in together for six hours straight.",
    photos: [
      "https://svinpin88ugsom5w.public.blob.vercel-storage.com/UNDER%202MB-kJldUq0s6VJoIcR4lUYWXXJ6z36R0Y.png",
    ],
    instagramPosts: [],
  },
};
