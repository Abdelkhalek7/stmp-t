import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type QuestionDocument = QuestionBank & Document;

export enum QuestionType {
  MCQ = 'mcq',
  TRUE_FALSE = 'true_false',
  FILL_BLANK = 'fill_blank',
}

export enum QuestionLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

@Schema({ timestamps: true })
export class QuestionBank {
  @Prop({ required: true })
  text: string;

  @Prop()
  optionA: string;

  @Prop()
  optionB: string;

  @Prop()
  optionC: string;

  @Prop()
  optionD: string;

  @Prop()
  optionE: string;

  @Prop({ required: true })
  correctAnswer: string;

  @Prop({ type: String, enum: QuestionType, default: QuestionType.MCQ })
  questionType: QuestionType;

  @Prop()
  masterTag: string;

  @Prop()
  mainTag: string;

  @Prop()
  preTag: string;

  @Prop()
  subTag: string;

  @Prop({ type: String, default: 'intermediate' })
  level: string;

  @Prop({ type: Number })
  year: number;

  @Prop({ type: Number })
  term: number;

  @Prop({ type: Number })
  unit: number;

  @Prop({ type: Number })
  chapter: number;

  @Prop()
  source: string;

  @Prop({ type: Number })
  grade: number;

  @Prop()
  hash: string; // For uniqueness check
}

export const QuestionBankSchema = SchemaFactory.createForClass(QuestionBank);

// Create unique index on hash to prevent duplicates
QuestionBankSchema.index({ hash: 1 }, { unique: true });
