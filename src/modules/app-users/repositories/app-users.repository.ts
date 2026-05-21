import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { AppUser } from '../entities/app-user.entity';
import { FindAllQueryBase } from 'src/common/base/query';
import { PaginationDataResponse } from 'src/common/base/response';

@Injectable()
export class AppUsersRepository extends RepositoryBase<AppUser> {
  constructor(@InjectRepository(AppUser) repository: Repository<AppUser>) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  async findByEmail(email: string): Promise<AppUser | null> {
    return this.findOne({ where: { email } });
  }

  async findByOrgId(
    orgId: string,
    pagination: FindAllQueryBase,
  ): Promise<PaginationDataResponse<AppUser>> {
    const qb = this.createQueryBuilder('appUser').where(
      'appUser.orgId = :orgId',
      { orgId },
    );

    return this.parsePaginate(qb, {
      page: pagination.page,
      limit: pagination.perPage,
    });
  }
}
