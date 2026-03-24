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
import {
  ExamResult,
  ExamResultDocument,
} from '../exam-results/schemas/exam-result.schema';

@Injectable()
export class ExamsService {
  constructor(
    @InjectModel(Exam.name) private examModel: Model<ExamDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(ExamResult.name)
    private examResultModel: Model<ExamResultDocument>,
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
      numberOfNovelQuestions = 0,
      units,
      chapters,
      ...examData
    } = createExamDto;

    const numberOfRegularQuestions = Math.max(
      0,
      numberOfQuestions - numberOfNovelQuestions,
    );

    // Get questions from question bank based on exam configuration
    let questions: QuestionDocument[] = [];
    let novelQuestions: QuestionDocument[] = [];

    if (numberOfNovelQuestions > 0) {
      novelQuestions = await this.questionsService.getNovelQuestions(
        numberOfNovelQuestions,
        year,
        term,
        chapters,
      );
      if (novelQuestions.length < numberOfNovelQuestions) {
        throw new BadRequestException(
          `Not enough novel questions available. Found ${novelQuestions.length}, but ${numberOfNovelQuestions} were requested.`,
        );
      }
    }

    if (numberOfRegularQuestions > 0) {
      if (type === ExamType.COMPREHENSIVE) {
        // Comprehensive: mix of grammar and vocabulary
        questions = await this.questionsService.getComprehensiveQuestions(
          numberOfRegularQuestions,
          level,
          year,
          term,
        );
      } else {
        // Customized: specific category selection
        questions = await this.questionsService.getRandomQuestions(
          numberOfRegularQuestions,
          {
            level,
            category,
            masterTag,
            mainTag,
            year,
            term,
            units,
          },
        );
      }

      if (questions.length < numberOfRegularQuestions) {
        throw new BadRequestException(
          `Not enough regular questions available. Found ${questions.length}, but ${numberOfRegularQuestions} were requested. Try adjusting the filters.`,
        );
      }
    }

    const allQuestions = [...questions, ...novelQuestions];

    // Map questions to exam question format
    const examQuestions: ExamQuestion[] = allQuestions.map((q: any) => ({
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
      preTag: q.preTag,
      subTag: q.subTag,
      level: q.level,
      year: q.year,
      term: q.term,
      unit: q.unit,
      chapter: q.chapter,
      source: q.source,
      grade: q.grade,
      points: 1,
    }));

    const totalPoints = examQuestions.length; // 1 point per question

    const exam = new this.examModel({
      ...examData,
      type,
      level,
      category,
      numberOfQuestions,
      numberOfNovelQuestions,
      year,
      term,
      units,
      chapters,
      questions: examQuestions,
      createdBy: userId,
      totalPoints,
    });

