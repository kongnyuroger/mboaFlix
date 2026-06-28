"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { HlsPlayer } from "@/components/HlsPlayer";
import { WatchlistButton } from "@/components/WatchlistButton";
import { ContentRow } from "@/components/ContentRow";
import { PosterCard } from "@/components/PosterCard";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { ContentItemDetail, TopicDetail } from "@mboaflix/types";
import { Skeleton } from "@/components/ui/skeleton";

const PROGRESS_REPORT_INTERVAL_SECONDS = 15;

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [item, setItem] = useState<ContentItemDetail | null>(null);
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState(false);
  const lastReportedSecond = useRef(0);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const load = async () => {
      const contentItem = await api.content.byId(id, language);
      const topicDetail = await api.topics.byId(contentItem.topicId, language);
      return { contentItem, topicDetail };
    };

    load()
      .then(({ contentItem, topicDetail }) => {
        if (active) {
          setItem(contentItem);
          setTopic(topicDetail);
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
  }, [id, language, user, t]);

  function reportProgress(watchedSeconds: number, completed: boolean) {
    if (!item || !topic) return;
    api.analytics
      .trackView({ contentItemId: item.id, categoryId: topic.categoryId, watchedSeconds: Math.floor(watchedSeconds), completed })
      .catch(() => {
        // best-effort: a dropped analytics ping shouldn't interrupt playback
      });
  }

  function handleTimeUpdate(currentTime: number) {
    if (currentTime - lastReportedSecond.current >= PROGRESS_REPORT_INTERVAL_SECONDS) {
      lastReportedSecond.current = currentTime;
      reportProgress(currentTime, false);
    }
  }

  function handleEnded(duration: number) {
    reportProgress(duration, true);
  }

  if (authLoading || !user) return null;

  const moreInTopic = topic?.contentItems.filter((sibling) => sibling.id !== item?.id) ?? [];

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.browse.backToCategory}
      </button>

      {error && <p className="mt-8 text-center text-destructive">{error}</p>}

      {!item && !error && (
        <div className="mt-6">
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="mt-4 h-8 w-80" />
          <Skeleton className="mt-2 h-5 w-full max-w-2xl" />
        </div>
      )}

      {item && (
        <>
          <div className="mt-6">
            {item.type !== "VIDEO" ? (
              <p className="text-destructive">{t.player.wrongType}</p>
            ) : item.processingStatus === "ERROR" ? (
              <p className="text-destructive">{t.player.processingError}</p>
            ) : item.processingStatus === "PENDING" || item.processingStatus === "PROCESSING" ? (
              <div className="flex aspect-video items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
                {t.player.processing}
              </div>
            ) : !item.hlsUrl ? (
              <div className="flex aspect-video items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
                {t.player.notReady}
              </div>
            ) : playbackError ? (
              <p className="text-destructive">{t.player.playbackError}</p>
            ) : (
              <HlsPlayer
                src={item.hlsUrl}
                poster={item.thumbnailUrl}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleEnded}
                onError={() => setPlaybackError(true)}
              />
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{item.title}</h1>
              {item.description && <p className="mt-2 max-w-2xl text-muted-foreground">{item.description}</p>}
            </div>
            <WatchlistButton contentItemId={item.id} />
          </div>

          {moreInTopic.length > 0 && (
            <div className="mt-10">
              <ContentRow title={t.browse.moreInTopic}>
                {moreInTopic.map((sibling) => (
                  <div key={sibling.id} className="w-[240px] shrink-0 sm:w-[280px]">
                    <PosterCard
                      href={sibling.type === "VIDEO" ? `/watch/${sibling.id}` : `/document/${sibling.id}`}
                      title={sibling.title}
                      subtitle={sibling.type === "VIDEO" ? t.browse.videoType : t.browse.documentType}
                      imageUrl={sibling.thumbnailUrl}
                      icon={sibling.type === "VIDEO" ? "video" : "document"}
                    />
                  </div>
                ))}
              </ContentRow>
            </div>
          )}
        </>
      )}
    </div>
  );
}
