import Link from "next/link";
import {
  formatDate,
  getAllPostsMeta,
  getArchive,
  getCategoryCount,
  getTagCount,
  toSlugSegment,
} from "@/lib/content";

export default function Home() {
  const posts = getAllPostsMeta();
  const tags = getTagCount(posts).slice(0, 12);
  const categories = getCategoryCount(posts);
  const archive = getArchive(posts).slice(0, 8);

  return (
    <main className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <section>
        <h1 className="mb-2 text-3xl font-bold tracking-tight">最新文章</h1>
        <p className="mb-8 text-zinc-600">记录技术、学习和项目复盘。</p>

        <div className="space-y-6">
          {posts.map((post) => (
            <article key={post.slug} className="rounded-xl border border-zinc-200 p-5">
              <div className="mb-2 text-sm text-zinc-500">
                {formatDate(post.date)} · {post.readingMinutes} 分钟
              </div>
              <h2 className="mb-2 text-2xl font-semibold">
                <Link href={`/posts/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mb-3 text-zinc-600">{post.description}</p>
              <div className="flex flex-wrap gap-2 text-sm">
                <Link
                  href={`/categories/${toSlugSegment(post.category)}`}
                  className="rounded-full border border-zinc-300 px-3 py-1"
                >
                  {post.category}
                </Link>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/tags/${toSlugSegment(tag)}`}
                    className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="space-y-8">
        <section className="rounded-xl border border-zinc-200 p-4">
          <h3 className="mb-3 text-lg font-semibold">分类</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((item) => (
              <li key={item.category} className="flex items-center justify-between">
                <Link href={`/categories/${toSlugSegment(item.category)}`}>{item.category}</Link>
                <span className="text-zinc-500">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-zinc-200 p-4">
          <h3 className="mb-3 text-lg font-semibold">标签</h3>
          <div className="flex flex-wrap gap-2 text-sm">
            {tags.map((item) => (
              <Link
                key={item.tag}
                href={`/tags/${toSlugSegment(item.tag)}`}
                className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700"
              >
                #{item.tag} ({item.count})
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 p-4">
          <h3 className="mb-3 text-lg font-semibold">归档</h3>
          <ul className="space-y-2 text-sm">
            {archive.map((item) => (
              <li key={item.month} className="flex items-center justify-between">
                <Link href={`/archive?month=${item.month}`}>{item.month}</Link>
                <span className="text-zinc-500">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </main>
  );
}
