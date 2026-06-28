"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategorySummary } from "@mboaflix/types";

export default function Home() {
  const { language, t } = useLanguage();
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
    <div className="flex flex-1 flex-col">
      <section className="flex flex-col items-center gap-4 bg-zinc-900 px-6 py-20 text-center text-white">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t.common.appName}</h1>
        <p className="max-w-xl text-lg text-zinc-300">{t.home.tagline}</p>
      </section>

      <section className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        {error && <p className="text-center text-red-600">{error}</p>}

        {!categories && !error && <p className="text-center text-zinc-500">{t.common.loading}</p>}

        {categories && categories.length === 0 && (
          <p className="text-center text-zinc-500">{t.home.noCategories}</p>
        )}

        {categories && categories.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-36 items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900 text-2xl font-semibold text-white">
                  {category.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.coverImage}
                      alt={category.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    category.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="flex flex-col gap-1 p-4">
                  <h2 className="text-lg font-semibold text-zinc-900 group-hover:underline">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="text-sm text-zinc-600 line-clamp-2">{category.description}</p>
                  )}
                  <span className="mt-1 text-xs text-zinc-400">
                    {t.home.topicsCount(category.topicCount)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
