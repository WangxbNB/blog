import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

const profileLinks = [
  {
    title: "GitHub",
    description: "查看我的开源项目和代码实践。",
    url: "https://github.com/your-name",
  },
  {
    title: "Bilibili",
    description: "不定期更新学习记录和分享视频。",
    url: "https://space.bilibili.com/your-id",
  },
  {
    title: "X / Twitter",
    description: "日常碎片思考与技术短帖。",
    url: "https://x.com/your-id",
  },
  {
    title: "Email",
    description: "合作或交流欢迎直接联系。",
    url: "mailto:you@example.com",
  },
];

export const metadata: Metadata = {
  title: "关于",
  description: "关于本站与作者的信息。",
};

export default function AboutPage() {
  return (
    <main className="space-y-6">
      <section className="hero-card p-8 md:p-10">
        <p className="eyebrow">ABOUT THIS SITE</p>
        <h1 className="hero-title mt-2">关于 {siteConfig.title}</h1>
        <p className="hero-sub mt-3">
          这是一个个人博客，记录技术实践、学习方法和项目复盘。目标是持续输出高质量内容，建立长期可检索的知识库。
        </p>
      </section>

      <section className="panel p-6 text-sm leading-7 text-zinc-700">
        <h2 className="mb-2 text-lg font-semibold">本站定位</h2>
        <p>关注内容：前端工程化、后端服务、开发效率、个人成长。</p>
        <p className="mt-2">欢迎通过友链、评论、邮件与我交流。</p>
      </section>

      <section className="panel p-6 text-sm leading-7 text-zinc-700">
        <h2 className="mb-2 text-lg font-semibold">技术栈</h2>
        <p>Next.js + TypeScript + Markdown + Prisma（SQLite）。</p>
      </section>

      <section className="panel p-6">
        <h2 className="mb-4 text-lg font-semibold">我的其他链接</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {profileLinks.map((item) => (
            <a
              key={item.title}
              href={item.url}
              target={item.url.startsWith("http") ? "_blank" : undefined}
              rel={item.url.startsWith("http") ? "noopener noreferrer" : undefined}
              className="article-card block rounded-xl border border-zinc-200 p-4"
            >
              <h3 className="mb-1 text-base font-semibold">{item.title}</h3>
              <p className="text-sm text-zinc-600">{item.description}</p>
              <p className="mt-2 text-xs text-zinc-500">{item.url}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
