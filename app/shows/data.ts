import { cacheLife } from "next/cache";

const SHOWS_PER_PAGE = 24;
const TVMAZE_PAGE_SIZE = 250;

export type Show = {
  id: number;
  name: string;
  genres: string[];
  premiered: string | null;
  rating: { average: number | null };
  image: { medium: string } | null;
  summary: string | null;
};

export type ShowsPageData = {
  shows: Show[];
  page: number;
  hasNext: boolean;
};

async function getTvMazePage(page: number): Promise<Show[]> {
  "use cache";
  cacheLife("default");

  const res = await fetch(`https://api.tvmaze.com/shows?page=${page}`);
  if (res.status === 404) {
    return [];
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch TVMaze page ${page}: ${res.status}`);
  }

  return res.json();
}

export async function getShowsPage(page: number): Promise<ShowsPageData> {
  "use cache";
  cacheLife("default");

  const start = (page - 1) * SHOWS_PER_PAGE;
  const sourcePage = Math.floor(start / TVMAZE_PAGE_SIZE);
  const offset = start % TVMAZE_PAGE_SIZE;
  const sourceShows = await getTvMazePage(sourcePage);
  const shows = sourceShows.slice(offset, offset + SHOWS_PER_PAGE);
  let hasNext = offset + SHOWS_PER_PAGE < sourceShows.length;

  if (
    sourceShows.length === TVMAZE_PAGE_SIZE &&
    offset + SHOWS_PER_PAGE >= TVMAZE_PAGE_SIZE
  ) {
    const needed = Math.max(
      0,
      SHOWS_PER_PAGE - (sourceShows.length - offset),
    );
    const nextShows = await getTvMazePage(sourcePage + 1);
    shows.push(...nextShows.slice(0, needed));
    hasNext = nextShows.length > needed;
  }

  return { shows, page, hasNext };
}

export async function searchShows(query: string): Promise<Show[]> {
  "use cache";
  cacheLife("default");

  const res = await fetch(
    `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to search shows: ${res.status}`);
  }

  const results: Array<{ show: Show }> = await res.json();
  return results.map(({ show }) => show);
}
