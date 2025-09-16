import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import {
  CreatePaymentDto,
  CreatePaymentServiceDto,
} from './dto/create-payment.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ErrorOutDto, SuccessOutDto } from '../../common/types';
import { JwtGuard } from '../../common/auth';
import { ReqUser, Roles } from '../../common/decorators';
import { AllRoles } from '../../common/enums';
import { User } from '../users/user.entity';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('/create')
  @UseGuards(JwtGuard)
  @Roles(AllRoles.admin)
  async create(@Body() payload: CreatePaymentDto) {
    try {
      return new SuccessOutDto(
        await this.paymentsService.createByAdmin(payload),
      );
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Roles(AllRoles.student)
  @Post('/service')
  async buy(@ReqUser() user: User, @Body() payload: CreatePaymentServiceDto) {
    try {
      const data = await this.paymentsService.buy(user, payload);

      return new SuccessOutDto(data);
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }

  @Post('/info')
  async info(@Body() body: any) {
    try {
      await this.paymentsService.confirmPayment(body);

      return new SuccessOutDto();
    } catch (e) {
      return new ErrorOutDto(e);
    }
  }
}
