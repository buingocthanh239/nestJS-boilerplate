import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UserSessionsService } from './user-sessions.service';
import { UserSessionsRepository } from '../repositories/user-sessions.repository';
import { AppUsersService } from '../../app-users/services/app-users.service';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { UserSession } from '../entities/user-session.entity';
import { CreateUserSessionInput } from '../dto/inputs/create-user-session.input';

const startedAt = new Date('2026-01-01T10:00:00Z');

const mockSession = (): UserSession => ({
  id: 'uuid-1',
  userId: 'user-uuid-1',
  orgId: 'org-uuid-1',
  startedAt,
  endedAt: null,
  durationSeconds: null,
  ipAddress: null,
  userAgent: null,
  authTokenId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  user: null as any,
});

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
});

const mockAppUsersService = () => ({
  findOne: jest.fn(),
});

describe('UserSessionsService', () => {
  let service: UserSessionsService;
  let repository: ReturnType<typeof mockRepository>;
  let appUsersService: ReturnType<typeof mockAppUsersService>;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserSessionsService,
        { provide: AppLogger, useFactory: mockAppLogger },
        { provide: UserSessionsRepository, useFactory: mockRepository },
        { provide: AppUsersService, useFactory: mockAppUsersService },
      ],
    }).compile();

    service = module.get<UserSessionsService>(UserSessionsService);
    repository = module.get(UserSessionsRepository);
    appUsersService = module.get(AppUsersService);
  });

  describe('create()', () => {
    it('creates and returns a session', async () => {
      const dto: CreateUserSessionInput = {
        userId: 'user-uuid-1',
        orgId: 'org-uuid-1',
      };
      const session = mockSession();
      appUsersService.findOne.mockResolvedValue({ id: 'user-uuid-1' });
      repository.create.mockReturnValue(session);
      repository.save.mockResolvedValue(session);

      const result = await service.create(dto);

      expect(appUsersService.findOne).toHaveBeenCalledWith('user-uuid-1');
      expect(result.userId).toBe(session.userId);
    });

    it('throws NotFoundException when user does not exist', async () => {
      appUsersService.findOne.mockRejectedValue(new NotFoundException());

      await expect(
        service.create({ userId: 'bad-user', orgId: 'org-1' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne()', () => {
    it('returns a session by id', async () => {
      const session = mockSession();
      repository.findOneBy.mockResolvedValue(session);

      const result = await service.findOne('uuid-1');

      expect(result.id).toBe(session.id);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('uuid-missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('endSession()', () => {
    it('ends a session and calculates duration', async () => {
      const session = mockSession();
      const endedAt = new Date('2026-01-01T11:00:00Z');
      const expected = { ...session, endedAt, durationSeconds: 3600 };

      repository.findOneBy.mockResolvedValue(session);
      repository.save.mockResolvedValue(expected);

      const result = await service.endSession('uuid-1', {
        endedAt: endedAt.toISOString(),
      });

      expect(result.durationSeconds).toBe(3600);
      expect(result.endedAt).toEqual(endedAt);
    });

    it('uses current time when endedAt is not provided', async () => {
      const session = mockSession();
      repository.findOneBy.mockResolvedValue(session);
      repository.save.mockImplementation((s) => Promise.resolve(s));

      const result = await service.endSession('uuid-1', {});

      expect(result.endedAt).toBeInstanceOf(Date);
      expect(result.durationSeconds).toBeGreaterThanOrEqual(0);
    });

    it('throws NotFoundException when not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.endSession('uuid-missing', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
