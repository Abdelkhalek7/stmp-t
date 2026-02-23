import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Exam,
  ExamDocument,
  ExamStatus,
  ExamType,
  ExamLevel,
  ExamCategory,
  ExamQuestion,
} from './schemas/exam.schema';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { PublishExamDto } from './dto/publish-exam.dto';
import { AssignStudentsDto } from './dto/assign-students.dto';
import { QuestionsService } from '../questions/questions.service';
import { QuestionDocument } from '../questions/schemas/question.schema';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema';

@Injectable()
export class ExamsService {
  constructor(
    @InjectModel(Exam.name) private examModel: Model<ExamDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly questionsService: QuestionsService,
  ) {}

  async create(
    createExamDto: CreateExamDto,
    userId: string,
  ): Promise<ExamDocument> {
    const {
      type,
      level = ExamLevel.ALL,
      category = ExamCategory.BOTH,
      numberOfQuestions,
      masterTag,
      mainTag,
      year,
      term,
      unit,
      ...examData
    } = createExamDto;

    // Get questions from question bank based on exam configuration
    let questions: QuestionDocument[];

    if (type === ExamType.COMPREHENSIVE) {
      // Comprehensive: mix of grammar and vocabulary
      questions = await this.questionsService.getComprehensiveQuestions(
        numberOfQuestions,
        level,
        year,
        term,
        unit,
      );
    } else {
      // Customized: specific category selection
      questions = await this.questionsService.getRandomQuestions(
        numberOfQuestions,
        {
          level,
          category,
          masterTag,
          mainTag,
          year,
          term,
          unit,
        },
      );
    }

    if (questions.length < numberOfQuestions) {
      throw new BadRequestException(
        `Not enough questions available. Found ${questions.length} questions, but ${numberOfQuestions} were requested. Try adjusting the filters.`,
      );
    }

    // Map questions to exam question format
    const examQuestions: ExamQuestion[] = questions.map((q: any) => ({
      questionBankId: q._id,
      text: q.text,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      optionE: q.optionE,
      correctAnswer: q.correctAnswer,
      questionType: q.questionType,
      masterTag: q.masterTag,
      mainTag: q.mainTag,
      level: q.level,
      year: q.year,
      term: q.term,
      unit: q.unit,
      points: 1,
    }));

    const totalPoints = examQuestions.length; // 1 point per question

    const exam = new this.examModel({
      ...examData,
      type,
      level,
      category,
      numberOfQuestions,
      year,
      term,
      unit,
      questions: examQuestions,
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
    const exam = await this.examModel
      .findByIdAndUpdate(id, updateExamDto, { new: true })
      .populate('course', 'name')
      .populate('createdBy', 'name email')
      .exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    return exam;
  }

  async regenerateQuestions(id: string): Promise<ExamDocument> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    // Get new questions based on exam configuration
    let questions: QuestionDocument[];

    if (exam.type === ExamType.COMPREHENSIVE) {
      questions = await this.questionsService.getComprehensiveQuestions(
        exam.numberOfQuestions,
        exam.level,
        exam.year,
        exam.term,
        exam.unit,
      );
    } else {
      questions = await this.questionsService.getRandomQuestions(
        exam.numberOfQuestions,
        {
          level: exam.level,
          category: exam.category,
          year: exam.year,
          term: exam.term,
          unit: exam.unit,
        },
      );
    }

    if (questions.length < exam.numberOfQuestions) {
      throw new BadRequestException(
        `Not enough questions available. Found ${questions.length} questions.`,
      );
    }

    // Map questions to exam question format
    const examQuestions: ExamQuestion[] = questions.map((q: any) => ({
      questionBankId: q._id,
      text: q.text,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      optionE: q.optionE,
      correctAnswer: q.correctAnswer,
      questionType: q.questionType,
      masterTag: q.masterTag,
      mainTag: q.mainTag,
      level: q.level,
      year: q.year,
      term: q.term,
      unit: q.unit,
      points: 1,
    }));

    exam.questions = examQuestions;
    exam.totalPoints = examQuestions.length;

    return exam.save();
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

  // Get available question counts for exam creation UI
  async getAvailableQuestionCounts(): Promise<any> {
    return this.questionsService.getStatsByCategory();
  }

  // ─── PUBLISH & ASSIGN ────────────────────────────────────────────

  /**
   * Publish an exam and assign it to a list of students.
   * Sets status to PUBLISHED, records publishedAt, sets dates, and assigns students.
   */
  async publishExam(
    id: string,
    publishDto: PublishExamDto,
    userId: string,
  ): Promise<ExamDocument> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    if (exam.status !== ExamStatus.DRAFT) {
      throw new BadRequestException(
        `Exam is already ${exam.status}. Only draft exams can be published.`,
      );
    }

    if (!exam.questions || exam.questions.length === 0) {
      throw new BadRequestException(
        'Cannot publish an exam with no questions. Generate questions first.',
      );
    }

    // Validate that all provided IDs are real students
    await this.validateStudentIds(publishDto.studentIds);

    exam.status = ExamStatus.PUBLISHED;
    exam.publishedAt = new Date();
    exam.assignedTo = publishDto.studentIds.map(
      (sid) => new Types.ObjectId(sid),
    );

    if (publishDto.startDate) {
      exam.startDate = new Date(publishDto.startDate);
    }
    if (publishDto.endDate) {
      exam.endDate = new Date(publishDto.endDate);
    }

    return exam.save();
  }

  /**
   * Unpublish an exam – revert it back to draft.
   */
  async unpublishExam(id: string): Promise<ExamDocument> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    if (exam.status === ExamStatus.COMPLETED) {
      throw new BadRequestException(
        'Cannot unpublish a completed exam.',
      );
    }

    exam.status = ExamStatus.DRAFT;
    exam.assignedTo = [];
    exam.publishedAt = null as any;

    return exam.save();
  }

