import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  createMarkdownPost,
  listAllPostsForAdmin,
  parseCreatePostInput,
  updateMarkdownPost,
} from "@/lib/admin-articles";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const posts = listAllPostsForAdmin();
  return NextResponse.json({ posts });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = parseCreatePostInput(body);
    const result = input.targetSlug ? updateMarkdownPost(input) : createMarkdownPost(input);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "参数错误" }, { status: 400 });
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
