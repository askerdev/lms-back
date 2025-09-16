import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import { Chat } from '../chat.entity';

export class FiltersDto {
  @ApiProperty({
    default: 0,
  })
  @IsNumber()
  @Min(0)
  page: number;

  @ApiProperty({
    default: 0,
  })
  @IsNumber()
  @Min(0)
  skip: number;

  @ApiProperty({
    default: 10,
  })
  @IsNumber()
  pageSize: number;
}

class PaginationDto extends FiltersDto {
  @ApiProperty()
  @IsNumber()
  total: number;
}

export class FiltersOutDto {
  @ApiProperty({
    isArray: true,
    type: Chat,
  })
  list: Chat[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
