import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentItem, Language } from '@prisma/client';
import { createReadStream } from 'fs';
import { unlink } from 'fs/promises';
import { PrismaService } from '../prisma/prisma.service';
import { VideoQueueService } from '../queue/video.queue.service';
import { StorageService } from '../storage/storage.service';
import { CreateContentItemDto } from './dto/create-content-item.dto';
import { UpdateContentItemDto } from './dto/update-content-item.dto';
import { ProcessingStatus } from './processing-status';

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
  processingStatus: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  publicUrl: string;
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
    processingStatus: item.processingStatus,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

@Injectable()
export class ContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly videoQueueService: VideoQueueService,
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

  async findRawById(id: string): Promise<ContentItem> {
    return this.ensureExists(id);
  }

  create(dto: CreateContentItemDto) {
    return this.prisma.contentItem.create({ data: dto });
  }

  async update(id: string, dto: UpdateContentItemDto) {
    const existing = await this.ensureExists(id);
    const shouldEnqueueTranscode = !!dto.videoUrl && !existing.hlsUrl;

    const updated = await this.prisma.contentItem.update({
      where: { id },
      data: shouldEnqueueTranscode
        ? { ...dto, processingStatus: ProcessingStatus.PENDING }
        : dto,
    });

    if (shouldEnqueueTranscode && dto.videoUrl) {
      await this.videoQueueService.enqueueTranscode(id, dto.videoUrl);
    }

    return updated;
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
    const publicUrl = this.storageService.getPublicUrl(fileKey);
    return { uploadUrl, fileKey, publicUrl };
  }

  async uploadFile(
    contentItemId: string,
    file: Express.Multer.File,
  ): Promise<ContentItem> {
    const item = await this.ensureExists(contentItemId);
    const prefix = item.type === 'VIDEO' ? 'raw' : 'docs';
    const fileKey = `${prefix}/${contentItemId}/${file.originalname}`;

    try {
      await this.storageService.uploadObject(
        fileKey,
        createReadStream(file.path),
        file.mimetype,
        file.size,
      );
    } finally {
      await unlink(file.path).catch(() => {
        // best-effort cleanup of the multer temp file
      });
    }

    return this.update(
      contentItemId,
      item.type === 'VIDEO'
        ? { videoUrl: fileKey }
        : { documentUrl: this.storageService.getPublicUrl(fileKey) },
    );
  }

  private async ensureExists(id: string): Promise<ContentItem> {
    const item = await this.prisma.contentItem.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException('Content item not found');
    }
    return item;
  }
}
