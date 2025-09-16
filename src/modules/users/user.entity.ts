import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { AllRoles } from '../../common/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Teacher } from './teacher.entity';
import { Student } from './student.entity';
import { Curator } from './curator.entity';

@Entity({ name: 'users' })
export class User {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
    unique: true,
  })
  email: string;

  @Exclude({ toPlainOnly: true })
  @Column({
    type: 'varchar',
    nullable: false,
  })
  password: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: true,
  })
  phone: string;

  @ApiProperty()
  @Column({
    type: 'boolean',
    default: false,
  })
  blocked: boolean;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: false,
  })
  name: string;

  @ApiProperty({ enum: AllRoles })
  @Column({
    type: 'enum',
    enum: AllRoles,
  })
  role?: AllRoles;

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

  @OneToOne(() => Teacher)
  @JoinColumn()
  teacher?: Teacher;

  @OneToOne(() => Student)
  @JoinColumn()
  student?: Student;

  @OneToOne(() => Curator)
  @JoinColumn()
  curator?: Curator;
}
