import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Student } from '../users/student.entity';
import { Chat } from './chat.entity';
import { Curator } from '../users/curator.entity';

@Entity({ name: 'room' })
export class Room {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
    unique: true,
  })
  name: string;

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

  @ManyToOne(() => Curator, (curator) => curator.id)
  @JoinColumn()
  curator: Curator;

  @ManyToOne(() => Student, (student) => student.id)
  @JoinColumn()
  student: Student;

  @OneToMany(() => Chat, (chat) => chat.id)
  chat: Chat[];
}
