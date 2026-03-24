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
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from './schemas/user.schema';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new user (Admin only)' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get all users (Admin/Teacher)' })
  @ApiResponse({ status: 200, description: 'List of all users' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get('my-students')
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get students assigned to the current teacher',
    description:
      'Returns only students whose teacher field matches the current user.',
  })
  @ApiResponse({ status: 200, description: 'List of assigned students' })
  getMyStudents(
    @CurrentUser() user: any,
    @Query('year') year?: string,
    @Query('term') term?: string,
  ) {
    return this.usersService.findStudentsByTeacher(
      user.userId,
      year ? parseInt(year, 10) : undefined,
      term ? parseInt(term, 10) : undefined,
    );
  }

  @Get('my-workspaces')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Get assigned workspaces for the current teacher' })
  @ApiResponse({ status: 200, description: 'Array of {year, term} objects' })
  async getMyWorkspaces(@CurrentUser() user: any) {
    return this.usersService.getTeacherWorkspaces(user.userId);
  }

  @Post('import-students')
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Bulk import students from an xlsx file (Admin only)' })
  @ApiResponse({ status: 201, description: 'Import results' })
  importStudents(@UploadedFile() file: Express.Multer.File) {
    return this.usersService.importStudents(file.buffer);
  }

  @Get('top-students')
  @ApiOperation({ summary: 'Get top 3 students across all exams' })
  @ApiResponse({ status: 200, description: 'List of top students' })
  getTopStudents() {
    return this.usersService.getTopStudents(3);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({ name: 'id', description: 'User ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'User found' })
  @ApiResponse({ status: 404, description: 'User not found' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update user (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete user (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
