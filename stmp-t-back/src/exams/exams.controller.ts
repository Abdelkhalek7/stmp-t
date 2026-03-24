import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ExamsService } from './exams.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { PublishExamDto } from './dto/publish-exam.dto';
import { AssignStudentsDto } from './dto/assign-students.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Exams')
@ApiBearerAuth('JWT-auth')
@Controller('exams')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Create a new exam',
    description:
      'Create an exam with automatic question generation from question bank based on type, level, and category',
  })
  @ApiResponse({ status: 201, description: 'Exam created successfully' })
  @ApiResponse({ status: 400, description: 'Not enough questions available' })
  create(@Body() createExamDto: CreateExamDto, @CurrentUser() user: any) {
    return this.examsService.create(createExamDto, user.userId);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get all exams' })
  @ApiResponse({ status: 200, description: 'List of all exams' })
  findAll(@Query('year') year?: string, @Query('term') term?: string) {
    return this.examsService.findAll(
      year ? parseInt(year, 10) : undefined,
      term ? parseInt(term, 10) : undefined,
    );
  }

  @Get('question-stats')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get question statistics',
    description:
      'Get available question counts by level, category, and tags for exam creation planning',
  })
  @ApiResponse({ status: 200, description: 'Question statistics' })
  getQuestionStats(@Query('year') year?: string, @Query('term') term?: string) {
    return this.examsService.getAvailableQuestionCounts(
      year ? parseInt(year, 10) : undefined,
      term ? parseInt(term, 10) : undefined,
    );
  }

  @Get('dashboard-stats')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get teacher dashboard statistics',
    description:
      'Get real-time overview stats, exam performance, distribution, recent submissions, and weakness analysis for the current teacher',
  })
  @ApiResponse({ status: 200, description: 'Dashboard statistics' })
  getDashboardStats(
    @CurrentUser() user: any,
    @Query('year') year?: string,
    @Query('term') term?: string,
  ) {
    return this.examsService.getTeacherDashboardStats(
      user.userId,
      year ? parseInt(year, 10) : undefined,
      term ? parseInt(term, 10) : undefined,
    );
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get exams by course' })
  @ApiParam({ name: 'courseId', description: 'Course ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'List of exams for the course' })
  findByCourse(@Param('courseId') courseId: string) {
    return this.examsService.findByCourse(courseId);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get exam by ID',
    description:
      'Returns full exam details for teachers/admins, or exam without answers for students',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam found' })
  @ApiResponse({ status: 404, description: 'Exam not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    if (user.role === UserRole.STUDENT) {
      return this.examsService.getExamForStudent(id);
    }
    return this.examsService.findOne(id);
  }

  @Get(':id/take')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Get exam for taking (Student)',
    description: 'Returns exam without correct answers for student to take',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam ready for taking' })
  getExamForTaking(@Param('id') id: string) {
    return this.examsService.getExamForStudent(id);
  }

  @Post(':id/regenerate')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Regenerate exam questions',
    description:
      'Generate new random questions for an existing exam based on its configuration',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({
    status: 200,
    description: 'Exam questions regenerated successfully',
  })
  regenerateQuestions(@Param('id') id: string) {
    return this.examsService.regenerateQuestions(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update exam' })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam updated successfully' })
  update(@Param('id') id: string, @Body() updateExamDto: UpdateExamDto) {
    return this.examsService.update(id, updateExamDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Delete exam' })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam deleted successfully' })
  remove(@Param('id') id: string) {
    return this.examsService.remove(id);
  }

  // ─── PUBLISH & ASSIGN ────────────────────────

  @Post(':id/publish')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Publish exam and assign to students',
    description:
      'Publishes a draft exam and assigns it to the specified students. Optionally sets start/end dates.',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam published and assigned' })
  @ApiResponse({
    status: 400,
    description: 'Exam not in draft or no questions',
  })
  publishExam(
    @Param('id') id: string,
    @Body() publishDto: PublishExamDto,
    @CurrentUser() user: any,
  ) {
    return this.examsService.publishExam(id, publishDto, user.userId);
  }

  @Post(':id/unpublish')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Unpublish exam',
    description:
      'Reverts a published exam back to draft and removes all assignments.',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Exam unpublished' })
  unpublishExam(@Param('id') id: string) {
    return this.examsService.unpublishExam(id);
  }

  @Post(':id/assign')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Assign additional students to an exam',
    description: 'Add more students to an already-published exam.',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Students assigned' })
  assignStudents(
    @Param('id') id: string,
    @Body() assignDto: AssignStudentsDto,
  ) {
    return this.examsService.assignStudents(id, assignDto);
  }

  @Post(':id/unassign')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Remove students from an exam',
    description: 'Unassign students from the exam.',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Students unassigned' })
  unassignStudents(
    @Param('id') id: string,
    @Body() assignDto: AssignStudentsDto,
  ) {
    return this.examsService.unassignStudents(id, assignDto);
  }

  @Patch(':id/toggle-results')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Toggle student result visibility',
    description:
      'Enable or disable whether students can view their results for this exam.',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({
    status: 200,
    description: 'Result visibility toggled successfully',
  })
  toggleShowResults(@Param('id') id: string) {
    return this.examsService.toggleShowResults(id);
  }

  @Get(':id/assigned-students')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get students assigned to an exam',
    description: 'Returns the list of students assigned to this exam.',
  })
  @ApiParam({ name: 'id', description: 'Exam ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'List of assigned students' })
  getAssignedStudents(@Param('id') id: string) {
    return this.examsService.getAssignedStudents(id);
  }

  @Get('student/my-exams')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Get my assigned exams (Student)',
    description:
      'Returns all published/active exams assigned to the current student.',
  })
  @ApiResponse({ status: 200, description: 'List of assigned exams' })
  getMyExams(@CurrentUser() user: any) {
    return this.examsService.getMyExams(user.userId);
  }

  @Get('student/:studentId/assigned-exams')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get assigned exams for a specific student as a teacher',
  })
  @ApiResponse({ status: 200, description: 'List of assigned exams' })
  getAssignedExamsForStudent(@Param('studentId') studentId: string) {
    return this.examsService.getMyExams(studentId);
  }
}