    return exam.save();
  }

  async findAll(year?: number, term?: number): Promise<ExamDocument[]> {
    const query: any = {};
    if (year !== undefined) query.year = year;
    if (term !== undefined) query.term = term;

    return this.examModel
      .find(query)
      .sort({ createdAt: -1 })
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
      .sort({ createdAt: -1 })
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
      .sort({ createdAt: -1 })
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
      .sort({ createdAt: -1 })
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
    let questions: QuestionDocument[] = [];
    let novelQuestions: QuestionDocument[] = [];

    const numberOfNovelQuestions = exam.numberOfNovelQuestions || 0;
    const numberOfRegularQuestions = Math.max(
      0,
      exam.numberOfQuestions - numberOfNovelQuestions,
    );

    if (numberOfNovelQuestions > 0) {
      novelQuestions = await this.questionsService.getNovelQuestions(
        numberOfNovelQuestions,
        exam.year,
        exam.term,
        exam.chapters,
      );
      if (novelQuestions.length < numberOfNovelQuestions) {
        throw new BadRequestException(
          `Not enough novel questions available. Found ${novelQuestions.length}, but ${numberOfNovelQuestions} were requested.`,
        );
      }
    }

    if (numberOfRegularQuestions > 0) {
      if (exam.type === ExamType.COMPREHENSIVE) {
        questions = await this.questionsService.getComprehensiveQuestions(
          numberOfRegularQuestions,
          exam.level,
          exam.year,
          exam.term,
        );
      } else {
        questions = await this.questionsService.getRandomQuestions(
          numberOfRegularQuestions,
          {
            level: exam.level,
            category: exam.category,
            year: exam.year,
            term: exam.term,
            units: exam.units,
          },
        );
      }

      if (questions.length < numberOfRegularQuestions) {
        throw new BadRequestException(
          `Not enough regular questions available. Found ${questions.length}.`,
        );
      }
    }

    const allQuestions = [...questions, ...novelQuestions];

    // Map questions to exam question format
    const examQuestions: ExamQuestion[] = allQuestions.map((q: any) => ({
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
      preTag: q.preTag,
      subTag: q.subTag,
      level: q.level,
      year: q.year,
      term: q.term,
      unit: q.unit,
      chapter: q.chapter,
      source: q.source,
      grade: q.grade,
      points: 1, // Default 1 point per question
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
  async getExamForStudent(id: string): Promise<any> {
    const exam = await this.examModel
      .findById(id)
      .populate('course', 'name')
      .lean()
      .exec();
      
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    // Determine multi-select and remove correctAnswer before sending to student
    exam.questions = exam.questions.map((q: any) => {
      const isMultiSelect =
        q.correctAnswer &&
        q.correctAnswer.replace(/[^A-Za-z]/g, '').length > 1;

      const { correctAnswer, ...rest } = q;
      return {
        ...rest,
        isMultiSelect,
      };
    });

    return exam;
  }

  /**
   * Toggle the showResults flag on an exam.
   * When false students cannot view their results for this exam.
   */
  async toggleShowResults(id: string): Promise<ExamDocument> {
    const exam = await this.examModel.findById(id).exec();
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    exam.showResults = !exam.showResults;
    return exam.save();
  }

  // Get available question counts for exam creation UI
  async getAvailableQuestionCounts(year?: number, term?: number): Promise<any> {
    return this.questionsService.getStatsByCategory(year, term);
  }

  // ─── TEACHER DASHBOARD STATS ──────────────────────────────────
  async getTeacherDashboardStats(
    teacherId: string,
    year?: number,
    term?: number,
  ): Promise<any> {
    // 1. Get ALL of the teacher's exams (no year/term filter — exams may not have these fields)
    const teacherExams = await this.examModel
      .find({ createdBy: teacherId, year, term })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    const examIds = teacherExams.map((e) => e._id);
    // console.log("🚀 ~ ExamsService ~ getTeacherDashboardStats ~ examIds:", examIds)

    // 2. Get all submitted results for these exams
    const allResults = await this.examResultModel
      .find({
        exam: { $in: examIds.map((id) => id.toString()) },
        isSubmitted: true,
      })
      .populate('student', 'name email')
      .populate('exam', 'title status')
      .lean()
      .exec();

    // 3. Total assigned students for the teacher (based on grade and term)
    const totalStudents = await this.userModel.countDocuments({
      role: UserRole.STUDENT,
      teacher: teacherId,
      ...(year ? { year } : {}),
      ...(term ? { term } : {}),
    });

    // 4. Exam counts
    const activeExams = teacherExams.filter(
      (e) =>
        e.status === ExamStatus.PUBLISHED || e.status === ExamStatus.ACTIVE,
    ).length;
    const completedExams = teacherExams.filter(
      (e) => e.status === ExamStatus.COMPLETED,
    ).length;
    // console.log("🚀 ~ ExamsService ~ getTeacherDashboardStats ~ completedExams:", completedExams)

    // 5. Average score and pass rate across all results
    const avgScore =
      allResults.length > 0
        ? Math.round(
            allResults.reduce((s, r) => s + r.percentage, 0) /
              allResults.length,
          )
        : 0;
    // console.log("🚀 ~ ExamsService ~ getTeacherDashboardStats ~ allResults:", allResults)
    const passCount = allResults.filter((r) => r.percentage >= 60).length;
    const passRate =
      allResults.length > 0
        ? Math.round((passCount / allResults.length) * 100)
        : 0;

    // 6. Overview stats
    const overview = {
      totalStudents,
      activeExams,
      completedExams,
      totalExams: teacherExams.length,
      avgScore,
      passRate,
    };

    // 7. Exam performance: per-exam breakdown
    const examPerformance = teacherExams
      .map((exam) => {
        const results = allResults.filter(
          (r: any) =>
            (r.exam?._id || r.exam).toString() === exam._id.toString(),
        );
        const totalAssigned = exam.assignedTo?.length || 0;
        const participants = results.length;
        const examAvg =
          participants > 0
            ? Math.round(
                results.reduce((s, r) => s + r.percentage, 0) / participants,
              )
            : 0;
        const passed = results.filter((r) => r.percentage >= 60).length;
        const failed = participants - passed;

        return {
          id: exam._id,
          title: exam.title,
          status:
            exam.status === ExamStatus.COMPLETED
              ? 'Closed'
              : exam.status === ExamStatus.PUBLISHED ||
                  exam.status === ExamStatus.ACTIVE
                ? 'Active'
                : 'Draft',
          participants,
          totalStudents: totalAssigned,
          avgScore: examAvg,
          passed,
          failed,
          date: (exam as any).createdAt
            ? new Date((exam as any).createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })
            : '',
        };
      })
      .sort((a: any, b: any) => {
        if (a.status === 'Active' && b.status !== 'Active') return -1;
        if (b.status === 'Active' && a.status !== 'Active') return 1;
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });

    // 8. Performance distribution buckets
    const excellent = allResults.filter((r) => r.percentage >= 90).length;
    const good = allResults.filter(
      (r) => r.percentage >= 75 && r.percentage < 90,
    ).length;
    const average = allResults.filter(
      (r) => r.percentage >= 60 && r.percentage < 75,
    ).length;
    const weak = allResults.filter((r) => r.percentage < 60).length;
    const total = allResults.length || 1; // avoid division by zero

    const performanceDistribution = [
      {
        level: 'Excellent',
        range: '90-100%',
        count: excellent,
        percentage: Math.round((excellent / total) * 100),
      },
      {
        level: 'Good',
        range: '75-89%',
        count: good,
        percentage: Math.round((good / total) * 100),
      },
      {
        level: 'Average',
        range: '60-74%',
        count: average,
        percentage: Math.round((average / total) * 100),
      },
      {
        level: 'Weak',
        range: 'Below 60%',
        count: weak,
        percentage: Math.round((weak / total) * 100),
      },
    ];

    // 9. Recent submissions (last 5)
    const recentSubmissions = allResults
      .filter((r) => r.submittedAt)
      .sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
      )
      .slice(0, 5)
      .map((r: any) => ({
        id: r._id,
        student: r.student?.name || 'Unknown',
        exam: r.exam?.title || 'Unknown',
        score: r.percentage,
        time: this.timeAgo(new Date(r.submittedAt)),
      }));

    // 10. Weakness analysis: tag-based error rates from exam questions
    const tagErrors: Record<string, { wrong: number; total: number }> = {};
    for (const result of allResults) {
      const exam = teacherExams.find(
        (e) =>
          e._id.toString() ===
          ((result as any).exam?._id || result.exam).toString(),
      );
      if (!exam?.questions) continue;

      for (const ans of result.answers || []) {
        const question = exam.questions[ans.questionIndex];
        if (!question) continue;

        const mainTag = question.mainTag || '—';
        const subTag = question.subTag || '—';
        const tag = subTag !== '—' ? `${mainTag} - ${subTag}` : mainTag;
        if (!tagErrors[tag]) tagErrors[tag] = { wrong: 0, total: 0 };
        tagErrors[tag].total++;
        if (!ans.isCorrect) tagErrors[tag].wrong++;
      }
    }
    console.log(
      '🚀 ~ ExamsService ~ getTeacherDashboardStats ~ tagErrors:',
      tagErrors,
    );

    const weaknessAnalysis = Object.entries(tagErrors)
      .map(([topic, data]) => ({
        topic,
        wrongPercentage: Math.round((data.wrong / data.total) * 100),
        totalQuestions: data.wrong, // send the number of errors to the frontend
        severity:
          data.wrong / data.total >= 0.5
            ? 'high'
            : data.wrong / data.total >= 0.3
              ? 'medium'
              : 'low',
      }))
      .sort((a, b) => b.totalQuestions - a.totalQuestions)
      .slice(0, 5);

    return {
      overview,
      examPerformance,
      performanceDistribution,
      recentSubmissions,
      weaknessAnalysis,
    };
  }

  private timeAgo(date: Date): string {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} mins ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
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
    const studentIdsToAssign = publishDto.studentIds || [];
    if (studentIdsToAssign.length > 0) {
      await this.validateStudentIds(studentIdsToAssign);
    }

    exam.status = ExamStatus.PUBLISHED;
    exam.publishedAt = new Date();
    exam.assignedTo = studentIdsToAssign.map((sid) => new Types.ObjectId(sid));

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
      throw new BadRequestException('Cannot unpublish a completed exam.');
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

    exam.assignedTo.push(...newIds.map((sid) => new Types.ObjectId(sid)));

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
      .sort({ createdAt: -1 })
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
