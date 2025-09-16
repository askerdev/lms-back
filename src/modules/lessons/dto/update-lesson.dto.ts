import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class UpdateLessonDto {
  @ApiProperty()
  @IsString()
  @IsUrl()
  @IsOptional()
  cover?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsArray()
  @IsOptional()
  videoUrl?: string[];

  @ApiProperty()
  @IsArray()
  @IsOptional()
  linkUrl?: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
  testUrl?: string;

  @ApiProperty()
  @IsArray()
  @IsOptional()
  material: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
  homeworkDescription: string;

  @ApiProperty()
  @IsArray()
  @IsOptional()
  homeworkMaterial: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
  time: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  order?: number;
}
