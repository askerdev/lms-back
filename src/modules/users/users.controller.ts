import { FiltersDto, FiltersOutDto, UserCreateDto, UserUpdateDto } from './dto';
import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { JwtGuard } from '../../common/auth';
import { ErrorOutDto, SuccessOutDto, THttpOut } from '../../common/types';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { ApiBearerAuth, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ReqUser, Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { StudentsFiltersDto, UpdateCuratorDto } from './dto/curator.dto';
import { UpdateTeacherDto } from './dto/teacher.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiResponse({ type: User })
  @Post('/create')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async createUser(@Body() body: UserCreateDto): THttpOut<User> {
    try {
      const data = await this.usersService.createUser(body);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'courseId', type: 'uuid' })
  @ApiResponse({ type: FiltersOutDto })
  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/curators/:courseId/list')
  @UseGuards(JwtGuard)
  async getCuratorsByCourseId(
    @Param('courseId') courseId: string,
    @Body() body: FiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.usersService.getCuratorsByCourseId(
        courseId,
        body,
      );

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiResponse({ type: FiltersOutDto })
  @Post('/curators/list')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async getCuratorList(@Body() body: FiltersDto): THttpOut<FiltersOutDto> {
    try {
      const data = await this.usersService.getCuratorList(body);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiResponse({ type: FiltersOutDto })
  @Post('/list')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async getUsers(@Body() body: FiltersDto): THttpOut<FiltersOutDto> {
    try {
      const data = await this.usersService.getUsers(body);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'userId', type: 'uuid' })
  @ApiResponse({ type: User })
  @Patch('/curator/:userId')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async editCurator(
    @Param('userId') id: string,
    @Body() body: UpdateCuratorDto,
  ): THttpOut {
    try {
      await this.usersService.editCurator(id, body);

      return new SuccessOutDto();
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'userId', type: 'uuid' })
  @ApiResponse({ type: User })
  @Patch('/teacher/:userId')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async editTeacher(
    @Param('userId') id: string,
    @Body() body: UpdateTeacherDto,
  ): THttpOut {
    try {
      await this.usersService.editTeacher(id, body);

      return new SuccessOutDto();
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'uuid', type: 'uuid' })
  @ApiResponse({ type: User })
  @Patch('/:uuid')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async editUser(
    @Param('uuid') id: string,
    @Body() body: UserUpdateDto,
  ): THttpOut {
    try {
      await this.usersService.editUser(id, body);

      return new SuccessOutDto();
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'uuid', type: 'uuid' })
  @ApiResponse({ type: User })
  @Get('/curator/:courseId')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.student)
  async getCuratorByCourse(
    @ReqUser() user: User,
    @Param('uuid') courseId: string,
  ): THttpOut<User> {
    try {
      const data = await this.usersService.getCuratorByCourse(user, courseId);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'uuid', type: 'uuid' })
  @ApiResponse({ type: User })
  @Get('/student/:studentId')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async getStudent(@Param('uuid') studentId: string): THttpOut<User> {
    try {
      const data = await this.usersService.getStudent(studentId);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiResponse({ type: FiltersOutDto })
  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/students/list')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.curator)
  async getCuratorStudents(
    @ReqUser() user: User,
    @Body() body: StudentsFiltersDto,
  ): THttpOut<FiltersOutDto> {
    try {
      const data = await this.usersService.getCuratorStudents(user, body);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'uuid', type: 'uuid' })
  @ApiResponse({ type: User })
  @Get('/:uuid')
  @UseGuards(JwtGuard)
  async getUser(@Param('uuid') id: string): THttpOut<User> {
    try {
      const data = await this.usersService.getUser(id);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiParam({ name: 'uuid', type: 'uuid' })
  @Delete('/:uuid')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async deleteUser(@Param('uuid') id: string): THttpOut {
    try {
      return new SuccessOutDto(await this.usersService.deleteUser(id));
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }
}
