import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { getAllPostsMeta } from "@/lib/content";

const postsDir = path.join(process.cwd(), "content", "posts");

const createPostSchema = z.object({
  title: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "slug 只能包含小写字母、数字和 -"),
  description: z.string().min(4).max(180),
  category: z.string().min(1).max(30),
  tags: z.string().max(120),
  content: z.string().min(10).max(30000),
  draft: z.boolean().optional(),
  date: z.string().optional(),
  targetSlug: z.string().optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export function parseCreatePostInput(payload: unknown): CreatePostInput {
  return createPostSchema.parse(payload);
}

export function listAllPostsForAdmin() {
  return getAllPostsMeta({ includeDraft: true });
}

function ensurePostsDir() {
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
  }
}

function resolvePostFile(slug: string): string | null {
  const md = path.join(postsDir, `${slug}.md`);
  const mdx = path.join(postsDir, `${slug}.mdx`);

  if (fs.existsSync(md)) {
    return md;
  }
  if (fs.existsSync(mdx)) {
    return mdx;
  }

  return null;
}

function normalizeFrontmatterDate(value: unknown): string {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  const text = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  if (!/\d{4}/.test(text)) {
    return "";
  }

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return "";
}

function buildMarkdown(input: CreatePostInput): string {
  const tags = input.tags
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => `  - ${item}`)
    .join("\n");
  const date = input.date && /^\d{4}-\d{2}-\d{2}$/.test(input.date)
    ? input.date
    : new Date().toISOString().slice(0, 10);

  return `---
title: ${input.title}
description: ${input.description}
date: ${date}
tags:\n${tags || "  - 未分类"}
category: ${input.category}
draft: ${input.draft ? "true" : "false"}
---

${input.content}
`;
}

export function getPostForEdit(slug: string) {
  const filePath = resolvePostFile(slug);
  if (!filePath) {
    throw new Error("文章不存在");
  }

  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);
  const rawTags = data.tags;
  const tags = Array.isArray(rawTags)
    ? rawTags.map((item) => String(item)).join(", ")
    : String(rawTags || "");

  return {
    slug,
    title: String(data.title || ""),
    description: String(data.description || ""),
    date: normalizeFrontmatterDate(data.date),
    category: String(data.category || ""),
    tags,
    draft: Boolean(data.draft),
    content,
  };
}

export function createMarkdownPost(input: CreatePostInput) {
  ensurePostsDir();
  const filePath = path.join(postsDir, `${input.slug}.md`);
  if (fs.existsSync(filePath)) {
    throw new Error("同名 slug 的文章已存在");
  }

  fs.writeFileSync(filePath, buildMarkdown(input), "utf8");
  return { filePath, slug: input.slug };
}

export function updateMarkdownPost(input: CreatePostInput) {
  ensurePostsDir();
  const targetSlug = input.targetSlug || input.slug;
  const oldFilePath = resolvePostFile(targetSlug);
  if (!oldFilePath) {
    throw new Error("要修改的文章不存在");
  }

  const nextFilePath = path.join(postsDir, `${input.slug}.md`);
  if (input.slug !== targetSlug && fs.existsSync(nextFilePath)) {
    throw new Error("新的 slug 已存在");
  }

  if (input.slug !== targetSlug) {
    fs.renameSync(oldFilePath, nextFilePath);
  }

  const source = fs.readFileSync(nextFilePath, "utf8");
  const existing = matter(source);
  const existingDate = normalizeFrontmatterDate(existing.data.date);
  const nextDate = input.date && /^\d{4}-\d{2}-\d{2}$/.test(input.date) ? input.date : existingDate;

  fs.writeFileSync(nextFilePath, buildMarkdown({ ...input, date: nextDate }), "utf8");
  return { filePath: nextFilePath, slug: input.slug };
}

export function deleteMarkdownPost(slug: string) {
  const filePath = resolvePostFile(slug);
  if (!filePath) {
    throw new Error("文章不存在");
  }
  fs.unlinkSync(filePath);
}
