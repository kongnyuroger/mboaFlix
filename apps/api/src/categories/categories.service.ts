import { Injectable, NotFoundException } from '@nestjs/common';
import { Category, Language, Topic } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

export interface CategorySummary {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  topicCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TopicSummary {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  contentItemCount: number;
}

export interface CategoryDetail extends CategorySummary {
  topics: TopicSummary[];
}

function toCategorySummary(
  category: Category & { _count: { topics: number } },
  lang: Language,
): CategorySummary {
  return {
    id: category.id,
    slug: category.slug,
    name: lang === 'EN' ? category.nameEn : category.nameFr,
    description: lang === 'EN' ? category.descEn : category.descFr,
    coverImage: category.coverImage,
    order: category.order,
    published: category.published,
    topicCount: category._count.topics,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

function toTopicSummary(
  topic: Topic & { _count: { contentItems: number } },
  lang: Language,
): TopicSummary {
  return {
    id: topic.id,
    title: lang === 'EN' ? topic.titleEn : topic.titleFr,
    description: lang === 'EN' ? topic.descEn : topic.descFr,
    coverImage: topic.coverImage,
    order: topic.order,
    published: topic.published,
    contentItemCount: topic._count.contentItems,
  };
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(lang: Language, all = false): Promise<CategorySummary[]> {
    const categories = await this.prisma.category.findMany({
      where: all ? undefined : { published: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { topics: true } } },
    });

    return categories.map((category) => toCategorySummary(category, lang));
  }

  async findBySlug(
    slug: string,
    lang: Language,
    all = false,
  ): Promise<CategoryDetail> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        _count: { select: { topics: true } },
        topics: {
          where: all ? undefined : { published: true },
          orderBy: { order: 'asc' },
          include: { _count: { select: { contentItems: true } } },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return {
      ...toCategorySummary(category, lang),
      topics: category.topics.map((topic) => toTopicSummary(topic, lang)),
    };
  }

  async findRawById(id: string): Promise<Category> {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  create(dto: CreateCategoryDto) {
    return this.prisma.category.create({ data: dto });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.ensureExists(id);
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.category.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
  }
}
