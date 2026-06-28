"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { CategoryDetail } from "@mboaflix/types";
import { PosterCard } from "@/components/PosterCard";
import { PosterCardSkeleton } from "@/components/PosterCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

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
    <div className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.browse.backToHome}
      </Link>

      {error && <EmptyState message={error} />}

      {!category && !error && (
        <div className="mt-8">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="mt-3 h-5 w-96" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <PosterCardSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {category && (
        <>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-2 max-w-2xl text-muted-foreground">{category.description}</p>
          )}

          {category.topics.length === 0 ? (
            <EmptyState message={t.browse.noTopics} />
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {category.topics.map((topic) => (
                <PosterCard
                  key={topic.id}
                  href={`/topic/${topic.id}`}
                  title={topic.title}
                  subtitle={t.browse.itemsCount(topic.contentItemCount)}
                  imageUrl={topic.coverImage}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
