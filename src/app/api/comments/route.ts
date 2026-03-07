import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  createComment,
  getApprovedComments,
  isRateLimited,
  parseCommentInput,
} from "@/lib/comments";

function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }

  return "unknown";
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "缺少 slug 参数" }, { status: 400 });
  }

  const comments = await getApprovedComments(slug);
  return NextResponse.json({ comments });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "提交过于频繁，请稍后再试。" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const payload = parseCommentInput(body);
    const comment = await createComment(payload, ip);

    return NextResponse.json({
      message:
        process.env.COMMENTS_REQUIRE_REVIEW === "true"
          ? "评论已提交，审核通过后会展示。"
          : "评论发布成功。",
      comment: comment.status === "APPROVED" ? comment : null,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "参数校验失败" },
        { status: 400 },
      );
    }

    return NextResponse.json({ error: "服务器开小差了，请稍后重试。" }, { status: 500 });
  }
}
