import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course, CourseDocument } from './schemas/course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<CourseDocument> {
    const course = new this.courseModel(createCourseDto);
    return course.save();
  }

  async findAll(): Promise<CourseDocument[]> {
    return this.courseModel
      .find()
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .exec();
  }

  async findOne(id: string): Promise<CourseDocument> {
    const course = await this.courseModel
      .findById(id)
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  async findByTeacher(teacherId: string): Promise<CourseDocument[]> {
    return this.courseModel
      .find({ teacher: teacherId })
      .populate('students', 'name email')
      .exec();
  }

  async findByStudent(studentId: string): Promise<CourseDocument[]> {
    return this.courseModel
      .find({ students: studentId })
      .populate('teacher', 'name email')
      .exec();
  }

  async update(
    id: string,
    updateCourseDto: UpdateCourseDto,
  ): Promise<CourseDocument> {
    const course = await this.courseModel
      .findByIdAndUpdate(id, updateCourseDto, { new: true })
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  async addStudent(
    courseId: string,
    studentId: string,
  ): Promise<CourseDocument> {
    const course = await this.courseModel
      .findByIdAndUpdate(
        courseId,
        { $addToSet: { students: studentId } },
        { new: true },
      )
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  async removeStudent(
    courseId: string,
    studentId: string,
  ): Promise<CourseDocument> {
    const course = await this.courseModel
      .findByIdAndUpdate(
        courseId,
        { $pull: { students: studentId } },
        { new: true },
      )
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .exec();
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  async remove(id: string): Promise<void> {
    const result = await this.courseModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Course not found');
    }
  }
}
