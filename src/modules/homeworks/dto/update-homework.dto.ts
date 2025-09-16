import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional } from 'class-validator';
import { HomeworkStatus } from '../../../common/enums';

export class UpdateHomeworkDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  materials?: string[];

  @ApiProperty({ type: 'enum', enum: HomeworkStatus })
  @IsOptional()
  @IsEnum(HomeworkStatus)
  status?: HomeworkStatus;
}
