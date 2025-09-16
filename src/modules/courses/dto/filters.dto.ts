import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsOptional } from 'class-validator';
import { Course } from '../course.entity';
import { Lesson } from 'src/modules/lessons/lesson.entity';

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
    type: Course,
  })
  list: Course[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}

export class FiltersLessonsOutDto {
  @ApiProperty({
    isArray: true,
    type: Lesson,
  })
  list: Lesson[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
