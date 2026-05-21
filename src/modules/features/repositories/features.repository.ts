import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { Feature } from '../entities/feature.entity';

@Injectable()
export class FeaturesRepository extends RepositoryBase<Feature> {
  constructor(@InjectRepository(Feature) repository: Repository<Feature>) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  async findByKey(key: string): Promise<Feature | null> {
    return this.findOne({ where: { key } });
  }
}
