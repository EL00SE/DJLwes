"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { Spinner } from "@/components/spinner";
import { FocalPointPicker } from "@/components/admin/focal-point-picker";

// Matches the actual aspect ratios coverImage gets shown at across the
// site — see event-hero.tsx (which is the one that varies by
// breakpoint) and past-event-section.tsx.
const COVER_IMAGE_PREVIEW_SHAPES = [
  { label: "Hero (mobile)", aspectClassName: "aspect-[4/5]" },
  { label: "Hero (tablet)", aspectClassName: "aspect-[5/4]" },
  { label: "Past event", aspectClassName: "aspect-[4/5]" },
];

export type EventFormInitialValues = {
  id: string;
  title: string;
  description: string;
  /** Already formatted for a `datetime-local` input (Israel-local wall time). */
  dateLocalValue: string;
  location: string;
  coverImage: string;
  coverImageFocalPoint: string;
  buyLink: string;
  lineup: string;
  entryRequirements: string;
  buyDisclaimer: string;
  isActive: boolean;
  soldOut: boolean;
};

export function EventForm({ initial }: { initial?: EventFormInitialValues }) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [dateLocalValue, setDateLocalValue] = useState(initial?.dateLocalValue ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [coverImageFocalPoint, setCoverImageFocalPoint] = useState(
    initial?.coverImageFocalPoint ?? "50% 50%"
  );
  const [buyLink, setBuyLink] = useState(initial?.buyLink ?? "");
  const [lineup, setLineup] = useState(initial?.lineup ?? "");
  const [entryRequirements, setEntryRequirements] = useState(initial?.entryRequirements ?? "");
  const [buyDisclaimer, setBuyDisclaimer] = useState(initial?.buyDisclaimer ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? false);
  const [soldOut, setSoldOut] = useState(initial?.soldOut ?? false);

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
      });
      setCoverImage(blob.url);
      // A new photo makes any previous focal point meaningless.
      setCoverImageFocalPoint("50% 50%");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
      // Allow re-selecting the same file (e.g. after fixing something and
      // re-uploading) — otherwise the browser won't fire onChange again.
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!coverImage) {
      setError("Upload a cover image before saving.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const body = {
        title,
        description,
        date: dateLocalValue,
        location,
        coverImage,
        coverImageFocalPoint,
        buyLink,
        lineup,
        entryRequirements,
        buyDisclaimer,
        isActive,
        soldOut,
      };
      const res = await fetch(isEdit ? `/api/admin/events/${initial!.id}` : "/api/admin/events", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Something went wrong. Please try again.");
      }
      router.push("/admin/events");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">Title</span>
        <input
          required
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">Description</span>
        <textarea
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
            Date &amp; time
          </span>
          <input
            required
            type="datetime-local"
            value={dateLocalValue}
            onChange={(e) => setDateLocalValue(e.target.value)}
            className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/40"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">Location</span>
          <input
            required
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/40"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          Buy link <span className="normal-case text-ink-faint">(Shmor Makom checkout page)</span>
        </span>
        <input
          type="url"
          value={buyLink}
          onChange={(e) => setBuyLink(e.target.value)}
          placeholder="https://..."
          className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
        <span className="text-xs text-ink-faint">
          Leave blank while pricing/tickets aren&apos;t set up in Shmor Makom yet — the homepage shows a
          disabled button until this is filled in.
        </span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          Lineup <span className="normal-case text-ink-faint">(optional, one act per line)</span>
        </span>
        <textarea
          rows={3}
          value={lineup}
          onChange={(e) => setLineup(e.target.value)}
          placeholder={"Nadia K\nJonas R"}
          className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
        <span className="text-xs text-ink-faint">
          Leave blank to hide the lineup section on the homepage entirely.
        </span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          Entry requirements{" "}
          <span className="normal-case text-ink-faint">(optional, one rule per line)</span>
        </span>
        <textarea
          rows={3}
          value={entryRequirements}
          onChange={(e) => setEntryRequirements(e.target.value)}
          placeholder={"Mixed groups only after 1am\nValid ID required\n21+"}
          className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
        <span className="text-xs text-ink-faint">
          Shown to buyers before they click through to Shmor Makom — door policies, ID rules, age limits,
          that kind of thing. Leave blank to hide the section entirely.
        </span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          Buy button disclaimer <span className="normal-case text-ink-faint">(optional)</span>
        </span>
        <textarea
          rows={2}
          value={buyDisclaimer}
          onChange={(e) => setBuyDisclaimer(e.target.value)}
          placeholder="All sales are final — tickets are non-refundable and non-transferable."
          className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent/40"
        />
        <span className="text-xs text-ink-faint">
          A short note shown right under the Buy Tickets button. Leave blank to hide it entirely.
        </span>
      </label>

      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">Cover image</span>
        <div className="flex flex-wrap items-center gap-4">
          {!coverImage && (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-dashed border-line text-center font-mono text-[10px] text-ink-faint">
              No image
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-1.5">
            {/* min-w-0 on the input itself matters, not just its wrapper
                — a flex item's default min-width:auto blocks it from
                ever shrinking below its content's natural size, and a
                native file input's internal button+label combo can be
                wider than the space actually available on a phone. */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              disabled={isUploading}
              className="min-w-0 text-sm text-ink-muted file:mr-3 file:rounded-full file:border file:border-line-strong file:bg-transparent file:px-4 file:py-1.5 file:font-mono file:text-xs file:uppercase file:tracking-[0.15em] file:text-ink-muted"
            />
            {isUploading && (
              <span className="flex items-center gap-1.5 font-mono text-xs text-accent-bright">
                <Spinner size={13} /> Uploading…
              </span>
            )}
          </div>
        </div>

        {coverImage && (
          <div className="mt-2 rounded-xl border border-line bg-bg/40 p-4">
            <FocalPointPicker
              src={coverImage}
              value={coverImageFocalPoint}
              onChange={setCoverImageFocalPoint}
              previewShapes={COVER_IMAGE_PREVIEW_SHAPES}
            />
          </div>
        )}
      </div>

      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-line-strong"
        />
        <span>
          Make this the live event on the homepage
          <span className="ml-1.5 text-ink-faint">(replaces whichever event is active now)</span>
        </span>
      </label>

      <label className="flex items-start gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={soldOut}
          onChange={(e) => setSoldOut(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-line-strong"
        />
        <span>
          Sold out
          <span className="ml-1.5 text-ink-faint">
            (replaces the Buy Tickets button with a disabled &quot;Sold out&quot; one, so no one is sent
            to buy tickets that aren&apos;t there — untick it to put tickets back on sale)
          </span>
        </span>
      </label>

      {error && (
        <p role="alert" className="text-sm text-magenta">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-mono text-sm uppercase tracking-[0.2em] text-on-accent shadow-[0_0_30px_-6px_var(--color-accent)] transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-50"
        >
          {isSubmitting && <Spinner size={14} />}
          {isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Create event"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/events")}
          className="rounded-full border border-line-strong px-6 py-3 font-mono text-sm uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
