import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ExamResultDocument = ExamResult & Document;

@Schema({ timestamps: true })
export class Answer {
  @Prop({ required: true })
  questionIndex: number;

  @Prop({ required: true })
  selectedAnswer: string; // Changed to string: "a", "b", "c", "d", "e"

  @Prop({ required: true })
  isCorrect: boolean;

  @Prop({ default: 0 })
  pointsEarned: number;
}

export const AnswerSchema = SchemaFactory.createForClass(Answer);

@Schema({ timestamps: true })
export class ExamResult {
  @Prop({ type: Types.ObjectId, ref: 'Exam', required: true })
  exam: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  student: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Course', required: true })
  course: Types.ObjectId;

  @Prop({ type: [AnswerSchema], default: [] })
  answers: Answer[];

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: 0 })
  totalPoints: number;

  @Prop({ default: 0 })
  percentage: number;

  @Prop({ required: true })
  startedAt: Date;

  @Prop()
  submittedAt: Date;

  @Prop({ default: false })
  isSubmitted: boolean;
}

export const ExamResultSchema = SchemaFactory.createForClass(ExamResult);

// Ensure a student can only take an exam once
ExamResultSchema.index({ exam: 1, student: 1 }, { unique: true });
