import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { Cat } from '../entities/cat.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CatRepository extends RepositoryBase<Cat> {
  constructor(@InjectRepository(Cat) repository: Repository<Cat>) {
    super(repository.target, repository.manager, repository.queryRunner);
  }
}
