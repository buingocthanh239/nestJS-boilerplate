import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AppUsersService } from './app-users.service';
import { AppUsersRepository } from '../repositories/app-users.repository';
import { OrganizationsService } from '../../organizations/services/organizations.service';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { AppUser, EAppUserRole } from '../entities/app-user.entity';
import { CreateAppUserInput } from '../dto/inputs/create-app-user.input';
import { FindAppUsersInput } from '../dto/inputs/find-app-users.input';

const mockUser = (): AppUser => ({
  id: 'uuid-1',
  orgId: 'org-uuid-1',
  email: 'user@example.com',
  displayName: 'John Doe',
  role: EAppUserRole.MEMBER,
  isActive: true,
  lastSeenAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  organization: null as any,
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
  remove: jest.fn(),
  createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  parsePaginate: jest.fn(),
});

const mockOrganizationsService = () => ({
  findOne: jest.fn(),
});

describe('AppUsersService', () => {
  let service: AppUsersService;
  let repository: ReturnType<typeof mockRepository>;
  let organizationsService: ReturnType<typeof mockOrganizationsService>;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppUsersService,
        { provide: AppLogger, useFactory: mockAppLogger },
        { provide: AppUsersRepository, useFactory: mockRepository },
        { provide: OrganizationsService, useFactory: mockOrganizationsService },
      ],
    }).compile();

    service = module.get<AppUsersService>(AppUsersService);
    repository = module.get(AppUsersRepository);
    organizationsService = module.get(OrganizationsService);
  });

  describe('create()', () => {
    it('creates and returns an app user', async () => {
      const dto: CreateAppUserInput = {
        orgId: 'org-uuid-1',
        email: 'user@example.com',
        displayName: 'John Doe',
      };
      const user = mockUser();
      organizationsService.findOne.mockResolvedValue({ id: 'org-uuid-1' });
      repository.create.mockReturnValue(user);
      repository.save.mockResolvedValue(user);

      const result = await service.create(dto);

      expect(organizationsService.findOne).toHaveBeenCalledWith('org-uuid-1');
      expect(result.email).toBe(user.email);
    });

    it('throws NotFoundException when org does not exist', async () => {
      organizationsService.findOne.mockRejectedValue(new NotFoundException());

      await expect(
        service.create({
          orgId: 'bad-org',
          email: 'u@e.com',
          displayName: 'John',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll()', () => {
    const baseQuery: FindAppUsersInput = { page: 1, perPage: 10 };

    it('returns paginated app users', async () => {
      const pagination = {
        items: [mockUser()],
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

    it('filters by orgId when provided', async () => {
      const pagination = {
        items: [],
        total_items: 0,
        item_count: 0,
        items_per_page: 10,
        total_pages: 0,
        current_page: 1,
      };
      repository.parsePaginate.mockResolvedValue(pagination);

      await service.findAll({ ...baseQuery, orgId: 'org-uuid-1' });

      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'appUser.orgId = :orgId',
        { orgId: 'org-uuid-1' },
      );
    });
  });

  describe('findOne()', () => {
    it('returns a user by id', async () => {
      const user = mockUser();
      repository.findOneBy.mockResolvedValue(user);

      const result = await service.findOne('uuid-1');

      expect(result.id).toBe(user.id);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove()', () => {
    it('removes the user', async () => {
      const user = mockUser();
      repository.findOneBy.mockResolvedValue(user);
      repository.remove.mockResolvedValue(undefined);

      await service.remove('uuid-1');

      expect(repository.remove).toHaveBeenCalledWith(user);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.remove('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
