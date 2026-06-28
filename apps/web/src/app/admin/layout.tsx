"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BarChart3, LayoutGrid } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) router.replace("/");
  }, [loading, user, router]);

  if (loading || !user || user.role !== "ADMIN") return null;

  const navItems = [
    { href: "/admin/categories", label: t.admin.categoriesNav, icon: LayoutGrid },
    { href: "/admin/analytics", label: t.analytics.nav, icon: BarChart3 },
  ];

  return (
    <div className="flex flex-1 flex-col">
      <nav className="border-b border-border bg-card/40 px-6">
        <div className="mx-auto flex max-w-7xl gap-1">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                  active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="mx-auto w-full max-w-7xl flex-1">{children}</div>
    </div>
  );
}
