import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  MinLength,
} from 'class-validator';
import { UserUpdateDto } from './user.dto';

export class CuratorDto {
  @ApiProperty({ isArray: true, type: 'string' })
  @IsString({ each: true })
  @IsArray()
  @MinLength(1)
  subjects: string[];

  @ApiProperty()
  @IsString()
  @IsUrl()
  avatar: string;
}

export class UpdateCuratorDto {
  user: UserUpdateDto;
  curator: CuratorDto;
}

export class StudentsFiltersDto {
  @ApiProperty({
    default: 0,
  })
  @IsNumber()
  @Min(0)
  page: number;

  @ApiProperty({
    default: 10,
  })
  @IsNumber()
  pageSize: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  search?: string;
}
