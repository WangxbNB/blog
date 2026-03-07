import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin-shell";
import { listAllPostsForAdmin } from "@/lib/admin-articles";
import { ADMIN_SESSION_COOKIE, isValidSessionToken } from "@/lib/admin-auth";
import { listCommentsForAdmin } from "@/lib/comments";
import { getFriendLinks } from "@/lib/friends";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "管理后台",
  description: "管理评论与文章发布。",
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const authed = isValidSessionToken(token);
  const initialComments = authed
    ? (await listCommentsForAdmin()).map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      }))
    : [];
  const initialPosts = authed ? listAllPostsForAdmin() : [];
  const initialLinks = authed ? getFriendLinks() : [];

  return (
    <main className="space-y-6">
      <section className="hero-card p-8 md:p-10">
        <p className="eyebrow">ADMIN CENTER</p>
        <h1 className="hero-title mt-2">网站管理后台</h1>
        <p className="hero-sub mt-3">支持评论审核、评论删除，以及新文章的快速创建。</p>
      </section>

      <AdminShell
        authed={authed}
        initialComments={initialComments}
        initialPosts={initialPosts}
        initialLinks={initialLinks}
      />
    </main>
  );
}
