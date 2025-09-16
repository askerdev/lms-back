import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Socket } from 'socket.io';
import { CacheService } from '../../modules/shared/cacheService';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';
import { TAuthConfigs } from '../types';

export const AuthWsMiddleware = (
  jwtService: JwtService,
  authConfigs: TAuthConfigs,
  cacheService: CacheService,
) => {
  return async (socket, next) => {
    try {
      const user = await WsJwtGuard.validateToken(
        socket,
        jwtService,
        authConfigs,
        cacheService,
      );

      socket = Object.assign(socket, {
        user,
      });
      next();
    } catch (error) {
      next(error);
    }
  };
};
