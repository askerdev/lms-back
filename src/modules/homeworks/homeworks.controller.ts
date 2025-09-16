import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { HomeworksService } from './homeworks.service';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from '../../common/auth';
import { ReqUser, Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { User } from '../users/user.entity';
import { ErrorOutDto, SuccessOutDto, THttpOut } from '../../common/types';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';

@ApiTags('Homeworks')
@ApiBearerAuth()
@Controller('homeworks')
export class HomeworksController {
  constructor(private readonly homeworksService: HomeworksService) {}

  @Post('create')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  async create(@ReqUser() user: User, @Body() payload: CreateHomeworkDto) {
    try {
      const data = await this.homeworksService.create(user, payload);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Post('list')
  @UseGuards(JwtGuard)
  async findAll(
    @ReqUser() user: User,
    @Body() body: FiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.homeworksService.findAllByLessonId(user, body);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Get('/by-lesson/:lessonId')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  async findByLessonId(
    @ReqUser() user: User,
    @Param('lessonId') lessonId: string,
  ) {
    try {
      const data = await this.homeworksService.findByLessonId(user, lessonId);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Get(':id')
  @UseGuards(JwtGuard)
  async findOne(@Param('id') id: string) {
    try {
      const data = await this.homeworksService.findOne(id);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student, AllRoles.curator)
  async update(
    @ReqUser() user: User,
    @Param('id') id: string,
    @Body() updateHomeworkDto: UpdateHomeworkDto,
  ) {
    try {
      const data = await this.homeworksService.update(
        user,
        id,
        updateHomeworkDto,
      );
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async remove(@Param('id') id: string) {
    try {
      const data = await this.homeworksService.remove(id);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
