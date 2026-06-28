"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { WatchlistEntry } from "@mboaflix/types";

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
      .catch(() => setError(t.watchlist.removeFailed));
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <h1 className="text-2xl font-semibold text-zinc-900">{t.watchlist.title}</h1>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {!entries && !error && <p className="mt-8 text-center text-zinc-500">{t.common.loading}</p>}

      {entries && entries.length === 0 && (
        <p className="mt-12 text-center text-zinc-500">{t.watchlist.empty}</p>
      )}

      {entries && entries.length > 0 && (
        <ul className="mt-8 flex flex-col gap-3">
          {entries.map((entry) => {
            const href =
              entry.contentItem.type === "VIDEO"
                ? `/watch/${entry.contentItem.id}`
                : `/document/${entry.contentItem.id}`;
            return (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-4"
              >
                <Link href={href} className="flex items-center gap-4">
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded bg-zinc-100 text-xs font-medium text-zinc-500">
                    {entry.contentItem.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={entry.contentItem.thumbnailUrl}
                        alt={entry.contentItem.title}
                        className="h-full w-full rounded object-cover"
                      />
                    ) : entry.contentItem.type === "VIDEO" ? (
                      t.browse.videoType
                    ) : (
                      t.browse.documentType
                    )}
                  </div>
                  <span className="font-medium text-zinc-900 hover:underline">{entry.contentItem.title}</span>
                </Link>
                <button
                  onClick={() => handleRemove(entry.contentItemId)}
                  className="shrink-0 text-sm text-red-600 underline"
                >
                  {t.watchlist.removeButton}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
