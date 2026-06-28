"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { ContentItemRaw, ContentType, TopicDetail } from "@mboaflix/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [contentForm, setContentForm] = useState(emptyContentForm);

  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<ContentItemRaw | null>(null);
  const [uploading, setUploading] = useState(false);

  function refreshTopic() {
    api.topics
      .byId(id, language, true)
      .then(setTopic)
      .catch(() => toast.error(t.common.error));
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
      toast.error(t.admin.saveFailed);
    }
  }

  async function startManageItem(itemId: string) {
    try {
      const raw = await api.content.raw(itemId);
      setExpandedItemId(itemId);
      setExpandedItem(raw);
    } catch {
      toast.error(t.common.error);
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
      toast.error(t.admin.saveFailed);
    }
  }

  async function handleFileUpload(file: File) {
    if (!expandedItem) return;
    setUploading(true);
    try {
      const updated = await api.content.upload(expandedItem.id, file);
      setExpandedItem(updated);
      refreshTopic();
    } catch {
      toast.error(t.admin.uploadFailed);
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
      toast.error(t.admin.saveFailed);
    }
  }

  async function handleDeleteItem(itemId: string) {
    try {
      await api.content.remove(itemId);
      if (expandedItemId === itemId) {
        setExpandedItemId(null);
        setExpandedItem(null);
      }
      refreshTopic();
    } catch {
      toast.error(t.admin.deleteFailed);
    }
  }

  if (!topic) {
    return (
      <div className="w-full px-6 py-10">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-6 h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="w-full px-6 py-10">
      <Link
        href={`/admin/categories/${topic.categoryId}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.admin.backToCategory}
      </Link>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">{topic.title}</h1>
      <h2 className="mt-8 text-lg font-semibold text-foreground">{t.admin.contentTitle}</h2>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-muted-foreground">{t.admin.createContent}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateContent} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.typeLabel}</Label>
              <Select
                value={contentForm.type}
                onValueChange={(value) => setContentForm({ ...contentForm, type: value as ContentType })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIDEO">{t.admin.videoTypeOption}</SelectItem>
                  <SelectItem value="DOCUMENT">{t.admin.documentTypeOption}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.orderLabel}</Label>
              <Input
                type="number"
                value={contentForm.order}
                onChange={(e) => setContentForm({ ...contentForm, order: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.titleEnLabel}</Label>
              <Input
                required
                value={contentForm.titleEn}
                onChange={(e) => setContentForm({ ...contentForm, titleEn: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.titleFrLabel}</Label>
              <Input
                required
                value={contentForm.titleFr}
                onChange={(e) => setContentForm({ ...contentForm, titleFr: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descEnLabel}</Label>
              <Input
                value={contentForm.descEn}
                onChange={(e) => setContentForm({ ...contentForm, descEn: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.admin.descFrLabel}</Label>
              <Input
                value={contentForm.descFr}
                onChange={(e) => setContentForm({ ...contentForm, descFr: e.target.value })}
              />
            </div>
            <Button type="submit" className="col-span-full w-fit">
              {t.admin.createContent}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-col gap-3">
        {topic.contentItems.length === 0 && <p className="text-muted-foreground">{t.admin.noContent}</p>}
        {topic.contentItems.map((item) => (
          <Card key={item.id}>
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{item.title}</p>
                  <Badge variant="outline">{item.type}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs ${item.published ? "text-primary" : "text-muted-foreground"}`}>
                    {item.published ? t.admin.published : t.admin.unpublished}
                  </span>
                  <Switch checked={item.published} onCheckedChange={() => handleTogglePublish(item.id)} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => (expandedItemId === item.id ? setExpandedItemId(null) : startManageItem(item.id))}
                  >
                    {t.admin.manage}
                  </Button>
                  <ConfirmDeleteButton onConfirm={() => handleDeleteItem(item.id)} />
                </div>
              </div>

              {expandedItemId === item.id && expandedItem && (
                <form
                  onSubmit={handleSaveItem}
                  className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.titleEnLabel}</Label>
                    <Input
                      value={expandedItem.titleEn}
                      onChange={(e) => setExpandedItem({ ...expandedItem, titleEn: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.titleFrLabel}</Label>
                    <Input
                      value={expandedItem.titleFr}
                      onChange={(e) => setExpandedItem({ ...expandedItem, titleFr: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.descEnLabel}</Label>
                    <Input
                      value={expandedItem.descEn ?? ""}
                      onChange={(e) => setExpandedItem({ ...expandedItem, descEn: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.descFrLabel}</Label>
                    <Input
                      value={expandedItem.descFr ?? ""}
                      onChange={(e) => setExpandedItem({ ...expandedItem, descFr: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>{t.admin.orderLabel}</Label>
                    <Input
                      type="number"
                      value={expandedItem.order}
                      onChange={(e) => setExpandedItem({ ...expandedItem, order: Number(e.target.value) })}
                    />
                  </div>
                  <Button type="submit" className="col-span-full w-fit">
                    {t.admin.save}
                  </Button>

                  <div className="col-span-full flex flex-col gap-3 border-t border-border pt-4 text-sm">
                    {expandedItem.type === "VIDEO" && (
                      <p className="flex items-center gap-2 text-muted-foreground">
                        {t.admin.processingStatusLabel}: {expandedItem.processingStatus ?? "—"}
                        {expandedItem.hlsUrl && (
                          <a
                            href={expandedItem.hlsUrl}
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                            target="_blank"
                            rel="noreferrer"
                          >
                            HLS <ExternalLink className="size-3.5" />
                          </a>
                        )}
                      </p>
                    )}
                    {expandedItem.type === "DOCUMENT" && expandedItem.documentUrl && (
                      <a
                        href={expandedItem.documentUrl}
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {expandedItem.documentUrl} <ExternalLink className="size-3.5" />
                      </a>
                    )}
                    <div className="flex flex-col gap-1.5">
                      <Label>{t.admin.uploadFile}</Label>
                      <Input
                        type="file"
                        disabled={uploading}
                        accept={expandedItem.type === "VIDEO" ? "video/*" : "application/pdf"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleFileUpload(file);
                        }}
                      />
                    </div>
                    {uploading && <p className="text-muted-foreground">{t.admin.uploading}</p>}
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
