import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Show } from "../data";
import WatchlistButton from "../WatchlistButton";
import LikeButton from "../LikeButton";

async function getShow(id: string): Promise<Show | null> {
  "use cache";
  const res = await fetch(`https://api.tvmaze.com/shows/${id}`);
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch show ${id}: ${res.status}`);
  }
  return res.json();
}

async function ShowDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) {
    notFound();
  }

  const show = await getShow(id);
  if (!show) {
    notFound();
  }

  return (
    <section className="fancy-gradient mt-6 overflow-hidden rounded-3xl p-px shadow-2xl shadow-black/30">
      <div className="grid overflow-hidden rounded-[23px] bg-linear-to-br from-indigo-950 via-purple-950 to-pink-950 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="relative aspect-[2/3] bg-slate-800 md:aspect-auto md:min-h-[620px]">
          {show.image ? (
            <Image
              src={show.image.medium}
              alt={`${show.name} poster`}
              loading="eager"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
              preload
            />
          ) : (
            <div className="flex h-full min-h-72 items-center justify-center bg-linear-to-br from-slate-700 to-slate-950 p-8 text-center text-slate-400">
              Poster unavailable
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/50 via-transparent to-transparent md:bg-linear-to-r" />
        </div>

        <div className="flex flex-col p-6 sm:p-9 lg:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
            TV Series <span className="text-slate-500">· #{show.id}</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {show.name}
          </h1>
          <div className="flex gap-4">
            <WatchlistButton
              show={show}
              className="fancy-gradient p-2 mt-5 inline-flex items-center gap-2 self-start rounded-full text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <LikeButton className="p-2 mt-5 inline-flex items-center gap-2 self-start rounded-full text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 disabled:cursor-not-allowed disabled:opacity-60" />
          </div>

          <ul className="mt-6 flex flex-wrap gap-2">
            {show.genres.length > 0 ? (
              show.genres.map((genre) => (
                <li
                  key={genre}
                  className="rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1 text-sm font-medium text-indigo-100"
                >
                  {genre}
                </li>
              ))
            ) : (
              <li className="text-sm text-slate-400">No genres listed</li>
            )}
          </ul>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Premiered
              </p>
              <p className="mt-2 font-semibold text-white">
                {show.premiered ?? "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Rating
              </p>
              <p className="mt-2 font-semibold text-white">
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
            </div>
          </div>

          <div
            className="mt-8 space-y-4 text-base leading-7 text-slate-300 [&_a]:text-indigo-300 [&_a]:underline [&_a]:underline-offset-4 [&_b]:font-semibold [&_b]:text-white [&_p]:mb-4 [&_p:last-child]:mb-0"
            dangerouslySetInnerHTML={{
              __html: show.summary || "<p>No summary available.</p>",
            }}
          />
        </div>
      </div>
    </section>
  );
}

export default function ShowDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <article className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <Link
        href="/shows"
        className="fancy-gradient inline-flex items-center gap-2 rounded-full p-px text-sm font-medium text-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-950 via-purple-950 to-pink-950 px-4 py-2 transition-colors hover:from-indigo-900 hover:via-purple-900 hover:to-pink-900 hover:text-white">
          <span aria-hidden="true">←</span> Back to shows
        </span>
      </Link>
      <Suspense
        fallback={
          <div className="fancy-gradient mt-6 rounded-3xl p-px">
            <div className="h-[480px] animate-pulse rounded-[23px] bg-linear-to-br from-indigo-950 via-purple-950 to-pink-950 sm:h-[620px]" />
          </div>
        }
      >
        <ShowDetails params={params} />
      </Suspense>
    </article>
  );
}
