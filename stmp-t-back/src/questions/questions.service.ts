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
    if (filter.year) query.grade = filter.year;
    if (filter.term) query.term = filter.term;
    if (filter.units && filter.units.length > 0) {
      const unitWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
      const unitPatterns = filter.units.filter(u => unitWords[u]).map(u => `unit ${unitWords[u]}`).join('|');
      
      const unitCondition = {
        $or: [
          { unit: { $in: filter.units } },
          { mainTag: { $regex: `^(${unitPatterns})$`, $options: 'i' } }
        ]
      };
      
      if (query.$or) {
        query.$and = [ { $or: query.$or }, unitCondition ];
        delete query.$or;
      } else {
        query.$or = unitCondition.$or;
      }
    }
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

    if (year) query.grade = year;
    if (term) query.term = term;
    if (units && units.length > 0) {
      const unitWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
      const unitPatterns = units.filter(u => unitWords[u]).map(u => `unit ${unitWords[u]}`).join('|');
      
      const unitCondition = {
        $or: [
          { unit: { $in: units } },
          { mainTag: { $regex: `^(${unitPatterns})$`, $options: 'i' } }
        ]
      };
      
      if (query.$or) {
        query.$and = [ { $or: query.$or }, unitCondition ];
        delete query.$or;
      } else {
        query.$or = unitCondition.$or;
      }
    }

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

    if (year) query.grade = year;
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
    const query: any = {
      masterTag: { $regex: 'novel', $options: 'i' }
    };
    if (year) query.grade = year;
    if (term) query.term = term;

    if (chapters && chapters.length > 0) {
      const chapterWords = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
      const subTags = chapters.map(c => `Chapter ${chapterWords[c]}`);
      
      query.$or = [
        { chapter: { $in: chapters } },
        { subTag: { $in: subTags } },
        // Fallback for missing tags just in case
        { $and: [
          { subTag: { $exists: false } },
          { chapter: { $exists: false } }
        ]}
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
    if (year) matchStage.grade = year;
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
