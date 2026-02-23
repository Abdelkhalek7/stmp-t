import {
  IsArray,
  IsMongoId,
  IsOptional,
  IsDateString,
  ArrayMinSize,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PublishExamDto {
  @ApiProperty({
    example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'],
    description: 'Array of student user IDs to assign this exam to',
  })
  @IsArray()
  @IsMongoId({ each: true })
  @ArrayMinSize(1)
  studentIds: string[];

  @ApiPropertyOptional({
    example: '2026-03-01T09:00:00Z',
    description: 'Exam start date (ISO 8601). Defaults to now if not provided.',
  })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2026-03-01T11:00:00Z',
    description: 'Exam end date (ISO 8601). Required for timed availability.',
  })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}
