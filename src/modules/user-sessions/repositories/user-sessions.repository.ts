import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { UserSession } from '../entities/user-session.entity';
import { FindAllQueryBase } from 'src/common/base/query';
import { PaginationDataResponse } from 'src/common/base/response';

@Injectable()
export class UserSessionsRepository extends RepositoryBase<UserSession> {
  constructor(
    @InjectRepository(UserSession) repository: Repository<UserSession>,
  ) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  async findByUserId(
    userId: string,
    pagination: FindAllQueryBase,
  ): Promise<PaginationDataResponse<UserSession>> {
    const qb = this.createQueryBuilder('session').where(
      'session.userId = :userId',
      { userId },
    );

    return this.parsePaginate(qb, {
      page: pagination.page,
      limit: pagination.perPage,
    });
  }
}
