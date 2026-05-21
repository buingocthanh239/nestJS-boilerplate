import { Injectable, NotFoundException } from '@nestjs/common';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { PaginationDataResponse } from 'src/common/base/response';
import { AppUsersRepository } from '../repositories/app-users.repository';
import { OrganizationsService } from '../../organizations/services/organizations.service';
import { CreateAppUserInput } from '../dto/inputs/create-app-user.input';
import { UpdateAppUserInput } from '../dto/inputs/update-app-user.input';
import { FindAppUsersInput } from '../dto/inputs/find-app-users.input';
import { AppUserOutput } from '../dto/outputs/app-user.output';

@Injectable()
export class AppUsersService {
  private readonly logger: ReturnType<AppLogger['forContext']>;

  constructor(
    private readonly appUsersRepository: AppUsersRepository,
    private readonly organizationsService: OrganizationsService,
    private readonly appLogger: AppLogger,
  ) {
    this.logger = appLogger.forContext(AppUsersService.name);
  }

  async create(dto: CreateAppUserInput): Promise<AppUserOutput> {
    this.logger.log('Creating app user', {
      email: dto.email,
      orgId: dto.orgId,
    });

    await this.organizationsService.findOne(dto.orgId);

    const user = this.appUsersRepository.create(dto);
    const saved = await this.appUsersRepository.save(user);
    return AppUserOutput.fromEntity(saved);
  }

  async findAll(
    query: FindAppUsersInput,
  ): Promise<PaginationDataResponse<AppUserOutput>> {
    const qb = this.appUsersRepository.createQueryBuilder('appUser');

    if (query.orgId) {
      qb.where('appUser.orgId = :orgId', { orgId: query.orgId });
    }

    if (query.search) {
      qb.andWhere(
        'appUser.email ILIKE :search OR appUser.displayName ILIKE :search',
        { search: `%${query.search}%` },
      );
    }

    qb.orderBy('appUser.createdAt', 'DESC');

    const pagination = await this.appUsersRepository.parsePaginate(qb, {
      page: query.page,
      limit: query.perPage,
    });

    pagination.items = AppUserOutput.fromEntities(pagination.items);

    return pagination;
  }

  async findOne(id: string): Promise<AppUserOutput> {
    const user = await this.appUsersRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`AppUser with ID ${id} not found`);
    }
    return AppUserOutput.fromEntity(user);
  }

  async update(id: string, dto: UpdateAppUserInput): Promise<AppUserOutput> {
    const user = await this.appUsersRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`AppUser with ID ${id} not found`);
    }
    Object.assign(user, dto);
    const updated = await this.appUsersRepository.save(user);
    return AppUserOutput.fromEntity(updated);
  }

  async remove(id: string): Promise<void> {
    const user = await this.appUsersRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`AppUser with ID ${id} not found`);
    }
    await this.appUsersRepository.remove(user);
  }
}
