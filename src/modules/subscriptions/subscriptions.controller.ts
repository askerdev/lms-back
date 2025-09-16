import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ErrorOutDto, SuccessOutDto, THttpOut } from '../../common/types';
import { JwtGuard } from '../../common/auth';
import { ReqUser, Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { User } from '../users/user.entity';
import {
  FiltersDto,
  FiltersLessonsOutDto,
  FiltersOutDto,
} from '../courses/dto/filters.dto';
import { SwitchCuratorDto } from './dto/switch-curator.dto';

@ApiTags('Subscriptions')
@ApiBearerAuth()
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @ApiBearerAuth()
  @Post('/subscribe/:courseId/:curatorId')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  async subscribe(
    @ReqUser() user: User,
    @Param('courseId') courseId: string,
    @Param('curatorId') curatorId: string,
  ) {
    try {
      return new SuccessOutDto(
        await this.subscriptionsService.subscribe(user, courseId, curatorId),
      );
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiResponse({ type: FiltersOutDto })
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  @Post('/list')
  async getStudentList(
    @ReqUser() user: User,
    @Body() filter: FiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.subscriptionsService.getStudentList(user, filter);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiResponse({ type: FiltersLessonsOutDto })
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  @Post('/courses/:courseId/lessons/list')
  async getStudentLessonsList(
    @ReqUser() user: User,
    @Param('courseId') courseId: string,
    @Body() filter: FiltersDto,
  ): THttpOut<FiltersLessonsOutDto> {
    try {
      const data = await this.subscriptionsService.getStudentLessonsList(
        user,
        courseId,
        filter,
      );
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiBody({ type: SwitchCuratorDto })
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  @Post('/curators/switch')
  async switchCurator(@Body() body: SwitchCuratorDto) {
    try {
      const data = await this.subscriptionsService.switchCurator(body);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiResponse({ type: FiltersOutDto })
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.curator)
  @Post('/curator/list')
  async getCuratorList(
    @ReqUser() user: User,
    @Body() filter: FiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.subscriptionsService.getCuratorList(user, filter);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  @Get('/list/:studentId')
  async getSubscriptions(@Param('studentId') studentId: string) {
    try {
      const data = await this.subscriptionsService.getStudentSubscriptions(
        studentId,
      );
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  @Post('/block/:subscriptionId')
  async blockSubscription(@Param('subscriptionId') subscriptionId: string) {
    try {
      const data = await this.subscriptionsService.block(subscriptionId);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  @Post('/unblock/:subscriptionId')
  async unblockSubscription(@Param('subscriptionId') subscriptionId: string) {
    try {
      const data = await this.subscriptionsService.unblock(subscriptionId);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
