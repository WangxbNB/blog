import Link from "next/link";
import { formatDate, fromSlugSegment, getAllPostsMeta, toSlugSegment } from "@/lib/content";

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  return [...new Set(getAllPostsMeta().map((post) => post.category.toLowerCase()))].map((category) => ({
    category: toSlugSegment(category),
  }));
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const rawCategory = fromSlugSegment(category).toLowerCase();

  const posts = getAllPostsMeta().filter(
    (post) => post.category.toLowerCase() === rawCategory,
  );

  return (
    <main>
      <h1 className="mb-6 text-3xl font-bold">分类：{rawCategory}</h1>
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
