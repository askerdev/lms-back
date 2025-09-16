import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class MessageDto {
  @ApiProperty()
  @IsString()
  message: string;

  @ApiProperty()
  @IsUUID()
  room: string;
}
