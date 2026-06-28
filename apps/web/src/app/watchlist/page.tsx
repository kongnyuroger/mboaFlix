"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { WatchlistEntry } from "@mboaflix/types";
import { PosterCard } from "@/components/PosterCard";
import { PosterCardSkeleton } from "@/components/PosterCardSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function WatchlistPage() {
  const { language, t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [entries, setEntries] = useState<WatchlistEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    api.watchlist
      .list(language)
      .then((data) => {
        if (active) {
          setEntries(data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError(t.common.error);
      });
    return () => {
      active = false;
    };
  }, [language, user, t]);

  function handleRemove(contentItemId: string) {
    api.watchlist
      .remove(contentItemId)
      .then(() => setEntries((current) => current?.filter((entry) => entry.contentItemId !== contentItemId) ?? null))
      .catch(() => toast.error(t.watchlist.removeFailed));
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{t.watchlist.title}</h1>

      {error && <p className="mt-4 text-destructive">{error}</p>}

      {!entries && !error && (
        <div className="mt-8">
          <Skeleton className="h-9 w-64" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <PosterCardSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {entries && entries.length === 0 && <EmptyState message={t.watchlist.empty} />}

      {entries && entries.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {entries.map((entry) => (
            <div key={entry.id} className="group/item relative">
              <PosterCard
                href={entry.contentItem.type === "VIDEO" ? `/watch/${entry.contentItem.id}` : `/document/${entry.contentItem.id}`}
                title={entry.contentItem.title}
                subtitle={entry.contentItem.type === "VIDEO" ? t.browse.videoType : t.browse.documentType}
                imageUrl={entry.contentItem.thumbnailUrl}
                icon={entry.contentItem.type === "VIDEO" ? "video" : "document"}
              />
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={(e) => {
                  e.preventDefault();
                  handleRemove(entry.contentItemId);
                }}
                className="absolute top-2 right-2 z-10 rounded-full opacity-0 shadow-md transition-opacity group-hover/item:opacity-100"
                aria-label={t.watchlist.removeButton}
              >
                <X className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
