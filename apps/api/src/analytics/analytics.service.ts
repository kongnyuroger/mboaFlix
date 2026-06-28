import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TrackViewDto } from './dto/track-view.dto';

export interface CategoryViewStat {
  categoryId: string;
  categoryNameEn: string;
  categoryNameFr: string;
  viewCount: number;
}

export interface DailyActiveStat {
  date: string;
  activeUsers: number;
}

export interface ContentCompletionStat {
  contentItemId: string;
  title: string;
  totalViews: number;
  completedViews: number;
  completionRate: number;
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  trackView(userId: string, dto: TrackViewDto) {
    return this.prisma.viewEvent.upsert({
      where: {
        userId_contentItemId: {
          userId,
          contentItemId: dto.contentItemId,
        },
      },
      create: {
        userId,
        contentItemId: dto.contentItemId,
        categoryId: dto.categoryId,
        watchedSeconds: dto.watchedSeconds,
        completed: dto.completed,
      },
      update: {
        watchedSeconds: dto.watchedSeconds,
        completed: dto.completed,
      },
    });
  }

  async getCategoryViews(): Promise<CategoryViewStat[]> {
    const grouped = await this.prisma.viewEvent.groupBy({
      by: ['categoryId'],
      _count: { _all: true },
    });

    if (grouped.length === 0) {
      return [];
    }

    const categories = await this.prisma.category.findMany({
      where: { id: { in: grouped.map((g) => g.categoryId) } },
    });
    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    return grouped.map((group) => {
      const category = categoryMap.get(group.categoryId);
      return {
        categoryId: group.categoryId,
        categoryNameEn: category?.nameEn ?? 'Unknown',
        categoryNameFr: category?.nameFr ?? 'Inconnu',
        viewCount: group._count._all,
      };
    });
  }

  async getDailyActiveUsers(days = 30): Promise<DailyActiveStat[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await this.prisma.$queryRaw<
      { date: Date; activeUsers: bigint }[]
    >`
      SELECT DATE("createdAt") as date, COUNT(DISTINCT "userId") as "activeUsers"
      FROM "ViewEvent"
      WHERE "createdAt" >= ${since}
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `;

    return rows.map((row) => ({
      date: row.date.toISOString().slice(0, 10),
      activeUsers: Number(row.activeUsers),
    }));
  }

  async getContentCompletionRates(): Promise<ContentCompletionStat[]> {
    const [totals, completed] = await Promise.all([
      this.prisma.viewEvent.groupBy({
        by: ['contentItemId'],
        _count: { _all: true },
      }),
      this.prisma.viewEvent.groupBy({
        by: ['contentItemId'],
        where: { completed: true },
        _count: { _all: true },
      }),
    ]);

    if (totals.length === 0) {
      return [];
    }

    const completedMap = new Map(
      completed.map((c) => [c.contentItemId, c._count._all]),
    );

    const contentItems = await this.prisma.contentItem.findMany({
      where: { id: { in: totals.map((t) => t.contentItemId) } },
    });
    const titleMap = new Map(contentItems.map((c) => [c.id, c.titleEn]));

    return totals.map((total) => {
      const totalViews = total._count._all;
      const completedViews = completedMap.get(total.contentItemId) ?? 0;
      return {
        contentItemId: total.contentItemId,
        title: titleMap.get(total.contentItemId) ?? 'Unknown',
        totalViews,
        completedViews,
        completionRate:
          totalViews === 0
            ? 0
            : Math.round((completedViews / totalViews) * 1000) / 10,
      };
    });
  }
}
