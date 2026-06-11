"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Search,
  Sparkles,
  LayoutTemplate,
  Home,
  Wand2,
} from "lucide-react";

const navItems = [
  { href: "/", label: "首页", icon: Home },
  { href: "/generate", label: "AI 生成", icon: Wand2 },
  { href: "/editor", label: "编辑器", icon: FileText },
  { href: "/analyze", label: "ATS 分析", icon: Search },
  { href: "/templates", label: "模板", icon: LayoutTemplate },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg mr-8">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">简历优化助手</span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[min(var(--radius-md),12px)] text-[0.8rem] font-medium transition-all ${
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/generate"
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[min(var(--radius-md),12px)] text-[0.8rem] font-medium border border-border bg-background hover:bg-muted transition-all"
          >
            <Wand2 className="h-3.5 w-3.5" />
            AI 生成
          </Link>
        </div>
      </div>
    </header>
  );
}
