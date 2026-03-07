import Link from "next/link";
import { formatDate, getAllPostsMeta } from "@/lib/content";

type Props = {
  searchParams: Promise<{ month?: string }>;
};

export default async function ArchivePage({ searchParams }: Props) {
  const { month } = await searchParams;
  const posts = getAllPostsMeta().filter((post) => {
    if (!month) {
      return true;
    }

    return post.date.startsWith(month);
  });

  return (
    <main>
      <h1 className="mb-2 text-3xl font-bold">归档</h1>
      <p className="mb-6 text-zinc-600">{month ? `${month} 的文章` : "全部历史文章"}</p>
      <div className="space-y-5">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-xl border border-zinc-200 p-4">
            <div className="mb-1 text-sm text-zinc-500">{formatDate(post.date)}</div>
            <h2 className="mb-1 text-xl font-semibold">
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="text-zinc-600">{post.description}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
