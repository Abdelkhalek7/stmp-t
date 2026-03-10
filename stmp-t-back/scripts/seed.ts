import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../src/users/schemas/user.schema';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/stmp-t';

async function seed() {
  try {
    console.log('Connecting to MongoDB...', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected.');

    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true, lowercase: true },
      password: { type: String, required: true },
      role: { type: String, enum: Object.values(UserRole), default: UserRole.STUDENT },
      isActive: { type: Boolean, default: true },
      teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      year: Number,
      term: Number,
    }, { timestamps: true });

    const User = mongoose.models.User || mongoose.model('User', userSchema);

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Admin
    const adminData = {
      name: 'Admin User',
      email: 'admin@stmp.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      isActive: true,
    };
    let admin = await User.findOne({ email: adminData.email });
    if (!admin) {
      admin = await User.create(adminData);
      console.log('Created Admin User:', admin.email);
    } else {
      console.log('Admin User already exists.');
    }

    // 2. Create Teacher
    const teacherData = {
      name: 'Teacher User',
      email: 'teacher@stmp.com',
      password: hashedPassword,
      role: UserRole.TEACHER,
      isActive: true,
    };
    let teacher = await User.findOne({ email: teacherData.email });
    if (!teacher) {
      teacher = await User.create(teacherData);
      console.log('Created Teacher User:', teacher.email);
    } else {
      console.log('Teacher User already exists.');
    }

    // 3. Create Student
    const studentData = {
      name: 'Student User',
      email: 'student@stmp.com',
      password: hashedPassword,
      role: UserRole.STUDENT,
      isActive: true,
      teacher: teacher._id,
      year: 1,
      term: 1,
    };
    let student = await User.findOne({ email: studentData.email });
    if (!student) {
      student = await User.create(studentData);
      console.log('Created Student User:', student.email);
    } else {
      console.log('Student User already exists.');
    }

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seed();
