import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateLessonDto {
  @ApiProperty()
  @IsString()
  @IsUrl()
  cover: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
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
  @IsString()
  course: string;

  @ApiProperty()
  @IsArray()
  material: string[];

  @ApiProperty()
  @IsString()
  homeworkDescription: string;

  @ApiProperty()
  @IsArray()
  homeworkMaterial: string[];

  @ApiProperty()
  @IsString()
  time: string;

  @ApiProperty()
  @IsNumber()
  order: number;
}
