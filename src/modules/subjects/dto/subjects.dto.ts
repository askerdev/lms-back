import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';
import { Subject } from '../subjects.entity';

export class SubjectsDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name?: string;
}

export class SubjectOutDto {
  @ApiProperty({
    isArray: true,
    type: Subject,
  })
  list: Subject[];
}
