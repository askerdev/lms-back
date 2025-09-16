import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNoteDto } from './dto/create-notes.dto';
import { User } from '../users/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { Note } from './notes.entity';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
  ) {}

  async create(user: User, { lesson, ...payload }: CreateNoteDto) {
    return this.noteRepository.save({
      ...payload,
      student: { id: user.student.id },
      lesson: { id: lesson },
    });
  }

  async findAll(
    user: User,
    { lesson, page, pageSize, search }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const where: FindOptionsWhere<Note> = {
      title: ILike(`%${search?.trim() ?? ''}%`),
      lesson: { id: lesson },
      student: { id: user.student.id },
    };

    const [list, total] = await this.noteRepository.findAndCount({
      where,
      order: {
        createdAt: 'DESC',
      },
      skip: page * pageSize,
      take: pageSize,
    });

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        page,
        pageSize,
        lesson,
      },
    };
  }

  async remove(user: User, id: string) {
    const note = await this.noteRepository.findOneBy({
      id: id,
      student: { id: user.student.id },
    });

    if (!note) {
      throw new NotFoundException('Заметка для урока не найдена!');
    }

    return this.noteRepository.delete({
      id,
    });
  }
}
