"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { user, loading, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4">
      <Link href="/" className="text-xl font-bold tracking-tight text-zinc-900">
        {t.common.appName}
      </Link>

      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setLanguage("FR")}
            className={language === "FR" ? "font-bold text-zinc-900" : "text-zinc-400"}
          >
            FR
          </button>
          <span className="text-zinc-300">/</span>
          <button
            onClick={() => setLanguage("EN")}
            className={language === "EN" ? "font-bold text-zinc-900" : "text-zinc-400"}
          >
            EN
          </button>
        </div>

        {!loading && (
          user ? (
            <div className="flex items-center gap-3">
              <Link href="/watchlist" className="font-medium text-zinc-900 hover:underline">
                {t.watchlist.nav}
              </Link>
              {user.role === "ADMIN" && (
                <Link href="/admin/categories" className="font-medium text-zinc-900 hover:underline">
                  {t.admin.categoriesNav}
                </Link>
              )}
              <span className="text-zinc-600">{user.name}</span>
              <button onClick={() => logout()} className="font-medium text-zinc-900 hover:underline">
                {t.common.logout}
              </button>
            </div>
          ) : (
            <Link href="/login" className="font-medium text-zinc-900 hover:underline">
              {t.common.login}
            </Link>
          )
        )}
      </div>
    </header>
  );
}
