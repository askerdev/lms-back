import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Student } from '../users/student.entity';
import { Course } from '../courses/course.entity';
import { Curator } from '../users/curator.entity';

@Entity({ name: 'subscriptions' })
export class Subscriptions {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'boolean',
    default: false,
  })
  blocked: boolean;

  @ApiProperty()
  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
    insert: false,
  })
  createdAt?: Date;

  @ApiProperty()
  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
    onUpdate: 'CURRENT_TIMESTAMP(6)',
    insert: false,
  })
  updatedAt?: Date;

  @ManyToOne(() => Student, (student) => student.subscriptions)
  student: Student;

  @ManyToOne(() => Course, (course) => course.subscriptions)
  course: Course;

  @ManyToOne(() => Curator, (curator) => curator.subscriptions)
  curator: Curator;
}
