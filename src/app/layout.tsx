import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "个人博客",
    template: "%s | 个人博客",
  },
  description: "一个支持分类、标签、归档、搜索、评论与 RSS 的个人博客。",
  alternates: {
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="mx-auto min-h-screen w-full max-w-5xl px-6 py-8 md:px-10">
          <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6">
            <Link href="/" className="text-2xl font-bold tracking-tight">
              个人博客
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
              <Link href="/">首页</Link>
              <Link href="/archive">归档</Link>
              <Link href="/search">搜索</Link>
              <Link href="/rss.xml">RSS</Link>
            </nav>
          </header>

          {children}

          <footer className="mt-16 border-t border-zinc-200 py-6 text-sm text-zinc-500">
            © {new Date().getFullYear()} 个人博客 · Powered by Next.js
          </footer>
        </div>
      </body>
    </html>
  );
}
