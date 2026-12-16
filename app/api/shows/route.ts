import { getShowsPage, searchShows } from "../../shows/data";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const pageParam = searchParams.get("page") ?? "1";
  const page = Number(pageParam);

  if (!Number.isSafeInteger(page) || page < 1) {
    return Response.json(
      { error: "The page parameter must be a positive integer." },
      { status: 400 },
    );
  }

  const query = searchParams.get("q")?.trim() ?? "";
  if (query) {
    const shows = await searchShows(query);
    return Response.json({ shows, page: 1, hasNext: false });
  }

  return Response.json(await getShowsPage(page));
}
