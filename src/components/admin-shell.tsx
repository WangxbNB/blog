"use client";

import { useRouter } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminLogin } from "@/components/admin-login";

type Props = {
  authed: boolean;
  initialComments: Array<{
    id: string;
    slug: string;
    author: string;
    content: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    createdAt: string;
  }>;
  initialPosts: Array<{
    slug: string;
    title: string;
    description: string;
    date: string;
    category: string;
    draft: boolean;
  }>;
  initialLinks: Array<{
    id: string;
    name: string;
    url: string;
    slogan: string;
    avatar: string;
    avatarUrl?: string;
  }>;
};

export function AdminShell({ authed, initialComments, initialPosts, initialLinks }: Props) {
  const router = useRouter();

  return authed ? (
    <AdminDashboard
      onLogout={() => router.refresh()}
      initialComments={initialComments}
      initialPosts={initialPosts}
      initialLinks={initialLinks}
    />
  ) : (
    <AdminLogin onSuccess={() => router.refresh()} />
  );
}
