import { IsString, IsUUID } from 'class-validator';

export class SwitchCuratorDto {
  @IsString()
  @IsUUID()
  from: string;

  @IsString()
  @IsUUID()
  to: string;
}
