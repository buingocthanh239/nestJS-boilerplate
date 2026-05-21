import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { OrganizationsRepository } from '../repositories/organizations.repository';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { Organization, EOrgPlan } from '../entities/organization.entity';
import { CreateOrganizationInput } from '../dto/inputs/create-organization.input';
import { UpdateOrganizationInput } from '../dto/inputs/update-organization.input';
import { FindOrganizationsInput } from '../dto/inputs/find-organizations.input';

const mockOrg = (): Organization => ({
  id: 'uuid-1',
  name: 'Acme Corp',
  slug: 'acme-corp',
  plan: EOrgPlan.FREE,
  isActive: true,
  settings: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
};

const mockAppLogger = () => ({
  forContext: jest.fn().mockReturnValue({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
});

const mockRepository = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOneBy: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  parsePaginate: jest.fn(),
});

describe('OrganizationsService', () => {
  let service: OrganizationsService;
  let repository: ReturnType<typeof mockRepository>;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        { provide: AppLogger, useFactory: mockAppLogger },
        { provide: OrganizationsRepository, useFactory: mockRepository },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);
    repository = module.get(OrganizationsRepository);
  });

  describe('create()', () => {
    it('creates and returns an organization', async () => {
      const dto: CreateOrganizationInput = {
        name: 'Acme Corp',
        slug: 'acme-corp',
      };
      const org = mockOrg();
      repository.create.mockReturnValue(org);
      repository.save.mockResolvedValue(org);

      const result = await service.create(dto);

      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalledWith(org);
      expect(result.id).toBe(org.id);
      expect(result.name).toBe(org.name);
    });
  });

  describe('findAll()', () => {
    const baseQuery: FindOrganizationsInput = { page: 1, perPage: 10 };

    const makePagination = (items: Organization[]) => ({
      items,
      total_items: items.length,
      item_count: items.length,
      items_per_page: 10,
      total_pages: 1,
      current_page: 1,
    });

    it('returns paginated organizations', async () => {
      const pagination = makePagination([mockOrg()]);
      repository.parsePaginate.mockResolvedValue(pagination);

      const result = await service.findAll(baseQuery);

      expect(repository.createQueryBuilder).toHaveBeenCalledWith('org');
      expect(result.items).toHaveLength(1);
      expect(result.total_items).toBe(1);
    });

    it('applies search filter when provided', async () => {
      const pagination = makePagination([mockOrg()]);
      repository.parsePaginate.mockResolvedValue(pagination);

      await service.findAll({ ...baseQuery, search: 'acme' });

      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'org.name ILIKE :search OR org.slug ILIKE :search',
        { search: '%acme%' },
      );
    });
  });

  describe('findOne()', () => {
    it('returns an organization by id', async () => {
      const org = mockOrg();
      repository.findOneBy.mockResolvedValue(org);

      const result = await service.findOne('uuid-1');

      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 'uuid-1' });
      expect(result.id).toBe(org.id);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update()', () => {
    it('updates and returns the organization', async () => {
      const org = mockOrg();
      const dto: UpdateOrganizationInput = { name: 'Updated Corp' };
      const updated = { ...org, ...dto };

      repository.findOneBy.mockResolvedValue(org);
      repository.save.mockResolvedValue(updated);

      const result = await service.update('uuid-1', dto);

      expect(result.name).toBe('Updated Corp');
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.update('uuid-missing', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove()', () => {
    it('removes the organization', async () => {
      const org = mockOrg();
      repository.findOneBy.mockResolvedValue(org);
      repository.remove.mockResolvedValue(undefined);

      await service.remove('uuid-1');

      expect(repository.remove).toHaveBeenCalledWith(org);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.remove('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
