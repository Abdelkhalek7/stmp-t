import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SettingDocument = Setting & Document;

@Schema({ timestamps: true })
export class Setting {
  @Prop({ required: true, unique: true, default: 'global' })
  key: string;

  @Prop({ default: false })
  requireDeviceBinding: boolean;

  @Prop({ default: false })
  requireAntiCheat: boolean;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);
