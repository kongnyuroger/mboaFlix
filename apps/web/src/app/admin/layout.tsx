"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) router.replace("/");
  }, [loading, user, router]);

  if (loading || !user || user.role !== "ADMIN") return null;

  return (
    <div className="flex flex-1 flex-col">
      <nav className="border-b border-zinc-200 bg-zinc-50 px-6 py-3">
        <Link href="/admin/categories" className="text-sm font-medium text-zinc-700 hover:underline">
          {t.admin.categoriesNav}
        </Link>
        <Link href="/admin/analytics" className="ml-4 text-sm font-medium text-zinc-700 hover:underline">
          {t.analytics.nav}
        </Link>
      </nav>
      <div className="flex-1">{children}</div>
    </div>
  );
}
