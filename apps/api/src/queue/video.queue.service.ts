import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bull';

export interface TranscodeJobData {
  contentItemId: string;
  rawKey: string;
  outputPrefix: string;
}

@Injectable()
export class VideoQueueService {
  constructor(@InjectQueue('video') private readonly videoQueue: Queue) {}

  enqueueTranscode(contentItemId: string, rawKey: string) {
    const data: TranscodeJobData = {
      contentItemId,
      rawKey,
      outputPrefix: `hls/${contentItemId}`,
    };
    return this.videoQueue.add('transcode', data);
  }
}
