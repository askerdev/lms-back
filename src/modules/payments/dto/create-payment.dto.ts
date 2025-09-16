import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsString } from 'class-validator';
import { PaymentTypes } from '../../../common/enums';

export class CreatePaymentDto {
  @ApiProperty()
  @IsNumber()
  amount: number;

  @ApiProperty()
  @IsString()
  user: string;

  @ApiProperty({ enum: PaymentTypes })
  @IsEnum(PaymentTypes)
  type: PaymentTypes;
}

export class CreatePaymentServiceDto {
  @ApiProperty()
  @IsNumber()
  amount: number;
}

export type PaymentInfo = {
  type: string;
  event: string;
  object: {
    id: string;
    status: string;
    amount: {
      value: string;
      currency: string;
    };
    income_amount: {
      value: string;
      currency: string;
    };
    description: string;
    recipient: {
      account_id: string;
      gateway_id: string;
    };
    payment_method: {
      type: string;
      id: string;
      saved: boolean;
      status: string;
      title: string;
      account_number: string;
    };
    captured_at: string;
    created_at: string;
    test: boolean;
    refunded_amount: {
      value: string;
      currency: string;
    };
    paid: boolean;
    refundable: boolean;
    receipt_registration: string;
  };
};
