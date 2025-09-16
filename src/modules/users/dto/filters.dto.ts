import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { AllRoles } from '../../../common/enums';
import { User } from '../user.entity';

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
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    enum: AllRoles,
  })
  @IsOptional()
  @IsString()
  role?: AllRoles;

  @ApiProperty()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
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
    type: User,
  })
  list: User[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
