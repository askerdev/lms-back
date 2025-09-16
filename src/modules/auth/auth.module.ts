import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import {
  JwtStrategy,
  JwtRefreshStrategy,
  LocalStrategy,
} from '../../common/auth';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { Teacher } from '../users/teacher.entity';
import { Student } from '../users/student.entity';
import { Curator } from '../users/curator.entity';
import { Homework } from '../homeworks/homework.entity';
import { Course } from '../courses/course.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Teacher,
      Student,
      Curator,
      Homework,
      Course,
    ]),
    JwtModule,
    PassportModule,
  ],
  controllers: [AuthController],
  providers: [
    LocalStrategy,
    JwtStrategy,
    JwtRefreshStrategy,
    AuthService,
    UsersService,
  ],
})
export class AuthModule {}
