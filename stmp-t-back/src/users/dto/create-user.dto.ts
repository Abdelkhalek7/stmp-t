import {
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsNumber,
  IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../schemas/user.schema';

export class CreateUserDto {
  @ApiProperty({ example: 'radwan', description: 'User full name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'jane@example.com',
    description: 'User email address',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'password123',
    description: 'Password (minimum 6 characters)',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({
    enum: UserRole,
    example: 'student',
    description: 'User role (admin, teacher, student)',
  })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiPropertyOptional({
    example: '60d5ec49f8d2c72b8c1a4e01',
    description: 'Teacher ID to assign this student to',
  })
  @IsMongoId()
  @IsOptional()
  teacher?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Academic year (1, 2, or 3)',
  })
  @IsInt()
  @IsOptional()
  year?: number;

  @ApiPropertyOptional({ example: 1, description: 'Term number (1 or 2)' })
  @IsInt()
  @IsOptional()
  term?: number;

  @ApiPropertyOptional({
    example: 'uuid-string',
    description: 'Hardware fingerprint device identifier',
  })
  @IsString()
  @IsOptional()
  deviceId?: string;
}
