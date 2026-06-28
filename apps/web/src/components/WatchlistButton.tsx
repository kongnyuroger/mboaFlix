"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export function WatchlistButton({ contentItemId }: { contentItemId: string }) {
  const { language, t } = useLanguage();
  const [inWatchlist, setInWatchlist] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);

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
    const action = inWatchlist
      ? api.watchlist.remove(contentItemId)
      : api.watchlist.add(contentItemId);
    action
      .then(() => setInWatchlist(!inWatchlist))
      .catch(() => toast.error(inWatchlist ? t.watchlist.removeFailed : t.watchlist.addFailed))
      .finally(() => setPending(false));
  }

  if (inWatchlist === null) return null;

  return (
    <Button variant={inWatchlist ? "secondary" : "outline"} onClick={toggle} disabled={pending} className="gap-2">
      {inWatchlist ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
      {inWatchlist ? t.watchlist.removeButton : t.watchlist.addButton}
    </Button>
  );
}
