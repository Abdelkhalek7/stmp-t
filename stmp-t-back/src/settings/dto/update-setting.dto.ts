import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateSettingDto {
  @IsBoolean()
  @IsOptional()
  requireDeviceBinding?: boolean;

  @IsBoolean()
  @IsOptional()
  requireAntiCheat?: boolean;
}
