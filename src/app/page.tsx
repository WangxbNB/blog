import Link from "next/link";
import { FriendAvatar } from "@/components/friend-avatar";
import {
  formatDate,
  getAllPostsMeta,
  getArchive,
  getCategoryCount,
  getTagCount,
  toSlugSegment,
} from "@/lib/content";
import { getFriendLinks } from "@/lib/friends";
import { siteConfig } from "@/lib/site";

export default function Home() {
  const posts = getAllPostsMeta();
  const tags = getTagCount(posts).slice(0, 12);
  const categories = getCategoryCount(posts);
  const archive = getArchive(posts).slice(0, 8);
  const friendLinks = getFriendLinks();
  const featuredFriends = friendLinks.slice(0, 3);

  return (
    <main className="space-y-8">
      <section className="hero-card p-8 md:p-12 fade-in-up">
        <p className="eyebrow">PERSONAL KNOWLEDGE ATLAS</p>
        <h1 className="hero-title mt-2">写作不是记录，是构建一套可复用的思考系统</h1>
        <p className="hero-sub mt-4 max-w-2xl">
          这里收录我的技术实践、项目复盘和长期学习笔记。每篇文章都可通过分类、标签和归档快速检索。
        </p>
      </section>

      <Link href="/about" className="panel article-card block p-6 md:p-8">
        <p className="eyebrow">ABOUT ME</p>
        <h2 className="mt-2 text-2xl font-semibold">你好，我是 {siteConfig.ownerName}</h2>
        <p className="mt-3 text-zinc-600 leading-8">
          欢迎来到 {siteConfig.title}。这里主要记录技术实践、生活观察和 ACG 相关内容。
          我希望把每一篇文章都写成可以复用的经验，方便未来回看，也帮助遇到相似问题的人。
        </p>
        <p className="mt-3 text-sm text-zinc-500">点击查看完整关于页</p>
      </Link>

      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">最新文章</h2>
              <p className="text-zinc-600">精选更新</p>
            </div>
            <Link href="/archive" className="text-sm text-zinc-700 underline">
              查看全部
            </Link>
          </div>

          <div className="space-y-6">
            {posts.map((post, index) => (
              <Link
                key={post.slug}
                href={`/posts/${post.slug}`}
                className="panel article-card block p-5 fade-in-up"
                style={{ animationDelay: `${0.05 * (index + 1)}s` }}
              >
                <div className="mb-2 text-sm text-zinc-500">
                  {formatDate(post.date)} · {post.readingMinutes} 分钟
                </div>
                <h3 className="mb-2 text-2xl font-semibold">{post.title}</h3>
                <p className="mb-3 text-zinc-600">{post.description}</p>
                <div className="flex flex-wrap gap-2 text-sm">
                  <span className="rounded-full border border-zinc-300 px-3 py-1">
                    {post.category}
                  </span>
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="panel p-4">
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

          <section className="panel p-4">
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

          <section className="panel p-4">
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

          <section className="panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold">友链精选</h3>
              <Link href="/friends" className="text-xs underline">
                查看全部
              </Link>
            </div>
            <div className="space-y-3 text-sm">
              {featuredFriends.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg bg-zinc-50 px-3 py-2"
                >
                  <FriendAvatar avatar={item.avatar} avatarUrl={item.avatarUrl} name={item.name} className="h-8 w-8" />
                  <span>
                    <strong className="block text-zinc-800">{item.name}</strong>
                    <span className="text-zinc-500">{item.slogan}</span>
                  </span>
                </a>
              ))}
            </div>
          </section>
        </aside>
      </div>

    </main>
  );
}
