import { Module } from '@nestjs/common';

import { MediaController } from './media.controller';
import { JwtStrategy } from '../../common/auth';

@Module({
  imports: [],
  controllers: [MediaController],
  providers: [JwtStrategy],
})
export class MediaModule {}
