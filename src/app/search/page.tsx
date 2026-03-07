import Link from "next/link";
import { getAllPostsMeta } from "@/lib/content";
import { searchPosts } from "@/lib/search";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const results = q ? searchPosts(q) : [];
  const totalPosts = getAllPostsMeta().length;

  return (
    <main>
      <h1 className="mb-2 text-3xl font-bold">搜索</h1>
      <p className="mb-5 text-zinc-600">当前共 {totalPosts} 篇文章</p>

      <form className="mb-8" action="/search" method="get">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="输入关键词，例如：Next.js"
          className="w-full rounded-xl border border-zinc-300 px-4 py-3"
        />
      </form>

      {q ? (
        <p className="mb-4 text-sm text-zinc-600">
          关键词 “{q}” 共匹配到 {results.length} 条结果
        </p>
      ) : null}

      <div className="space-y-4">
        {results.map((post) => (
          <article key={post.slug} className="rounded-xl border border-zinc-200 p-4">
            <h2 className="mb-1 text-xl font-semibold">
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mb-1 text-zinc-600">{post.description}</p>
            <p className="text-sm text-zinc-500">分类：{post.category}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
