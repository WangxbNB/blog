import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { defaultFriendLinks, type FriendLink } from "@/lib/site";

const filePath = path.join(process.cwd(), "content", "friends.json");

const friendSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  url: z.string().url(),
  slogan: z.string().min(1).max(120),
  avatar: z.string().min(1).max(40),
  avatarUrl: z.string().url().optional(),
});

const friendInputSchema = friendSchema.omit({ id: true }).extend({
  id: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/).optional(),
  avatarUrl: z.union([z.string().url(), z.literal("")]).optional(),
});

export type FriendInput = z.infer<typeof friendInputSchema>;

function ensureFile() {
  if (!fs.existsSync(path.dirname(filePath))) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultFriendLinks, null, 2), "utf8");
  }
}

function readRaw(): FriendLink[] {
  ensureFile();
  const source = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(source) as unknown;

  const validated = z.array(friendSchema).safeParse(parsed);
  if (!validated.success) {
    const legacy = z.array(z.any()).safeParse(parsed);
    if (!legacy.success) {
      return defaultFriendLinks;
    }

    return legacy.data
      .map((item) => {
        const obj = item as Record<string, unknown>;
        const id = String(obj.id || "").trim();
        const name = String(obj.name || "").trim();
        const url = String(obj.url || "").trim();
        const sloganRaw = String(obj.slogan || "").trim();
        const avatar = String(obj.avatar || "").trim() || name.slice(0, 2).toUpperCase();
        const avatarUrlRaw = String(obj.avatarUrl || "").trim();
        const inferredAvatarUrl = /^https?:\/\//i.test(sloganRaw) ? sloganRaw : "";

        if (!id || !name || !/^https?:\/\//i.test(url)) {
          return null;
        }

        return {
          id,
          name,
          url,
          slogan: inferredAvatarUrl ? "个人博客" : sloganRaw || "个人博客",
          avatar,
          avatarUrl: avatarUrlRaw || inferredAvatarUrl || undefined,
        } as FriendLink;
      })
      .filter((item): item is FriendLink => Boolean(item));
  }

  return validated.data;
}

function writeRaw(items: FriendLink[]) {
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf8");
}

export function getFriendLinks(): FriendLink[] {
  return readRaw();
}

export function parseFriendInput(payload: unknown): FriendInput {
  return friendInputSchema.parse(payload);
}

export function createFriendLink(payload: FriendInput): FriendLink {
  const items = readRaw();
  const id = payload.id || payload.name.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  if (!id) {
    throw new Error("请提供可用的友链 ID");
  }

  if (items.some((item) => item.id === id)) {
    throw new Error("友链 ID 已存在");
  }

  const entry: FriendLink = {
    id,
    name: payload.name,
    url: payload.url,
    slogan: payload.slogan,
    avatar: payload.avatar,
    avatarUrl: payload.avatarUrl || undefined,
  };

  writeRaw([entry, ...items]);
  return entry;
}

export function updateFriendLink(id: string, payload: FriendInput): FriendLink {
  const items = readRaw();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) {
    throw new Error("友链不存在");
  }

  const nextId = payload.id || id;
  if (nextId !== id && items.some((item) => item.id === nextId)) {
    throw new Error("新的友链 ID 已存在");
  }

  const next: FriendLink = {
    id: nextId,
    name: payload.name,
    url: payload.url,
    slogan: payload.slogan,
    avatar: payload.avatar,
    avatarUrl: payload.avatarUrl || undefined,
  };

  items[index] = next;
  writeRaw(items);
  return next;
}

export function deleteFriendLink(id: string) {
  const items = readRaw();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) {
    throw new Error("友链不存在");
  }
  writeRaw(next);
}
