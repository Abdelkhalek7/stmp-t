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
  ) {}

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

    // Fingerprint / Device Binding check
    if (user.role === UserRole.STUDENT) {
      const globalSettings = await this.settingsService.getGlobalSettings();
      if (globalSettings.requireDeviceBinding) {
        
        // 1. Explicitly reject missing fingerprints (bypassing ad-blockers)
        if (!loginDto.deviceId) {
          throw new UnauthorizedException(
            'Hardware device fingerprint is missing. Please disable anti-tracking extensions to log in.',
          );
        }

        if (!user.deviceId) {
          // 2. Strict 1-to-1 Validation: Check if ANY other active student is already bound to this device!
          const existingDeviceUser = await this.usersService.findByDeviceId(loginDto.deviceId);
          
          if (existingDeviceUser && existingDeviceUser._id.toString() !== user._id.toString()) {
            throw new UnauthorizedException(
              'This physical device is already securely bound to another student account!',
            );
          }

          // 3. First time login with setting enabled: lock device securely
          await this.usersService.update(user._id.toString(), {
            deviceId: loginDto.deviceId,
          });
        } else if (user.deviceId !== loginDto.deviceId) {
          // 4. Device mismatch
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
