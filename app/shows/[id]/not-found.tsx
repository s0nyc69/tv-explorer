import Link from "next/link";

export default function ShowNotFound() {
  return (
    <section className="max-w-5xl mx-auto fancy-gradient mt-6 rounded-3xl p-px">
      <div className="rounded-[23px] bg-linear-to-br from-indigo-950 via-purple-950 to-pink-950 px-6 py-16 text-center sm:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
          Show not found
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          We couldn’t find that show
        </h1>
        <p className="mx-auto mt-4 max-w-md text-slate-300">
          The show may have been removed, or the ID may be incorrect.
        </p>
        <Link
          href="/shows"
          className="fancy-gradient mt-8 inline-flex rounded-full p-px text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
        >
          <span className="rounded-full bg-linear-to-r from-indigo-950 via-purple-950 to-pink-950 px-5 py-3 transition-colors hover:from-indigo-900 hover:via-purple-900 hover:to-pink-900">
            Browse shows
          </span>
        </Link>
      </div>
    </section>
  );
}
