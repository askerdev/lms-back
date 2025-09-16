import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { Subscriptions } from './subscriptions.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from '../courses/course.entity';
import { Lesson } from '../lessons/lesson.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Subscriptions, Course, Lesson])],
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
})
export class SubscriptionsModule {}
