import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as XLSX from 'xlsx';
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
  ) { }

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
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findByDeviceId(deviceId: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ deviceId, role: UserRole.STUDENT }).exec();
  }

  /** Return assigned workspaces for a teacher */
  async getTeacherWorkspaces(
    teacherId: string,
  ): Promise<{ year: number; term: number }[]> {
    const teacher = await this.userModel
      .findById(teacherId)
      .select('workspaces')
      .lean()
      .exec();
    if (!teacher) return [];
    return (teacher as any).workspaces ?? [];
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

    const stats = await this.examResultModel.aggregate([
      {
        $match: {
          student: { $in: students.map((s) => String(s._id)) },
          isSubmitted: true,
          totalPoints: { $gt: 0 },
        },
      },
      {
        $project: {
          student: 1,
          pct: { $multiply: [{ $divide: ['$score', '$totalPoints'] }, 100] },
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

    const statsMap = new Map<string, { avgScore: number; examCount: number }>();
    for (const s of stats) {
      statsMap.set(s._id.toString(), {
        avgScore: Math.round((s.avgScore ?? 0) * 10) / 10,
        examCount: s.examCount,
      });
    }

    return students.map((student) => {
      const stat = statsMap.get(String(student._id));
      return {
        ...student,
        avgScore: stat?.avgScore ?? 0,
        examCount: stat?.examCount ?? 0,
      };
    });
  }

  /** Bulk import students from an xlsx file buffer */
  async importStudents(buffer: Buffer): Promise<{
    created: number;
    failed: { row: number; email: string; reason: string }[];
  }> {
    const wb = XLSX.read(buffer, { type: 'buffer' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    let created = 0;
    const failed: { row: number; email: string; reason: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const rowNum = i + 2;

      // Normalize row keys
      const normalizedRow: any = {};
      for (const key of Object.keys(r)) {
        normalizedRow[key.trim().toLowerCase()] = r[key];
      }

      const email = String(normalizedRow['email'] || '').trim().toLowerCase();
      const name = String(normalizedRow['name'] || '').trim();
      const password = String(normalizedRow['password'] || '').trim();

      const roleStr = String(normalizedRow['role'] || 'student').trim().toLowerCase();
      const role = (['student', 'teacher', 'admin'].includes(roleStr) ? roleStr : 'student') as UserRole;

      const teacherEmail = String(
        normalizedRow['teacher email'] || normalizedRow['assign to teacher'] || normalizedRow['teacheremail'] || ''
      ).trim().toLowerCase();

      const year = parseInt(String(normalizedRow['year'] || '1').trim(), 10);
      const term = parseInt(String(normalizedRow['term'] || '1').trim(), 10);

      if (!email || !name || !password) {
        failed.push({ row: rowNum, email, reason: 'Missing name, email, or password' });
        continue;
      }

      let teacherId: string | undefined;
      if (teacherEmail) {
        const teacher = await this.userModel
          .findOne({ email: teacherEmail, role: UserRole.TEACHER })
          .lean()
          .exec();
        if (!teacher) {
          failed.push({
            row: rowNum,
            email,
            reason: `Teacher not found: ${teacherEmail}`,
          });
          continue;
        }
        teacherId = String(teacher._id);
      }

      try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await this.userModel.create({
          name,
          email,
          password: hashedPassword,
          role,
          teacher: teacherId,
          year: isNaN(year) ? 1 : year,
          term: isNaN(term) ? 1 : term,
        });
        created++;
      } catch (err: any) {
        failed.push({
          row: rowNum,
          email,
          reason: err?.message || 'Unknown error',
        });
      }
    }

    return { created, failed };
  }

  /** Get top students across the whole system */
  async getTopStudents(limit: number = 5): Promise<any[]> {
    const topStudents = await this.examResultModel.aggregate([
      {
        $match: {
          isSubmitted: true,
          totalPoints: { $gt: 0 },
        },
      },
      {
        $project: {
          student: 1,
          pct: { $multiply: [{ $divide: ['$score', '$totalPoints'] }, 100] },
        },
      },
      {
        $group: {
          _id: '$student',
          avgScore: { $avg: '$pct' },
          examCount: { $sum: 1 },
        },
      },
      {
        $sort: { avgScore: -1 },
      },
      {
        $limit: limit * 2, // overfetch slightly to account for non-students or deleted users
      },
    ]);

    await this.userModel.populate(topStudents, { path: '_id', select: 'name email role' });

    return topStudents
      .filter((ts) => ts._id && ts._id.role === UserRole.STUDENT)
      .map((ts) => ({
        _id: String(ts._id._id),
        name: ts._id.name,
        email: ts._id.email,
        avgScore: Math.round((ts.avgScore || 0) * 10) / 10,
        examCount: ts.examCount,
      }))
      .slice(0, limit);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserDocument> {
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    const user = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .select('-password')
      .populate('teacher', 'name email')
      .exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async remove(id: string): Promise<void> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('User not found');
  }
}
