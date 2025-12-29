import {
  IsNotEmpty,
  IsMongoId,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AnswerDto {
  @IsNumber()
  @Min(0)
  questionIndex: number;

  @IsNumber()
  @Min(0)
  selectedAnswer: number;
}

export class StartExamDto {
  @IsMongoId()
  @IsNotEmpty()
  examId: string;
}

export class SubmitExamDto {
  @IsMongoId()
  @IsNotEmpty()
  examId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}
