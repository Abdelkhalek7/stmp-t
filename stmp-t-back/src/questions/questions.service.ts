import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  QuestionBank,
  QuestionDocument,
  QuestionLevel,
} from './schemas/question.schema';
import { ExamCategory, ExamLevel } from '../exams/schemas/exam.schema';

export interface QuestionFilter {
  level?: ExamLevel;
  category?: ExamCategory;
  masterTag?: string;
  mainTag?: string;
  year?: number;
  term?: number;
  unit?: number;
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
      query.level = filter.level;
    }

    // Apply category filter (grammar or vocabulary based on masterTag/mainTag)
    if (filter.category && filter.category !== ExamCategory.BOTH) {
      //  masterTag contains category info
      query.$or = [{ masterTag: { $regex: filter.category, $options: 'i' } }];
    }

    // Apply year/term/unit filters
    if (filter.year) query.year = filter.year;
    if (filter.term) query.term = filter.term;
    if (filter.unit) query.unit = filter.unit;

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
    unit?: number,
  ): Promise<QuestionDocument[]> {
    const query: any = {};

    if (level && level !== ExamLevel.ALL) {
      query.level = level;
    }

    if (category !== ExamCategory.BOTH) {
      query.$or = [
        { masterTag: { $regex: category, $options: 'i' } },
        { mainTag: { $regex: category, $options: 'i' } },
      ];
    }

    if (year) query.year = year;
    if (term) query.term = term;
    if (unit) query.unit = unit;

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
      query.level = level;
    }

    if (year) query.year = year;
    if (term) query.term = term;
    if (unit) query.unit = unit;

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
          masterTag: { $regex: 'vocabulary', $options: 'i' },
        },
      },
      { $sample: { size: count - grammarQuestions.length } },
    ]);

    // Combine and shuffle
    const allQuestions = [...grammarQuestions, ...vocabularyQuestions];
    return this.shuffleArray(allQuestions);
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

  async getStatsByCategory(): Promise<any> {
    return this.questionModel.aggregate([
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
    ]);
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
