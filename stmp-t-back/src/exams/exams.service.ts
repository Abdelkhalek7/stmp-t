import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Exam, ExamDocument, ExamStatus } from './schemas/exam.schema';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';

@Injectable()
export class ExamsService {
  constructor(@InjectModel(Exam.name) private examModel: Model<ExamDocument>) {}

  async create(
    createExamDto: CreateExamDto,
    userId: string,
  ): Promise<ExamDocument> {
    const totalPoints =
      createExamDto.questions?.reduce((sum, q) => sum + (q.points || 1), 0) ||
      0;
    const exam = new this.examModel({
      ...createExamDto,
      createdBy: userId,
      totalPoints,
    });
    return exam.save();
  }

  async findAll(): Promise<ExamDocument[]> {
    return this.examModel
      .find()
      .populate('course', 'name')
      .populate('createdBy', 'name email')
      .exec();
  }

  async findOne(id: string): Promise<ExamDocument> {
    const exam = await this.examModel
      .findById(id)
      .populate('course', 'name')
      .populate('createdBy', 'name email')
      .exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    return exam;
  }

  async findByCourse(courseId: string): Promise<ExamDocument[]> {
    return this.examModel
      .find({ course: courseId })
      .populate('createdBy', 'name email')
      .exec();
  }

  async findActiveExamsForStudent(
    courseIds: string[],
  ): Promise<ExamDocument[]> {
    const now = new Date();
    return this.examModel
      .find({
        course: { $in: courseIds },
        status: ExamStatus.ACTIVE,
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
      .populate('course', 'name')
      .select('-questions.correctAnswer') // Hide correct answers from students
      .exec();
  }

  async findCompletedExamsForCourse(courseId: string): Promise<ExamDocument[]> {
    return this.examModel
      .find({
        course: courseId,
        status: ExamStatus.COMPLETED,
      })
      .populate('course', 'name')
      .exec();
  }

  async update(
    id: string,
    updateExamDto: UpdateExamDto,
  ): Promise<ExamDocument> {
    let totalPoints: number | undefined;
    if (updateExamDto.questions) {
      totalPoints = updateExamDto.questions.reduce(
        (sum, q) => sum + (q.points || 1),
        0,
      );
    }

    const updateData =
      totalPoints !== undefined
        ? { ...updateExamDto, totalPoints }
        : updateExamDto;

    const exam = await this.examModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('course', 'name')
      .populate('createdBy', 'name email')
      .exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    return exam;
  }

  async remove(id: string): Promise<void> {
    const result = await this.examModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Exam not found');
    }
  }

  // Get exam for student to take (hides correct answers)
  async getExamForStudent(id: string): Promise<ExamDocument> {
    const exam = await this.examModel
      .findById(id)
      .populate('course', 'name')
      .select('-questions.correctAnswer')
      .exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    return exam;
  }
}
