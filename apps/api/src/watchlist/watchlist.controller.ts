import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Language } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddWatchlistItemDto } from './dto/add-watchlist-item.dto';
import { WatchlistService } from './watchlist.service';

function parseLang(lang?: string): Language {
  return lang === 'EN' ? 'EN' : 'FR';
}

interface CurrentUserShape {
  id: string;
}

@UseGuards(JwtAuthGuard)
@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Get()
  findAll(
    @CurrentUser() user: CurrentUserShape,
    @Query('lang') lang: string | undefined,
  ) {
    return this.watchlistService.findAll(user.id, parseLang(lang));
  }

  @Post()
  add(@CurrentUser() user: CurrentUserShape, @Body() dto: AddWatchlistItemDto) {
    return this.watchlistService.add(user.id, dto.contentItemId);
  }

  @Delete(':contentItemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() user: CurrentUserShape,
    @Param('contentItemId') contentItemId: string,
  ) {
    await this.watchlistService.remove(user.id, contentItemId);
  }
}
