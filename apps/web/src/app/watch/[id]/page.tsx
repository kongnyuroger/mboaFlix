"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { HlsPlayer } from "@/components/HlsPlayer";
import { WatchlistButton } from "@/components/WatchlistButton";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { ContentItemDetail } from "@mboaflix/types";

const PROGRESS_REPORT_INTERVAL_SECONDS = 15;

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [item, setItem] = useState<ContentItemDetail | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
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
      const topic = await api.topics.byId(contentItem.topicId, language);
      return { contentItem, categoryId: topic.categoryId };
    };

    load()
      .then(({ contentItem, categoryId: catId }) => {
        if (active) {
          setItem(contentItem);
          setCategoryId(catId);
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
    if (!item || !categoryId) return;
    api.analytics
      .trackView({ contentItemId: item.id, categoryId, watchedSeconds: Math.floor(watchedSeconds), completed })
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

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <button onClick={() => router.back()} className="text-sm text-zinc-500 hover:underline">
        ← {t.browse.backToCategory}
      </button>

      {error && <p className="mt-8 text-center text-red-600">{error}</p>}

      {!item && !error && <p className="mt-8 text-center text-zinc-500">{t.common.loading}</p>}

      {item && (
        <>
          <h1 className="mt-4 text-2xl font-semibold text-zinc-900">{item.title}</h1>
          {item.description && <p className="mt-1 text-zinc-600">{item.description}</p>}

          <div className="mt-3">
            <WatchlistButton contentItemId={item.id} />
          </div>

          <div className="mt-6">
            {item.type !== "VIDEO" ? (
              <p className="text-red-600">{t.player.wrongType}</p>
            ) : item.processingStatus === "ERROR" ? (
              <p className="text-red-600">{t.player.processingError}</p>
            ) : item.processingStatus === "PENDING" || item.processingStatus === "PROCESSING" ? (
              <p className="text-zinc-600">{t.player.processing}</p>
            ) : !item.hlsUrl ? (
              <p className="text-zinc-600">{t.player.notReady}</p>
            ) : playbackError ? (
              <p className="text-red-600">{t.player.playbackError}</p>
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
        </>
      )}
    </div>
  );
}
