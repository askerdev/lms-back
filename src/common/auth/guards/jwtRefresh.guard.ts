import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {
  handleRequest(_, user) {
    if (!user) {
      throw new UnauthorizedException('Invalid token!');
    }

    return user;
  }
}
