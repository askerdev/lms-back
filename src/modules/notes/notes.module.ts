import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Student } from '../users/student.entity';
import { Note } from './notes.entity';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Note, Student])],
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}
