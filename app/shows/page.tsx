"use cache";
import ShowsExplorer from "./shows-explorer";
import { getShowsPage } from "./data";

export default async function ShowsPage() {
  const initialPage = await getShowsPage(1);
  return <ShowsExplorer initialPage={initialPage} />;
}
