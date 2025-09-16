import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ErrorOutDto, SuccessOutDto } from '../../common/types';
import { CreateNotificationDto } from './dto/create-notification.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  @Post('email')
  async create(@Body() payload: CreateNotificationDto) {
    try {
      return new SuccessOutDto(payload);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
