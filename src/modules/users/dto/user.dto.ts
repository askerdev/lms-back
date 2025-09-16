import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { AllRoles } from '../../../common/enums';
import { TeacherDto } from './teacher.dto';
import { CuratorDto } from './curator.dto';

export class UserCreateDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ enum: AllRoles })
  @IsEnum(AllRoles)
  role: AllRoles;

  @ApiProperty()
  @IsString()
  password: string;

  @ApiProperty()
  @IsString()
  phone: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  blocked?: boolean;

  @ApiProperty()
  @IsObject()
  @IsOptional()
  teacher?: TeacherDto;

  @ApiProperty()
  @IsObject()
  @IsOptional()
  curator?: CuratorDto;
}

export class UserUpdateDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty()
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ enum: AllRoles })
  @IsEnum(AllRoles)
  @IsOptional()
  role?: AllRoles;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  blocked?: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  password?: string;
}
