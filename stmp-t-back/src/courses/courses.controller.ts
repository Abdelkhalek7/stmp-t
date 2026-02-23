import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Courses')
@ApiBearerAuth('JWT-auth')
@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Create a new course' })
  @ApiResponse({ status: 201, description: 'Course created successfully' })
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all courses' })
  @ApiResponse({ status: 200, description: 'List of all courses' })
  findAll() {
    return this.coursesService.findAll();
  }

  @Get('my-courses')
  @ApiOperation({
    summary: 'Get my courses',
    description:
      'For teachers: returns courses they teach. For students: returns enrolled courses.',
  })
  @ApiResponse({ status: 200, description: "User's courses" })
  getMyCourses(@CurrentUser() user: any) {
    if (user.role === UserRole.TEACHER) {
      return this.coursesService.findByTeacher(user.userId);
    }
    return this.coursesService.findByStudent(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course by ID' })
  @ApiParam({ name: 'id', description: 'Course ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Course found' })
  @ApiResponse({ status: 404, description: 'Course not found' })
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update course' })
  @ApiParam({ name: 'id', description: 'Course ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Course updated successfully' })
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Post(':id/students/:studentId')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Add student to course' })
  @ApiParam({ name: 'id', description: 'Course ID (MongoDB ObjectId)' })
  @ApiParam({ name: 'studentId', description: 'Student ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Student added successfully' })
  addStudent(@Param('id') id: string, @Param('studentId') studentId: string) {
    return this.coursesService.addStudent(id, studentId);
  }

  @Delete(':id/students/:studentId')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Remove student from course' })
  @ApiParam({ name: 'id', description: 'Course ID (MongoDB ObjectId)' })
  @ApiParam({ name: 'studentId', description: 'Student ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Student removed successfully' })
  removeStudent(
    @Param('id') id: string,
    @Param('studentId') studentId: string,
  ) {
    return this.coursesService.removeStudent(id, studentId);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete course (Admin only)' })
  @ApiParam({ name: 'id', description: 'Course ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Course deleted successfully' })
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }
}
