import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { QuestionsService } from './questions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

@ApiTags('Questions')
@ApiBearerAuth('JWT-auth')
@Controller('questions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get all questions from question bank' })
  @ApiResponse({ status: 200, description: 'List of all questions' })
  findAll() {
    return this.questionsService.findAll();
  }

  @Get('count')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get total question count' })
  @ApiResponse({
    status: 200,
    description: 'Total question count',
    schema: { properties: { count: { type: 'number' } } },
  })
  count() {
    return this.questionsService.count();
  }

  @Get('tags')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get distinct tags',
    description:
      'Returns all unique masterTags and mainTags in the question bank',
  })
  @ApiResponse({
    status: 200,
    description: 'Distinct tags',
    schema: {
      properties: {
        masterTags: { type: 'array', items: { type: 'string' } },
        mainTags: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  getTags() {
    return this.questionsService.getDistinctTags();
  }

  @Get('stats')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get statistics by category',
    description:
      'Returns question counts grouped by level, masterTag, and mainTag',
  })
  @ApiResponse({ status: 200, description: 'Question statistics by category' })
  getStats() {
    return this.questionsService.getStatsByCategory();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get question by ID' })
  @ApiParam({ name: 'id', description: 'Question ID (MongoDB ObjectId)' })
  @ApiResponse({ status: 200, description: 'Question found' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  findOne(@Param('id') id: string) {
    return this.questionsService.findById(id);
  }
}
