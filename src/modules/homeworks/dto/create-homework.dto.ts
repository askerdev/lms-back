import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class CreateHomeworkDto {
  @ApiProperty()
  @IsArray()
  materials: string[];

  @ApiProperty()
  @IsString()
  lesson: string;
}
