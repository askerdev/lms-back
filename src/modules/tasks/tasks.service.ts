import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from '../lessons/lesson.entity';
import { Homework } from '../homeworks/homework.entity';
import * as fs from 'node:fs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Course } from '../courses/course.entity';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
    @InjectRepository(Homework)
    private readonly homeworkRepository: Repository<Homework>,
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async handleEveryDay() {
    const linkMask = 'https://api.storoom.com/media/';
    const files = fs.readdirSync('./files');
    const existedFilesList: string[] = [];

    let page = 0;
    const pageSize = 50;

    const getLessons = async () => {
      const result = await this.lessonRepository.find({
        skip: page * pageSize,
        take: pageSize,
      });

      page += 1;

      if (!result?.length) {
        return;
      }

      result.forEach(({ material, homeworkMaterial, cover }) => {
        existedFilesList.push(cover.replace(linkMask, ''));
        material.forEach((link) =>
          existedFilesList.push(link.replace(linkMask, '')),
        );
        homeworkMaterial.forEach((link) =>
          existedFilesList.push(link.replace(linkMask, '')),
        );
      });

      await getLessons();
    };

    const getHomeworks = async () => {
      const result = await this.homeworkRepository.find({
        skip: page * pageSize,
        take: pageSize,
      });

      page += 1;

      if (!result?.length) {
        return;
      }

      result.forEach(({ materials }) => {
        materials.forEach((link) =>
          existedFilesList.push(link.replace(linkMask, '')),
        );
      });

      await getHomeworks();
    };

    const getCourses = async () => {
      const result = await this.courseRepository.find({
        skip: page * pageSize,
        take: pageSize,
      });

      page += 1;

      if (!result?.length) {
        return;
      }

      result.forEach(({ cover }) => {
        existedFilesList.push(cover.replace(linkMask, ''));
      });

      await getCourses();
    };

    await getLessons();
    page = 0;
    await getHomeworks();
    page = 0;
    await getCourses();
    page = 0;

    const deletedFilesList = files.reduce<string[]>((acc, file) => {
      if (existedFilesList.includes(file)) {
        return acc;
      }

      return [...acc, file];
    }, []);

    if (deletedFilesList.length) {
      await Promise.all(
        deletedFilesList.map(async (file) => fs.unlinkSync('./files/' + file)),
      );
    }

    Logger.log(deletedFilesList.length + ' - файлов было удалено');
  }

  // @Cron(CronExpression.EVERY_30_SECONDS)
  // async renameFiles() {
  //   const linkMask = 'https://api.storoom.com/media/';
  //   const files = fs
  //     .readdirSync('./files')
  //     .reduce<Record<string, string>>(
  //       (acc, file) => ({ ...acc, [file]: toUtf8(file) }),
  //       {},
  //     );

  // let page = 0;
  // const pageSize = 10;
  //
  // const getLessons = async () => {
  //   const lessons = await this.lessonRepository.find({
  //     skip: page * pageSize,
  //     take: pageSize,
  //   });
  //
  //   page += 1;
  //
  //   if (!lessons?.length) {
  //     return;
  //   }
  //
  //   const updatedLessons = lessons.map(
  //     ({ material, homeworkMaterial, ...lesson }) => ({
  //       ...lesson,
  //       material: material.map(
  //         (link) => linkMask + files[link.replace(linkMask, '')],
  //       ),
  //       homeworkMaterial: homeworkMaterial.map(
  //         (link) => linkMask + files[link.replace(linkMask, '')],
  //       ),
  //     }),
  //   );
  //
  //   await this.lessonRepository.save(updatedLessons);
  //
  //   await getLessons();
  // };
  //
  // const getHomeworks = async () => {
  //   const homeworks = await this.homeworkRepository.find({
  //     skip: page * pageSize,
  //     take: pageSize,
  //   });
  //
  //   page += 1;
  //
  //   if (!homeworks?.length) {
  //     return;
  //   }
  //
  //   const updatedHomeworks = homeworks.map(({ materials, ...homework }) => ({
  //     ...homework,
  //     materials: materials.map(
  //       (link) => linkMask + files[link.replace(linkMask, '')],
  //     ),
  //   }));
  //
  //   await this.homeworkRepository.save(updatedHomeworks);
  //
  //   await getHomeworks();
  // };
  //
  // await getLessons();
  // page = 0;
  // await getHomeworks();
  // page = 0;

  // await Promise.all(
  //   existedFilesList.map(([oldName, newName]) =>
  //     fs.renameSync(
  //       './files/' + oldName.replace(oldName, ''),
  //       './files/' + newName,
  //     ),
  //   ),
  // );
  // }
}
