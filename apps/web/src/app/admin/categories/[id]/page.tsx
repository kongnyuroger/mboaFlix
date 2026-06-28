"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategoryRaw, TopicRaw, TopicSummary } from "@mboaflix/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { Skeleton } from "@/components/ui/skeleton";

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

  const [categoryForm, setCategoryForm] = useState<CategoryRaw | null>(null);
  const [topicForm, setTopicForm] = useState(emptyTopicForm);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicForm, setEditingTopicForm] = useState<TopicRaw | null>(null);

  function refreshTopics(slug: string) {
    api.categories
      .bySlug(slug, language, true)
      .then((detail) => setTopics(detail.topics))
      .catch(() => toast.error(t.common.error));
  }

  useEffect(() => {
    api.categories
      .raw(id)
      .then((raw) => {
        setCategory(raw);
        setCategoryForm(raw);
        refreshTopics(raw.slug);
      })
      .catch(() => toast.error(t.common.error));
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
      toast.error(t.admin.saveFailed);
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
      toast.error(t.admin.saveFailed);
    }
  }

  async function startEditTopic(topicId: string) {
    try {
      const raw = await api.topics.raw(topicId);
      setEditingTopicId(topicId);
      setEditingTopicForm(raw);
    } catch {
      toast.error(t.common.error);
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
      toast.error(t.admin.saveFailed);
    }
  }

  async function handleDeleteTopic(topicId: string) {
    try {
      await api.topics.remove(topicId);
      if (category) refreshTopics(category.slug);
    } catch {
      toast.error(t.admin.deleteFailed);
    }
  }

  if (!category || !categoryForm) {
    return (
      <div className="w-full px-6 py-10">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="w-full px-6 py-10">
      <Link
        href="/admin/categories"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.admin.backToCategories}
      </Link>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{category.nameFr}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveCategory} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.slugLabel}</Label>
              <Input
                value={categoryForm.slug}
                onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.orderLabel}</Label>
              <Input
                type="number"
                value={categoryForm.order}
                onChange={(e) => setCategoryForm({ ...categoryForm, order: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.nameEnLabel}</Label>
              <Input
                value={categoryForm.nameEn}
                onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.nameFrLabel}</Label>
              <Input
                value={categoryForm.nameFr}
                onChange={(e) => setCategoryForm({ ...categoryForm, nameFr: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descEnLabel}</Label>
              <Input
                value={categoryForm.descEn ?? ""}
                onChange={(e) => setCategoryForm({ ...categoryForm, descEn: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descFrLabel}</Label>
              <Input
                value={categoryForm.descFr ?? ""}
                onChange={(e) => setCategoryForm({ ...categoryForm, descFr: e.target.value })}
              />
            </div>
            <div className="col-span-full flex flex-col gap-1.5">
              <Label>{t.admin.coverImageLabel}</Label>
              <Input
                value={categoryForm.coverImage ?? ""}
                onChange={(e) => setCategoryForm({ ...categoryForm, coverImage: e.target.value })}
              />
            </div>
            <div className="col-span-full flex items-center gap-2.5">
              <Switch
                checked={categoryForm.published}
                onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, published: checked })}
              />
              <Label>{t.admin.publishedLabel}</Label>
            </div>
            <Button type="submit" className="col-span-full w-fit">
              {t.admin.save}
            </Button>
          </form>
        </CardContent>
      </Card>

      <h2 className="mt-10 text-lg font-bold tracking-tight text-foreground">{t.admin.topicsTitle}</h2>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground">{t.admin.createTopic}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateTopic} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.titleEnLabel}</Label>
              <Input
                required
                value={topicForm.titleEn}
                onChange={(e) => setTopicForm({ ...topicForm, titleEn: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.titleFrLabel}</Label>
              <Input
                required
                value={topicForm.titleFr}
                onChange={(e) => setTopicForm({ ...topicForm, titleFr: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descEnLabel}</Label>
              <Input value={topicForm.descEn} onChange={(e) => setTopicForm({ ...topicForm, descEn: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descFrLabel}</Label>
              <Input value={topicForm.descFr} onChange={(e) => setTopicForm({ ...topicForm, descFr: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.orderLabel}</Label>
              <Input
                type="number"
                value={topicForm.order}
                onChange={(e) => setTopicForm({ ...topicForm, order: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.coverImageLabel}</Label>
              <Input
                value={topicForm.coverImage}
                onChange={(e) => setTopicForm({ ...topicForm, coverImage: e.target.value })}
              />
            </div>
            <Button type="submit" className="col-span-full w-fit">
              {t.admin.createTopic}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-col gap-3">
        {topics === null && <Skeleton className="h-16 w-full" />}
        {topics?.length === 0 && <p className="text-muted-foreground">{t.admin.noTopics}</p>}
        {topics?.map((topic) =>
          editingTopicId === topic.id && editingTopicForm ? (
            <Card key={topic.id}>
              <CardContent>
                <form onSubmit={handleSaveTopic} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.titleEnLabel}</Label>
                    <Input
                      value={editingTopicForm.titleEn}
                      onChange={(e) => setEditingTopicForm({ ...editingTopicForm, titleEn: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.titleFrLabel}</Label>
                    <Input
                      value={editingTopicForm.titleFr}
                      onChange={(e) => setEditingTopicForm({ ...editingTopicForm, titleFr: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.descEnLabel}</Label>
                    <Input
                      value={editingTopicForm.descEn ?? ""}
                      onChange={(e) => setEditingTopicForm({ ...editingTopicForm, descEn: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.descFrLabel}</Label>
                    <Input
                      value={editingTopicForm.descFr ?? ""}
                      onChange={(e) => setEditingTopicForm({ ...editingTopicForm, descFr: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.orderLabel}</Label>
                    <Input
                      type="number"
                      value={editingTopicForm.order}
                      onChange={(e) => setEditingTopicForm({ ...editingTopicForm, order: Number(e.target.value) })}
                    />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Switch
                      checked={editingTopicForm.published}
                      onCheckedChange={(checked) => setEditingTopicForm({ ...editingTopicForm, published: checked })}
                    />
                    <Label>{t.admin.publishedLabel}</Label>
                  </div>
                  <div className="col-span-full flex gap-3">
                    <Button type="submit">{t.admin.save}</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingTopicId(null);
                        setEditingTopicForm(null);
                      }}
                    >
                      {t.admin.cancel}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div
              key={topic.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4"
            >
              <div>
                <p className="font-medium text-foreground">{topic.title}</p>
                <p className="text-xs text-muted-foreground">{t.browse.itemsCount(topic.contentItemCount)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${topic.published ? "text-primary" : "text-muted-foreground"}`}>
                  {topic.published ? t.admin.published : t.admin.unpublished}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  render={<Link href={`/admin/topics/${topic.id}`} />}
                  nativeButton={false}
                >
                  {t.admin.contentTitle}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => startEditTopic(topic.id)}>
                  {t.admin.edit}
                </Button>
                <ConfirmDeleteButton onConfirm={() => handleDeleteTopic(topic.id)} />
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
