import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsArray, IsBoolean, IsOptional, ValidateNested, IsNumber, IsString } from 'class-validator';
import { Type } from 'class-transformer';

class WorkspaceDto {
  @IsNumber()
  year: number;

  @IsNumber()
  term: number;
}

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkspaceDto)
  @IsOptional()
  workspaces?: { year: number; term: number }[];

  @IsString()
  @IsOptional()
  deviceId?: string;
}
