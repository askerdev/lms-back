import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { CreateHomeworkDto } from './dto/create-homework.dto';
import { UpdateHomeworkDto } from './dto/update-homework.dto';
import { User } from '../users/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Homework } from './homework.entity';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { AllRoles } from '../../common/enums';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { Subscriptions } from '../subscriptions/subscriptions.entity';

@Injectable()
export class HomeworksService {
  constructor(
    @InjectRepository(Homework)
    private readonly homeworkRepository: Repository<Homework>,
    @InjectRepository(Subscriptions)
    private readonly subscriptionRepository: Repository<Subscriptions>,
  ) {}

  async create(user: User, { lesson, ...payload }: CreateHomeworkDto) {
    const subscription = await this.subscriptionRepository.findOne({
      where: {
        blocked: false,
        course: {
          lessons: {
            id: lesson,
          },
        },
        student: {
          id: user.student.id,
        },
      },
      relations: {
        curator: true,
      },
    });

    return this.homeworkRepository.save({
      ...payload,
      student: { id: user.student.id },
      lesson: { id: lesson },
      curator: { id: subscription.curator.id },
    });
  }

  async findAllByLessonId(
    user: User,
    { lesson, status, page, pageSize }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const where: FindOptionsWhere<Homework> = {
      lesson: { id: lesson },
      status,
    };

    if (user.role === AllRoles.curator) {
      where.lesson = {
        id: lesson,
      };
      where.curator = {
        id: user.curator.id,
      };
    }

    const [list, total] = await this.homeworkRepository.findAndCount({
      where,
      order: {
        createdAt: {
          direction: 'ASC',
        },
      },
      relations: ['lesson', 'student', 'student.user'],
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

  findOne(id: string) {
    return this.homeworkRepository.findOne({
      where: { id },
      relations: ['lesson', 'student', 'student.user'],
    });
  }

  findByLessonId(user: User, lessonId: string) {
    return this.homeworkRepository.findOne({
      where: { lesson: { id: lessonId }, student: { id: user.student.id } },
      relations: ['lesson', 'student', 'student.user'],
    });
  }

  async update(user: User, id: string, payload: UpdateHomeworkDto) {
    if (Object.keys(payload).length === 0) {
      throw new BadRequestException('should update at least one field');
    }

    const updatePayload: QueryDeepPartialEntity<Homework> = {};

    switch (user.role) {
      case AllRoles.student:
        if (payload?.status) {
          throw new ForbiddenException("student can't change this field");
        }
        if (payload?.materials) {
          updatePayload.materials = payload.materials;
        }
        break;
      case AllRoles.curator:
        if (payload?.materials) {
          throw new ForbiddenException("curator can't change this field");
        }
        if (payload?.status) {
          updatePayload.status = payload.status;
        }
        const homework = await this.homeworkRepository.findOne({
          where: {
            id,
            curator: {
              id: user.curator.id,
            },
          },
        });
        if (!homework) {
          throw new ForbiddenException("you can't change this homework");
        }
        break;
    }

    return this.homeworkRepository.update(
      {
        id,
      },
      updatePayload,
    );
  }

  remove(id: string) {
    return this.homeworkRepository.delete({
      id,
    });
  }
}
