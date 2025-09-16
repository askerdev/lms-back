import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';

import { ApiTags } from '@nestjs/swagger';
import { JwtGuard } from '../../common/auth';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { ErrorOutDto, SuccessOutDto, THttpOut } from '../../common/types';
import { ChatService } from './chat.service';
import { ReqUser, Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { User } from '../users/user.entity';

@ApiTags('Chat')
@Controller('/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('/list/:roomName')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student, AllRoles.curator)
  async getChatByRoom(
    @Param('roomName') roomName: string,
    @Body() body: FiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.chatService.getChatList(roomName, body);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Get('/notifications')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student, AllRoles.curator)
  async getNotifications(@ReqUser() user: User): THttpOut {
    try {
      const data = await this.chatService.getNotifications(
        user.student?.id ?? user.curator?.id,
      );

      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Get('/notifications/read/:room')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student, AllRoles.curator)
  async readNotifications(
    @ReqUser() user: User,
    @Param('room') room: string,
  ): THttpOut {
    try {
      const data = await this.chatService.readNotification(
        user.curator.id ?? user.student.id,
        room,
      );
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
