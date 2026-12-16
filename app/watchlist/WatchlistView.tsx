"use client";

import Link from "next/link";
import ShowCard from "../shows/ShowCard";
import { useWatchlist } from "../shows/watchlist-store";

export default function WatchlistView() {
  const { entries, error, ready } = useWatchlist();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Saved for later
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">My Watchlist</h1>
        </div>
        <Link
          href="/shows"
          className="text-sm font-semibold text-indigo-300 transition-colors hover:text-white"
        >
          Browse shows →
        </Link>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-red-200"
        >
          {error}
        </p>
      )}

      {!ready ? (
        <p
          aria-live="polite"
          className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300"
        >
          Loading your watchlist…
        </p>
      ) : entries.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {entries.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center">
          <p className="text-slate-300">Your watchlist is empty.</p>
          <Link
            href="/shows"
            className="mt-4 inline-flex rounded-full bg-indigo-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-400"
          >
            Find a show
          </Link>
        </div>
      )}
    </div>
  );
}
