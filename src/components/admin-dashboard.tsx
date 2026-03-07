"use client";

import { FormEvent, useMemo, useState } from "react";

type Comment = {
  id: string;
  slug: string;
  author: string;
  content: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
};

type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  draft: boolean;
};

type Props = {
  onLogout: () => void;
  initialComments: Comment[];
  initialPosts: Post[];
  initialLinks: FriendLink[];
};

type FriendLink = {
  id: string;
  name: string;
  url: string;
  slogan: string;
  avatar: string;
  avatarUrl?: string;
};

const INITIAL_FORM = {
  title: "",
  slug: "",
  description: "",
  category: "随笔",
  tags: "",
  content: "# 新文章\n\n开始写作吧。",
  draft: true,
  date: "",
};

const INITIAL_LINK_FORM = {
  id: "",
  name: "",
  url: "",
  slogan: "",
  avatar: "",
  avatarUrl: "",
};

export function AdminDashboard({ onLogout, initialComments, initialPosts, initialLinks }: Props) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [links, setLinks] = useState<FriendLink[]>(initialLinks);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [linkForm, setLinkForm] = useState(INITIAL_LINK_FORM);
  const [creating, setCreating] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError("");

    const [commentsRes, postsRes, linksRes] = await Promise.all([
      fetch("/api/admin/comments"),
      fetch("/api/admin/articles"),
      fetch("/api/admin/friends"),
    ]);

    if (!commentsRes.ok || !postsRes.ok || !linksRes.ok) {
      setError("未登录或会话失效，请重新登录。");
      setLoading(false);
      return;
    }

    const commentsData = (await commentsRes.json()) as { comments: Comment[] };
    const postsData = (await postsRes.json()) as { posts: Post[] };
    const linksData = (await linksRes.json()) as { links: FriendLink[] };
    setComments(commentsData.comments);
    setPosts(postsData.posts);
    setLinks(linksData.links);
    setLoading(false);
  }

  const groupedCount = useMemo(() => {
    return {
      pending: comments.filter((item) => item.status === "PENDING").length,
      approved: comments.filter((item) => item.status === "APPROVED").length,
      rejected: comments.filter((item) => item.status === "REJECTED").length,
    };
  }, [comments]);

  async function updateStatus(id: string, status: Comment["status"]) {
    await fetch(`/api/admin/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadAll();
  }

  async function removeComment(id: string) {
    await fetch(`/api/admin/comments/${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function createArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);

    const response = await fetch("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, targetSlug: editingSlug || undefined }),
    });

    setCreating(false);

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error || "创建失败");
      return;
    }

    setForm(INITIAL_FORM);
    setEditingSlug(null);
    await loadAll();
  }

  async function editArticle(slug: string) {
    const response = await fetch(`/api/admin/articles/${slug}`);
    if (!response.ok) {
      return;
    }

    const data = (await response.json()) as {
      post: {
        slug: string;
        title: string;
        description: string;
        category: string;
        tags: string;
        content: string;
        draft: boolean;
        date: string;
      };
    };

    setEditingSlug(slug);
    setForm({
      slug: data.post.slug || "",
      title: data.post.title || "",
      description: data.post.description || "",
      category: data.post.category || "",
      tags: data.post.tags || "",
      content: data.post.content || "",
      draft: Boolean(data.post.draft),
      date: data.post.date || "",
    });
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  async function deleteArticle(slug: string) {
    if (!window.confirm(`确认删除文章 ${slug} ?`)) {
      return;
    }

    await fetch(`/api/admin/articles/${slug}`, { method: "DELETE" });

    if (editingSlug === slug) {
      setEditingSlug(null);
      setForm(INITIAL_FORM);
    }

    await loadAll();
  }

  async function submitFriendLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const endpoint = editingLinkId
      ? `/api/admin/friends/${editingLinkId}`
      : "/api/admin/friends";
    const method = editingLinkId ? "PATCH" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(linkForm),
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error || "友链保存失败");
      return;
    }

    setEditingLinkId(null);
    setLinkForm(INITIAL_LINK_FORM);
    await loadAll();
  }

  function startEditFriendLink(link: FriendLink) {
    setEditingLinkId(link.id);
    setLinkForm({
      id: link.id || "",
      name: link.name || "",
      url: link.url || "",
      slogan: link.slogan || "",
      avatar: link.avatar || "",
      avatarUrl: link.avatarUrl || "",
    });
  }

  async function removeFriendLink(id: string) {
    if (!window.confirm("确认删除这个友链？")) {
      return;
    }

    await fetch(`/api/admin/friends/${id}`, { method: "DELETE" });
    if (editingLinkId === id) {
      setEditingLinkId(null);
      setLinkForm(INITIAL_LINK_FORM);
    }
    await loadAll();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    onLogout();
  }

  if (loading) {
    return <p className="text-zinc-600">后台加载中...</p>;
  }

  return (
    <div className="space-y-10">
      <section className="panel p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">评论管理</h2>
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm"
          >
            退出登录
          </button>
        </div>

        <div className="mb-3 flex gap-3 text-xs text-zinc-600">
          <span>待审核: {groupedCount.pending}</span>
          <span>已通过: {groupedCount.approved}</span>
          <span>已拒绝: {groupedCount.rejected}</span>
        </div>

        <div className="space-y-3">
          {comments.map((item) => (
            <article key={item.id} className="rounded-lg border border-zinc-200 p-3 text-sm">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-zinc-500">
                <span>{item.author}</span>
                <span>·</span>
                <span>{item.slug}</span>
                <span>·</span>
                <span>{new Date(item.createdAt).toLocaleString("zh-CN")}</span>
                <span className="rounded bg-zinc-100 px-2 py-0.5">{item.status}</span>
              </div>
              <p className="mb-2 whitespace-pre-wrap">{item.content}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="rounded bg-emerald-600 px-2 py-1 text-xs text-white" onClick={() => updateStatus(item.id, "APPROVED")}>通过</button>
                <button type="button" className="rounded bg-amber-600 px-2 py-1 text-xs text-white" onClick={() => updateStatus(item.id, "PENDING")}>待审</button>
                <button type="button" className="rounded bg-zinc-700 px-2 py-1 text-xs text-white" onClick={() => updateStatus(item.id, "REJECTED")}>拒绝</button>
                <button type="button" className="rounded bg-red-600 px-2 py-1 text-xs text-white" onClick={() => removeComment(item.id)}>删除</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="mb-3 text-xl font-semibold">文章管理</h2>
        <p className="mb-4 text-sm text-zinc-600">当前文章总数：{posts.length}</p>

        <div className="mb-6 space-y-2 text-sm">
          {posts.map((post) => (
            <div key={post.slug} className="rounded-lg border border-zinc-200 px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong>{post.title}</strong>
                  <span className="ml-2 text-zinc-500">/{post.slug}</span>
                  <span className="ml-2 text-zinc-500">{post.date}</span>
                  {post.draft ? <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-amber-700">草稿</span> : null}
                </div>
                <div className="flex gap-2">
                  <button type="button" className="rounded bg-sky-700 px-2 py-1 text-xs text-white" onClick={() => editArticle(post.slug)}>编辑</button>
                  <button type="button" className="rounded bg-red-600 px-2 py-1 text-xs text-white" onClick={() => deleteArticle(post.slug)}>删除</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={createArticle} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{editingSlug ? `编辑文章：${editingSlug}` : "新建文章"}</h3>
            {editingSlug ? (
              <button
                type="button"
                className="text-sm text-zinc-500 underline"
                onClick={() => {
                  setEditingSlug(null);
                  setForm(INITIAL_FORM);
                }}
              >
                取消编辑
              </button>
            ) : null}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <input value={form.title ?? ""} onChange={(e) => setForm((v) => ({ ...v, title: e.target.value }))} placeholder="标题" className="rounded border border-zinc-300 px-3 py-2" required />
            <input value={form.slug ?? ""} onChange={(e) => setForm((v) => ({ ...v, slug: e.target.value.trim().toLowerCase() }))} placeholder="slug（如 my-post）" className="rounded border border-zinc-300 px-3 py-2" required />
          </div>
          <input type="date" value={form.date ?? ""} onChange={(e) => setForm((v) => ({ ...v, date: e.target.value }))} placeholder="发布日期（YYYY-MM-DD，可留空）" className="w-full rounded border border-zinc-300 px-3 py-2" />
          <input value={form.description ?? ""} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} placeholder="摘要" className="w-full rounded border border-zinc-300 px-3 py-2" required />
          <div className="grid gap-3 md:grid-cols-2">
            <input value={form.category ?? ""} onChange={(e) => setForm((v) => ({ ...v, category: e.target.value }))} placeholder="分类" className="rounded border border-zinc-300 px-3 py-2" required />
            <input value={form.tags ?? ""} onChange={(e) => setForm((v) => ({ ...v, tags: e.target.value }))} placeholder="标签（逗号分隔）" className="rounded border border-zinc-300 px-3 py-2" />
          </div>
          <textarea value={form.content ?? ""} onChange={(e) => setForm((v) => ({ ...v, content: e.target.value }))} className="min-h-40 w-full rounded border border-zinc-300 px-3 py-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(form.draft)} onChange={(e) => setForm((v) => ({ ...v, draft: e.target.checked }))} />
            保存为草稿
          </label>
          <button type="submit" disabled={creating} className="rounded bg-zinc-900 px-4 py-2 text-sm text-white">
            {creating ? "提交中..." : editingSlug ? "保存修改" : "创建文章"}
          </button>
        </form>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </section>

      <section className="panel p-5">
        <h2 className="mb-3 text-xl font-semibold">友链管理</h2>
        <p className="mb-4 text-sm text-zinc-600">当前友链总数：{links.length}</p>

        <div className="mb-6 space-y-2 text-sm">
          {links.map((link) => (
            <div key={link.id} className="rounded-lg border border-zinc-200 px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong>{link.name}</strong>
                  <span className="ml-2 text-zinc-500">{link.url}</span>
                  <span className="ml-2 text-zinc-500">[{link.avatar}]</span>
                  {link.avatarUrl ? <span className="ml-2 text-zinc-500">{link.avatarUrl}</span> : null}
                </div>
                <div className="flex gap-2">
                  <button type="button" className="rounded bg-sky-700 px-2 py-1 text-xs text-white" onClick={() => startEditFriendLink(link)}>编辑</button>
                  <button type="button" className="rounded bg-red-600 px-2 py-1 text-xs text-white" onClick={() => removeFriendLink(link.id)}>删除</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submitFriendLink} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{editingLinkId ? `编辑友链：${editingLinkId}` : "新增友链"}</h3>
            {editingLinkId ? (
              <button
                type="button"
                className="text-sm text-zinc-500 underline"
                onClick={() => {
                  setEditingLinkId(null);
                  setLinkForm(INITIAL_LINK_FORM);
                }}
              >
                取消编辑
              </button>
            ) : null}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <input value={linkForm.id ?? ""} onChange={(e) => setLinkForm((v) => ({ ...v, id: e.target.value.trim().toLowerCase() }))} placeholder="ID（英文短横线）" className="rounded border border-zinc-300 px-3 py-2" required />
            <input value={linkForm.name ?? ""} onChange={(e) => setLinkForm((v) => ({ ...v, name: e.target.value }))} placeholder="名称" className="rounded border border-zinc-300 px-3 py-2" required />
          </div>
          <input value={linkForm.url ?? ""} onChange={(e) => setLinkForm((v) => ({ ...v, url: e.target.value }))} placeholder="链接地址" className="w-full rounded border border-zinc-300 px-3 py-2" required />
          <div className="grid gap-3 md:grid-cols-2">
            <input value={linkForm.slogan ?? ""} onChange={(e) => setLinkForm((v) => ({ ...v, slogan: e.target.value }))} placeholder="一句话描述" className="rounded border border-zinc-300 px-3 py-2" required />
            <input value={linkForm.avatar ?? ""} onChange={(e) => setLinkForm((v) => ({ ...v, avatar: e.target.value }))} placeholder="头像文字（1-8字符）" className="rounded border border-zinc-300 px-3 py-2" required />
          </div>
          <input value={linkForm.avatarUrl ?? ""} onChange={(e) => setLinkForm((v) => ({ ...v, avatarUrl: e.target.value }))} placeholder="头像地址（可选，填后优先显示图片）" className="w-full rounded border border-zinc-300 px-3 py-2" />
          <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-sm text-white">
            {editingLinkId ? "保存友链" : "添加友链"}
          </button>
        </form>
      </section>
    </div>
  );
}
