import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { EnvConfig, TypeormConfig } from './common/configs';
import { ValidationPipe } from './common/pipes';
import { SharedModule } from './modules/shared/shared.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CoursesModule } from './modules/courses/courses.module';
import { LessonsModule } from './modules/lessons/lessons.module';
import { HomeworksModule } from './modules/homeworks/homeworks.module';
import { MediaModule } from './modules/media/media.module';
import { SubjectsModule } from './modules/subjects/subjects.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { NotesModule } from './modules/notes/notes.module';
import { ChatModule } from './modules/chat/chat.module';
import { NotificationsModule } from './modules/notifications/notifications.module';

@Module({
  imports: [
    MulterModule.register({
      dest: './files',
    }),
    ConfigModule.forRoot(EnvConfig),
    TypeOrmModule.forRootAsync(TypeormConfig),
    SharedModule,
    AuthModule,
    SubjectsModule,
    UsersModule,
    CoursesModule,
    LessonsModule,
    HomeworksModule,
    PaymentsModule,
    MediaModule,
    SubscriptionsModule,
    TasksModule,
    NotesModule,
    ChatModule,
    NotificationsModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
  ],
})
export class AppModule {}
