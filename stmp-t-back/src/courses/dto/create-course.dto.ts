import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsMongoId,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCourseDto {
  @ApiProperty({
    example: 'English Grammar 101',
    description: 'Course name',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    example: 'Introduction to English Grammar fundamentals',
    description: 'Course description',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'Teacher ID (MongoDB ObjectId)',
  })
  @IsMongoId()
  @IsNotEmpty()
  teacher: string;

  @ApiPropertyOptional({
    example: ['507f1f77bcf86cd799439012', '507f1f77bcf86cd799439013'],
    description: 'Array of student IDs',
  })
  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  students?: string[];
}
