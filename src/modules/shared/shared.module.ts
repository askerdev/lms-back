import { CacheService } from './cacheService';
import { Module, Global, CacheModule } from '@nestjs/common';
import { RedisConfig } from '../../common/configs';

@Global()
@Module({
  imports: [CacheModule.registerAsync(RedisConfig)],
  providers: [CacheService],
  exports: [CacheService],
})
export class SharedModule {}
