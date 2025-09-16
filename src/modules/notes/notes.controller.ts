import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from '../../common/auth';
import { ReqUser, Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { User } from '../users/user.entity';
import { ErrorOutDto, SuccessOutDto, THttpOut } from '../../common/types';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { CreateNoteDto } from './dto/create-notes.dto';

@ApiTags('Notes')
@ApiBearerAuth()
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post('create')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  async create(@ReqUser() user: User, @Body() payload: CreateNoteDto) {
    try {
      const data = await this.notesService.create(user, payload);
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
      const data = await this.notesService.findAll(user, body);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  async remove(@ReqUser() user: User, @Param('id') id: string) {
    try {
      const data = await this.notesService.remove(user, id);
      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
