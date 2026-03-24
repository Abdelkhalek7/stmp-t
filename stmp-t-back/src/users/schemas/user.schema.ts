import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher',
  ADMIN = 'admin',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.STUDENT })
  role: UserRole;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  teacher: Types.ObjectId;

  @Prop()
  year: number;

  @Prop()
  term: number;

  @Prop({ type: [{ year: Number, term: Number }], default: [] })
  workspaces: { year: number; term: number }[];

  @Prop()
  deviceId?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
