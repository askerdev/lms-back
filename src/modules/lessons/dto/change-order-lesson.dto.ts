import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsUUID } from 'class-validator';

export class ChangeOrderLessonDto {
  @ApiProperty()
  @IsUUID()
  lesson: string;

  @ApiProperty()
  @IsNumber()
  order: number;
}
