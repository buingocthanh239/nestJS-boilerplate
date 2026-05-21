import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { Organization } from '../entities/organization.entity';

@Injectable()
export class OrganizationsRepository extends RepositoryBase<Organization> {
  constructor(
    @InjectRepository(Organization) repository: Repository<Organization>,
  ) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  async findBySlug(slug: string): Promise<Organization | null> {
    return this.findOne({ where: { slug } });
  }
}