  /**
   * Assign additional students to an already-published exam.
   */
  async assignStudents(
    id: string,
    assignDto: AssignStudentsDto,
  ): Promise<ExamDocument> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    if (exam.status === ExamStatus.DRAFT) {
      throw new BadRequestException(
        'Publish the exam first before assigning students.',
      );
    }

    await this.validateStudentIds(assignDto.studentIds);

    // Add only new student IDs (avoid duplicates)
    const existingIds = new Set(exam.assignedTo.map((id) => id.toString()));
    const newIds = assignDto.studentIds.filter((sid) => !existingIds.has(sid));

    if (newIds.length === 0) {
      throw new BadRequestException(
        'All provided students are already assigned to this exam.',
      );
    }

    exam.assignedTo.push(
      ...newIds.map((sid) => new Types.ObjectId(sid)),
    );

    return exam.save();
  }

  /**
   * Remove students from an exam.
   */
  async unassignStudents(
    id: string,
    assignDto: AssignStudentsDto,
  ): Promise<ExamDocument> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    const removeSet = new Set(assignDto.studentIds);
    exam.assignedTo = exam.assignedTo.filter(
      (sid) => !removeSet.has(sid.toString()),
    );

    return exam.save();
  }

  /**
   * Get all exams assigned to a specific student.
   */
  async getMyExams(studentId: string): Promise<ExamDocument[]> {
    return this.examModel
      .find({
        assignedTo: new Types.ObjectId(studentId),
        status: { $in: [ExamStatus.PUBLISHED, ExamStatus.ACTIVE] },
      })
      .populate('createdBy', 'name email')
      .populate('course', 'name')
      .select('-questions.correctAnswer')
      .exec();
  }

  /**
   * Get the list of students assigned to an exam (for teachers).
   */
  async getAssignedStudents(id: string): Promise<any[]> {
    const exam = await this.examModel
      .findById(id)
      .populate('assignedTo', 'name email')
      .exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    return exam.assignedTo as any;
  }

  // ─── HELPERS ──────────────────────────────────────────────────────

  private async validateStudentIds(studentIds: string[]): Promise<void> {
    const users = await this.userModel
      .find({
        _id: { $in: studentIds.map((sid) => new Types.ObjectId(sid)) },
        role: UserRole.STUDENT,
      })
      .exec();

    if (users.length !== studentIds.length) {
      const foundIds = new Set(users.map((u) => u._id.toString()));
      const missing = studentIds.filter((sid) => !foundIds.has(sid));
      throw new BadRequestException(
        `The following IDs are not valid students: ${missing.join(', ')}`,
      );
    }
  }
}
