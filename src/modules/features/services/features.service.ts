import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { PaginationDataResponse } from 'src/common/base/response';
import { FeaturesRepository } from '../repositories/features.repository';
import { CreateFeatureInput } from '../dto/inputs/create-feature.input';
import { UpdateFeatureInput } from '../dto/inputs/update-feature.input';
import { FindFeaturesInput } from '../dto/inputs/find-features.input';
import { FeatureOutput } from '../dto/outputs/feature.output';

@Injectable()
export class FeaturesService {
  private readonly logger: ReturnType<AppLogger['forContext']>;

  constructor(
    private readonly featuresRepository: FeaturesRepository,
    private readonly appLogger: AppLogger,
  ) {
    this.logger = appLogger.forContext(FeaturesService.name);
  }

  async create(dto: CreateFeatureInput): Promise<FeatureOutput> {
    this.logger.log('Creating feature', { key: dto.key });

    const existing = await this.featuresRepository.findByKey(dto.key);
    if (existing) {
      throw new ConflictException(
        `Feature with key '${dto.key}' already exists`,
      );
    }

    const feature = this.featuresRepository.create(dto);
    const saved = await this.featuresRepository.save(feature);
    return FeatureOutput.fromEntity(saved);
  }

  async findAll(
    query: FindFeaturesInput,
  ): Promise<PaginationDataResponse<FeatureOutput>> {
    const qb = this.featuresRepository.createQueryBuilder('feature');

    if (query.search) {
      qb.where(
        'feature.key ILIKE :search OR feature.displayName ILIKE :search',
        { search: `%${query.search}%` },
      );
    }

    if (query.category) {
      qb.andWhere('feature.category = :category', { category: query.category });
    }

    if (query.isActive !== undefined) {
      qb.andWhere('feature.isActive = :isActive', { isActive: query.isActive });
    }

    qb.orderBy('feature.createdAt', 'DESC');

    const pagination = await this.featuresRepository.parsePaginate(qb, {
      page: query.page,
      limit: query.perPage,
    });

    pagination.items = FeatureOutput.fromEntities(pagination.items);

    return pagination;
  }

  async findOne(id: string): Promise<FeatureOutput> {
    const feature = await this.featuresRepository.findOneBy({ id });
    if (!feature) {
      throw new NotFoundException(`Feature with ID ${id} not found`);
    }
    return FeatureOutput.fromEntity(feature);
  }

  async update(id: string, dto: UpdateFeatureInput): Promise<FeatureOutput> {
    const feature = await this.featuresRepository.findOneBy({ id });
    if (!feature) {
      throw new NotFoundException(`Feature with ID ${id} not found`);
    }
    Object.assign(feature, dto);
    const updated = await this.featuresRepository.save(feature);
    return FeatureOutput.fromEntity(updated);
  }

  async remove(id: string): Promise<void> {
    const feature = await this.featuresRepository.findOneBy({ id });
    if (!feature) {
      throw new NotFoundException(`Feature with ID ${id} not found`);
    }
    await this.featuresRepository.remove(feature);
  }
}
