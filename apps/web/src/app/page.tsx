"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategorySummary } from "@mboaflix/types";

export default function Home() {
  const { language, setLanguage, t } = useLanguage();
  const { user, loading, logout } = useAuth();
  const [categories, setCategories] = useState<CategorySummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.categories
      .list(language)
      .then((data) => {
        if (active) {
          setCategories(data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError(t.common.error);
      });
    return () => {
      active = false;
    };
  }, [language, t]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 bg-zinc-50 px-6 py-24 text-center">
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => setLanguage("FR")}
          className={language === "FR" ? "font-bold underline" : "text-zinc-500"}
        >
          FR
        </button>
        <span className="text-zinc-300">/</span>
        <button
          onClick={() => setLanguage("EN")}
          className={language === "EN" ? "font-bold underline" : "text-zinc-500"}
        >
          EN
        </button>
      </div>

      {!loading && (
        <div className="text-sm">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-zinc-600">{user.name}</span>
              <button onClick={() => logout()} className="font-medium text-zinc-900 underline">
                {t.common.logout}
              </button>
            </div>
          ) : (
            <Link href="/login" className="font-medium text-zinc-900 underline">
              {t.common.login}
            </Link>
          )}
        </div>
      )}

      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">
        {t.common.appName}
      </h1>
      <p className="max-w-md text-lg text-zinc-600">{t.home.tagline}</p>
      {error && <p className="text-red-600">{error}</p>}
      {categories && (
        <ul className="text-zinc-700">
          {categories.map((category) => (
            <li key={category.id}>{category.name}</li>
          ))}
          {categories.length === 0 && <li>No categories yet.</li>}
        </ul>
      )}
    </div>
  );
}
