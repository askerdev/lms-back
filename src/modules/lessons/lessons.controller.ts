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
import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ErrorOutDto, SuccessOutDto } from '../../common/types';
import { JwtGuard } from '../../common/auth';
import { Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { ChangeOrderLessonDto } from './dto/change-order-lesson.dto';

@ApiTags('Lessons')
@ApiBearerAuth()
@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async create(@Body() createLessonDto: CreateLessonDto) {
    try {
      return new SuccessOutDto(
        await this.lessonsService.create(createLessonDto),
      );
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Get('by-course/:id')
  @UseGuards(JwtGuard)
  async findByCourse(@Param('id') id: string) {
    return new SuccessOutDto(await this.lessonsService.findByCourse(id));
  }

  @Get(':id')
  @UseGuards(JwtGuard)
  async findOne(@Param('id') id: string) {
    try {
      return new SuccessOutDto(await this.lessonsService.findOne(id));
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async update(
    @Param('id') id: string,
    @Body() updateLessonDto: UpdateLessonDto,
  ) {
    try {
      return new SuccessOutDto(
        await this.lessonsService.update(id, updateLessonDto),
      );
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiProperty({ isArray: true, type: ChangeOrderLessonDto })
  @Post('/order')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async changeOrder(@Body() payload: ChangeOrderLessonDto[]) {
    try {
      return new SuccessOutDto(await this.lessonsService.updateOrder(payload));
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin, AllRoles.teacher)
  async remove(@Param('id') id: string) {
    try {
      return new SuccessOutDto(await this.lessonsService.remove(id));
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
