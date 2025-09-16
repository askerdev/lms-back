import {
  Column,
  Entity,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Subject } from '../subjects/subjects.entity';
import { User } from './user.entity';
import { Subscriptions } from '../subscriptions/subscriptions.entity';
import { Homework } from '../homeworks/homework.entity';

@Entity({ name: 'curator' })
export class Curator {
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

  @OneToOne(() => User, (user) => user.curator, { onDelete: 'CASCADE' })
  user: User;

  @ManyToMany(() => Subject, (subject) => subject.curators)
  subjects: Subject[];

  @OneToMany(() => Subscriptions, (subscription) => subscription.curator)
  subscriptions: Subscriptions[];

  @OneToMany(() => Homework, (homework) => homework.curator)
  homeworks: Homework[];
}
