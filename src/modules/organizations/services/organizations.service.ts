import { Injectable, NotFoundException } from '@nestjs/common';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { PaginationDataResponse } from 'src/common/base/response';
import { OrganizationsRepository } from '../repositories/organizations.repository';
import { CreateOrganizationInput } from '../dto/inputs/create-organization.input';
import { UpdateOrganizationInput } from '../dto/inputs/update-organization.input';
import { FindOrganizationsInput } from '../dto/inputs/find-organizations.input';
import { OrganizationOutput } from '../dto/outputs/organization.output';

@Injectable()
export class OrganizationsService {
  private readonly logger: ReturnType<AppLogger['forContext']>;

  constructor(
    private readonly organizationsRepository: OrganizationsRepository,
    private readonly appLogger: AppLogger,
  ) {
    this.logger = appLogger.forContext(OrganizationsService.name);
  }

  async create(dto: CreateOrganizationInput): Promise<OrganizationOutput> {
    this.logger.log('Creating organization', {
      name: dto.name,
      slug: dto.slug,
    });
    const org = this.organizationsRepository.create(dto);
    const saved = await this.organizationsRepository.save(org);
    return OrganizationOutput.fromEntity(saved);
  }

  async findAll(
    query: FindOrganizationsInput,
  ): Promise<PaginationDataResponse<OrganizationOutput>> {
    const qb = this.organizationsRepository.createQueryBuilder('org');

    if (query.search) {
      qb.where('org.name ILIKE :search OR org.slug ILIKE :search', {
        search: `%${query.search}%`,
      });
    }

    qb.orderBy('org.createdAt', 'DESC');

    const pagination = await this.organizationsRepository.parsePaginate(qb, {
      page: query.page,
      limit: query.perPage,
    });

    pagination.items = OrganizationOutput.fromEntities(pagination.items);

    return pagination;
  }

  async findOne(id: string): Promise<OrganizationOutput> {
    const org = await this.organizationsRepository.findOneBy({ id });
    if (!org) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    return OrganizationOutput.fromEntity(org);
  }

  async update(
    id: string,
    dto: UpdateOrganizationInput,
  ): Promise<OrganizationOutput> {
    const org = await this.organizationsRepository.findOneBy({ id });
    if (!org) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    Object.assign(org, dto);
    const updated = await this.organizationsRepository.save(org);
    return OrganizationOutput.fromEntity(updated);
  }

  async remove(id: string): Promise<void> {
    const org = await this.organizationsRepository.findOneBy({ id });
    if (!org) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    await this.organizationsRepository.remove(org);
  }
}
