"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategorySummary } from "@mboaflix/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  function refresh() {
    api.categories
      .list(language, true)
      .then(setCategories)
      .catch(() => toast.error(t.common.error));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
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
      toast.error(t.admin.saveFailed);
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePublished(category: CategorySummary) {
    try {
      await api.categories.update(category.id, { published: !category.published });
      refresh();
    } catch {
      toast.error(t.admin.saveFailed);
    }
  }

  async function handleDelete(category: CategorySummary) {
    try {
      await api.categories.remove(category.id);
      refresh();
    } catch {
      toast.error(t.admin.deleteFailed);
    }
  }

  return (
    <div className="w-full px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{t.admin.categoriesTitle}</h1>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground">{t.admin.createCategory}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.slugLabel}</Label>
              <Input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.orderLabel}</Label>
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.nameEnLabel}</Label>
              <Input required value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.nameFrLabel}</Label>
              <Input required value={form.nameFr} onChange={(e) => setForm({ ...form, nameFr: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descEnLabel}</Label>
              <Input value={form.descEn} onChange={(e) => setForm({ ...form, descEn: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descFrLabel}</Label>
              <Input value={form.descFr} onChange={(e) => setForm({ ...form, descFr: e.target.value })} />
            </div>
            <div className="col-span-full flex flex-col gap-1.5">
              <Label>{t.admin.coverImageLabel}</Label>
              <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
            </div>
            <Button type="submit" disabled={submitting} className="col-span-full w-fit">
              {t.admin.createCategory}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8">
        {categories === null && (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        )}
        {categories?.length === 0 && <p className="text-muted-foreground">{t.admin.noCategories}</p>}
        {categories && categories.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.admin.nameEnLabel}</TableHead>
                <TableHead>{t.admin.topicsTitle}</TableHead>
                <TableHead>{t.admin.publishedLabel}</TableHead>
                <TableHead className="text-right">{t.admin.manage}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <span className="font-medium text-foreground">{category.name}</span>{" "}
                    <span className="text-xs text-muted-foreground">({category.slug})</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{category.topicCount}</TableCell>
                  <TableCell>
                    <Switch checked={category.published} onCheckedChange={() => togglePublished(category)} />
                  </TableCell>
                  <TableCell className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      render={<Link href={`/admin/categories/${category.id}`} />}
                      nativeButton={false}
                    >
                      <ArrowRight className="size-4" />
                    </Button>
                    <ConfirmDeleteButton onConfirm={() => handleDelete(category)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
