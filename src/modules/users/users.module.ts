import { Module } from '@nestjs/common';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtStrategy } from '../../common/auth';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Teacher } from './teacher.entity';
import { Student } from './student.entity';
import { Course } from '../courses/course.entity';
import { Curator } from './curator.entity';
import { Homework } from '../homeworks/homework.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Teacher,
      Student,
      User,
      Course,
      Curator,
      Homework,
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService, JwtStrategy],
  exports: [UsersService],
})
export class UsersModule {}
