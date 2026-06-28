import { IsBoolean, IsInt, IsString, Min } from 'class-validator';

export class TrackViewDto {
  @IsString()
  contentItemId: string;

  @IsString()
  categoryId: string;

  @IsInt()
  @Min(0)
  watchedSeconds: number;

  @IsBoolean()
  completed: boolean;
}
