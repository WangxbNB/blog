"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type SearchDoc = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  date: string;
  content: string;
};

type Props = {
  docs: SearchDoc[];
};

function snippet(text: string, keyword: string): string {
  const source = text || "";
  if (!keyword) {
    return source.slice(0, 140);
  }

  const lower = source.toLowerCase();
  const idx = lower.indexOf(keyword.toLowerCase());
  if (idx < 0) {
    return source.slice(0, 140);
  }

  const start = Math.max(0, idx - 40);
  const end = Math.min(source.length, idx + 100);
  return (start > 0 ? "..." : "") + source.slice(start, end) + (end < source.length ? "..." : "");
}

export function LiveSearch({ docs }: Props) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return docs.slice(0, 10);
    }

    return docs
      .map((doc) => {
        const haystack = `${doc.title} ${doc.description} ${doc.category} ${doc.tags.join(" ")} ${doc.content}`.toLowerCase();
        const index = haystack.indexOf(q);
        return { doc, index };
      })
      .filter((item) => item.index >= 0)
      .sort((a, b) => a.index - b.index)
      .map((item) => item.doc);
  }, [docs, query]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="输入关键词，实时搜索标题/摘要/正文..."
        className="mb-3 w-full rounded-xl border border-zinc-300 px-4 py-3"
      />

      <p className="mb-4 text-sm text-zinc-600">
        {query ? `关键词 “${query}” 匹配到 ${results.length} 条` : `实时搜索已就绪，共 ${docs.length} 篇文章`}
      </p>

      <div className="space-y-4">
        {results.map((post) => (
          <Link key={post.slug} href={`/posts/${post.slug}`} className="panel block p-4">
            <h2 className="mb-1 text-xl font-semibold">{post.title}</h2>
            <p className="mb-1 text-sm text-zinc-500">{post.date} · 分类：{post.category}</p>
            <p className="mb-2 text-zinc-600">{post.description}</p>
            <p className="text-sm text-zinc-500">{snippet(post.content, query)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
