import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtGuard, JwtRefreshGuard, LocalAuthGuard } from '../../common/auth';
import { ReqUser } from '../../common/decorators';
import { ErrorOutDto, SuccessOutDto, THttpOut } from '../../common/types';
import { User } from '../users/user.entity';
import { AuthService } from './auth.service';
import { LoginDto } from './dto';
import { UserCreateDto } from '../users/dto';
import { UsersService } from '../users/users.service';

@ApiTags('Auth')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @ApiBody({ type: LoginDto })
  @UseGuards(LocalAuthGuard)
  @Post('/login')
  async login(@ReqUser() user: User, @Body() body: LoginDto): THttpOut {
    try {
      const jwt = await this.authService.generateTokens(user, body?.remember);

      return new SuccessOutDto(user, jwt);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiResponse({ type: User })
  @ApiBearerAuth()
  @Get('/profile')
  @UseGuards(JwtGuard)
  async getProfile(@ReqUser() user: User): THttpOut<User> {
    try {
      const data = await this.usersService.getUser(user.id);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiResponse({ type: User })
  @Post('/register')
  async registerUser(@Body() body: UserCreateDto): THttpOut<User> {
    try {
      const data = await this.usersService.createUser(body);

      return new SuccessOutDto(data);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtRefreshGuard)
  @Get('/refresh')
  async refreshToken(@ReqUser() user: User): THttpOut {
    try {
      const jwt = await this.authService.generateTokens(user);

      return new SuccessOutDto(null, jwt);
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @Get('/logout')
  async logout(@ReqUser() user: User): THttpOut {
    try {
      await this.authService.removeTokens(user);

      return new SuccessOutDto();
    } catch (error) {
      return new ErrorOutDto(error);
    }
  }
}
