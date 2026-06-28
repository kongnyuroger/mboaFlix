"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { WatchlistButton } from "@/components/WatchlistButton";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { ContentItemDetail } from "@mboaflix/types";

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [item, setItem] = useState<ContentItemDetail | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasTrackedView = useRef(false);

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

  function handleViewerLoad() {
    if (hasTrackedView.current || !item || !categoryId) return;
    hasTrackedView.current = true;
    api.analytics
      .trackView({ contentItemId: item.id, categoryId, watchedSeconds: 0, completed: true })
      .catch(() => {
        // best-effort: a dropped analytics ping shouldn't interrupt the viewer
      });
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-6 py-12">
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

          <div className="mt-6 flex-1">
            {item.type !== "DOCUMENT" ? (
              <p className="text-red-600">{t.document.wrongType}</p>
            ) : !item.documentUrl ? (
              <p className="text-zinc-600">{t.document.notReady}</p>
            ) : (
              <div className="flex flex-col gap-2">
                <a
                  href={item.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start text-sm font-medium text-zinc-900 underline"
                >
                  {t.document.openInNewTab}
                </a>
                <iframe
                  src={item.documentUrl}
                  title={item.title}
                  onLoad={handleViewerLoad}
                  className="h-[75vh] w-full rounded-lg border border-zinc-200"
                />
                <p className="text-xs text-zinc-400">{t.document.viewerFallback}</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
