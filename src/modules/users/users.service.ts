/* eslint-disable @typescript-eslint/ban-ts-comment */
import { FiltersDto, FiltersOutDto, UserCreateDto, UserUpdateDto } from './dto';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  FindOptionsWhere,
  ILike,
  Repository,
  UpdateResult,
} from 'typeorm';
import { User } from './user.entity';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { Teacher } from './teacher.entity';
import { AllRoles, HomeworkStatus } from '../../common/enums';
import { Student } from './student.entity';
import { Course } from '../courses/course.entity';
import { Curator } from './curator.entity';
import { StudentsFiltersDto, UpdateCuratorDto } from './dto/curator.dto';
import { Homework } from '../homeworks/homework.entity';
import { UpdateTeacherDto } from './dto/teacher.dto';

dayjs.extend(utc);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Curator)
    private readonly curatorRepository: Repository<Curator>,
    @InjectRepository(Homework)
    private readonly homeworkRepository: Repository<Homework>,
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
    private dataSource: DataSource,
  ) {}

  async createUser({
    teacher,
    curator,
    ...payload
  }: UserCreateDto): Promise<User> {
    return this.dataSource.transaction(async (em) => {
      const userRepository = em.getRepository(User);
      const teacherRepository = em.getRepository(Teacher);
      const studentRepository = em.getRepository(Student);
      const curatorRepository = em.getRepository(Curator);
      const newUser: User = { ...payload, blocked: false };

      if (teacher) {
        if (payload.role !== AllRoles.teacher) {
          throw new BadRequestException('Неверная роль');
        }

        newUser.teacher = await teacherRepository.save({
          subject: { id: teacher.subject },
        });

        if (!newUser.teacher.id) {
          throw new BadRequestException('Не удалось создать учителя');
        }
      }

      if (curator) {
        if (payload.role !== AllRoles.curator) {
          throw new BadRequestException('Неверная роль');
        }

        newUser.curator = await curatorRepository.save({
          subjects: curator.subjects.map((id) => ({ id })),
        });

        if (!newUser.curator.id) {
          throw new BadRequestException('Не удалось создать куратора');
        }
      }

      if (payload.role === AllRoles.student) {
        newUser.student = await studentRepository.save({
          balance: 0,
        });

        if (!newUser.student.id) {
          throw new BadRequestException('Не удалось создать учителя');
        }
      }

      return userRepository.save(newUser);
    });
  }

  getStudent(id: string): Promise<User> {
    return this.userRepository.findOne({
      where: { student: { id }, blocked: false },
      relations: ['student'],
    });
  }

  getUser(id: string): Promise<User> {
    return this.userRepository.findOne({
      where: { id, blocked: false },
      relations: [
        'teacher',
        'teacher.subject',
        'teacher.courses',
        'student',
        'curator',
        'curator.subjects',
      ],
    });
  }

  async getCuratorsByCourseId(
    courseId: string,
    { page, pageSize, name, email }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const course = await this.courseRepository.findOne({
      where: {
        id: courseId,
      },
      relations: {
        teacher: {
          subject: true,
        },
      },
    });
    if (!course) {
      throw new NotFoundException('course not found');
    }

    const whereOptions: FindOptionsWhere<User> = {
      blocked: false,
      curator: {
        subjects: {
          id: course.teacher.subject.id,
        },
      },
    };

    if (name) {
      whereOptions.name = ILike(`%${name ?? ''}%`);
    }

    if (email) {
      whereOptions.email = ILike(`%${email ?? ''}%`);
    }

    const [list, total] = await this.userRepository.findAndCount({
      where: whereOptions,
      relations: {
        curator: true,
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
      },
    };
  }

  async getCuratorList({
    page,
    pageSize,
    name,
    email,
  }: FiltersDto): Promise<FiltersOutDto> {
    const rawResults = await this.userRepository
      .createQueryBuilder('curator')
      .where('curator.blocked = :blocked', {
        blocked: false,
      })
      .select([
        'curator.id',
        'curator.email',
        'curator.phone',
        'curator.name',
        'curator.updatedAt',
        'curator.createdAt',
        'curator.curatorId',
        'curator.blocked',
        'COALESCE(COUNT(DISTINCT homework.id), 0) AS curator_count_done',
        'GROUP_CONCAT(DISTINCT subject.name ORDER BY subject.name ASC) AS curator_subjects',
        'COUNT(DISTINCT curator.id) AS total',
      ])
      .leftJoin(
        'subscriptions',
        'subscription',
        'curator.curatorId = subscription.curatorId',
      )
      .leftJoin('student', 'student', 'student.id = subscription.studentId')
      .leftJoin(
        'homeworks',
        'homework',
        'homework.studentId = student.id AND homework.status = :status',
        {
          status: HomeworkStatus.approved,
        },
      )
      .leftJoin(
        'subject_curators_curator',
        'scc',
        'curator.curatorId = scc.curatorId',
      )
      .leftJoin('subject', 'subject', 'subject.id = scc.subjectId')
      .andWhere(
        () => {
          const filters = ['curator.role = :role'];

          if (name) {
            filters.push(`curator.name LIKE :name`);
          }

          if (email) {
            filters.push(`curator.email LIKE :email`);
          }

          return filters.join(' AND ');
        },
        { role: AllRoles.curator, name, email },
      )
      .skip(page * pageSize)
      .take(pageSize)
      .groupBy('curator.id')
      .addGroupBy('curator.email')
      .addGroupBy('curator.phone')
      .addGroupBy('curator.name')
      .addGroupBy('curator.updatedAt')
      .addGroupBy('curator.createdAt')
      .addGroupBy('curator.curatorId')
      .getRawMany();

    const list = rawResults.map((result) => ({
      id: result.curator_id,
      email: result.curator_email,
      phone: result.curator_phone,
      name: result.curator_name,
      updatedAt: result.curator_updatedAt,
      createdAt: result.curator_createdAt,
      blocked: result.curator_blocked,
      curator: {
        // @ts-ignore
        id: result.curatorId,
        // @ts-ignore
        subjects: result.curator_subjects.split(','),
        // @ts-ignore
        doneHomeworksCount: Number(result.curator_count_done),
      },
    })) as unknown as User[];

    const total =
      rawResults.length > 0 ? Number(rawResults[0].total as string) : 0;

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        page,
        pageSize,
      },
    };
  }

  async getUsers({
    page,
    pageSize,
    name,
    role,
    email,
    search,
  }: FiltersDto): Promise<FiltersOutDto> {
    const [list, total] = await this.userRepository
      .createQueryBuilder('user')
      .where(
        () => {
          const filters = ['user.blocked = :blocked'];

          if (name) {
            filters.push(`user.name LIKE :name`);
          }

          if (role) {
            filters.push('user.role = :role');
          }

          if (email) {
            filters.push(`user.email LIKE :email`);
          }

          if (search?.trim()?.length) {
            const filterWithName = [...filters, `user.name LIKE :search`].join(
              ' AND ',
            );
            const filterWithEmail = [
              ...filters,
              `user.email LIKE :search`,
            ].join(' AND ');

            return `(${filterWithName}) OR (${filterWithEmail})`;
          }

          return filters.join(' AND ');
        },
        {
          role,
          name: `%${name}%`,
          email: `%${email}%`,
          blocked: false,
          search: `%${search}%`,
        },
      )
      .orderBy('user.createdAt', 'DESC')
      .leftJoinAndSelect('user.student', 'student')
      .leftJoinAndSelect('user.teacher', 'teacher')
      .leftJoinAndSelect('teacher.subject', 'subject')
      .leftJoinAndSelect('user.curator', 'curator')
      .leftJoinAndSelect('curator.subjects', 'subjects')
      .leftJoinAndSelect('curator.homeworks', 'homeworks')
      .loadRelationCountAndMap(
        'user.doneHomeworksCount',
        'curator.homeworks',
        'homeworks',
        (qb) =>
          qb.where('homeworks.status = :status', {
            status: HomeworkStatus.approved,
          }),
      )
      .skip(page * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        page,
        pageSize,
      },
    };
  }

  editCurator(userId: string, payload: UpdateCuratorDto) {
    return this.dataSource.transaction(async (em) => {
      const userRepository = em.getRepository(User);
      const curatorRepository = em.getRepository(Curator);

      const user = await userRepository.findOne({
        where: { id: userId },
        relations: { curator: true },
      });

      await curatorRepository.save({
        id: user.curator.id,
        subjects: payload.curator.subjects.map((id) => ({ id })),
        avatar: payload.curator.avatar,
      });

      await userRepository
        .createQueryBuilder()
        .update()
        .set(payload.user)
        .where('id = :id', { id: userId })
        .execute();
    });
  }

  editTeacher(userId: string, payload: UpdateTeacherDto) {
    return this.dataSource.transaction(async (em) => {
      const userRepository = em.getRepository(User);
      const teacherRepository = em.getRepository(Teacher);

      const user = await userRepository.findOne({
        where: { id: userId },
        relations: { teacher: true },
      });

      await teacherRepository.save({
        id: user.teacher.id,
        avatar: payload.teacher.avatar,
      });

      await userRepository
        .createQueryBuilder()
        .update()
        .set(payload.user)
        .where('id = :id', { id: userId })
        .execute();
    });
  }

  editUser(id: string, payload: UserUpdateDto): Promise<UpdateResult> {
    return this.userRepository
      .createQueryBuilder()
      .update()
      .set(payload)
      .where('id = :id', { id })
      .execute();
  }

  async deleteUser(id: string) {
    return this.dataSource.transaction(async (em) => {
      const userRepository = em.getRepository(User);
      const teacherRepository = em.getRepository(Teacher);
      const courseRepository = em.getRepository(Course);
      const curatorRepository = em.getRepository(Curator);

      const user = await userRepository.findOne({
        where: { id },
        relations: ['teacher', 'student', 'curator'],
      });

      if (!user) {
        throw new BadRequestException('Ошибка при удалении пользователя');
      }

      if (user?.teacher?.id) {
        const deletedUser = await userRepository.delete({ id });
        if (!deletedUser.affected) {
          throw new BadRequestException('Ошибка при удалении пользователя');
        }

        const courses = await courseRepository.find({
          where: { teacher: { id: user.teacher.id } },
          select: ['id'],
        });

        if (courses.length) {
          const deletedCourses = await courseRepository.update(
            courses.map((course) => course.id),
            { teacher: null },
          );

          if (!deletedCourses.affected) {
            throw new BadRequestException(
              'Ошибка при удалении учителя из курсов',
            );
          }
        }

        const deletedTeacher = await teacherRepository.delete({
          id: user.teacher.id,
        });

        if (!deletedTeacher.affected) {
          throw new BadRequestException('Ошибка при удалении учителя');
        }
      }

      if (user.curator?.id) {
        const curator = await curatorRepository.findOne({
          where: {
            id: user.curator?.id,
            user: {
              blocked: false,
            },
          },
          relations: {
            subscriptions: true,
          },
        });

        if (!curator) {
          throw new BadRequestException('Куратор не найден');
        }

        if (curator.subscriptions?.length > 0) {
          throw new BadRequestException('У куратора ещё есть студенты');
        }

        const result = await userRepository.update(
          {
            id: user.id,
          },
          {
            blocked: true,
          },
        );

        if (!result.affected) {
          throw new BadRequestException('Ошибка при удалении куратора!');
        }
      }

      if (user?.student?.id) {
        const deletedStudent = await userRepository.update(
          {
            id: user.id,
          },
          { blocked: true },
        );

        if (!deletedStudent.affected) {
          throw new BadRequestException('Ошибка при удалении студента');
        }
      }

      return true;
    });
  }

  getCuratorByCourse(user: User, courseId: string): Promise<User> {
    return this.userRepository.findOne({
      where: {
        curator: {
          subscriptions: {
            student: { id: user.student.id },
            course: { id: courseId },
          },
        },
      },
      relations: ['curator'],
    });
  }

  async getCuratorStudents(
    user: User,
    { page, pageSize, search = '' }: StudentsFiltersDto,
  ): Promise<FiltersOutDto> {
    let whereOptions: FindOptionsWhere<User> | FindOptionsWhere<User>[] = {
      role: AllRoles.student,
      blocked: false,
      student: {
        subscriptions: {
          curator: {
            id: user.curator.id,
          },
        },
      },
    };

    if (search.trim().length) {
      whereOptions = [
        { ...whereOptions, name: ILike(`%${search}%`) },
        { ...whereOptions, email: ILike(`%${search}%`) },
      ];
    }

    const [list, total] = await this.userRepository.findAndCount({
      where: whereOptions,
      relations: [
        'student',
        'student.subscriptions',
        'student.subscriptions.curator',
      ],
      skip: page * pageSize,
      take: pageSize,
    });

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        page,
        pageSize,
      },
    };
  }
}
