import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { CommentSection } from "@/components/comment-section";
import { FriendAvatar } from "@/components/friend-avatar";
import { getFriendLinks } from "@/lib/friends";
import { friendLinkRequirements, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "友链",
  description: "与我互相推荐的独立博客和创作者网站。",
};

export default function FriendsPage() {
  const friendLinks = getFriendLinks();

  return (
    <main className="space-y-8">
      <section className="hero-card p-8 md:p-10 fade-in-up">
        <p className="eyebrow">LINK EXCHANGE</p>
        <h1 className="hero-title mt-2">友链宇宙</h1>
        <p className="hero-sub mt-3">
          这里收录了我长期关注的创作者站点。欢迎邮件联系交换友链：
          <span className="font-semibold"> hello@example.com</span>
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {friendLinks.map((link, index) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="friend-card fade-in-up"
            style={{ animationDelay: `${0.05 * (index + 1)}s` }}
          >
            <FriendAvatar avatar={link.avatar} avatarUrl={link.avatarUrl} name={link.name} className="h-10 w-10" />
            <div>
              <h2 className="text-lg font-semibold">{link.name}</h2>
              <p className="text-sm text-zinc-600">{link.slogan}</p>
              <p className="mt-2 text-xs text-zinc-500">{link.url}</p>
            </div>
          </a>
        ))}
      </section>

      <section className="panel p-6">
        <h2 className="mb-4 text-lg font-semibold">本站信息（用于添加友链）</h2>
        <div className="mb-4 flex items-center gap-4 rounded-xl border border-zinc-200 p-4">
          <FriendAvatar avatar={siteConfig.iconUrl} avatarUrl={siteConfig.iconUrl} name={siteConfig.title} className="h-16 w-16" />
          <div className="text-sm text-zinc-700">
            <p>
              <strong>主人名字：</strong>
              {siteConfig.ownerName}
            </p>
            <p>
              <strong>站点标题：</strong>
              {siteConfig.title}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm text-zinc-700">
          <p>
            <strong>站点标题：</strong>
            {siteConfig.title}
          </p>
          <p>
            <strong>站点描述：</strong>
            {siteConfig.description}
          </p>
          <p>
            <strong>站点地址：</strong>
            <span className="break-all">{siteConfig.siteUrl}</span>
          </p>
          <p>
            <strong>站点图标：</strong>
            <span className="break-all">{siteConfig.iconUrl}</span>
          </p>
          <p>
            <strong>主人名字：</strong>
            {siteConfig.ownerName}
          </p>
        </div>

        <div className="mt-4 rounded-lg border border-zinc-200 p-4">
          <h3 className="mb-2 text-sm font-semibold text-zinc-700">友链要求</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-600">
            {friendLinkRequirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="mt-3">
          <CopyButton
            label="复制友链信息"
            text={`站点标题: ${siteConfig.title}\n站点描述: ${siteConfig.description}\n站点地址: ${siteConfig.siteUrl}\n站点图标: ${siteConfig.iconUrl}\n主人名字: ${siteConfig.ownerName}`}
          />
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="mb-2 text-lg font-semibold">友链留言板</h2>
        <p className="mb-4 text-sm text-zinc-600">申请友链或打个招呼都可以，管理员会在后台统一处理。</p>
        <CommentSection slug="friends-message-board" />
      </section>
    </main>
  );
}
