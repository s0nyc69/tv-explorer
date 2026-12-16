import Image from "next/image";
import Link from "next/link";
import type { Show } from "./data";
import WatchlistButton from "./WatchlistButton";
import LikeButton from "./LikeButton";

type ShowCardData = Pick<
  Show,
  "id" | "name" | "genres" | "premiered" | "rating" | "image"
>;

export default function ShowCard({ show }: { show: ShowCardData }) {
  return (
    <li className="group relative isolate bg-gray-700 transition-shadow duration-300">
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
      <LikeButton className="absolute left-3 top-3 z-10 rounded-full border border-white/20 bg-slate-950/80 px-3 py-2 text-sm text-white shadow-lg backdrop-blur transition-colors hover:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300" />
      <WatchlistButton
        show={show}
        iconOnly
        className="absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-slate-950/80 text-xl text-white shadow-lg backdrop-blur transition-colors hover:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </li>
  );
}
