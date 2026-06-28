import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import ffmpeg from 'fluent-ffmpeg';
import type { Job } from 'bull';
import { promises as fs } from 'fs';
import * as os from 'os';
import * as path from 'path';
import { ProcessingStatus } from '../../content/processing-status';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../storage/storage.service';
import { TranscodeJobData } from '../video.queue.service';

@Processor('video')
export class VideoProcessor {
  private readonly logger = new Logger(VideoProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  @Process('transcode')
  async handleTranscode(job: Job<TranscodeJobData>): Promise<void> {
    const { contentItemId, rawKey, outputPrefix } = job.data;
    this.logger.log(`Starting transcode for content item ${contentItemId}`);

    await this.prisma.contentItem.update({
      where: { id: contentItemId },
      data: { processingStatus: ProcessingStatus.PROCESSING },
    });

    const tempDir = await fs.mkdtemp(
      path.join(os.tmpdir(), `transcode-${contentItemId}-`),
    );
    const inputPath = path.join(tempDir, `input${path.extname(rawKey)}`);
    const outputDir = path.join(tempDir, 'hls');

    try {
      await fs.mkdir(outputDir);
      await this.downloadRawVideo(rawKey, inputPath);
      await this.transcodeToHls(inputPath, outputDir);
      const hlsUrl = await this.uploadHlsOutput(outputDir, outputPrefix);

      await this.prisma.contentItem.update({
        where: { id: contentItemId },
        data: { hlsUrl, processingStatus: ProcessingStatus.READY },
      });
      this.logger.log(`Transcode complete for content item ${contentItemId}`);
    } catch (error) {
      this.logger.error(
        `Transcode failed for content item ${contentItemId}`,
        error instanceof Error ? error.stack : String(error),
      );
      await this.prisma.contentItem.update({
        where: { id: contentItemId },
        data: { processingStatus: ProcessingStatus.ERROR },
      });
      throw error;
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  }

  private async downloadRawVideo(
    rawKey: string,
    inputPath: string,
  ): Promise<void> {
    const downloadUrl = await this.storageService.generateDownloadUrl(
      rawKey,
      300,
    );
    const response = await fetch(downloadUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to download raw video (${rawKey}): HTTP ${response.status}`,
      );
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(inputPath, buffer);
  }

  private transcodeToHls(inputPath: string, outputDir: string): Promise<void> {
    const playlistPath = path.join(outputDir, 'index.m3u8');

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .videoCodec('libx264')
        .audioCodec('aac')
        .outputOptions([
          '-vf',
          "scale=-2:'min(720,ih)'",
          '-start_number',
          '0',
          '-hls_time',
          '6',
          '-hls_list_size',
          '0',
          '-f',
          'hls',
        ])
        .output(playlistPath)
        .on('end', () => resolve())
        .on('error', (err: Error) => reject(err))
        .run();
    });
  }

  private async uploadHlsOutput(
    outputDir: string,
    outputPrefix: string,
  ): Promise<string> {
    const files = await fs.readdir(outputDir);

    for (const file of files) {
      const filePath = path.join(outputDir, file);
      const fileBuffer = await fs.readFile(filePath);
      const contentType = file.endsWith('.m3u8')
        ? 'application/vnd.apple.mpegurl'
        : 'video/mp2t';

      const uploadUrl = await this.storageService.generateUploadUrl(
        `${outputPrefix}/${file}`,
        contentType,
      );
      const putResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: fileBuffer,
      });
      if (!putResponse.ok) {
        throw new Error(
          `Failed to upload ${file} to R2: HTTP ${putResponse.status}`,
        );
      }
    }

    return this.storageService.getPublicUrl(`${outputPrefix}/index.m3u8`);
  }
}
