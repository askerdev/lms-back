import { SubjectOutDto, SubjectsDto } from './dto';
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

import { JwtGuard } from '../../common/auth';
import { ErrorOutDto, THttpOut, SuccessOutDto } from '../../common/types';
import { SubjectsService } from './subjects.service';
import { Subject } from './subjects.entity';
import { ApiBearerAuth, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AllRoles } from '../../common/enums';
import { Roles } from '../../common/decorators';

@ApiTags('Subjects')
@Controller('/subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @ApiBearerAuth()
  @ApiResponse({ type: Subject })
  @Post('/create')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async createSubjects(@Body() body: SubjectsDto): THttpOut<Subject> {
    try {
      const data = await this.subjectsService.createSubject(body);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiResponse({ type: SubjectOutDto })
  @Get('/list')
  async getSubjects(): THttpOut<SubjectOutDto> {
    try {
      const data = await this.subjectsService.getSubjects();

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiBearerAuth()
  @ApiParam({ name: 'uuid', type: 'uuid' })
  @ApiResponse({ type: Subject })
  @Patch('/:uuid')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async editSubjects(
    @Param('uuid') id: string,
    @Body() body: SubjectsDto,
  ): THttpOut {
    try {
      await this.subjectsService.editSubject(id, body);

      return new SuccessOutDto();
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiBearerAuth()
  @ApiParam({ name: 'uuid', type: 'uuid' })
  @ApiResponse({ type: Subject })
  @Get('/:uuid')
  @UseGuards(JwtGuard)
  async getSubjectsById(@Param('uuid') id: string): THttpOut<Subject> {
    try {
      const data = await this.subjectsService.getSubjectById(id);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiBearerAuth()
  @ApiParam({ name: 'uuid', type: 'uuid' })
  @Delete('/:uuid')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async deleteSubjects(@Param('uuid') id: string): THttpOut {
    try {
      await this.subjectsService.deleteDocs(id);

      return new SuccessOutDto();
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }
}
