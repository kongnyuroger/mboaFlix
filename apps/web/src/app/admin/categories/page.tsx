"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategorySummary } from "@mboaflix/types";

const emptyForm = {
  slug: "",
  nameEn: "",
  nameFr: "",
  descEn: "",
  descFr: "",
  coverImage: "",
  order: 0,
};

export default function AdminCategoriesPage() {
  const { language, t } = useLanguage();
  const [categories, setCategories] = useState<CategorySummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  function refresh() {
    api.categories
      .list(language, true)
      .then(setCategories)
      .catch(() => setError(t.common.error));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.categories.create({
        slug: form.slug,
        nameEn: form.nameEn,
        nameFr: form.nameFr,
        descEn: form.descEn || undefined,
        descFr: form.descFr || undefined,
        coverImage: form.coverImage || undefined,
        order: form.order,
      });
      setForm(emptyForm);
      refresh();
    } catch {
      setError(t.admin.saveFailed);
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePublished(category: CategorySummary) {
    try {
      await api.categories.update(category.id, { published: !category.published });
      refresh();
    } catch {
      setError(t.admin.saveFailed);
    }
  }

  async function handleDelete(category: CategorySummary) {
    if (!window.confirm(t.admin.confirmDelete)) return;
    try {
      await api.categories.remove(category.id);
      refresh();
    } catch {
      setError(t.admin.deleteFailed);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-zinc-900">{t.admin.categoriesTitle}</h1>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <form onSubmit={handleCreate} className="mt-6 grid grid-cols-1 gap-3 rounded-lg border border-zinc-200 p-4 sm:grid-cols-2">
        <h2 className="col-span-full text-sm font-semibold text-zinc-700">{t.admin.createCategory}</h2>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.slugLabel}
          <input
            required
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.orderLabel}
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.nameEnLabel}
          <input
            required
            value={form.nameEn}
            onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.nameFrLabel}
          <input
            required
            value={form.nameFr}
            onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descEnLabel}
          <input
            value={form.descEn}
            onChange={(e) => setForm({ ...form, descEn: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t.admin.descFrLabel}
          <input
            value={form.descFr}
            onChange={(e) => setForm({ ...form, descFr: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <label className="col-span-full flex flex-col gap-1 text-sm">
          {t.admin.coverImageLabel}
          <input
            value={form.coverImage}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            className="rounded-md border border-zinc-300 px-2 py-1"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="col-span-full self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {t.admin.createCategory}
        </button>
      </form>

      <div className="mt-8 flex flex-col gap-2">
        {categories === null && <p className="text-zinc-500">{t.common.loading}</p>}
        {categories?.length === 0 && <p className="text-zinc-500">{t.admin.noCategories}</p>}
        {categories?.map((category) => (
          <div
            key={category.id}
            className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 p-4"
          >
            <div>
              <p className="font-medium text-zinc-900">
                {category.name} <span className="text-xs text-zinc-400">({category.slug})</span>
              </p>
              <p className="text-xs text-zinc-500">{t.home.topicsCount(category.topicCount)}</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <button
                onClick={() => togglePublished(category)}
                className={category.published ? "text-green-700" : "text-zinc-400"}
              >
                {category.published ? t.admin.published : t.admin.unpublished}
              </button>
              <Link href={`/admin/categories/${category.id}`} className="font-medium text-zinc-900 underline">
                {t.admin.manage}
              </Link>
              <button onClick={() => handleDelete(category)} className="text-red-600 underline">
                {t.admin.delete}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
