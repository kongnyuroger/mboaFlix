import { IsString } from 'class-validator';

export class AddWatchlistItemDto {
  @IsString()
  contentItemId: string;
}
