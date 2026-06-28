import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentItem, Language, Topic } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';

export interface ContentItemSummary {
  id: string;
  type: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  order: number;
  published: boolean;
}

export interface TopicDetail {
  id: string;
  categoryId: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  contentItems: ContentItemSummary[];
}

function toContentItemSummary(
  item: ContentItem,
  lang: Language,
): ContentItemSummary {
  return {
    id: item.id,
    type: item.type,
    title: lang === 'EN' ? item.titleEn : item.titleFr,
    description: lang === 'EN' ? item.descEn : item.descFr,
    thumbnailUrl: item.thumbnailUrl,
    duration: item.duration,
    order: item.order,
    published: item.published,
  };
}

function toTopicDetail(
  topic: Topic & { contentItems: ContentItem[] },
  lang: Language,
): TopicDetail {
  return {
    id: topic.id,
    categoryId: topic.categoryId,
    title: lang === 'EN' ? topic.titleEn : topic.titleFr,
    description: lang === 'EN' ? topic.descEn : topic.descFr,
    coverImage: topic.coverImage,
    order: topic.order,
    published: topic.published,
    contentItems: topic.contentItems.map((item) =>
      toContentItemSummary(item, lang),
    ),
  };
}

@Injectable()
export class TopicsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByCategory(
    categoryId: string,
    lang: Language,
  ): Promise<Omit<TopicDetail, 'contentItems'>[]> {
    const topics = await this.prisma.topic.findMany({
      where: { categoryId, published: true },
      orderBy: { order: 'asc' },
    });

    return topics.map((topic) => ({
      id: topic.id,
      categoryId: topic.categoryId,
      title: lang === 'EN' ? topic.titleEn : topic.titleFr,
      description: lang === 'EN' ? topic.descEn : topic.descFr,
      coverImage: topic.coverImage,
      order: topic.order,
      published: topic.published,
    }));
  }

  async findById(
    id: string,
    lang: Language,
    all = false,
  ): Promise<TopicDetail> {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
      include: {
        contentItems: {
          where: all ? undefined : { published: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    return toTopicDetail(topic, lang);
  }

  async findRawById(id: string): Promise<Topic> {
    const topic = await this.prisma.topic.findUnique({ where: { id } });
    if (!topic) {
      throw new NotFoundException('Topic not found');
    }
    return topic;
  }

  create(dto: CreateTopicDto) {
    return this.prisma.topic.create({ data: dto });
  }

  async update(id: string, dto: UpdateTopicDto) {
    await this.ensureExists(id);
    return this.prisma.topic.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.topic.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const topic = await this.prisma.topic.findUnique({ where: { id } });
    if (!topic) {
      throw new NotFoundException('Topic not found');
    }
  }
}
