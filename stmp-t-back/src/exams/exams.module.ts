import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExamsService } from './exams.service';
import { ExamsController } from './exams.controller';
import { Exam, ExamSchema } from './schemas/exam.schema';
import { QuestionsModule } from '../questions/questions.module';
import { User, UserSchema } from '../users/schemas/user.schema';
import {
  ExamResult,
  ExamResultSchema,
} from '../exam-results/schemas/exam-result.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Exam.name, schema: ExamSchema },
      { name: User.name, schema: UserSchema },
      { name: ExamResult.name, schema: ExamResultSchema },
    ]),
    QuestionsModule,
  ],
  controllers: [ExamsController],
  providers: [ExamsService],
  exports: [ExamsService],
})
export class ExamsModule {}
