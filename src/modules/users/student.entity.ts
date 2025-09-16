import {
  Column,
  Entity,
  JoinTable,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';
import { Payments } from '../payments/payments.entity';
import { Subscriptions } from '../subscriptions/subscriptions.entity';
import { Homework } from '../homeworks/homework.entity';
import { Note } from '../notes/notes.entity';

@Entity({ name: 'student' })
export class Student {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, (user) => user.student, { onDelete: 'CASCADE' })
  user: User;

  @ApiProperty()
  @Column({
    type: 'integer',
    nullable: false,
    default: 0,
  })
  balance: number;

  @OneToMany(() => Payments, (payments) => payments.student)
  payments: Payments[];

  @OneToMany(() => Homework, (homework) => homework.student)
  homeworks: Homework[];

  @OneToMany(() => Subscriptions, (subscriptions) => subscriptions.student)
  @JoinTable()
  subscriptions: Subscriptions[];

  @OneToMany(() => Note, (note) => note.student)
  notes: Note[];
}
