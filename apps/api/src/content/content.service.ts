import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentItem, Language } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { CreateContentItemDto } from './dto/create-content-item.dto';
import { UpdateContentItemDto } from './dto/update-content-item.dto';

export interface ContentItemDetail {
  id: string;
  topicId: string;
  type: string;
  title: string;
  description: string | null;
  videoUrl: string | null;
  hlsUrl: string | null;
  documentUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
}

function toContentItemDetail(
  item: ContentItem,
  lang: Language,
): ContentItemDetail {
  return {
    id: item.id,
    topicId: item.topicId,
    type: item.type,
    title: lang === 'EN' ? item.titleEn : item.titleFr,
    description: lang === 'EN' ? item.descEn : item.descFr,
    videoUrl: item.videoUrl,
    hlsUrl: item.hlsUrl,
    documentUrl: item.documentUrl,
    thumbnailUrl: item.thumbnailUrl,
    duration: item.duration,
    order: item.order,
    published: item.published,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

@Injectable()
export class ContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  async findByTopic(
    topicId: string,
    lang: Language,
  ): Promise<ContentItemDetail[]> {
    const items = await this.prisma.contentItem.findMany({
      where: { topicId, published: true },
      orderBy: { order: 'asc' },
    });

    return items.map((item) => toContentItemDetail(item, lang));
  }

  async findById(id: string, lang: Language): Promise<ContentItemDetail> {
    const item = await this.prisma.contentItem.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException('Content item not found');
    }
    return toContentItemDetail(item, lang);
  }

  create(dto: CreateContentItemDto) {
    return this.prisma.contentItem.create({ data: dto });
  }

  async update(id: string, dto: UpdateContentItemDto) {
    await this.ensureExists(id);
    return this.prisma.contentItem.update({ where: { id }, data: dto });
  }

  async togglePublish(id: string) {
    const item = await this.ensureExists(id);
    return this.prisma.contentItem.update({
      where: { id },
      data: { published: !item.published },
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.contentItem.delete({ where: { id } });
  }

  async generateSignedUrl(
    contentItemId: string,
    fileName: string,
    contentType: string,
  ): Promise<SignedUrlResponse> {
    const prefix = contentType.startsWith('video/') ? 'raw' : 'docs';
    const fileKey = `${prefix}/${contentItemId}/${fileName}`;
    const uploadUrl = await this.storageService.generateUploadUrl(
      fileKey,
      contentType,
    );
    return { uploadUrl, fileKey };
  }

  private async ensureExists(id: string): Promise<ContentItem> {
    const item = await this.prisma.contentItem.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException('Content item not found');
    }
    return item;
  }
}
