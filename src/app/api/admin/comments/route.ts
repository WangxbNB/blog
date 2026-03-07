import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { listCommentsForAdmin } from "@/lib/comments";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const comments = await listCommentsForAdmin();
  return NextResponse.json({ comments });
}
