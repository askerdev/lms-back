import { Module } from '@nestjs/common';
import { HomeworksService } from './homeworks.service';
import { HomeworksController } from './homeworks.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lesson } from '../lessons/lesson.entity';
import { Homework } from './homework.entity';
import { Student } from '../users/student.entity';
import { Curator } from '../users/curator.entity';
import { Subscriptions } from '../subscriptions/subscriptions.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Lesson,
      Homework,
      Student,
      Curator,
      Subscriptions,
    ]),
  ],
  controllers: [HomeworksController],
  providers: [HomeworksService],
})
export class HomeworksModule {}
