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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Language } from '@prisma/client';
import { diskStorage } from 'multer';
import * as os from 'os';
import { AdminGuard } from '../auth/guards/admin.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ContentService } from './content.service';
import { CreateContentItemDto } from './dto/create-content-item.dto';
import { UpdateContentItemDto } from './dto/update-content-item.dto';

const MAX_UPLOAD_SIZE_BYTES = 1024 * 1024 * 1024;

function parseLang(lang?: string): Language {
  return lang === 'EN' ? 'EN' : 'FR';
}

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findById(@Param('id') id: string, @Query('lang') lang: string | undefined) {
    return this.contentService.findById(id, parseLang(lang));
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get(':id/raw')
  findRawById(@Param('id') id: string) {
    return this.contentService.findRawById(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get(':id/signed-url')
  getSignedUrl(
    @Param('id') id: string,
    @Query('fileName') fileName: string,
    @Query('contentType') contentType: string,
  ) {
    return this.contentService.generateSignedUrl(id, fileName, contentType);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  create(@Body() dto: CreateContentItemDto) {
    return this.contentService.create(dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateContentItemDto) {
    return this.contentService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post(':id/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({ destination: os.tmpdir() }),
      limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
    }),
  )
  uploadFile(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.contentService.uploadFile(id, file);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id/publish')
  togglePublish(@Param('id') id: string) {
    return this.contentService.togglePublish(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.contentService.remove(id);
  }
}
