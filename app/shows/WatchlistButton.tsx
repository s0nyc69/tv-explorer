"use client";

import { toggleWatchlist, useWatchlist, type WatchlistEntry } from "./watchlist-store";

export default function WatchlistButton({
  show,
  className,
  iconOnly = false,
}: {
  show: WatchlistEntry;
  className: string;
  iconOnly?: boolean;
}) {
  const { entries, error, ready } = useWatchlist();
  const isSaved = entries.some((entry) => entry.id === show.id);
  const label = isSaved ? "Remove from watchlist" : "Add to watchlist";

  const button = (
    <button
      type="button"
      aria-label={`${label}: ${show.name}`}
      aria-pressed={isSaved}
      disabled={!ready}
      onClick={() => toggleWatchlist(show)}
      className={className}
    >
      <span aria-hidden="true">{isSaved ? "✓" : "+"}</span>
      {iconOnly ? (
        <span className="sr-only">{label}</span>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );

  if (iconOnly) {
    return button;
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {button}
      {error && (
        <p role="alert" className="text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}