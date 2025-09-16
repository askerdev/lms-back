import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lesson } from '../lessons/lesson.entity';
import { Course } from './course.entity';
import { JwtStrategy } from 'src/common/auth';
import { Teacher } from '../users/teacher.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Course, Lesson, Teacher])],
  controllers: [CoursesController],
  providers: [CoursesService, JwtStrategy],
})
export class CoursesModule {}
