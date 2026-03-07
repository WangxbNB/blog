"use client";

import { FormEvent, useEffect, useState } from "react";

type Comment = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
};

type Props = {
  slug: string;
};

export function CommentSection({ slug }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadComments() {
      const response = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}`);
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as { comments: Comment[] };
      setComments(data.comments);
    }

    loadComments();
  }, [slug]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ slug, author, content }),
      });

      const data = (await response.json()) as { error?: string; comment?: Comment; message?: string };

      if (!response.ok) {
        setError(data.error || "提交失败，请稍后再试。");
        return;
      }

      if (data.comment) {
        setComments((previous) => [data.comment as Comment, ...previous]);
      }

      setAuthor("");
      setContent("");
      setMessage(data.message || "评论已提交。");
    } catch {
      setError("提交失败，请稍后再试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-12 rounded-xl border border-zinc-200 p-5">
      <h2 className="mb-4 text-xl font-semibold">评论 ({comments.length})</h2>

      <form onSubmit={handleSubmit} className="mb-8 space-y-3">
        <input
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          placeholder="你的昵称"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          required
          minLength={2}
          maxLength={40}
        />
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="写下你的想法..."
          className="min-h-24 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          required
          minLength={3}
          maxLength={1000}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "提交中..." : "提交评论"}
        </button>
      </form>

      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="mb-3 text-sm text-emerald-600">{message}</p> : null}

      <ul className="space-y-4">
        {comments.map((item) => (
          <li key={item.id} className="rounded-lg bg-zinc-50 p-3">
            <div className="mb-1 flex items-center justify-between text-sm text-zinc-500">
              <span className="font-medium text-zinc-700">{item.author}</span>
              <time>{new Date(item.createdAt).toLocaleString("zh-CN")}</time>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-700">{item.content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
