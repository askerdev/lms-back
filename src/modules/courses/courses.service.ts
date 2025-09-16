import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  DeleteResult,
  FindOptionsWhere,
  ILike,
  IsNull,
  Not,
  Repository,
  UpdateResult,
} from 'typeorm';
import { Course } from './course.entity';
import { CourseCreateDto, CourseUpdateDto } from './dto/course.dto';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { User } from '../users/user.entity';
import { Lesson } from '../lessons/lesson.entity';
import dayjs from 'dayjs';
import {
  generateSchedule,
  Schedule,
} from '../../common/helpers/generateSchedule';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
  ) {}

  create(user: User, payload: CourseCreateDto) {
    return this.coursesRepository.save({
      ...payload,
      teacher: { id: user.teacher.id },
    });
  }

  async findAll({
    page,
    pageSize,
    search,
  }: FiltersDto): Promise<FiltersOutDto> {
    const where: FindOptionsWhere<Course> = {
      teacher: Not(IsNull()),
    };

    if (search) {
      where.name = ILike(`%${search?.trim() ?? ''}%`);
    }

    const [courses, total] = await this.coursesRepository.findAndCount({
      where,
      order: {
        createdAt: {
          direction: 'DESC',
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

  async findCuratorCourses(user: User, { page, pageSize, search }: FiltersDto) {
    const where: FindOptionsWhere<Course> = {
      subscriptions: {
        curator: { id: user.curator.id },
      },
    };

    if (search) {
      where.name = ILike(`%${search.trim() ?? ''}%`);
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

  async findTeacherCourses(
    user: User,
    { page, pageSize, search }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const where: FindOptionsWhere<Course> = {
      teacher: {
        id: user.teacher.id,
      },
    };

    if (search) {
      where.name = ILike(`%${search.trim() ?? ''}%`);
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

  async findOne(id: string) {
    return this.coursesRepository.findOne({
      where: {
        id,
      },
      order: {
        lessons: {
          createdAt: {
            direction: 'ASC',
          },
        },
      },
      relations: ['lessons', 'teacher', 'teacher.subject', 'teacher.user'],
    });
  }

  update(id: string, payload: CourseUpdateDto): Promise<UpdateResult> {
    return this.coursesRepository
      .createQueryBuilder()
      .update()
      .set(payload)
      .where('id = :id', { id })
      .execute();
  }

  remove(id: string): Promise<DeleteResult> {
    return this.coursesRepository.delete({ id });
  }

  async getTeacherSchedule(teacherId: string, week: number) {
    const currentDate = dayjs.utc().week(week);
    const firstDay = currentDate.startOf('week');
    const lastDay = currentDate.endOf('week');

    const courses = await this.coursesRepository.find({
      where: {
        teacher: { id: teacherId },
        lessons: { time: Between(firstDay.toDate(), lastDay.toDate()) },
      },
      relations: ['lessons', 'teacher', 'teacher.subject', 'teacher.user'],
    });

    return generateSchedule(courses);
  }

  async getStudentSchedule(studentId: string, week: number) {
    const currentDate = dayjs.utc().week(week);
    const firstDay = currentDate.startOf('week');
    const lastDay = currentDate.endOf('week');

    const courses = await this.coursesRepository.find({
      where: {
        subscriptions: { student: { id: studentId }, blocked: false },
        lessons: { time: Between(firstDay.toDate(), lastDay.toDate()) },
      },
      relations: [
        'lessons',
        'subscriptions',
        'subscriptions.student',
        'teacher',
        'teacher.subject',
        'teacher.user',
      ],
    });

    return generateSchedule(courses);
  }

  getSchedule(user: User, week: number) {
    if (user.student?.id) {
      return this.getStudentSchedule(user.student.id, week);
    }

    if (user.teacher?.id) {
      return this.getTeacherSchedule(user.teacher?.id, week);
    }

    return {} as Schedule;
  }

  async copyCourse(user: User, courseId: string) {
    const course = await this.findOne(courseId);

    if (!course?.id) {
      throw new NotFoundException('Курс не найден!');
    }

    if (course?.teacher?.user?.id !== user.id) {
      throw new BadRequestException('Данный курс не принадлежит учителю!');
    }

    const {
      id: _id,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      lessons,
      ...newCourse
    } = course;

    const newLessons = await Promise.all(
      lessons.map(({ id: _id, ...lesson }) =>
        this.lessonRepository.save(lesson),
      ),
    );

    return this.coursesRepository.save({
      ...newCourse,
      name: `${newCourse.name.trim()} [копия]`,
      subscriptions: [],
      lessons: newLessons,
    });
  }
}
