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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

function parseLang(lang?: string): Language {
  return lang === 'EN' ? 'EN' : 'FR';
}

interface OptionalUser {
  role: string;
}

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  findAll(
    @Query('lang') lang: string | undefined,
    @Query('all') all: string | undefined,
    @CurrentUser() user: OptionalUser | null,
  ) {
    const includeAll = all === 'true' && user?.role === 'ADMIN';
    return this.categoriesService.findAll(parseLang(lang), includeAll);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':slug')
  findBySlug(
    @Param('slug') slug: string,
    @Query('lang') lang: string | undefined,
    @Query('all') all: string | undefined,
    @CurrentUser() user: OptionalUser | null,
  ) {
    const includeAll = all === 'true' && user?.role === 'ADMIN';
    return this.categoriesService.findBySlug(slug, parseLang(lang), includeAll);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get(':id/raw')
  findRawById(@Param('id') id: string) {
    return this.categoriesService.findRawById(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.categoriesService.remove(id);
  }
}
