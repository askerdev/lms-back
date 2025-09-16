import { Module } from '@nestjs/common';

import { ChatController } from './chat.controller';
import { JwtStrategy } from '../../common/auth';
import { ChatGateway } from './chat.gateway';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Chat } from './chat.entity';
import { Room } from './room.entity';
import { Student } from '../users/student.entity';
import { Curator } from '../users/curator.entity';
import { ChatService } from './chat.service';
import { Notifications } from './notifications.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, Chat, Notifications, Curator, Student]),
    JwtModule,
  ],
  controllers: [ChatController],
  providers: [JwtStrategy, ChatGateway, ChatService],
})
export class ChatModule {}
