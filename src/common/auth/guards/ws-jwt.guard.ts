import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Socket } from 'socket.io';
import { User } from '../../../modules/users/user.entity';
import { JwtService } from '@nestjs/jwt';
import { CacheService } from '../../../modules/shared/cacheService';
import { ConfigService } from '@nestjs/config';
import { TAuthConfigs } from '../../types';

@Injectable()
export class WsJwtGuard implements CanActivate {
  private readonly authConfigs: TAuthConfigs;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly cacheService: CacheService,
  ) {
    this.authConfigs = this.configService.get('auth');
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    if (context.getType() !== 'ws') {
      return true;
    }

    const client: Socket = context.switchToWs().getClient();
    WsJwtGuard.validateToken(
      client,
      this.jwtService,
      this.authConfigs,
      this.cacheService,
    );

    return false;
  }

  static async validateToken(
    client: Socket,
    jwtService: JwtService,
    authConfigs: TAuthConfigs,
    cacheService: CacheService,
  ): Promise<User> {
    const { authorization } = client.handshake.headers;
    const token = authorization.split(' ')[1];
    const payload = jwtService.verify(token, {
      secret: authConfigs.jwtSecret,
    });

    const user = await cacheService.get<User>(payload.id);

    if (!user) {
      throw new UnauthorizedException('Invalid token!');
    }

    return user;
  }
}
