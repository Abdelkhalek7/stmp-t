import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('global')
  @Roles(UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT)
  getGlobalSettings() {
    return this.settingsService.getGlobalSettings();
  }

  @Patch('global')
  @Roles(UserRole.ADMIN)
  updateGlobalSettings(@Body() updateDto: UpdateSettingDto) {
    return this.settingsService.updateGlobalSettings(updateDto);
  }
}
