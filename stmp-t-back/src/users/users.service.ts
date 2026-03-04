import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ExamResult,
  ExamResultDocument,
} from '../exam-results/schemas/exam-result.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(ExamResult.name)
    private examResultModel: Model<ExamResultDocument>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email,
    });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });
    return user.save();
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel
      .find()
      .select('-password')
      .populate('teacher', 'name email')
      .exec();
  }

  async findOne(id: string): Promise<UserDocument> {
    const user = await this.userModel
      .findById(id)
      .select('-password')
      .populate('teacher', 'name email')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  /** Find all students assigned to a specific teacher, with avg score */
  async findStudentsByTeacher(
    teacherId: string,
    year?: number,
    term?: number,
  ): Promise<any[]> {
    const query: any = { teacher: teacherId, role: UserRole.STUDENT };
    if (year !== undefined) query.year = year;
    if (term !== undefined) query.term = term;

    const students = await this.userModel
      .find(query)
      .select('-password')
      .lean()
      .exec();

    if (students.length === 0) return [];
    console.log(
      '🚀 ~ UsersService ~ findStudentsByTeacher ~ students:',
      students,
    );

    // Batch-compute avg scores for all students in one aggregation
    const stats = await this.examResultModel.aggregate([
      {
        $match: {
          student: {
            $in: students.map((s) => String(s._id)),
          },
          isSubmitted: true,
          totalPoints: { $gt: 0 },
        },
      },
      {
        $project: {
          student: 1,
          pct: {
            $multiply: [{ $divide: ['$score', '$totalPoints'] }, 100],
          },
        },
      },
      {
        $group: {
          _id: '$student',
          avgScore: { $avg: '$pct' },
          examCount: { $sum: 1 },
        },
      },
    ]);
    console.log('🚀 ~ UsersService ~ findStudentsByTeacher ~ stats:', stats);

    const statsMap = new Map<string, { avgScore: number; examCount: number }>();
    for (const s of stats) {
      statsMap.set(s._id.toString(), {
        avgScore: Math.round((s.avgScore ?? 0) * 10) / 10,
        examCount: s.examCount,
      });
    }
    console.log(
      '🚀 ~ UsersService ~ findStudentsByTeacher ~ statsMap:',
      statsMap,
    );

    return students.map((student) => {
      const stat = statsMap.get(String(student._id));
      return {
        ...student,
        avgScore: stat?.avgScore ?? 0,
        examCount: stat?.examCount ?? 0,
      };
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserDocument> {
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const user = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .select('-password')
      .populate('teacher', 'name email')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async remove(id: string): Promise<void> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('User not found');
    }
  }
}
