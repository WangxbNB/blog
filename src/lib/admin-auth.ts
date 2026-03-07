import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "blog_admin_session";

function hash(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "change-me";
}

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "blog-admin-secret";
}

export function createSessionToken(): string {
  return hash(`${getAdminPassword()}::${getSessionSecret()}`);
}

export function isValidSessionToken(token?: string | null): boolean {
  if (!token) {
    return false;
  }

  const expected = createSessionToken();
  const tokenBuffer = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);

  if (tokenBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(tokenBuffer, expectedBuffer);
}

export function checkPassword(password: string): boolean {
  const expected = getAdminPassword();
  const left = Buffer.from(password);
  const right = Buffer.from(expected);

  if (left.length !== right.length) {
    return false;
  }

  return timingSafeEqual(left, right);
}

export function isAdminRequest(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return isValidSessionToken(token);
}
