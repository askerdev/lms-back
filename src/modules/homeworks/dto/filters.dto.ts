import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { Homework } from '../homework.entity';
import { HomeworkStatus } from '../../../common/enums';

export class FiltersDto {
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

  @ApiProperty({ type: 'string' })
  @IsUUID()
  lesson: string;

  @ApiProperty({ type: 'enum', enum: HomeworkStatus })
  @IsOptional()
  @IsEnum(HomeworkStatus)
  status?: HomeworkStatus;
}

class PaginationDto extends FiltersDto {
  @ApiProperty()
  @IsNumber()
  total: number;
}

export class FiltersOutDto {
  @ApiProperty({
    isArray: true,
    type: Homework,
  })
  list: Homework[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
