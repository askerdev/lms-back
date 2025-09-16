import { Payments } from '../../modules/payments/payments.entity';
import { PaymentTypes } from '../enums';
import { BadRequestException } from '@nestjs/common';

export const paymentCalculator = (balance: number, payment: Payments) => {
  switch (payment.type) {
    case PaymentTypes.increment:
      return balance + payment.amount;
    case PaymentTypes.decrement:
      return balance - payment.amount;
    default:
      throw new BadRequestException('Ошибка расчета баланса');
  }
};
