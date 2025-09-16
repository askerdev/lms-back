import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CourseCreateDto {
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
  @IsNumber()
  price: number;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  advantages: string[];
}

export class CourseUpdateDto {
  @ApiProperty()
  @IsString()
  @IsUrl()
  @IsOptional()
  cover?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  price?: number;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  advantages?: string[];
}
