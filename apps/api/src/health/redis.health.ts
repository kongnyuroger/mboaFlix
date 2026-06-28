import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthCheckError, HealthIndicatorResult } from '@nestjs/terminus';
import Redis from 'ioredis';

@Injectable()
export class RedisHealthIndicator {
  constructor(private readonly configService: ConfigService) {}

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const redis = new Redis(
      this.configService.getOrThrow<string>('redis.url'),
      {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
      },
    );

    try {
      await redis.connect();
      await redis.ping();
      return { [key]: { status: 'up' } };
    } catch (error) {
      throw new HealthCheckError('Redis check failed', {
        [key]: { status: 'down', message: (error as Error).message },
      });
    } finally {
      redis.disconnect();
    }
  }
}
