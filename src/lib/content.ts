import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import gfm from "remark-gfm";
import readingTime from "reading-time";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  category: string;
  draft: boolean;
  readingMinutes: number;
};

export type Post = PostMeta & {
  contentHtml: string;
};

export type PostSearchDoc = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  date: string;
  content: string;
};

const postsDirectory = path.join(process.cwd(), "content", "posts");

type FrontMatter = {
  title?: string;
  description?: string;
  date?: string | Date;
  tags?: string[] | string;
  category?: string;
  draft?: boolean;
};

function normalizeDate(value: string | Date | undefined): string {
  if (!value) {
    return new Date().toISOString().slice(0, 10);
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  // Avoid ambiguous strings like "Sat Feb 28" that lose the year information.
  if (!/\d{4}/.test(raw)) {
    return new Date().toISOString().slice(0, 10);
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }

  return parsed.toISOString().slice(0, 10);
}

function normalizeList(value: string[] | string | undefined): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeFrontMatter(slug: string, frontMatter: FrontMatter, content: string): PostMeta {
  const title = frontMatter.title?.trim() || slug.replace(/-/g, " ");
  const description = frontMatter.description?.trim() || content.slice(0, 140).replace(/\n/g, " ").trim();
  const date = normalizeDate(frontMatter.date);
  const tags = normalizeList(frontMatter.tags);
  const category = frontMatter.category?.trim() || "Notes";
  const draft = Boolean(frontMatter.draft);
  const readingMinutes = Math.max(1, Math.ceil(readingTime(content).minutes));

  return {
    slug,
    title,
    description,
    date,
    tags,
    category,
    draft,
    readingMinutes,
  };
}

function getMarkdownFiles(): string[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(postsDirectory)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));
}

function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/[>*_~\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getAllPostsMeta(options?: { includeDraft?: boolean }): PostMeta[] {
  const files = getMarkdownFiles();

  const posts = files.map((fileName) => {
    const slug = fileName.replace(/\.mdx?$/, "");
    const fullPath = path.join(postsDirectory, fileName);
    const source = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(source);

    return normalizeFrontMatter(slug, data as FrontMatter, content);
  });

  const includeDraft = options?.includeDraft || false;

  return posts
    .filter((post) => (includeDraft ? true : !post.draft))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getSearchDocuments(): PostSearchDoc[] {
  const files = getMarkdownFiles();

  const docs = files.map((fileName) => {
    const slug = fileName.replace(/\.mdx?$/, "");
    const fullPath = path.join(postsDirectory, fileName);
    const source = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(source);
    const meta = normalizeFrontMatter(slug, data as FrontMatter, content);

    return {
      slug,
      title: meta.title,
      description: meta.description,
      category: meta.category,
      tags: meta.tags,
      date: meta.date,
      content: toPlainText(content),
      draft: meta.draft,
    };
  });

  return docs
    .filter((doc) => !doc.draft)
    .map((doc) => ({
      slug: doc.slug,
      title: doc.title,
      description: doc.description,
      category: doc.category,
      tags: doc.tags,
      date: doc.date,
      content: doc.content,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const candidates = [`.md`, `.mdx`].map((ext) => path.join(postsDirectory, `${slug}${ext}`));
  const filePath = candidates.find((candidate) => fs.existsSync(candidate));

  if (!filePath) {
    return null;
  }

  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);
  const meta = normalizeFrontMatter(slug, data as FrontMatter, content);

  if (meta.draft) {
    return null;
  }

  const processed = await remark().use(gfm).use(html).process(content);

  return {
    ...meta,
    contentHtml: String(processed),
  };
}

export function getTagCount(posts: PostMeta[]): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>();

  for (const post of posts) {
    for (const tag of post.tags) {
      map.set(tag, (map.get(tag) || 0) + 1);
    }
  }

  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getCategoryCount(posts: PostMeta[]): Array<{ category: string; count: number }> {
  const map = new Map<string, number>();

  for (const post of posts) {
    map.set(post.category, (map.get(post.category) || 0) + 1);
  }

  return [...map.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

export function getArchive(posts: PostMeta[]): Array<{ month: string; count: number }> {
  const map = new Map<string, number>();

  for (const post of posts) {
    const month = post.date.slice(0, 7);
    map.set(month, (map.get(month) || 0) + 1);
  }

  return [...map.entries()]
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => b.month.localeCompare(a.month));
}

export function toSlugSegment(value: string): string {
  return encodeURIComponent(value.toLowerCase());
}

export function fromSlugSegment(value: string): string {
  return decodeURIComponent(value);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}
