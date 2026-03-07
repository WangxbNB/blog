import type { Metadata } from "next";
import Link from "next/link";
import { Manrope, Playfair_Display } from "next/font/google";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { getSiteIcons, siteConfig } from "@/lib/site";
import "./globals.css";
import "./dark.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const siteIcons = getSiteIcons();

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  icons: {
    icon: siteIcons,
    shortcut: siteIcons[0]?.url || siteConfig.iconUrl,
  },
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
    <html lang="zh-CN" data-theme="sand" data-mode="system">
      <body className={`${manrope.variable} ${playfair.variable} antialiased`}>
        <div className="site-bg" />
        <div className="site-noise" />
        <div className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8 md:px-10">
          <header className="nav-shell mb-10 fade-in-up">
            <Link href="/" className="text-2xl font-semibold tracking-tight md:text-3xl">
              {siteConfig.title}
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-sm text-zinc-700">
              <Link href="/" className="nav-link">首页</Link>
              <Link href="/archive" className="nav-link">归档</Link>
              <Link href="/search" className="nav-link">搜索</Link>
              <Link href="/friends" className="nav-link">友链</Link>
              <Link href="/about" className="nav-link">关于</Link>
              <Link href="/rss" className="nav-link">RSS</Link>
            </nav>
            <ThemeSwitcher />
          </header>

          {children}

          <footer className="mt-16 border-t border-zinc-300/80 py-6 text-sm text-zinc-600">
            <Link href="/admin" className="inline-block rounded px-1 transition-opacity hover:opacity-80" aria-label="Admin">
              © {new Date().getFullYear()} {siteConfig.title} · Built with Next.js
            </Link>
          </footer>
        </div>
      </body>
    </html>
  );
}
