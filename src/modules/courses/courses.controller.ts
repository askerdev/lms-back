import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from 'src/common/auth';
import { ReqUser, Roles } from 'src/common/decorators';
import { AllRoles } from 'src/common/enums';
import { ErrorOutDto, SuccessOutDto, THttpOut } from 'src/common/types';
import { Course } from './course.entity';
import { CoursesService } from './courses.service';
import { CourseCreateDto, CourseUpdateDto } from './dto/course.dto';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { User } from '../users/user.entity';
import { Schedule } from '../../common/helpers/generateSchedule';

@ApiTags('Courses')
@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @ApiResponse({ type: Course })
  @Post('/create')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async create(
    @ReqUser() user: User,
    @Body() createCourseDto: CourseCreateDto,
  ): THttpOut<Course> {
    try {
      const data = await this.coursesService.create(user, createCourseDto);

      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiResponse({ type: FiltersOutDto })
  @Post('/list')
  async findAll(@Body() filter: FiltersDto): THttpOut<FiltersOutDto> {
    try {
      const data = await this.coursesService.findAll(filter);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  // @ApiResponse({ type: FiltersOutDto })
  // @ApiBearerAuth()
  // @UseGuards(JwtGuard)
  // @Roles(AllRoles.curator)
  // @Post('/curator/list')
  // async findCuratorCourses(
  //   @ReqUser() user: User,
  //   @Body() filter: FiltersDto,
  // ): THttpOut<FiltersOutDto> {
  //   try {
  //     const data = await this.coursesService.findCuratorCourses(user, filter);
  //     return new SuccessOutDto(data);
  //   } catch (e) {
  //     return new ErrorOutDto(e);
  //   }
  // }

  @ApiResponse({ type: FiltersOutDto })
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.teacher)
  @Post('/teacher/list')
  async findTeacherCourses(
    @ReqUser() user: User,
    @Body() filter: FiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.coursesService.findTeacherCourses(user, filter);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Get('/copy/:id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async copyCourse(
    @ReqUser() user: User,
    @Param('id') id: string,
  ): THttpOut<Course> {
    try {
      const data = await this.coursesService.copyCourse(user, id);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.teacher, AllRoles.student)
  @Get('/schedule/:week')
  async getSchedule(
    @ReqUser() user: User,
    @Param('week', ParseIntPipe) week: number,
  ): THttpOut<Schedule> {
    const data = await this.coursesService.getSchedule(user, week);
    return new SuccessOutDto(data);
  }

  @ApiResponse({ type: Course })
  @Get(':id')
  async findOne(@Param('id') id: string): THttpOut<Course> {
    const data = await this.coursesService.findOne(id);
    return new SuccessOutDto(data);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async update(
    @Param('id') id: string,
    @Body() updateCourseDto: CourseUpdateDto,
  ): THttpOut {
    try {
      await this.coursesService.update(id, updateCourseDto);
      return new SuccessOutDto();
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async remove(@Param('id') id: string): THttpOut {
    try {
      await this.coursesService.remove(id);
      return new SuccessOutDto();
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
