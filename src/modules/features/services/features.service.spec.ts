import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { FeaturesService } from './features.service';
import { FeaturesRepository } from '../repositories/features.repository';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { Feature } from '../entities/feature.entity';
import { CreateFeatureInput } from '../dto/inputs/create-feature.input';
import { FindFeaturesInput } from '../dto/inputs/find-features.input';

const mockFeature = (): Feature => ({
  id: 'uuid-1',
  key: 'feature-key',
  displayName: 'My Feature',
  description: null,
  category: null,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
});

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
};

const mockAppLogger = () => ({
  forContext: jest.fn().mockReturnValue({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  }),
});

const mockRepository = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOneBy: jest.fn(),
  findByKey: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  parsePaginate: jest.fn(),
});

describe('FeaturesService', () => {
  let service: FeaturesService;
  let repository: ReturnType<typeof mockRepository>;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeaturesService,
        { provide: AppLogger, useFactory: mockAppLogger },
        { provide: FeaturesRepository, useFactory: mockRepository },
      ],
    }).compile();

    service = module.get<FeaturesService>(FeaturesService);
    repository = module.get(FeaturesRepository);
  });

  describe('create()', () => {
    it('creates and returns a feature', async () => {
      const dto: CreateFeatureInput = {
        key: 'feature-key',
        displayName: 'My Feature',
      };
      const feature = mockFeature();
      repository.findByKey.mockResolvedValue(null);
      repository.create.mockReturnValue(feature);
      repository.save.mockResolvedValue(feature);

      const result = await service.create(dto);

      expect(repository.findByKey).toHaveBeenCalledWith('feature-key');
      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(result.key).toBe(feature.key);
    });

    it('throws ConflictException when key already exists', async () => {
      repository.findByKey.mockResolvedValue(mockFeature());

      await expect(
        service.create({ key: 'feature-key', displayName: 'My Feature' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll()', () => {
    const baseQuery: FindFeaturesInput = { page: 1, perPage: 10 };

    it('returns paginated features', async () => {
      const pagination = {
        items: [mockFeature()],
        total_items: 1,
        item_count: 1,
        items_per_page: 10,
        total_pages: 1,
        current_page: 1,
      };
      repository.parsePaginate.mockResolvedValue(pagination);

      const result = await service.findAll(baseQuery);

      expect(result.items).toHaveLength(1);
    });
  });

  describe('findOne()', () => {
    it('returns a feature by id', async () => {
      const feature = mockFeature();
      repository.findOneBy.mockResolvedValue(feature);

      const result = await service.findOne('uuid-1');

      expect(result.id).toBe(feature.id);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove()', () => {
    it('removes the feature', async () => {
      const feature = mockFeature();
      repository.findOneBy.mockResolvedValue(feature);
      repository.remove.mockResolvedValue(undefined);

      await service.remove('uuid-1');

      expect(repository.remove).toHaveBeenCalledWith(feature);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.remove('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
