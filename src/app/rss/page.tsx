import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "RSS 订阅",
  description: "获取 RSS 地址并一键复制到阅读器。",
};

export default function RssGuidePage() {
  const baseUrl = siteConfig.siteUrl.replace(/\/$/, "");
  const rssUrl = `${baseUrl}/rss.xml`;
  const feedUrl = `${baseUrl}/feed.xml`;

  return (
    <main className="space-y-6">
      <section className="hero-card p-8 md:p-10">
        <p className="eyebrow">RSS SUBSCRIPTION</p>
        <h1 className="hero-title mt-2">订阅更新</h1>
        <p className="hero-sub mt-3">选择任一地址复制到你的 RSS 阅读器（Inoreader、Feedly 等）。</p>
      </section>

      <section className="panel space-y-4 p-6">
        <h2 className="text-xl font-semibold">推荐地址</h2>
        <div className="rounded-lg border border-zinc-200 p-4 text-sm">
          <p className="mb-2 text-zinc-500">主地址</p>
          <code className="block break-all rounded bg-zinc-100 px-2 py-1">{rssUrl}</code>
          <div className="mt-2">
            <CopyButton text={rssUrl} label="复制主地址" />
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 p-4 text-sm">
          <p className="mb-2 text-zinc-500">兼容地址</p>
          <code className="block break-all rounded bg-zinc-100 px-2 py-1">{feedUrl}</code>
          <div className="mt-2">
            <CopyButton text={feedUrl} label="复制兼容地址" />
          </div>
        </div>
      </section>
    </main>
  );
}
