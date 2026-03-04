import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsArray,
  ArrayMaxSize,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ExamType,
  ExamStatus,
  ExamLevel,
  ExamCategory,
} from '../schemas/exam.schema';

export class CreateExamDto {
  @ApiProperty({
    example: 'Comprehensive English Exam - Level 1',
    description: 'Exam title',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    example: 'Full coverage exam including grammar and vocabulary',
    description: 'Exam description',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    enum: ExamType,
    example: 'comprehensive',
    description:
      'Exam type: comprehensive (random from all) or customized (specific topics)',
  })
  @IsEnum(ExamType)
  type: ExamType;

  @ApiPropertyOptional({
    enum: ExamLevel,
    example: 'medium',
    description: 'Question difficulty level filter',
  })
  @IsEnum(ExamLevel)
  @IsOptional()
  level?: ExamLevel;

  @ApiPropertyOptional({
    enum: ExamCategory,
    example: 'both',
    description: 'Question category filter: grammar, vocabulary, or both',
  })
  @IsEnum(ExamCategory)
  @IsOptional()
  category?: ExamCategory;

  @ApiPropertyOptional({
    example: '507f1f77bcf86cd799439011',
    description: 'Course ID to associate exam with',
  })
  @IsMongoId()
  @IsOptional()
  course?: string;

  @ApiProperty({
    example: 60,
    description: 'Exam duration in minutes',
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  duration: number;

  @ApiProperty({
    example: 30,
    description: 'Number of questions to generate',
    minimum: 1,
    maximum: 100,
  })
  @IsNumber()
  @Min(1)
  @Max(100)
  numberOfQuestions: number;

  @ApiPropertyOptional({
    example: 5,
    description: 'Number of novel questions to include',
    minimum: 1,
    maximum: 100,
  })
  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  numberOfNovelQuestions?: number;

  @ApiPropertyOptional({
    example: '2026-01-15T09:00:00Z',
    description: 'Exam start date (ISO 8601 format)',
  })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2026-01-15T11:00:00Z',
    description: 'Exam end date (ISO 8601 format)',
  })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    enum: ExamStatus,
    example: 'draft',
    description: 'Exam status',
  })
  @IsEnum(ExamStatus)
  @IsOptional()
  status?: ExamStatus;

  @ApiPropertyOptional({
    example: 'Grammar',
    description:
      'Master tag filter (for customized exams) - e.g., Grammar, Vocabulary',
  })
  @IsString()
  @IsOptional()
  masterTag?: string;

  @ApiPropertyOptional({
    example: 'Tenses',
    description:
      'Main tag filter (for customized exams) - e.g., Tenses, Modals',
  })
  @IsString()
  @IsOptional()
  mainTag?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Academic year (1, 2, or 3)',
  })
  @IsInt()
  @Min(1)
  @Max(3)
  @IsOptional()
  year?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Term number (1 or 2)',
  })
  @IsInt()
  @Min(1)
  @Max(2)
  @IsOptional()
  term?: number;

  @ApiPropertyOptional({
    example: [1, 2],
    description: 'Unit numbers (up to 3, e.g. [1, 2])',
  })
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(12, { each: true })
  @ArrayMaxSize(3)
  @IsOptional()
  units?: number[];

  @ApiPropertyOptional({
    example: [1, 2],
    description: 'Chapter numbers for novel questions (up to 3, e.g. [1, 2])',
  })
  @IsArray()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(12, { each: true })
  @ArrayMaxSize(3)
  @IsOptional()
  chapters?: number[];

  @ApiPropertyOptional({
    example: true,
    description: 'Whether students can see their results',
  })
  @IsBoolean()
  @IsOptional()
  showResults?: boolean;
}
