import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Lesson } from '../lessons/lesson.entity';
import { Student } from '../users/student.entity';
import { HomeworkStatus } from '../../common/enums';
import { Curator } from '../users/curator.entity';

@Entity({ name: 'homeworks' })
export class Homework {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'simple-json',
    nullable: false,
  })
  materials: string[];

  @ApiProperty({ enum: HomeworkStatus })
  @Column({
    type: 'enum',
    enum: HomeworkStatus,
    default: HomeworkStatus.checking,
  })
  status: string;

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

  @ManyToOne(() => Lesson, (l) => l.homeworks)
  lesson: Lesson;

  @ManyToOne(() => Student, (student) => student.homeworks)
  student: Student;

  @ManyToOne(() => Curator, (curator) => curator.homeworks)
  curator: Curator;
}
