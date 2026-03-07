import { LiveSearch } from "@/components/live-search";
import { getSearchDocuments } from "@/lib/content";

export default function SearchPage() {
  const docs = getSearchDocuments();

  return (
    <main>
      <h1 className="mb-2 text-3xl font-bold">搜索</h1>
      <p className="mb-5 text-zinc-600">支持实时搜索，包含文章正文。</p>
      <LiveSearch docs={docs} />
    </main>
  );
}
