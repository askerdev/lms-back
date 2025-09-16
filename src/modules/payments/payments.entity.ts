import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PaymentSource, PaymentTypes } from '../../common/enums';
import { Student } from '../users/student.entity';

@Entity({ name: 'payments' })
export class Payments {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @ApiProperty()
  @Column({
    type: 'varchar',
    nullable: true,
  })
  paymentInfoId?: string;

  @ApiProperty()
  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
  })
  isSuccess?: boolean;

  @ApiProperty()
  @Column({
    type: 'integer',
    nullable: false,
    default: 0,
  })
  amount: number;

  @ApiProperty({ enum: PaymentTypes })
  @Column({
    type: 'enum',
    enum: PaymentTypes,
  })
  type: PaymentTypes;

  @ApiProperty({ enum: PaymentSource })
  @Column({
    type: 'enum',
    enum: PaymentSource,
  })
  source: PaymentSource;

  @ApiProperty()
  @Column({
    type: 'json',
    nullable: true,
  })
  request: any;

  @ApiProperty()
  @Column({
    type: 'json',
    nullable: true,
  })
  response: any;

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

  @ManyToOne(() => Student, (student) => student.payments)
  student: Student;
}
