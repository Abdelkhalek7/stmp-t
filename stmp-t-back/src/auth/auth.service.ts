import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { SettingsService } from '../settings/settings.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private settingsService: SettingsService,
  ) {}

  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create({
      ...registerDto,
      role: UserRole.STUDENT,
    });

    const payload = { sub: user._id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Fingerprint / Device Binding check
    if (user.role === UserRole.STUDENT) {
      const globalSettings = await this.settingsService.getGlobalSettings();
      if (globalSettings.requireDeviceBinding) {
        if (!user.deviceId && loginDto.deviceId) {
          // First time login with setting enabled: lock device securely
          await this.usersService.update(user._id.toString(), {
            deviceId: loginDto.deviceId,
          });
        } else if (user.deviceId && loginDto.deviceId !== user.deviceId) {
          // Device mismatch
          throw new UnauthorizedException(
            'This account is permanently securely locked to another device. You cannot sign in from a new device.',
          );
        }
      }
    }

    const payload = { sub: user._id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async validateUser(userId: string) {
    return this.usersService.findOne(userId);
  }
}
