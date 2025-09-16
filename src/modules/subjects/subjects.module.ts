import { Module } from '@nestjs/common';

import { SubjectsController } from './subjects.controller';
import { SubjectsService } from './subjects.service';
import { JwtStrategy } from '../../common/auth';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subject } from './subjects.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Subject])],
  controllers: [SubjectsController],
  providers: [SubjectsService, JwtStrategy],
})
export class SubjectsModule {}
