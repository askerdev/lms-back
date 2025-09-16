import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class JoinRoomDto {
  @ApiProperty()
  @IsUUID()
  student: string;

  @ApiProperty()
  @IsUUID()
  curator: string;

  @ApiProperty()
  @IsString()
  socketId: string;

  @ApiProperty()
  @IsString()
  room: string;
}
