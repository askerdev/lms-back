import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { Note } from '../notes.entity';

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

  @ApiProperty()
  @IsString()
  @IsOptional()
  search?: string;
}

class PaginationDto extends FiltersDto {
  @ApiProperty()
  @IsNumber()
  total: number;
}

export class FiltersOutDto {
  @ApiProperty({
    isArray: true,
    type: Note,
  })
  list: Note[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
