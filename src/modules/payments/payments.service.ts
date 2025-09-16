import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CreatePaymentDto,
  CreatePaymentServiceDto,
  PaymentInfo,
} from './dto/create-payment.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Payments } from './payments.entity';
import { PaymentSource, PaymentTypes } from '../../common/enums';
import { Student } from '../users/student.entity';
import { paymentCalculator } from '../../common/helpers/paymentCalculator';
import { User } from '../users/user.entity';
import { Course } from '../courses/course.entity';
import { TYookassaConfigs } from '../../common/types';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class PaymentsService {
  private readonly yookassaConfig: TYookassaConfigs;

  constructor(
    @InjectRepository(Payments)
    private readonly paymentsRepository: Repository<Payments>,
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
    private dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.yookassaConfig = this.configService.get('yookassa');
  }

  createByAdmin({ user, ...payload }: CreatePaymentDto) {
    return this.dataSource.transaction(async (em) => {
      const paymentsRepository = em.getRepository(Payments);
      const studentRepository = em.getRepository(Student);

      const student = await studentRepository.findOne({
        where: { id: user },
      });

      if (!student) {
        throw new BadRequestException('Студент не найден');
      }

      const payment = await paymentsRepository.save({
        ...payload,
        source: PaymentSource.admin,
        student,
        isSuccess: true,
      });

      if (!payment.id) {
        throw new BadRequestException('Ошибка выполнения операции');
      }

      const studentResult = await studentRepository.update(
        { id: student.id },
        { balance: paymentCalculator(student.balance, payment) },
      );

      if (!studentResult) {
        throw new BadRequestException('Ошибка выполнения операции');
      }

      return payment;
    });
  }

  async createPayment(user: User, paymentId: string, amount: number) {
    const authorization = `Basic ${btoa(
      `${this.yookassaConfig.id}:${this.yookassaConfig.secret}`,
    )}`;

    const { data } = await this.httpService.axiosRef.post<any>(
      'https://api.yookassa.ru/v3/payments',
      {
        amount: {
          value: amount.toFixed(2),
          currency: 'RUB',
        },
        capture: true,
        confirmation: {
          type: 'redirect',
          return_url: `https://platform.storoom.com/student/shop`,
        },
        description: `Пополнение баланса на аккаунт ${user.email}`,
        receipt: {
          customer: {
            email: user.email,
            full_name: user.name,
            phone: user.phone,
          },
          items: [
            {
              description: `Пополнение баланса на аккаунт ${user.email}`,
              amount: {
                value: amount.toFixed(2),
                currency: 'RUB',
              },
              quantity: 1,
              measure: 'Баланс',
              vat_code: 1,
            },
          ],
        },
      },
      {
        headers: {
          Authorization: authorization,
          'Idempotence-Key': paymentId.toString(),
          'Content-Type': 'application/json',
        },
      },
    );

    return data;
  }

  buy(user: User, { amount }: CreatePaymentServiceDto) {
    return this.dataSource.transaction(async (em) => {
      const paymentsRepository = em.getRepository(Payments);

      const newPayment = await paymentsRepository.save({
        isSuccess: false,
        amount: amount,
        type: PaymentTypes.increment,
        source: PaymentSource.service,
        student: user.student,
        info: null,
      });

      const paymentInfo = await this.createPayment(
        user,
        newPayment.id,
        amount,
      ).catch((error) => {
        console.log(error);
        return error;
      });

      if (!paymentInfo?.confirmation?.confirmation_url) {
        throw new BadRequestException(
          'Ошибка совершения платежа, попробуйте позже или обратитесь к администратору.',
        );
      }

      await paymentsRepository.update(
        { id: newPayment.id },
        {
          paymentInfoId: paymentInfo.id,
          request: paymentInfo,
        },
      );

      return { paymentUrl: paymentInfo.confirmation.confirmation_url };
    });
  }

  async confirmPayment(body: PaymentInfo) {
    if (body.event === 'payment.succeeded') {
      return this.dataSource.transaction(async (em) => {
        const paymentsRepository = em.getRepository(Payments);
        const studentRepository = em.getRepository(Student);

        const payment = await paymentsRepository.findOne({
          where: { paymentInfoId: body.object.id, isSuccess: false },
          relations: ['student'],
        });

        if (!payment.id) {
          throw new BadRequestException('Ошибка выполнения операции');
        }

        await paymentsRepository.update(
          { id: payment.id },
          { isSuccess: true, response: body as any },
        );
        await studentRepository.update(
          { id: payment.student.id },
          { balance: paymentCalculator(payment.student.balance, payment) },
        );

        return true;
      });
    }
  }
}
