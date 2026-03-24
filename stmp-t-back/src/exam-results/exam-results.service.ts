import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ExamResult, ExamResultDocument } from './schemas/exam-result.schema';
import { Exam, ExamDocument, ExamStatus } from '../exams/schemas/exam.schema';
import { StartExamDto, SubmitExamDto } from './dto/exam-result.dto';

@Injectable()
export class ExamResultsService {
  constructor(
    @InjectModel(ExamResult.name)
    private examResultModel: Model<ExamResultDocument>,
    @InjectModel(Exam.name) private examModel: Model<ExamDocument>,
  ) {}

  async startExam(
    startExamDto: StartExamDto,
    studentId: string,
  ): Promise<ExamResultDocument> {
    const exam = await this.examModel.findById(startExamDto.examId).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    // Allow both 'published' and 'active' statuses
    if (
      exam.status !== ExamStatus.PUBLISHED &&
      exam.status !== ExamStatus.ACTIVE
    ) {
      throw new BadRequestException('Exam is not available');
    }

    // If exam has explicit start/end dates, enforce them
    if (exam.startDate && exam.endDate) {
      const now = new Date();
      if (now < exam.startDate || now > exam.endDate) {
        throw new BadRequestException('Exam is not available at this time');
      }
    }

    // Check if the student is assigned to this exam
    const isAssigned = exam.assignedTo?.some(
      (id) => id.toString() === studentId,
    );
    if (!isAssigned) {
      throw new BadRequestException('You are not assigned to this exam');
    }

    // Check if student already started this exam
    const existingResult = await this.examResultModel
      .findOne({
        exam: startExamDto.examId,
        student: studentId,
      })
      .exec();

    if (existingResult) {
      if (existingResult.isSubmitted) {
        throw new ConflictException('You have already completed this exam');
      }
      return existingResult;
    }

    const result = new this.examResultModel({
      exam: startExamDto.examId,
      student: studentId,
      course: exam.course,
      totalPoints: exam.totalPoints,
      startedAt: new Date(),
    });
    try {
      return await result.save();
    } catch (error) {
      if (error.code === 11000) {
        // Race condition: another request just created the result
        const concurrentResult = await this.examResultModel
          .findOne({
            exam: startExamDto.examId,
            student: studentId,
          })
          .exec();
        if (concurrentResult) {
          if (concurrentResult.isSubmitted) {
            throw new ConflictException('You have already completed this exam');
          }
          return concurrentResult;
        }
      }
      throw error;
    }
  }

  async submitExam(
    submitExamDto: SubmitExamDto,
    studentId: string,
  ): Promise<ExamResultDocument> {
    const exam = await this.examModel.findById(submitExamDto.examId).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    const result = await this.examResultModel
      .findOne({
        exam: submitExamDto.examId,
        student: studentId,
      })
      .exec();

    if (!result) {
      throw new NotFoundException(
        'Exam session not found. Please start the exam first.',
      );
    }

    if (result.isSubmitted) {
      throw new ConflictException('Exam has already been submitted');
    }

    // Grade the answers
    let score = 0;
    const gradedAnswers = submitExamDto.answers.map((answer) => {
      const question = exam.questions[answer.questionIndex];
      if (!question) {
        return {
          questionIndex: answer.questionIndex,
          selectedAnswer: answer.selectedAnswer,
          isCorrect: false,
          pointsEarned: 0,
        };
      }

      // Normalize answers (case-insensitive, ignores commas/spaces, order-independent)
      const normalizeAnswer = (ans: string) =>
        (ans || '')
          .replace(/[^a-zA-Z]/g, '')
          .toLowerCase()
          .split('')
          .sort()
          .join('');

      const isCorrect =
        normalizeAnswer(question.correctAnswer) ===
        normalizeAnswer(answer.selectedAnswer);
      const pointsEarned = isCorrect ? question.points : 0;
      score += pointsEarned;

      return {
        questionIndex: answer.questionIndex,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        pointsEarned,
      };
    });

    result.answers = gradedAnswers;
    result.score = score;
    result.percentage =
      exam.totalPoints > 0 ? Math.round((score / exam.totalPoints) * 100) : 0;
    result.submittedAt = new Date();
    result.isSubmitted = true;

    return result.save();
  }

  async findByStudent(studentId: string): Promise<ExamResultDocument[]> {
    return this.examResultModel
      .find({ student: studentId, isSubmitted: true })
      .populate('exam', 'title type duration showResults')
      .populate('course', 'name')
      .sort({ submittedAt: -1 })
      .exec();
  }

  async findByExam(examId: string): Promise<ExamResultDocument[]> {
    return this.examResultModel
      .find({ exam: examId, isSubmitted: true })
      .populate('student', 'name email')
      .sort({ score: -1 })
      .exec();
  }

  async findOne(id: string, studentId?: string): Promise<ExamResultDocument> {
    const query: any = { _id: id };
    if (studentId) {
      query.student = studentId;
    }

    const result = await this.examResultModel
      .findOne(query)
      .populate('exam', 'title type duration questions showResults')
      .populate('course', 'name')
      .populate('student', 'name email')
      .exec();

    if (!result) {
      throw new NotFoundException('Exam result not found');
    }

    // If a student is requesting, check whether the teacher has allowed results
    if (studentId) {
      const exam = result.exam as any;
      if (exam && !exam.showResults) {
        throw new BadRequestException(
          'Results for this exam are not yet available. Please wait for your teacher to release them.',
        );
      }
    }

    return result;
  }

  async getStudentCourseResults(
    studentId: string,
    courseId: string,
  ): Promise<ExamResultDocument[]> {
    return this.examResultModel
      .find({ student: studentId, course: courseId, isSubmitted: true })
      .populate('exam', 'title type duration showResults')
      .sort({ submittedAt: -1 })
      .exec();
  }

  /**
   * Get roster stats for a list of student IDs.
   * Returns average score and exam count per student in a single aggregation.
   */
  async getRosterStats(
    studentIds: string[],
  ): Promise<{ studentId: string; avgScore: number; examCount: number }[]> {
    if (studentIds.length === 0) return [];

    const stats = await this.examResultModel.aggregate([
      {
        $match: {
          student: { $in: studentIds.map((id) => new Types.ObjectId(id)) },
          isSubmitted: true,
          totalPoints: { $gt: 0 },
        },
      },
      {
        $project: {
          student: 1,
          pct: {
            $multiply: [{ $divide: ['$score', '$totalPoints'] }, 100],
          },
        },
      },
      {
        $group: {
          _id: '$student',
          avgScore: { $avg: '$pct' },
          examCount: { $sum: 1 },
        },
      },
    ]);

    return stats.map((s: any) => ({
      studentId: s._id.toString(),
      avgScore: Math.round((s.avgScore ?? 0) * 10) / 10,
      examCount: s.examCount,
    }));
  }
}
