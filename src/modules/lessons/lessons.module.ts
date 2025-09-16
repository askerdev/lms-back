import { Module } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';
import { Homework } from '../homeworks/homework.entity';
import { Lesson } from './lesson.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Lesson, Homework])],
  controllers: [LessonsController],
  providers: [LessonsService],
})
export class LessonsModule {}
