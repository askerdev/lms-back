import { JwtService } from '@nestjs/jwt';
import { TAdminConfigs, TAuthConfigs } from '../../common/types';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ConfigService } from '@nestjs/config';
import { CacheService } from '../shared/cacheService';
import { User } from '../users/user.entity';
import { AllRoles } from '../../common/enums';
import { JwtDto } from './dto';

@Injectable()
export class AuthService {
  private readonly authConfigs: TAuthConfigs;
  private readonly adminConfigs: TAdminConfigs;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly cacheService: CacheService,
  ) {
    this.authConfigs = this.configService.get('auth');
    this.adminConfigs = this.configService.get('admin');
    this.createAdmin();
  }

  async generateTokens(user: User, isRemembered = true): Promise<JwtDto> {
    const plainUser = JSON.parse(JSON.stringify(user));

    const accessToken: string = this.jwtService.sign(plainUser, {
      secret: this.authConfigs.jwtSecret,
      expiresIn: this.authConfigs.jwtTtl,
    });

    let refreshToken: string;

    if (isRemembered === true) {
      refreshToken = this.jwtService.sign(plainUser, {
        secret: this.authConfigs.jwtRefreshSecret,
        expiresIn: this.authConfigs.jwtRefreshTtl,
      });
    }

    await this.cacheService.setUserProfile(user);

    return { accessToken, refreshToken };
  }

  async removeTokens(user: User) {
    await this.cacheService.delete(user.id);
  }

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { email, blocked: false },
      relations: ['teacher', 'teacher.subject', 'student', 'curator'],
    });

    if (!user) {
      return null;
    }

    const isMatch = password === user.password;

    if (!isMatch) {
      return null;
    }

    return user;
  }

  async createAdmin(): Promise<void> {
    const newUser: User = {
      name: 'Администратор',
      role: AllRoles.admin,
      email: this.adminConfigs.email,
      password: this.adminConfigs.password,
      phone: '-',
      blocked: false,
    };

    await this.userRepository
      .createQueryBuilder()
      .insert()
      .values(newUser)
      .orIgnore()
      .execute();
  }
}
