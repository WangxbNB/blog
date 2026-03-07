import { GET as getRss } from "@/app/rss.xml/route";

export async function GET(request: Request) {
  return getRss(request);
}
