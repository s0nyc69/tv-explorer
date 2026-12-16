"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { ShowsPageData } from "./data";

export default function ShowsExplorer({
  initialPage,
}: {
  initialPage: ShowsPageData;
}) {
  const [results, setResults] = useState(initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(initialPage.page);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isInitialRender = useRef(true);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadShows() {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({ page: String(page) });
      if (query) {
        params.set("q", query);
      }

      try {
        const response = await fetch(`/api/shows?${params}`, {
          signal: controller.signal,
        });
        const contentType = response.headers.get("content-type");
        const payload: unknown = contentType?.includes("application/json")
          ? await response.json()
          : null;

        if (!response.ok) {
          const message =
            typeof payload === "object" &&
            payload !== null &&
            "error" in payload &&
            typeof payload.error === "string"
              ? payload.error
              : `Unable to load shows (HTTP ${response.status}).`;
          throw new Error(message);
        }

        if (
          typeof payload !== "object" ||
          payload === null ||
          !("shows" in payload) ||
          !Array.isArray(payload.shows) ||
          !("page" in payload) ||
          typeof payload.page !== "number" ||
          !("hasNext" in payload) ||
          typeof payload.hasNext !== "boolean"
        ) {
          throw new Error("The shows API returned an invalid response.");
        }

        if (active) {
          setResults(payload as ShowsPageData);
          setPage(payload.page);
        }
      } catch (loadError) {
        if (active && !controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load shows.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadShows();

    return () => {
      active = false;
      controller.abort();
    };
  }, [page, query]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  }

  function clearSearch() {
    setSearchInput("");
    setPage(1);
    setQuery("");
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Discover
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Shows</h1>
        </div>
        <form
          className="flex w-full gap-2 sm:max-w-md"
          onSubmit={handleSearch}
          role="search"
        >
          <label className="sr-only" htmlFor="show-search">
            Search shows
          </label>
          <input
            id="show-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search shows..."
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-white outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          />
          <button
            type="submit"
            className="rounded-full bg-indigo-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            Search
          </button>
        </form>
      </div>

      {query && (
        <div className="mb-4 flex items-center justify-between gap-4 text-sm text-slate-300">
          <p>
            Search results for <span className="font-semibold text-white">“{query}”</span>
          </p>
          <button
            type="button"
            onClick={clearSearch}
            className="font-semibold text-indigo-300 hover:text-white"
          >
            Clear search
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-red-200"
        >
          {error}
        </p>
      )}

      <ul
        aria-busy={isLoading}
        className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 md:grid-cols-3 ${
          isLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        {results.shows.map((show) => (
          <li
            key={show.id}
            className="group relative isolate bg-gray-700 transition-shadow duration-300"
          >
            <span
              aria-hidden="true"
              className="fancy-gradient pointer-events-none absolute -inset-2 -z-10 rounded-xl opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-75 group-focus-within:opacity-75"
            />
            <Link
              href={`/shows/${show.id}`}
              className="relative block aspect-[2/3] overflow-hidden rounded-lg"
            >
              {show.image ? (
                <Image
                  src={show.image.medium}
                  alt={show.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center border-2 border-dashed bg-gray-200 p-4">
                  <span className="text-gray-500">No Image Available</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 max-h-20 overflow-hidden bg-gradient-to-t from-gray-950/95 via-gray-950/80 to-transparent px-4 pb-4 pt-8 transition-[max-height] duration-300 ease-in-out group-hover:max-h-60 group-focus-within:max-h-60">
                <h2 className="text-lg font-semibold">
                  {show.name} - ({show.premiered?.split("-")[0]})
                </h2>
                <p className="font-semibold text-white">
                  <span className="mr-1 text-amber-300" aria-hidden="true">
                    ★
                  </span>
                  {show.rating.average ?? "Not rated"}
                  {show.rating.average !== null && (
                    <span className="ml-1 text-sm font-normal text-slate-400">
                      / 10
                    </span>
                  )}
                </p>
                <ul className="mt-2 flex max-h-0 flex-wrap gap-2 overflow-hidden opacity-0 transition-[max-height,opacity] duration-300 group-hover:max-h-40 group-hover:opacity-100 group-focus-within:max-h-40 group-focus-within:opacity-100">
                  {show.genres.map((genre) => (
                    <li
                      key={genre}
                      className="rounded-full bg-gray-600 px-3 py-1 text-sm font-semibold text-gray-200"
                    >
                      {genre}
                    </li>
                  ))}
                </ul>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {!isLoading && results.shows.length === 0 && !error && (
        <p className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
          {query ? "No shows matched your search." : "No shows found."}
        </p>
      )}

      <nav
        aria-label="Show pages"
        className="mt-8 flex items-center justify-center gap-4"
      >
        <button
          type="button"
          onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
          disabled={page === 1 || isLoading || Boolean(query)}
          className="rounded-full border border-white/10 bg-white/5 px-5 py-2 font-medium text-slate-200 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <span aria-live="polite" className="text-sm text-slate-400">
          {query ? "Search results" : `Page ${page}`}
        </span>
        <button
          type="button"
          onClick={() => setPage((currentPage) => currentPage + 1)}
          disabled={!results.hasNext || isLoading || Boolean(query)}
          className="rounded-full border border-white/10 bg-white/5 px-5 py-2 font-medium text-slate-200 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </nav>
    </div>
  );
}
