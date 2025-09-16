import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Subject } from '../subjects/subjects.entity';
import { Course } from '../courses/course.entity';
import { User } from './user.entity';

@Entity({ name: 'teacher' })
export class Teacher {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: true,
    default: '',
  })
  avatar: string;

  @OneToOne(() => User, (user) => user.teacher, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Subject, (subject) => subject.teachers)
  subject: Subject;

  @OneToMany(() => Course, (course) => course.teacher)
  courses: Course[];
}
