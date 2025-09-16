import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskService } from './tasks.service';
import { ScheduleModule } from '@nestjs/schedule';
import { Lesson } from '../lessons/lesson.entity';
import { Homework } from '../homeworks/homework.entity';
import { Course } from '../courses/course.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lesson, Homework, Course]),
    ScheduleModule.forRoot(),
  ],
  controllers: [],
  providers: [TaskService],
})
export class TasksModule {}
