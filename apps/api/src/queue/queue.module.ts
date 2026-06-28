import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { VideoProcessor } from './processors/video.processor';
import { VideoQueueService } from './video.queue.service';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = new URL(configService.getOrThrow<string>('redis.url'));
        return {
          redis: {
            host: redisUrl.hostname,
            port: Number(redisUrl.port) || 6379,
            password: redisUrl.password || undefined,
          },
        };
      },
    }),
    BullModule.registerQueue({ name: 'video' }),
  ],
  providers: [VideoProcessor, VideoQueueService],
  exports: [VideoQueueService],
})
export class QueueModule {}
