import type { Metadata } from "next";
import Link from "next/link";
import { CommentSection } from "@/components/comment-section";
import { formatDate, getAllPostsMeta, getPostBySlug, toSlugSegment } from "@/lib/content";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllPostsMeta().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "文章不存在",
    };
  }

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      url: `/posts/${post.slug}`,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return (
      <main>
        <h1 className="text-2xl font-semibold">文章不存在</h1>
      </main>
    );
  }

  return (
    <main>
      <article>
        <header className="mb-8 border-b border-zinc-200 pb-6">
          <div className="mb-3 flex flex-wrap gap-2 text-sm">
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
          <h1 className="mb-2 text-4xl font-bold tracking-tight">{post.title}</h1>
          <p className="mb-2 text-zinc-600">{post.description}</p>
          <div className="text-sm text-zinc-500">
            {formatDate(post.date)} · {post.readingMinutes} 分钟
          </div>
        </header>

        <div
          className="article-content max-w-none text-[17px] leading-8"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </article>

      <CommentSection slug={post.slug} />
    </main>
  );
}
