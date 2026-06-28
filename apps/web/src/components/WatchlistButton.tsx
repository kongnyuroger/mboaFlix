"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";

export function WatchlistButton({ contentItemId }: { contentItemId: string }) {
  const { language, t } = useLanguage();
  const [inWatchlist, setInWatchlist] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.watchlist
      .list(language)
      .then((entries) => {
        if (active) setInWatchlist(entries.some((entry) => entry.contentItemId === contentItemId));
      })
      .catch(() => {
        if (active) setInWatchlist(false);
      });
    return () => {
      active = false;
    };
  }, [contentItemId, language]);

  function toggle() {
    if (inWatchlist === null || pending) return;
    setPending(true);
    setError(null);
    const action = inWatchlist
      ? api.watchlist.remove(contentItemId)
      : api.watchlist.add(contentItemId);
    action
      .then(() => setInWatchlist(!inWatchlist))
      .catch(() => setError(inWatchlist ? t.watchlist.removeFailed : t.watchlist.addFailed))
      .finally(() => setPending(false));
  }

  if (inWatchlist === null) return null;

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={toggle}
        disabled={pending}
        className="self-start rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50"
      >
        {inWatchlist ? t.watchlist.removeButton : t.watchlist.addButton}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
