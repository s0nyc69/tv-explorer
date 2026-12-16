"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "tv-explorer-watchlist";

export type WatchlistEntry = {
  id: number;
  name: string;
  genres: string[];
  premiered: string | null;
  rating: { average: number | null };
  image: { medium: string } | null;
};

type WatchlistSnapshot = {
  entries: WatchlistEntry[];
  error: string | null;
  ready: boolean;
};

const EMPTY_SNAPSHOT: WatchlistSnapshot = {
  entries: [],
  error: null,
  ready: false,
};

let snapshot = EMPTY_SNAPSHOT;
let cachedSerialized: string | null | undefined;
const listeners = new Set<() => void>();

function isWatchlistEntry(value: unknown): value is WatchlistEntry {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const entry = value as Record<string, unknown>;
  const rating = entry.rating;
  const image = entry.image;

  return (
    typeof entry.id === "number" &&
    typeof entry.name === "string" &&
    Array.isArray(entry.genres) &&
    entry.genres.every((genre) => typeof genre === "string") &&
    (typeof entry.premiered === "string" || entry.premiered === null) &&
    typeof rating === "object" &&
    rating !== null &&
    "average" in rating &&
    (typeof rating.average === "number" || rating.average === null) &&
    (image === null ||
      (typeof image === "object" &&
        image !== null &&
        "medium" in image &&
        typeof image.medium === "string"))
  );
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function refreshSnapshot() {
  if (typeof window === "undefined") {
    return snapshot;
  }

  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    snapshot = {
      entries: snapshot.entries,
      error: "Could not read the watchlist from browser storage.",
      ready: true,
    };
    return snapshot;
  }

  if (serialized === cachedSerialized && snapshot.ready) {
    return snapshot;
  }

  cachedSerialized = serialized;
  try {
    const stored: unknown = serialized ? JSON.parse(serialized) : [];
    if (!Array.isArray(stored) || !stored.every(isWatchlistEntry)) {
      throw new Error("Stored watchlist data has an invalid format.");
    }

    snapshot = { entries: stored, error: null, ready: true };
  } catch (error) {
    snapshot = {
      entries: [],
      error:
        error instanceof Error
          ? error.message
          : "Could not read the saved watchlist.",
      ready: true,
    };
  }

  return snapshot;
}

function getSnapshot() {
  return refreshSnapshot();
}

function getServerSnapshot() {
  return EMPTY_SNAPSHOT;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedSerialized = undefined;
      refreshSnapshot();
      notify();
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useWatchlist() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function toggleWatchlist(show: WatchlistEntry) {
  const current = refreshSnapshot();
  const exists = current.entries.some((entry) => entry.id === show.id);
  const entries = exists
    ? current.entries.filter((entry) => entry.id !== show.id)
    : [
        {
          id: show.id,
          name: show.name,
          genres: show.genres,
          premiered: show.premiered,
          rating: show.rating,
          image: show.image,
        },
        ...current.entries,
      ];

  try {
    const serialized = JSON.stringify(entries);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedSerialized = serialized;
    snapshot = { entries, error: null, ready: true };
    notify();
  } catch {
    snapshot = {
      entries: current.entries,
      error: "Could not save changes to the browser watchlist.",
      ready: true,
    };
    notify();
  }
}
