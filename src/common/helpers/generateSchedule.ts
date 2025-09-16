import dayjs from 'dayjs';
import { compare } from './compare';
import { Lesson } from '../../modules/lessons/lesson.entity';
import { Course } from '../../modules/courses/course.entity';

type ScheduleValue = {
  lesson: Lesson;
  course: Omit<Course, 'lessons' | 'subscriptions'>;
};

export type Schedule = Record<string, ScheduleValue[]>;

export const generateSchedule = (courses: Course[]): Schedule =>
  courses.reduce(
    (accum: Schedule, { lessons, subscriptions: _, ...course }) => {
      const schedule = { ...accum };

      lessons.forEach((lesson) => {
        const day = dayjs(lesson.time).day();

        if (!schedule[day]?.length) {
          schedule[day] = [];
        }

        schedule[day].push({ lesson, course });
        schedule[day] = schedule[day].sort(compare('time'));
      });

      return schedule;
    },
    {},
  );
