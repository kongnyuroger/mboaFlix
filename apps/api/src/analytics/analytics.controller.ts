import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/guards/admin.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AnalyticsService } from './analytics.service';
import { TrackViewDto } from './dto/track-view.dto';

interface CurrentUserShape {
  id: string;
}

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('view')
  trackView(@CurrentUser() user: CurrentUserShape, @Body() dto: TrackViewDto) {
    return this.analyticsService.trackView(user.id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('category-views')
  getCategoryViews() {
    return this.analyticsService.getCategoryViews();
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('daily-active')
  getDailyActiveUsers(@Query('days') days?: string) {
    const parsed = days ? parseInt(days, 10) : 30;
    return this.analyticsService.getDailyActiveUsers(
      Number.isFinite(parsed) && parsed > 0 ? parsed : 30,
    );
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('completion-rates')
  getCompletionRates() {
    return this.analyticsService.getContentCompletionRates();
  }
}
