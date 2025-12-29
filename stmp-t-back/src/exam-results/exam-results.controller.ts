import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ExamResultsService } from './exam-results.service';
import { StartExamDto, SubmitExamDto } from './dto/exam-result.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('exam-results')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamResultsController {
  constructor(private readonly examResultsService: ExamResultsService) {}

  @Post('start')
  @Roles(UserRole.STUDENT)
  startExam(@Body() startExamDto: StartExamDto, @CurrentUser() user: any) {
    return this.examResultsService.startExam(startExamDto, user.userId);
  }

  @Post('submit')
  @Roles(UserRole.STUDENT)
  submitExam(@Body() submitExamDto: SubmitExamDto, @CurrentUser() user: any) {
    return this.examResultsService.submitExam(submitExamDto, user.userId);
  }

  @Get('my-results')
  @Roles(UserRole.STUDENT)
  getMyResults(@CurrentUser() user: any) {
    return this.examResultsService.findByStudent(user.userId);
  }

  @Get('my-results/course/:courseId')
  @Roles(UserRole.STUDENT)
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
  getExamResults(@Param('examId') examId: string) {
    return this.examResultsService.findByExam(examId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const studentId = user.role === UserRole.STUDENT ? user.userId : undefined;
    return this.examResultsService.findOne(id, studentId);
  }
}
