import { Module } from '@nestjs/common';
import { QueueModule } from '../queue/queue.module';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';

@Module({
  imports: [QueueModule],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
