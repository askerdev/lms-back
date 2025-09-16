import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl } from 'class-validator';
import { UserUpdateDto } from './user.dto';

export class TeacherDto {
  @ApiProperty()
  @IsString()
  subject: string;

  @ApiProperty()
  @IsString()
  @IsUrl()
  avatar: string;
}

export class UpdateTeacherDto {
  user: UserUpdateDto;
  teacher: TeacherDto;
}
