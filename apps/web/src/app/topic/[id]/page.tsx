"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { TopicDetail } from "@mboaflix/types";
import { PosterCard } from "@/components/PosterCard";
import { PosterCardSkeleton } from "@/components/PosterCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

function formatDuration(seconds: number | null): string | undefined {
  if (!seconds) return undefined;
  const minutes = Math.round(seconds / 60);
  return minutes < 1 ? "<1 min" : `${minutes} min`;
}

export default function TopicPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const router = useRouter();
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.topics
      .byId(id, language)
      .then((data) => {
        if (active) {
          setTopic(data);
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
  }, [id, language, t]);

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.browse.backToCategory}
      </button>

      {error && <EmptyState message={error} />}

      {!topic && !error && (
        <div className="mt-8">
          <Skeleton className="h-9 w-72" />
          <Skeleton className="mt-3 h-5 w-96" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <PosterCardSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {topic && (
        <>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {topic.title}
          </h1>
          {topic.description && <p className="mt-2 max-w-2xl text-muted-foreground">{topic.description}</p>}

          {topic.contentItems.length === 0 ? (
            <EmptyState message={t.browse.noContent} />
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {topic.contentItems.map((item) => (
                <PosterCard
                  key={item.id}
                  href={item.type === "VIDEO" ? `/watch/${item.id}` : `/document/${item.id}`}
                  title={item.title}
                  subtitle={
                    formatDuration(item.duration) ??
                    (item.type === "VIDEO" ? t.browse.videoType : t.browse.documentType)
                  }
                  imageUrl={item.thumbnailUrl}
                  icon={item.type === "VIDEO" ? "video" : "document"}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
