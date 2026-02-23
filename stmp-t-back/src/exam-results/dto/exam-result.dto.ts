import {
  IsNotEmpty,
  IsMongoId,
  IsArray,
  ValidateNested,
  IsNumber,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AnswerDto {
  @ApiProperty({
    example: 0,
    description: 'Question index (0-based)',
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  questionIndex: number;

  @ApiProperty({
    example: 'a',
    description: 'Selected answer: a, b, c, d, or e',
  })
  @IsString()
  @IsNotEmpty()
  selectedAnswer: string;
}

export class StartExamDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'Exam ID to start',
  })
  @IsMongoId()
  @IsNotEmpty()
  examId: string;
}

export class SubmitExamDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'Exam ID to submit',
  })
  @IsMongoId()
  @IsNotEmpty()
  examId: string;

  @ApiProperty({
    type: [AnswerDto],
    description: 'Array of answers',
    example: [
      { questionIndex: 0, selectedAnswer: 'a' },
      { questionIndex: 1, selectedAnswer: 'b' },
      { questionIndex: 2, selectedAnswer: 'c' },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}
