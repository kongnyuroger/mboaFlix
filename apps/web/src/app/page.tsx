"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategoryDetail } from "@mboaflix/types";
import { HeroBanner } from "@/components/HeroBanner";
import { ContentRow } from "@/components/ContentRow";
import { PosterCard } from "@/components/PosterCard";
import { PosterCardSkeleton } from "@/components/PosterCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { language, t } = useLanguage();
  const [categories, setCategories] = useState<CategoryDetail[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.categories
      .list(language)
      .then((summaries) => Promise.all(summaries.map((c) => api.categories.bySlug(c.slug, language))))
      .then((details) => {
        if (active) {
          setCategories(details);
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

  const featuredTopic = categories?.flatMap((c) => c.topics).find((topic) => topic.coverImage) ?? null;

  return (
    <div className="flex flex-1 flex-col">
      {!categories && !error && (
        <>
          <Skeleton className="min-h-[60vh] w-full rounded-none sm:min-h-[70vh]" />
          <div className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-6 py-10">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j} className="w-[240px] shrink-0 sm:w-[280px]">
                    <PosterCardSkeleton />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {error && <EmptyState message={error} />}

      {categories && categories.length === 0 && <EmptyState message={t.home.noCategories} />}

      {categories && categories.length > 0 && (
        <>
          {featuredTopic ? (
            <HeroBanner
              eyebrow={t.common.appName}
              title={featuredTopic.title}
              description={featuredTopic.description}
              imageUrl={featuredTopic.coverImage}
              ctaHref={`/topic/${featuredTopic.id}`}
              ctaLabel={t.home.heroCta}
            />
          ) : (
            <HeroBanner
              title={t.common.appName}
              description={t.home.tagline}
              ctaHref={`/category/${categories[0].slug}`}
              ctaLabel={t.home.exploreCta}
            />
          )}

          <div className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-6 py-10">
            {categories.map((category) => (
              <ContentRow key={category.id} title={category.name}>
                {category.topics.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.browse.noTopics}</p>
                ) : (
                  category.topics.map((topic) => (
                    <div key={topic.id} className="w-[240px] shrink-0 sm:w-[280px]">
                      <PosterCard
                        href={`/topic/${topic.id}`}
                        title={topic.title}
                        subtitle={t.browse.itemsCount(topic.contentItemCount)}
                        imageUrl={topic.coverImage}
                      />
                    </div>
                  ))
                )}
              </ContentRow>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
