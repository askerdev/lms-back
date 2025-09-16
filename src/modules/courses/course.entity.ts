import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Lesson } from '../lessons/lesson.entity';
import { Teacher } from '../users/teacher.entity';
import { Subscriptions } from '../subscriptions/subscriptions.entity';

@Entity({ name: 'courses' })
export class Course {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: true,
    default: '',
  })
  cover: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
  })
  name: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
  })
  description: string;

  @ApiProperty()
  @Column({
    type: 'simple-json',
    nullable: false,
  })
  advantages: string[];

  @ApiProperty()
  @Column({
    type: 'float',
    nullable: false,
  })
  price: number;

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

  @ManyToOne(() => Teacher, (teacher) => teacher.courses)
  teacher: Teacher;

  @OneToMany(() => Subscriptions, (subscriptions) => subscriptions.course)
  subscriptions: Subscriptions[];

  @OneToMany(() => Lesson, (lesson) => lesson.course)
  lessons: Lesson[];
}
