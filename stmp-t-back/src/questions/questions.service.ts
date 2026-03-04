import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { QuestionBank, QuestionDocument } from './schemas/question.schema';
import { ExamCategory, ExamLevel } from '../exams/schemas/exam.schema';

export interface QuestionFilter {
  level?: ExamLevel;
  category?: ExamCategory;
  masterTag?: string;
  mainTag?: string;
  preTag?: string;
  subTag?: string;
  year?: number;
  term?: number;
  units?: number[];
  chapters?: number[];
}

// Map category enum to regex patterns that match actual data values
function categoryRegex(category: string): string {
  switch (category.toLowerCase()) {
    case 'grammar':
      return 'grammar';
    case 'vocabulary':
      return 'voca|vocabulary';
    default:
      return category;
  }
}

// Map exam level filter to match stored question levels
function levelFilter(level: ExamLevel): any {
  switch (level) {
    case ExamLevel.EASY:
      return { $in: ['easy', 'beginner'] };
    case ExamLevel.MEDIUM:
      return { $in: ['medium', 'intermediate'] };
    case ExamLevel.HARD:
      return { $in: ['hard', 'advanced'] };
    default:
      return level;
  }
}

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(QuestionBank.name)
    private questionModel: Model<QuestionDocument>,
  ) {}

  async findAll(): Promise<QuestionDocument[]> {
    return this.questionModel.find().exec();
  }

  async findById(id: string): Promise<QuestionDocument | null> {
    return this.questionModel.findById(id).exec();
  }

  async count(): Promise<number> {
    return this.questionModel.countDocuments().exec();
  }

  async getRandomQuestions(
    count: number,
    filter: QuestionFilter,
  ): Promise<QuestionDocument[]> {
    const query: any = {};

    // Apply level filter
    if (filter.level && filter.level !== ExamLevel.ALL) {
      query.level = levelFilter(filter.level);
    }

    // Apply category filter (grammar or vocabulary based on masterTag/mainTag)
    if (filter.category && filter.category !== ExamCategory.BOTH) {
      //  masterTag contains category info
      query.$or = [
        {
          masterTag: { $regex: categoryRegex(filter.category), $options: 'i' },
        },
      ];
    }

    // Apply year/term/units/chapters filters
    if (filter.year) query.year = filter.year;
    if (filter.term) query.term = filter.term;
    if (filter.units && filter.units.length > 0)
      query.unit = { $in: filter.units };
    if (filter.chapters && filter.chapters.length > 0)
      query.chapter = { $in: filter.chapters };

    // Use MongoDB aggregation with $sample for random selection
    const questions = await this.questionModel.aggregate([
      { $match: query },
      { $sample: { size: count } },
    ]);

    return questions;
  }

  async getQuestionsByCategory(
    category: ExamCategory,
    count: number,
    level?: ExamLevel,
    year?: number,
    term?: number,
    units?: number[],
  ): Promise<QuestionDocument[]> {
    const query: any = {};

    if (level && level !== ExamLevel.ALL) {
      query.level = levelFilter(level);
    }

    if (category !== ExamCategory.BOTH) {
      query.$or = [
        { masterTag: { $regex: categoryRegex(category), $options: 'i' } },
        { mainTag: { $regex: categoryRegex(category), $options: 'i' } },
      ];
    }

    if (year) query.year = year;
    if (term) query.term = term;
    if (units && units.length > 0) query.unit = { $in: units };

    return this.questionModel.aggregate([
      { $match: query },
      { $sample: { size: count } },
    ]);
  }

  async getComprehensiveQuestions(
    count: number,
    level?: ExamLevel,
    year?: number,
    term?: number,
    unit?: number,
  ): Promise<QuestionDocument[]> {
    const query: any = {};

    if (level && level !== ExamLevel.ALL) {
      query.level = levelFilter(level);
    }

    if (year) query.year = year;
    if (term) query.term = term;

    // For comprehensive, we get a mix of grammar and vocabulary
    const halfCount = Math.ceil(count / 2);

    const grammarQuestions = await this.questionModel.aggregate([
      {
        $match: {
          ...query,
          masterTag: { $regex: 'grammar', $options: 'i' },
        },
      },
      { $sample: { size: halfCount } },
    ]);

    const vocabularyQuestions = await this.questionModel.aggregate([
      {
        $match: {
          ...query,
          masterTag: { $regex: 'voca', $options: 'i' },
        },
      },
      { $sample: { size: count - grammarQuestions.length } },
    ]);

    // Combine and shuffle
    const allQuestions = [...grammarQuestions, ...vocabularyQuestions];
    return this.shuffleArray(allQuestions);
  }

  async getNovelQuestions(
    count: number,
    year?: number,
    term?: number,
    chapters?: number[],
  ): Promise<QuestionDocument[]> {
    const query: any = {};
    if (year) query.year = year;

    let targetChapters = chapters;
    if ((!targetChapters || targetChapters.length === 0) && term) {
      query.term = term;
      if (term === 1) {
        targetChapters = [1, 2, 3, 4, 5, 6];
      } else if (term === 2) {
        targetChapters = [7, 8, 9, 10, 11, 12];
      }
    } else if (term) {
      query.term = term;
    }

    if (targetChapters && targetChapters.length > 0) {
      query.chapter = { $in: targetChapters };
    } else {
      query.$or = [
        { masterTag: { $regex: 'novel', $options: 'i' } },
        { chapter: { $exists: true, $ne: null } },
      ];
    }

    return this.questionModel.aggregate([
      { $match: query },
      { $sample: { size: count } },
    ]);
  }

  async getDistinctTags(): Promise<{
    masterTags: string[];
    mainTags: string[];
  }> {
    const masterTags = await this.questionModel.distinct('masterTag');
    const mainTags = await this.questionModel.distinct('mainTag');

    return {
      masterTags: masterTags.filter((t) => t),
      mainTags: mainTags.filter((t) => t),
    };
  }

  async getStatsByCategory(year?: number, term?: number): Promise<any> {
    const matchStage: any = {};
    if (year) matchStage.year = year;
    if (term) matchStage.term = term;

    const pipeline: any[] = [];

    // Only add $match if we have filters
    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push(
      {
        $group: {
          _id: {
            masterTag: '$masterTag',
            level: '$level',
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.masterTag',
          levels: {
            $push: {
              level: '$_id.level',
              count: '$count',
            },
          },
          total: { $sum: '$count' },
        },
      },
    );

    return this.questionModel.aggregate(pipeline);
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}
