"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { ContentItemRaw, ContentType, TopicDetail } from "@mboaflix/types";

const emptyContentForm = {
  type: "VIDEO" as ContentType,
  titleEn: "",
  titleFr: "",
  descEn: "",
  descFr: "",
  order: 0,
};

export default function AdminTopicContentPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();

  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [contentForm, setContentForm] = useState(emptyContentForm);

  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<ContentItemRaw | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function refreshTopic() {
    api.topics
      .byId(id, language, true)
      .then(setTopic)
      .catch(() => setError(t.common.error));
  }

  useEffect(() => {
    refreshTopic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, language]);

  async function handleCreateContent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.content.create({
        topicId: id,
        type: contentForm.type,
        titleEn: contentForm.titleEn,
        titleFr: contentForm.titleFr,
        descEn: contentForm.descEn || undefined,
        descFr: contentForm.descFr || undefined,
        order: contentForm.order,
      });
      setContentForm(emptyContentForm);
      refreshTopic();
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function startManageItem(itemId: string) {
    try {
      const raw = await api.content.raw(itemId);
      setExpandedItemId(itemId);
      setExpandedItem(raw);
      setUploadError(null);
    } catch {
      setError(t.common.error);
    }
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!expandedItem) return;
    try {
      const updated = await api.content.update(expandedItem.id, {
        titleEn: expandedItem.titleEn,
        titleFr: expandedItem.titleFr,
        descEn: expandedItem.descEn ?? undefined,
        descFr: expandedItem.descFr ?? undefined,
        thumbnailUrl: expandedItem.thumbnailUrl ?? undefined,
        order: expandedItem.order,
        published: expandedItem.published,
      });
      setExpandedItem(updated);
      refreshTopic();
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function handleFileUpload(file: File) {
    if (!expandedItem) return;
    setUploading(true);
    setUploadError(null);
    try {
      const updated = await api.content.upload(expandedItem.id, file);
      setExpandedItem(updated);
      refreshTopic();
    } catch {
      setUploadError(t.admin.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  async function handleTogglePublish(itemId: string) {
    try {
      await api.content.togglePublish(itemId);
      refreshTopic();
      if (expandedItemId === itemId) {
        const raw = await api.content.raw(itemId);
        setExpandedItem(raw);
      }
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function handleDeleteItem(itemId: string) {
    if (!window.confirm(t.admin.confirmDelete)) return;
    try {
      await api.content.remove(itemId);
      if (expandedItemId === itemId) {
        setExpandedItemId(null);
        setExpandedItem(null);
      }
      refreshTopic();
    } catch {
      setError(t.admin.deleteFailed);
    }
  }

  if (!topic) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-10">
        {error ? <p className="text-red-600">{error}</p> : <p className="text-zinc-500">{t.common.loading}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <Link href={`/admin/categories/${topic.categoryId}`} className="text-sm text-zinc-500 hover:underline">
        ← {t.admin.backToCategory}
      </Link>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <h1 className="mt-4 text-2xl font-semibold text-zinc-900">{topic.title}</h1>
      <h2 className="mt-8 text-lg font-semibold text-zinc-900">{t.admin.contentTitle}</h2>

      <form onSubmit={handleCreateContent} className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-zinc-200 p-4 sm:grid-cols-2">
        <h3 className="col-span-full text-sm font-semibold text-zinc-700">{t.admin.createContent}</h3>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.typeLabel}
          <select
            value={contentForm.type}
            onChange={(e) => setContentForm({ ...contentForm, type: e.target.value as ContentType })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          >
            <option value="VIDEO">{t.admin.videoTypeOption}</option>
            <option value="DOCUMENT">{t.admin.documentTypeOption}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.orderLabel}
          <input
            type="number"
            value={contentForm.order}
            onChange={(e) => setContentForm({ ...contentForm, order: Number(e.target.value) })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.titleEnLabel}
          <input
            required
            value={contentForm.titleEn}
            onChange={(e) => setContentForm({ ...contentForm, titleEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.titleFrLabel}
          <input
            required
            value={contentForm.titleFr}
            onChange={(e) => setContentForm({ ...contentForm, titleFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descEnLabel}
          <input
            value={contentForm.descEn}
            onChange={(e) => setContentForm({ ...contentForm, descEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descFrLabel}
          <input
            value={contentForm.descFr}
            onChange={(e) => setContentForm({ ...contentForm, descFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <button
          type="submit"
          className="col-span-full self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
        >
          {t.admin.createContent}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-2">
        {topic.contentItems.length === 0 && <p className="text-zinc-500">{t.admin.noContent}</p>}
        {topic.contentItems.map((item) => (
          <div key={item.id} className="rounded-lg border border-zinc-200 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-zinc-900">
                  {item.title} <span className="text-xs text-zinc-400">({item.type})</span>
                </p>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className={item.published ? "text-green-700" : "text-zinc-400"}>
                  {item.published ? t.admin.published : t.admin.unpublished}
                </span>
                <button onClick={() => handleTogglePublish(item.id)} className="font-medium text-zinc-900 underline">
                  {item.published ? t.admin.unpublished : t.admin.published}
                </button>
                <button
                  onClick={() =>
                    expandedItemId === item.id ? setExpandedItemId(null) : startManageItem(item.id)
                  }
                  className="font-medium text-zinc-900 underline"
                >
                  {t.admin.manage}
                </button>
                <button onClick={() => handleDeleteItem(item.id)} className="text-red-600 underline">
                  {t.admin.delete}
                </button>
              </div>
            </div>

            {expandedItemId === item.id && expandedItem && (
              <form onSubmit={handleSaveItem} className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  {t.admin.titleEnLabel}
                  <input
                    value={expandedItem.titleEn}
                    onChange={(e) => setExpandedItem({ ...expandedItem, titleEn: e.target.value })}
                    className="rounded-md border border-zinc-300 px-2 py-1"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.admin.titleFrLabel}
                  <input
                    value={expandedItem.titleFr}
                    onChange={(e) => setExpandedItem({ ...expandedItem, titleFr: e.target.value })}
                    className="rounded-md border border-zinc-300 px-2 py-1"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.admin.descEnLabel}
                  <input
                    value={expandedItem.descEn ?? ""}
                    onChange={(e) => setExpandedItem({ ...expandedItem, descEn: e.target.value })}
                    className="rounded-md border border-zinc-300 px-2 py-1"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.admin.descFrLabel}
                  <input
                    value={expandedItem.descFr ?? ""}
                    onChange={(e) => setExpandedItem({ ...expandedItem, descFr: e.target.value })}
                    className="rounded-md border border-zinc-300 px-2 py-1"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  {t.admin.orderLabel}
                  <input
                    type="number"
                    value={expandedItem.order}
                    onChange={(e) => setExpandedItem({ ...expandedItem, order: Number(e.target.value) })}
                    className="rounded-md border border-zinc-300 px-2 py-1"
                  />
                </label>
                <button
                  type="submit"
                  className="col-span-full self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
                >
                  {t.admin.save}
                </button>

                <div className="col-span-full flex flex-col gap-2 border-t border-zinc-200 pt-4 text-sm">
                  {expandedItem.type === "VIDEO" && (
                    <p>
                      {t.admin.processingStatusLabel}: {expandedItem.processingStatus ?? "—"}
                      {expandedItem.hlsUrl && (
                        <a href={expandedItem.hlsUrl} className="ml-2 underline" target="_blank" rel="noreferrer">
                          HLS
                        </a>
                      )}
                    </p>
                  )}
                  {expandedItem.type === "DOCUMENT" && expandedItem.documentUrl && (
                    <p>
                      <a href={expandedItem.documentUrl} className="underline" target="_blank" rel="noreferrer">
                        {expandedItem.documentUrl}
                      </a>
                    </p>
                  )}
                  <label className="flex flex-col gap-1">
                    {t.admin.uploadFile}
                    <input
                      type="file"
                      disabled={uploading}
                      accept={expandedItem.type === "VIDEO" ? "video/*" : "application/pdf"}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleFileUpload(file);
                      }}
                    />
                  </label>
                  {uploading && <p className="text-zinc-500">{t.admin.uploading}</p>}
                  {uploadError && <p className="text-red-600">{uploadError}</p>}
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
