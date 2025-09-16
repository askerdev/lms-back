import { User } from '../users/user.entity';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER, Inject, Injectable } from '@nestjs/common';
import { TAuthConfigs } from '../../common/types';
import { TRoom } from '../chat/types';

@Injectable()
export class CacheService {
  private readonly authConfigs: TAuthConfigs;

  constructor(
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: any,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {
    this.authConfigs = this.configService.get('auth');
  }

  setUserProfile(user: User) {
    return this.cacheManager.set(String(user.id), user, {
      ttl: this.authConfigs.jwtRefreshTtl,
    });
  }

  get<T>(key: string): Promise<T> {
    return this.cacheManager.get(key);
  }

  delete<T>(key: string): Promise<T> {
    return this.cacheManager.del(key);
  }

  setRoom(name: string, room: TRoom): Promise<void> {
    return this.cacheManager.set(name, room);
  }

  getRoom(name: string): Promise<TRoom> {
    return this.cacheManager.get(name);
  }

  deleteRoom(name: string): Promise<void> {
    return this.cacheManager.delete(name);
  }
}
