import { Test, TestingModule } from '@nestjs/testing';
import { ActivityDashboardService } from './activity-dashboard.service';
import { ActivityEventRepository } from '../../activity-events/repositories/activity-event.repository';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { TopUsersQueryDto } from '../dto/inputs/top-users-query.dto';
import { TopUserRawRow } from '../dto/outputs/top-users.response.dto';

const mockLogger = {
  forContext: jest.fn().mockReturnValue({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  }),
};

const mockActivityEventRepository = {
  findTopUsersByActivity: jest.fn(),
};

describe('ActivityDashboardService', () => {
  let service: ActivityDashboardService;
  let repository: jest.Mocked<typeof mockActivityEventRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivityDashboardService,
        {
          provide: ActivityEventRepository,
          useValue: mockActivityEventRepository,
        },
        { provide: AppLogger, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<ActivityDashboardService>(ActivityDashboardService);
    repository = module.get(ActivityEventRepository);
    jest.clearAllMocks();
  });

  describe('getTopUsersByActivity', () => {
    const baseQuery: TopUsersQueryDto = {
      orgId: 'org-uuid-1',
      days: 30,
      limit: 10,
      topActionsCount: 3,
    };

    const mockRawRows: TopUserRawRow[] = [
      {
        user_id: 'user-uuid-1',
        email: 'alice@example.com',
        display_name: 'Alice',
        total_count: '342',
        last_activity_at: '2026-05-20T14:32:00Z',
        action_breakdown: [
          { action: 'view', count: '200' },
          { action: 'create', count: '80' },
          { action: 'export', count: '62' },
        ],
        top_actions: [
          { action: 'view', count: '200' },
          { action: 'create', count: '80' },
          { action: 'export', count: '62' },
        ],
      },
      {
        user_id: 'user-uuid-2',
        email: 'bob@example.com',
        display_name: 'Bob',
        total_count: '150',
        last_activity_at: '2026-05-19T09:00:00Z',
        action_breakdown: [{ action: 'view', count: '150' }],
        top_actions: [{ action: 'view', count: '150' }],
      },
    ];

    it('should return mapped top users with correct shape', async () => {
      mockActivityEventRepository.findTopUsersByActivity.mockResolvedValue(
        mockRawRows,
      );

      const result = await service.getTopUsersByActivity(baseQuery);

      expect(result.items).toHaveLength(2);
      expect(result.totalItems).toBe(2);

      const alice = result.items[0];
      expect(alice.userId).toBe('user-uuid-1');
      expect(alice.email).toBe('alice@example.com');
      expect(alice.displayName).toBe('Alice');
      expect(alice.totalCount).toBe(342);
      expect(alice.lastActivityAt).toBeInstanceOf(Date);
      expect(alice.actionBreakdown).toHaveLength(3);
      expect(alice.topActions).toHaveLength(3);
      expect(alice.actionBreakdown[0]).toEqual({ action: 'view', count: 200 });
    });

    it('should coerce string counts from raw SQL to numbers', async () => {
      mockActivityEventRepository.findTopUsersByActivity.mockResolvedValue(
        mockRawRows,
      );

      const result = await service.getTopUsersByActivity(baseQuery);

      expect(typeof result.items[0].totalCount).toBe('number');
      expect(typeof result.items[0].actionBreakdown[0].count).toBe('number');
    });

    it('should return empty items when no activity found', async () => {
      mockActivityEventRepository.findTopUsersByActivity.mockResolvedValue([]);

      const result = await service.getTopUsersByActivity(baseQuery);

      expect(result.items).toHaveLength(0);
      expect(result.totalItems).toBe(0);
    });

    it('should pass resolved date range to repository', async () => {
      mockActivityEventRepository.findTopUsersByActivity.mockResolvedValue([]);

      await service.getTopUsersByActivity(baseQuery);

      const call =
        mockActivityEventRepository.findTopUsersByActivity.mock.calls[0][0];
      expect(call.orgId).toBe('org-uuid-1');
      expect(call.limit).toBe(10);
      expect(call.topActionsCount).toBe(3);
      expect(call.fromDate).toBeInstanceOf(Date);
      expect(call.toDate).toBeInstanceOf(Date);
      // toDate should be end of today
      expect(call.toDate.getHours()).toBe(23);
    });

    it('should use explicit fromDate/toDate when provided', async () => {
      mockActivityEventRepository.findTopUsersByActivity.mockResolvedValue([]);

      const query: TopUsersQueryDto = {
        ...baseQuery,
        fromDate: '2026-04-01',
        toDate: '2026-04-30',
      };

      await service.getTopUsersByActivity(query);

      const call =
        mockActivityEventRepository.findTopUsersByActivity.mock.calls[0][0];
      expect(call.fromDate).toEqual(new Date('2026-04-01'));
    });

    it('should handle null action_breakdown gracefully', async () => {
      const rowWithNulls: TopUserRawRow = {
        ...mockRawRows[0],
        action_breakdown: null,
        top_actions: null,
      };
      mockActivityEventRepository.findTopUsersByActivity.mockResolvedValue([
        rowWithNulls,
      ]);

      const result = await service.getTopUsersByActivity(baseQuery);

      expect(result.items[0].actionBreakdown).toEqual([]);
      expect(result.items[0].topActions).toEqual([]);
    });
  });
});
