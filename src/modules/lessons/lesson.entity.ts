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
import { Course } from '../courses/course.entity';
import { Homework } from '../homeworks/homework.entity';
import { Note } from '../notes/notes.entity';

@Entity({ name: 'lessons' })
export class Lesson {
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
    type: 'text',
    nullable: false,
  })
  description: string;

  @ApiProperty()
  @Column({
    type: 'simple-json',
    nullable: true,
  })
  videoUrl?: string[];

  @ApiProperty()
  @Column({
    type: 'simple-json',
    nullable: true,
  })
  linkUrl?: string[];

  @ApiProperty()
  @Column({
    type: 'simple-json',
    nullable: true,
  })
  material?: string[];

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
  })
  homeworkDescription: string;

  @ApiProperty()
  @Column({
    type: 'simple-json',
    nullable: true,
  })
  homeworkMaterial?: string[];

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: true,
  })
  testUrl?: string;

  @ApiProperty()
  @CreateDateColumn({
    type: 'timestamp',
    nullable: false,
  })
  time: Date;

  @ApiProperty()
  @Column({
    type: 'integer',
    nullable: false,
  })
  order: number;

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

  @OneToMany(() => Homework, (homework) => homework.lesson)
  homeworks: Homework[];

  @ManyToOne(() => Course, (course) => course.lessons)
  course: Course;

  @OneToMany(() => Note, (note) => note.lesson)
  notes: Note[];
}
