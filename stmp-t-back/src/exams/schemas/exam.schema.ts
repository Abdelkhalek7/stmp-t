import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ExamDocument = Exam & Document;

// Updated Exam Types
export enum ExamType {
  COMPREHENSIVE = 'comprehensive', // Mixed questions from all categories
  CUSTOMIZED = 'customized', // Specific category selection
}

export enum ExamStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

export enum ExamLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  ALL = 'all',
}

export enum ExamCategory {
  GRAMMAR = 'grammar',
  VOCABULARY = 'vocabulary',
  BOTH = 'both',
}

// Question embedded in exam (snapshot from question bank)
@Schema({ timestamps: true })
export class ExamQuestion {
  @Prop({ type: Types.ObjectId, ref: 'QuestionBank' })
  questionBankId: Types.ObjectId; // Reference to original question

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

  @Prop()
  questionType: string;

  @Prop()
  masterTag: string;

  @Prop()
  mainTag: string;

  @Prop()
  preTag: string;

  @Prop()
  subTag: string;

  @Prop()
  level: string;

  @Prop()
  year: number;

  @Prop()
  term: number;

  @Prop()
  unit: number;

  @Prop()
  chapter: number;

  @Prop()
  source: string;

  @Prop()
  grade: number;

  @Prop({ default: 1 })
  points: number;
}

export const ExamQuestionSchema = SchemaFactory.createForClass(ExamQuestion);

@Schema({ timestamps: true })
export class Exam {
  @Prop({ required: true })
  title: string;

  @Prop()
  description: string;

  @Prop({ type: String, enum: ExamType, required: true })
  type: ExamType;

  @Prop({ type: String, enum: ExamLevel, default: ExamLevel.ALL })
  level: ExamLevel;

  @Prop({ type: String, enum: ExamCategory, default: ExamCategory.BOTH })
  category: ExamCategory;

  @Prop({ type: Types.ObjectId, ref: 'Course' })
  course: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: [ExamQuestionSchema], default: [] })
  questions: ExamQuestion[];

  @Prop({ required: true })
  duration: number; // in minutes

  @Prop({ required: true })
  numberOfQuestions: number;

  @Prop()
  startDate: Date;

  @Prop()
  endDate: Date;

  @Prop({ type: String, enum: ExamStatus, default: ExamStatus.DRAFT })
  status: ExamStatus;

  @Prop({ default: 0 })
  totalPoints: number;

  @Prop()
  year: number;

  @Prop()
  term: number;

  @Prop({ type: [Number] })
  units: number[];

  @Prop({ type: [Number] })
  chapters: number[];

  @Prop()
  numberOfNovelQuestions: number;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  assignedTo: Types.ObjectId[];

  @Prop()
  publishedAt: Date;

  @Prop({ default: false })
  showResults: boolean;
}

export const ExamSchema = SchemaFactory.createForClass(Exam);
