import { createHash } from "node:crypto";
import { CommentStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const rateLimiter = new Map<string, number>();
const RATE_LIMIT_WINDOW_MS = 30_000;

const commentSchema = z.object({
  slug: z.string().min(1).max(120),
  author: z.string().min(2).max(40),
  content: z.string().min(3).max(1000),
});

export type CommentInput = z.infer<typeof commentSchema>;

export function parseCommentInput(payload: unknown): CommentInput {
  return commentSchema.parse(payload);
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const last = rateLimiter.get(ip);

  if (last && now - last < RATE_LIMIT_WINDOW_MS) {
    return true;
  }

  rateLimiter.set(ip, now);
  return false;
}

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export async function createComment(payload: CommentInput, ip: string) {
  return prisma.comment.create({
    data: {
      slug: payload.slug,
      author: payload.author,
      content: payload.content,
      ipHash: hashIp(ip),
      status: process.env.COMMENTS_REQUIRE_REVIEW === "true" ? "PENDING" : "APPROVED",
    },
    select: {
      id: true,
      slug: true,
      author: true,
      content: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function getApprovedComments(slug: string) {
  return prisma.comment.findMany({
    where: {
      slug,
      status: "APPROVED",
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      author: true,
      content: true,
      createdAt: true,
    },
  });
}

export async function listCommentsForAdmin() {
  return prisma.comment.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      slug: true,
      author: true,
      content: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function updateCommentStatus(id: string, status: CommentStatus) {
  return prisma.comment.update({
    where: { id },
    data: { status },
  });
}

export async function deleteComment(id: string) {
  return prisma.comment.delete({
    where: { id },
  });
}
