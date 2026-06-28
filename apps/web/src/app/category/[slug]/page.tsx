"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { CategoryDetail } from "@mboaflix/types";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language, t } = useLanguage();
  const [category, setCategory] = useState<CategoryDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.categories
      .bySlug(slug, language)
      .then((data) => {
        if (active) {
          setCategory(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError && err.status === 404 ? t.browse.notFound : t.common.error);
        }
      });
    return () => {
      active = false;
    };
  }, [slug, language, t]);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">
        ← {t.browse.backToHome}
      </Link>

      {error && <p className="mt-8 text-center text-red-600">{error}</p>}

      {!category && !error && <p className="mt-8 text-center text-zinc-500">{t.common.loading}</p>}

      {category && (
        <>
          <h1 className="mt-4 text-3xl font-semibold text-zinc-900">{category.name}</h1>
          {category.description && <p className="mt-2 max-w-2xl text-zinc-600">{category.description}</p>}

          {category.topics.length === 0 ? (
            <p className="mt-12 text-center text-zinc-500">{t.browse.noTopics}</p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {category.topics.map((topic) => (
                <Link
                  key={topic.id}
                  href={`/topic/${topic.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="flex h-28 items-center justify-center bg-gradient-to-br from-amber-700 to-amber-900 text-xl font-semibold text-white">
                    {topic.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={topic.coverImage}
                        alt={topic.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      topic.title.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex flex-col gap-1 p-4">
                    <h2 className="text-base font-semibold text-zinc-900 group-hover:underline">
                      {topic.title}
                    </h2>
                    {topic.description && (
                      <p className="text-sm text-zinc-600 line-clamp-2">{topic.description}</p>
                    )}
                    <span className="mt-1 text-xs text-zinc-400">
                      {t.browse.itemsCount(topic.contentItemCount)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
