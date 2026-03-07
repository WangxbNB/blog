import { getAllPostsMeta } from "@/lib/content";

export async function GET() {
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const posts = getAllPostsMeta();

  const items = posts
    .map(
      (post) => `
      <item>
        <title><![CDATA[${post.title}]]></title>
        <link>${siteUrl}/posts/${post.slug}</link>
        <guid>${siteUrl}/posts/${post.slug}</guid>
        <pubDate>${new Date(post.date).toUTCString()}</pubDate>
        <description><![CDATA[${post.description}]]></description>
      </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>个人博客</title>
    <link>${siteUrl}</link>
    <description>个人博客 RSS 订阅</description>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
