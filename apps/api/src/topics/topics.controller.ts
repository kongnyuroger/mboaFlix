import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Language } from '@prisma/client';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { TopicsService } from './topics.service';

function parseLang(lang?: string): Language {
  return lang === 'EN' ? 'EN' : 'FR';
}

interface OptionalUser {
  role: string;
}

@Controller('topics')
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  findById(
    @Param('id') id: string,
    @Query('lang') lang: string | undefined,
    @Query('all') all: string | undefined,
    @CurrentUser() user: OptionalUser | null,
  ) {
    const includeAll = all === 'true' && user?.role === 'ADMIN';
    return this.topicsService.findById(id, parseLang(lang), includeAll);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get(':id/raw')
  findRawById(@Param('id') id: string) {
    return this.topicsService.findRawById(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  create(@Body() dto: CreateTopicDto) {
    return this.topicsService.create(dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTopicDto) {
    return this.topicsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.topicsService.remove(id);
  }
}
