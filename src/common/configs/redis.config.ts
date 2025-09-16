import { ConfigService, ConfigModule } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-store';

export const RedisConfig = {
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService): Promise<unknown> => ({
    isGlobal: true,
    store: redisStore,
    host: configService.get('redis.host'),
    port: configService.get('redis.port'),
    password: configService.get('redis.password'),
  }),
  inject: [ConfigService],
};
