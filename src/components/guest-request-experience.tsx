"use client";

// UNUSED — dormant since ticket checkout moved to a Shmor-Makom-hosted link.
// Nothing imports this component, so no request submitted through it
// could actually reach a live page. The admin approve/decline UI for
// GuestRequest rows (admin/page.tsx, guest-request-actions.ts) is still
// live — it just currently has no intake feeding it. Kept in case this
// request-then-approve flow gets revived later.
import { useRef } from "react";
import { GuestRequestPanel } from "@/components/guest-request-panel";
import { TicketTierInfoCard } from "@/components/ticket-tiers-info";
import type { TicketTypeSummary } from "@/components/ticket-type-card";

// Matches the `lg:` breakpoint the grid below switches on — see
// event-experience.tsx for the full rationale (also matches the header's
// own sticky/scrolls-away breakpoint).
const STACKED_LAYOUT_QUERY = "(max-width: 1023px)";

export function GuestRequestExperience({
  eventId,
  eventTitle,
  ticketTypes,
}: {
  eventId: string;
  eventTitle: string;
  ticketTypes: TicketTypeSummary[];
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  function scrollToPanel() {
    const isStackedLayout =
      typeof window !== "undefined" && window.matchMedia(STACKED_LAYOUT_QUERY).matches;
    if (isStackedLayout) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 0);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-10">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-ink-faint">
            Ticket tiers
          </h2>
          <button
            type="button"
            onClick={scrollToPanel}
            className="rounded-full bg-accent px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] text-on-accent transition-opacity hover:opacity-90 active:opacity-80 lg:hidden"
          >
            Request to Join
          </button>
        </div>
        {ticketTypes.length === 0 ? (
          <p className="text-ink-muted">Ticket details haven&apos;t been posted for this event yet.</p>
        ) : (
          ticketTypes.map((ticketType) => (
            <TicketTierInfoCard key={ticketType.id} ticketType={ticketType} />
          ))
        )}
      </div>

      <GuestRequestPanel eventId={eventId} eventTitle={eventTitle} panelRef={panelRef} />
    </div>
  );
}
