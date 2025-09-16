import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Teacher } from '../users/teacher.entity';
import { Curator } from '../users/curator.entity';

@Entity({ name: 'subject' })
export class Subject {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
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

  @OneToMany(() => Teacher, (teacher) => teacher.subject)
  teachers: Teacher[];

  @ManyToMany(() => Curator, (curator) => curator.subjects)
  @JoinTable()
  curators: Curator[];
}
