import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, ILike, Not, Repository } from 'typeorm';
import { Subscriptions } from './subscriptions.entity';
import { User } from '../users/user.entity';
import { Course } from '../courses/course.entity';
import { Student } from '../users/student.entity';
import { Payments } from '../payments/payments.entity';
import {
  HomeworkStatus,
  PaymentSource,
  PaymentTypes,
} from '../../common/enums';
import dayjs from 'dayjs';
import {
  FiltersDto,
  FiltersLessonsOutDto,
  FiltersOutDto,
} from '../courses/dto/filters.dto';
import { Lesson } from '../lessons/lesson.entity';
import { Curator } from '../users/curator.entity';
import { SwitchCuratorDto } from './dto/switch-curator.dto';
import { Homework } from '../homeworks/homework.entity';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
    @InjectRepository(Subscriptions)
    private readonly subscriptionsRepository: Repository<Subscriptions>,
    private dataSource: DataSource,
  ) {}

  async switchCurator({ from, to }: SwitchCuratorDto) {
    return this.dataSource.transaction(async (em) => {
      const curatorRepository = em.getRepository(Curator);
      const subscriptionsRepository = em.getRepository(Subscriptions);
      const homeworkRepository = em.getRepository(Homework);

      const leftCurator = await curatorRepository.findOneBy({ id: from });
      if (!leftCurator) {
        throw new NotFoundException('curator not found');
      }
      const rightCurator = await curatorRepository.findOneBy({ id: to });
      if (!rightCurator) {
        throw new NotFoundException('curator not found');
      }

      await homeworkRepository.update(
        {
          status: Not(HomeworkStatus.approved),
          curator: {
            id: from,
          },
        },
        {
          curator: {
            id: to,
          },
        },
      );

      return await subscriptionsRepository.update(
        {
          curator: { id: leftCurator.id },
        },
        {
          curator: { id: rightCurator.id },
        },
      );
    });
  }

  subscribe(user: User, courseId: string, curatorId: string) {
    return this.dataSource.transaction(async (em) => {
      const coursesRepository = em.getRepository(Course);
      const studentRepository = em.getRepository(Student);
      const paymentsRepository = em.getRepository(Payments);
      const curatorRepository = em.getRepository(Curator);
      const subscriptionsRepository = em.getRepository(Subscriptions);

      const student = await studentRepository.findOne({
        where: { id: user.student.id },
      });

      if (!student.id) {
        throw new NotFoundException('Студент не найден');
      }

      const course = await coursesRepository.findOne({
        where: { id: courseId },
        relations: {
          teacher: {
            subject: true,
          },
        },
      });

      if (!course.id) {
        throw new NotFoundException('Курс не найден');
      }

      const currentSubscription = await subscriptionsRepository.find({
        where: {
          course: { id: courseId },
          student: { id: student.id },
        },
      });

      if (currentSubscription.length) {
        throw new BadRequestException('Данный курс уже в подписке');
      }

      student.balance = student.balance - course.price;

      const isPossibleToBuy = student.balance >= 0;

      if (!isPossibleToBuy) {
        throw new BadRequestException('Недостаточно средств');
      }

      const curator = await curatorRepository.findOne({
        where: {
          id: curatorId,
          subjects: {
            id: course.teacher.subject.id,
          },
        },
      });

      if (!curator.id) {
        throw new NotFoundException('Куратор не найден');
      }

      await studentRepository.save(student);

      await paymentsRepository.save({
        amount: course.price,
        type: PaymentTypes.decrement,
        source: PaymentSource.student,
        student,
      });

      return subscriptionsRepository.save({
        student,
        course,
        expiredAt: dayjs().add(1, 'month').toISOString(),
        curator,
      });
    });
  }

  async getCuratorList(
    user: User,
    { page, pageSize, search }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const where: FindOptionsWhere<Course> = {
      subscriptions: {
        curator: { id: user.curator.id },
        blocked: false,
      },
    };

    if (search) {
      where.name = ILike(`%${search ?? ''}%`);
    }

    const [courses, total] = await this.coursesRepository.findAndCount({
      where,
      order: {
        createdAt: {
          direction: 'ASC',
        },
      },
      relations: {
        teacher: { subject: true, user: true },
      },
      skip: page * pageSize,
      take: pageSize,
    });

    const list = await Promise.all(
      courses.map(async (course: Course) => {
        const lessons = await this.lessonRepository.find({
          where: { course: { id: course.id } },
          order: {
            order: {
              direction: 'ASC',
            },
            createdAt: {
              direction: 'ASC',
            },
          },
        });

        return { ...course, lessons };
      }),
    );

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        page,
        pageSize,
        search,
      },
    };
  }

  async getStudentList(
    user: User,
    { page, pageSize, search }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const where: FindOptionsWhere<Course> = {
      subscriptions: {
        student: { id: user.student.id },
        blocked: false,
      },
    };

    if (search) {
      where.name = ILike(`%${search ?? ''}%`);
    }

    const [courses, total] = await this.coursesRepository.findAndCount({
      where,
      order: {
        createdAt: {
          direction: 'DESC',
        },
      },
      relations: {
        teacher: {
          user: true,
        },
      },
      skip: page * pageSize,
      take: pageSize,
    });

    const list = await Promise.all(
      courses.map(async (course) => {
        const lessons = await this.lessonRepository
          .createQueryBuilder('lessons')
          .leftJoinAndSelect(
            'lessons.homeworks',
            'homeworks',
            'homeworks.studentId = :studentId',
            {
              studentId: user.student.id,
            },
          )
          .orderBy({
            'lessons.order': 'ASC',
          })
          .where('lessons.courseId = :courseId', {
            courseId: course.id,
          })
          .getMany();

        return { ...course, lessons };
      }),
    );

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        page,
        pageSize,
        search,
      },
    };
  }

  async getStudentLessonsList(
    user: User,
    courseId: string,
    { page, pageSize, search }: FiltersDto,
  ): Promise<FiltersLessonsOutDto> {
    const where: FindOptionsWhere<Lesson> = {
      course: {
        id: courseId,
        subscriptions: {
          student: { id: user.student.id },
          blocked: false,
        },
      },
    };

    if (search) {
      where.name = ILike(`%${search ?? ''}%`);
    }

    const [list, total] = await this.lessonRepository.findAndCount({
      where,
      order: {
        order: 'ASC',
      },
      relations: {
        homeworks: true,
        course: {
          teacher: {
            user: true,
          },
        },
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
        search,
      },
    };
  }

  getStudentSubscriptions(studentId: string) {
    return this.subscriptionsRepository.find({
      where: { student: { user: { id: studentId } } },
      relations: ['student', 'course'],
      skip: 0,
      take: 100,
    });
  }

  block(id: string) {
    return this.subscriptionsRepository.update(
      {
        id,
      },
      { blocked: true },
    );
  }

  unblock(id: string) {
    return this.subscriptionsRepository.update(
      {
        id,
      },
      { blocked: false },
    );
  }
}
