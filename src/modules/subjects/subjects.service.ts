import { SubjectsDto, SubjectOutDto } from './dto/subjects.dto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Repository, UpdateResult } from 'typeorm';
import { Subject } from './subjects.entity';

@Injectable()
export class SubjectsService {
  constructor(
    @InjectRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
  ) {}

  async createSubject(payload: SubjectsDto): Promise<Subject> {
    return this.subjectRepository.save(payload);
  }

  getSubjectById(id: string): Promise<Subject> {
    return this.subjectRepository.findOneBy({ id });
  }

  async getSubjects(): Promise<SubjectOutDto> {
    const list = await this.subjectRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      list,
    };
  }

  editSubject(id: string, payload: SubjectsDto): Promise<UpdateResult> {
    return this.subjectRepository
      .createQueryBuilder()
      .update()
      .set(payload)
      .where('id = :id', { id })
      .execute();
  }

  deleteDocs(id: string): Promise<DeleteResult> {
    return this.subjectRepository.delete({ id });
  }
}
