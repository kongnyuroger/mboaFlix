"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api, ApiError } from "@/lib/api-client";
import type { TopicDetail } from "@mboaflix/types";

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
    <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <button onClick={() => router.back()} className="text-sm text-zinc-500 hover:underline">
        ← {t.browse.backToCategory}
      </button>

      {error && <p className="mt-8 text-center text-red-600">{error}</p>}

      {!topic && !error && <p className="mt-8 text-center text-zinc-500">{t.common.loading}</p>}

      {topic && (
        <>
          <h1 className="mt-4 text-3xl font-semibold text-zinc-900">{topic.title}</h1>
          {topic.description && <p className="mt-2 max-w-2xl text-zinc-600">{topic.description}</p>}

          {topic.contentItems.length === 0 ? (
            <p className="mt-12 text-center text-zinc-500">{t.browse.noContent}</p>
          ) : (
            <ul className="mt-8 flex flex-col gap-3">
              {topic.contentItems.map((item) => {
                const href = item.type === "VIDEO" ? `/watch/${item.id}` : `/document/${item.id}`;
                return (
                  <li key={item.id}>
                    <Link
                      href={href}
                      className="flex items-center gap-4 rounded-lg border border-zinc-200 bg-white p-4 transition hover:shadow-md"
                    >
                      <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded bg-zinc-100 text-xs font-medium text-zinc-500">
                        {item.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            className="h-full w-full rounded object-cover"
                          />
                        ) : item.type === "VIDEO" ? (
                          t.browse.videoType
                        ) : (
                          t.browse.documentType
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-zinc-900">{item.title}</span>
                        {item.description && (
                          <span className="text-sm text-zinc-500 line-clamp-1">{item.description}</span>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
