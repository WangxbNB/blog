import fs from "node:fs";
import path from "node:path";

export const siteConfig = {
  title: process.env.SITE_TITLE || "我的博客",
  description: process.env.SITE_DESCRIPTION || "记录技术与生活。",
  siteUrl: process.env.SITE_URL || "http://localhost:3000",
  iconUrl: process.env.SITE_ICON_URL || "/favicon.png",
  ownerName: process.env.SITE_OWNER_NAME || "站长",
};

type SiteIcon = {
  url: string;
  type?: string;
};

function iconMimeType(url: string): string | undefined {
  const clean = url.split("?")[0].toLowerCase();

  if (clean.endsWith(".png")) {
    return "image/png";
  }
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) {
    return "image/jpeg";
  }
  if (clean.endsWith(".gif")) {
    return "image/gif";
  }
  if (clean.endsWith(".webp")) {
    return "image/webp";
  }
  if (clean.endsWith(".svg")) {
    return "image/svg+xml";
  }
  if (clean.endsWith(".ico")) {
    return "image/x-icon";
  }

  return undefined;
}

function webPathExists(webPath: string): boolean {
  const clean = webPath.startsWith("/") ? webPath.slice(1) : webPath;
  const publicPath = path.join(process.cwd(), "public", clean);
  const appPath = path.join(process.cwd(), "src", "app", clean);

  return fs.existsSync(publicPath) || fs.existsSync(appPath);
}

function normalizeIconUrl(rawUrl: string): string {
  const value = rawUrl.trim();
  if (!value) {
    return "/favicon.png";
  }

  // Keep remote URLs as-is.
  if (/^https?:\/\//i.test(value)) {
    try {
      const current = new URL(siteConfig.siteUrl);
      const incoming = new URL(value);

      // For same-origin absolute URLs, convert to local web path and validate existence.
      if (incoming.origin === current.origin || incoming.hostname === "localhost") {
        const localPath = incoming.pathname || "/favicon.png";
        return webPathExists(localPath) ? localPath : "/favicon.png";
      }
    } catch {
      return value;
    }

    return value;
  }

  // Relative/local web path.
  const localPath = value.startsWith("/") ? value : `/${value}`;
  return webPathExists(localPath) ? localPath : "/favicon.png";
}

export function getSiteIcons(): SiteIcon[] {
  const fromList = (process.env.SITE_ICON_URLS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const urls = fromList.length > 0 ? fromList : [siteConfig.iconUrl];
  const normalized = urls.map(normalizeIconUrl);
  const unique = [...new Set(normalized)];

  return unique.map((url) => ({
    url,
    type: iconMimeType(url),
  }));
}

export const friendLinkRequirements = [
  "站点内容积极向上，无违法违规内容",
  "网站可以正常访问",
  "欢迎各类技术、生活、ACG 等主题的博客",
];

export type FriendLink = {
  id: string;
  name: string;
  url: string;
  slogan: string;
  avatar: string;
  avatarUrl?: string;
};

export const defaultFriendLinks: FriendLink[] = [
  {
    id: "chenfeng",
    name: "晨风代码馆",
    url: "https://example.com",
    slogan: "把复杂问题讲清楚",
    avatar: "CF",
  },
  {
    id: "mujin",
    name: "木槿笔记",
    url: "https://example.org",
    slogan: "长期主义与工程实践",
    avatar: "MJ",
  },
  {
    id: "beian",
    name: "北岸实验室",
    url: "https://example.net",
    slogan: "从 0 到 1 的产品构建",
    avatar: "BA",
  },
  {
    id: "paper-trail",
    name: "Paper Trail",
    url: "https://example.dev",
    slogan: "Build, Ship, Reflect",
    avatar: "PT",
  },
];
