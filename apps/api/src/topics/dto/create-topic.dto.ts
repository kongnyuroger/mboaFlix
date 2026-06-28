import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateTopicDto {
  @IsString()
  categoryId: string;

  @IsString()
  titleEn: string;

  @IsString()
  titleFr: string;

  @IsOptional()
  @IsString()
  descEn?: string;

  @IsOptional()
  @IsString()
  descFr?: string;

  @IsOptional()
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @IsOptional()
  @IsBoolean()
  published?: boolean;
}
