import MiniSearch from "minisearch";
import { getAllPostsMeta } from "@/lib/content";

type SearchablePost = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string;
};

export function searchPosts(query: string): SearchablePost[] {
  const normalized = query.trim();
  if (!normalized) {
    return [];
  }

  const posts = getAllPostsMeta().map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    category: post.category,
    tags: post.tags.join(" "),
  }));

  const lowered = normalized.toLowerCase();
  const containsMatches = posts.filter((post) =>
    `${post.title} ${post.description} ${post.category} ${post.tags} ${post.slug}`
      .toLowerCase()
      .includes(lowered),
  );

  if (containsMatches.length > 0) {
    return containsMatches;
  }

  const miniSearch = new MiniSearch<SearchablePost>({
    idField: "slug",
    fields: ["title", "description", "category", "tags"],
    storeFields: ["slug", "title", "description", "category", "tags"],
  });

  miniSearch.addAll(posts);

  return miniSearch.search(normalized, { prefix: true, fuzzy: 0.2 }).map((item) => ({
    slug: String(item.slug ?? ""),
    title: String(item.title ?? ""),
    description: String(item.description ?? ""),
    category: String(item.category ?? ""),
    tags: String(item.tags ?? ""),
  }));
}
