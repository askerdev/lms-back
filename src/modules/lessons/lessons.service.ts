import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Lesson } from './lesson.entity';
import { ChangeOrderLessonDto } from './dto/change-order-lesson.dto';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
    private dataSource: DataSource,
  ) {}

  create({ course, ...payload }: CreateLessonDto) {
    return this.lessonRepository.save({
      ...payload,
      course: { id: course },
    });
  }

  findByCourse(courseId: string) {
    return this.lessonRepository.find({
      where: { course: { id: courseId } },
      order: {
        order: {
          direction: 'ASC',
        },
      },
      relations: { course: true },
    });
  }

  async findOne(id: string) {
    const lesson = await this.lessonRepository.findOne({
      where: { id },
    });

    if (!lesson?.id) {
      throw new NotFoundException();
    }

    return lesson;
  }

  update(id: string, payload: UpdateLessonDto) {
    return this.lessonRepository
      .createQueryBuilder()
      .update()
      .set(payload)
      .where('id = :id', { id })
      .execute();
  }

  remove(id: string) {
    return this.lessonRepository.delete({ id });
  }

  updateOrder(payload: ChangeOrderLessonDto[]) {
    return this.dataSource.transaction(async (em) => {
      const lessonRepository = em.getRepository(Lesson);

      return Promise.all(
        payload.map(({ lesson, order }) =>
          lessonRepository.update({ id: lesson }, { order }),
        ),
      );
    });
  }
}
