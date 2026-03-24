import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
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
  ) { }

  async register(registerDto: RegisterDto) {
    const globalSettings = await this.settingsService.getGlobalSettings();

    // 1. Strict Device Binding for Students at Registration
    if (globalSettings.requireDeviceBinding) {
      if (!registerDto.deviceId) {
        throw new UnauthorizedException(
          'Hardware device fingerprint is missing. Registration is blocked on this device.',
        );
      }

      // Check if this device is already bound to another student
      const existingDeviceUser = await this.usersService.findByDeviceId(registerDto.deviceId);
      if (existingDeviceUser) {
        throw new ConflictException(
          'This physical device is already bound to another student account. You cannot create multiple accounts on the same device.',
        );
      }
    }

    const user = await this.usersService.create({
      ...registerDto,
      role: UserRole.STUDENT,
      deviceId: registerDto.deviceId, // Bind it immediately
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
