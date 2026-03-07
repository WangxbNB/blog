import Link from "next/link";
import { formatDate, fromSlugSegment, getAllPostsMeta, toSlugSegment } from "@/lib/content";

type Props = {
  params: Promise<{ tag: string }>;
};

export async function generateStaticParams() {
  const allTags = new Set<string>();
  for (const post of getAllPostsMeta()) {
    for (const tag of post.tags) {
      allTags.add(tag.toLowerCase());
    }
  }

  return [...allTags].map((tag) => ({ tag: toSlugSegment(tag) }));
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const rawTag = fromSlugSegment(tag).toLowerCase();
  const posts = getAllPostsMeta().filter((post) =>
    post.tags.some((item) => item.toLowerCase() === rawTag),
  );

  return (
    <main>
      <h1 className="mb-6 text-3xl font-bold">标签：#{rawTag}</h1>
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
