import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Setting, SettingDocument } from './schemas/setting.schema';
import { UpdateSettingDto } from './dto/update-setting.dto';

@Injectable()
export class SettingsService implements OnModuleInit {
  constructor(
    @InjectModel(Setting.name) private settingModel: Model<SettingDocument>,
  ) {}

  async onModuleInit() {
    // Ensure the global settings document exists
    const settings = await this.settingModel.findOne({ key: 'global' }).exec();
    if (!settings) {
      const newSettings = new this.settingModel({ key: 'global', requireDeviceBinding: false });
      await newSettings.save();
    }
  }

  async getGlobalSettings(): Promise<SettingDocument> {
    let settings = await this.settingModel.findOne({ key: 'global' }).exec();
    if (!settings) {
      settings = new this.settingModel({ key: 'global', requireDeviceBinding: false });
      await settings.save();
    }
    return settings;
  }

  async updateGlobalSettings(updateDto: UpdateSettingDto): Promise<SettingDocument> {
    const settings = await this.settingModel
      .findOneAndUpdate({ key: 'global' }, updateDto, { new: true, upsert: true })
      .exec();
    return settings;
  }
}
