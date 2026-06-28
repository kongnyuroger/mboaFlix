"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategoryRaw, TopicRaw, TopicSummary } from "@mboaflix/types";

const emptyTopicForm = {
  titleEn: "",
  titleFr: "",
  descEn: "",
  descFr: "",
  coverImage: "",
  order: 0,
};

export default function AdminCategoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();

  const [category, setCategory] = useState<CategoryRaw | null>(null);
  const [topics, setTopics] = useState<TopicSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [categoryForm, setCategoryForm] = useState<CategoryRaw | null>(null);
  const [topicForm, setTopicForm] = useState(emptyTopicForm);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicForm, setEditingTopicForm] = useState<TopicRaw | null>(null);

  function refreshTopics(slug: string) {
    api.categories
      .bySlug(slug, language, true)
      .then((detail) => setTopics(detail.topics))
      .catch(() => setError(t.common.error));
  }

  useEffect(() => {
    api.categories
      .raw(id)
      .then((raw) => {
        setCategory(raw);
        setCategoryForm(raw);
        refreshTopics(raw.slug);
      })
      .catch(() => setError(t.common.error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, language]);

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryForm) return;
    try {
      const updated = await api.categories.update(id, {
        slug: categoryForm.slug,
        nameEn: categoryForm.nameEn,
        nameFr: categoryForm.nameFr,
        descEn: categoryForm.descEn ?? undefined,
        descFr: categoryForm.descFr ?? undefined,
        coverImage: categoryForm.coverImage ?? undefined,
        order: categoryForm.order,
        published: categoryForm.published,
      });
      setCategory(updated);
      setCategoryForm(updated);
      refreshTopics(updated.slug);
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function handleCreateTopic(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.topics.create({
        categoryId: id,
        titleEn: topicForm.titleEn,
        titleFr: topicForm.titleFr,
        descEn: topicForm.descEn || undefined,
        descFr: topicForm.descFr || undefined,
        coverImage: topicForm.coverImage || undefined,
        order: topicForm.order,
      });
      setTopicForm(emptyTopicForm);
      if (category) refreshTopics(category.slug);
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function startEditTopic(topicId: string) {
    try {
      const raw = await api.topics.raw(topicId);
      setEditingTopicId(topicId);
      setEditingTopicForm(raw);
    } catch {
      setError(t.common.error);
    }
  }

  async function handleSaveTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTopicForm) return;
    try {
      await api.topics.update(editingTopicForm.id, {
        titleEn: editingTopicForm.titleEn,
        titleFr: editingTopicForm.titleFr,
        descEn: editingTopicForm.descEn ?? undefined,
        descFr: editingTopicForm.descFr ?? undefined,
        coverImage: editingTopicForm.coverImage ?? undefined,
        order: editingTopicForm.order,
        published: editingTopicForm.published,
      });
      setEditingTopicId(null);
      setEditingTopicForm(null);
      if (category) refreshTopics(category.slug);
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function handleDeleteTopic(topicId: string) {
    if (!window.confirm(t.admin.confirmDelete)) return;
    try {
      await api.topics.remove(topicId);
      if (category) refreshTopics(category.slug);
    } catch {
      setError(t.admin.deleteFailed);
    }
  }

  if (!category || !categoryForm) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-10">
        {error ? <p className="text-red-600">{error}</p> : <p className="text-zinc-500">{t.common.loading}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <Link href="/admin/categories" className="text-sm text-zinc-500 hover:underline">
        ← {t.admin.backToCategories}
      </Link>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <form onSubmit={handleSaveCategory} className="mt-6 grid grid-cols-1 gap-3 rounded-lg border border-zinc-200 p-4 sm:grid-cols-2">
        <h1 className="col-span-full text-lg font-semibold text-zinc-900">{category.nameFr}</h1>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.slugLabel}
          <input
            value={categoryForm.slug}
            onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.orderLabel}
          <input
            type="number"
            value={categoryForm.order}
            onChange={(e) => setCategoryForm({ ...categoryForm, order: Number(e.target.value) })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.nameEnLabel}
          <input
            value={categoryForm.nameEn}
            onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.nameFrLabel}
          <input
            value={categoryForm.nameFr}
            onChange={(e) => setCategoryForm({ ...categoryForm, nameFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descEnLabel}
          <input
            value={categoryForm.descEn ?? ""}
            onChange={(e) => setCategoryForm({ ...categoryForm, descEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descFrLabel}
          <input
            value={categoryForm.descFr ?? ""}
            onChange={(e) => setCategoryForm({ ...categoryForm, descFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="col-span-full flex flex-col gap-1 text-sm">
          {t.admin.coverImageLabel}
          <input
            value={categoryForm.coverImage ?? ""}
            onChange={(e) => setCategoryForm({ ...categoryForm, coverImage: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="col-span-full flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={categoryForm.published}
            onChange={(e) => setCategoryForm({ ...categoryForm, published: e.target.checked })}
          />
          {t.admin.publishedLabel}
        </label>
        <button
          type="submit"
          className="col-span-full self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
        >
          {t.admin.save}
        </button>
      </form>

      <h2 className="mt-10 text-lg font-semibold text-zinc-900">{t.admin.topicsTitle}</h2>

      <form onSubmit={handleCreateTopic} className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-zinc-200 p-4 sm:grid-cols-2">
        <h3 className="col-span-full text-sm font-semibold text-zinc-700">{t.admin.createTopic}</h3>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.titleEnLabel}
          <input
            required
            value={topicForm.titleEn}
            onChange={(e) => setTopicForm({ ...topicForm, titleEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.titleFrLabel}
          <input
            required
            value={topicForm.titleFr}
            onChange={(e) => setTopicForm({ ...topicForm, titleFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descEnLabel}
          <input
            value={topicForm.descEn}
            onChange={(e) => setTopicForm({ ...topicForm, descEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descFrLabel}
          <input
            value={topicForm.descFr}
            onChange={(e) => setTopicForm({ ...topicForm, descFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.orderLabel}
          <input
            type="number"
            value={topicForm.order}
            onChange={(e) => setTopicForm({ ...topicForm, order: Number(e.target.value) })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.coverImageLabel}
          <input
            value={topicForm.coverImage}
            onChange={(e) => setTopicForm({ ...topicForm, coverImage: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <button
          type="submit"
          className="col-span-full self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
        >
          {t.admin.createTopic}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-2">
        {topics === null && <p className="text-zinc-500">{t.common.loading}</p>}
        {topics?.length === 0 && <p className="text-zinc-500">{t.admin.noTopics}</p>}
        {topics?.map((topic) =>
          editingTopicId === topic.id && editingTopicForm ? (
            <form
              key={topic.id}
              onSubmit={handleSaveTopic}
              className="grid grid-cols-1 gap-3 rounded-lg border border-zinc-300 p-4 sm:grid-cols-2"
            >
              <label className="flex flex-col gap-1 text-sm">
                {t.admin.titleEnLabel}
                <input
                  value={editingTopicForm.titleEn}
                  onChange={(e) => setEditingTopicForm({ ...editingTopicForm, titleEn: e.target.value })}
                  className="rounded-md border border-zinc-300 px-2 py-1"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                {t.admin.titleFrLabel}
                <input
                  value={editingTopicForm.titleFr}
                  onChange={(e) => setEditingTopicForm({ ...editingTopicForm, titleFr: e.target.value })}
                  className="rounded-md border border-zinc-300 px-2 py-1"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                {t.admin.descEnLabel}
                <input
                  value={editingTopicForm.descEn ?? ""}
                  onChange={(e) => setEditingTopicForm({ ...editingTopicForm, descEn: e.target.value })}
                  className="rounded-md border border-zinc-300 px-2 py-1"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                {t.admin.descFrLabel}
                <input
                  value={editingTopicForm.descFr ?? ""}
                  onChange={(e) => setEditingTopicForm({ ...editingTopicForm, descFr: e.target.value })}
                  className="rounded-md border border-zinc-300 px-2 py-1"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                {t.admin.orderLabel}
                <input
                  type="number"
                  value={editingTopicForm.order}
                  onChange={(e) =>
                    setEditingTopicForm({ ...editingTopicForm, order: Number(e.target.value) })
                  }
                  className="rounded-md border border-zinc-300 px-2 py-1"
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editingTopicForm.published}
                  onChange={(e) =>
                    setEditingTopicForm({ ...editingTopicForm, published: e.target.checked })
                  }
                />
                {t.admin.publishedLabel}
              </label>
              <div className="col-span-full flex gap-3">
                <button type="submit" className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
                  {t.admin.save}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTopicId(null);
                    setEditingTopicForm(null);
                  }}
                  className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700"
                >
                  {t.admin.cancel}
                </button>
              </div>
            </form>
          ) : (
            <div key={topic.id} className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 p-4">
              <div>
                <p className="font-medium text-zinc-900">{topic.title}</p>
                <p className="text-xs text-zinc-500">{t.browse.itemsCount(topic.contentItemCount)}</p>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className={topic.published ? "text-green-700" : "text-zinc-400"}>
                  {topic.published ? t.admin.published : t.admin.unpublished}
                </span>
                <Link href={`/admin/topics/${topic.id}`} className="font-medium text-zinc-900 underline">
                  {t.admin.contentTitle}
                </Link>
                <button onClick={() => startEditTopic(topic.id)} className="font-medium text-zinc-900 underline">
                  {t.admin.edit}
                </button>
                <button onClick={() => handleDeleteTopic(topic.id)} className="text-red-600 underline">
                  {t.admin.delete}
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
