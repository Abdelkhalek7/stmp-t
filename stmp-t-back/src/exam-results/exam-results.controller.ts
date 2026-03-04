import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ExamResultsService } from './exam-results.service';
import { StartExamDto, SubmitExamDto } from './dto/exam-result.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Exam Results')
@ApiBearerAuth('JWT-auth')
@Controller('exam-results')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamResultsController {
  constructor(private readonly examResultsService: ExamResultsService) {}

  @Post('start')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Start an exam (Student)',
    description: 'Creates a new exam result record with in_progress status',
  })
  @ApiResponse({
    status: 201,
    description: 'Exam session started successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Exam already taken or not available',
  })
  startExam(@Body() startExamDto: StartExamDto, @CurrentUser() user: any) {
    return this.examResultsService.startExam(startExamDto, user.userId);
  }

  @Post('submit')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Submit exam answers (Student)',
    description:
      'Submit answers for an in-progress exam. Automatically calculates score.',
  })
  @ApiResponse({
    status: 200,
    description: 'Exam submitted and graded successfully',
    schema: {
      properties: {
        score: { type: 'number', description: 'Percentage score' },
        correctAnswers: { type: 'number' },
        totalQuestions: { type: 'number' },
      },
    },
  })
  submitExam(@Body() submitExamDto: SubmitExamDto, @CurrentUser() user: any) {
    return this.examResultsService.submitExam(submitExamDto, user.userId);
  }

  @Get('my-results')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Get my exam results (Student)' })
  @ApiResponse({ status: 200, description: "Student's exam results" })
  getMyResults(@CurrentUser() user: any) {
    return this.examResultsService.findByStudent(user.userId);
  }

  @Get('my-results/course/:courseId')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Get my results for a specific course (Student)' })
  @ApiParam({ name: 'courseId', description: 'Course ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: "Student's course exam results" })
  getMyCourseResults(
    @CurrentUser() user: any,
    @Param('courseId') courseId: string,
  ) {
    return this.examResultsService.getStudentCourseResults(
      user.userId,
      courseId,
    );
  }

  @Get('exam/:examId')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get all results for an exam (Teacher/Admin)',
    description: 'Returns all student results for a specific exam',
  })
  @ApiParam({ name: 'examId', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'All exam results' })
  getExamResults(@Param('examId') examId: string) {
    return this.examResultsService.findByExam(examId);
  }

  @Get('student/:studentId')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get all results for a specific student (Teacher/Admin)',
    description: 'Returns all submitted exam results for a given student',
  })
  @ApiParam({
    name: 'studentId',
    description: 'Student User ID (MongoDB ObjectId)',
  })
  @ApiResponse({ status: 200, description: 'All student results' })
  getStudentResults(@Param('studentId') studentId: string) {
    return this.examResultsService.findByStudent(studentId);
  }

  @Post('roster-stats')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get roster stats for multiple students (Teacher/Admin)',
    description:
      'Returns average score and exam count for a batch of student IDs',
  })
  @ApiResponse({ status: 200, description: 'Student roster stats' })
  getRosterStats(@Body() body: { studentIds: string[] }) {
    return this.examResultsService.getRosterStats(body.studentIds);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get result by ID' })
  @ApiParam({ name: 'id', description: 'Exam Result ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam result found' })
  @ApiResponse({ status: 404, description: 'Exam result not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const studentId = user.role === UserRole.STUDENT ? user.userId : undefined;
    return this.examResultsService.findOne(id, studentId);
  }
}
