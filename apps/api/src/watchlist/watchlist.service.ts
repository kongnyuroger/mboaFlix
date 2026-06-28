import { Injectable } from '@nestjs/common';
import { ContentItem, Language } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface WatchlistEntry {
  id: string;
  contentItemId: string;
  createdAt: Date;
  contentItem: {
    id: string;
    topicId: string;
    type: string;
    title: string;
    thumbnailUrl: string | null;
    duration: number | null;
  };
}

function toWatchlistEntry(
  entry: {
    id: string;
    contentItemId: string;
    createdAt: Date;
    contentItem: ContentItem;
  },
  lang: Language,
): WatchlistEntry {
  return {
    id: entry.id,
    contentItemId: entry.contentItemId,
    createdAt: entry.createdAt,
    contentItem: {
      id: entry.contentItem.id,
      topicId: entry.contentItem.topicId,
      type: entry.contentItem.type,
      title:
        lang === 'EN' ? entry.contentItem.titleEn : entry.contentItem.titleFr,
      thumbnailUrl: entry.contentItem.thumbnailUrl,
      duration: entry.contentItem.duration,
    },
  };
}

@Injectable()
export class WatchlistService {
  constructor(private readonly prisma: PrismaService) {}

  add(userId: string, contentItemId: string) {
    return this.prisma.watchlistItem.upsert({
      where: { userId_contentItemId: { userId, contentItemId } },
      create: { userId, contentItemId },
      update: {},
    });
  }

  async remove(userId: string, contentItemId: string): Promise<void> {
    await this.prisma.watchlistItem.deleteMany({
      where: { userId, contentItemId },
    });
  }

  async findAll(userId: string, lang: Language): Promise<WatchlistEntry[]> {
    const entries = await this.prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { contentItem: true },
    });

    return entries.map((entry) => toWatchlistEntry(entry, lang));
  }
}
