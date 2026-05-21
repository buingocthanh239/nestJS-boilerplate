import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { ActivityDailySummary } from '../entities/activity-daily-summary.entity';

@Injectable()
export class ActivityDailySummaryRepository extends RepositoryBase<ActivityDailySummary> {
  constructor(
    @InjectRepository(ActivityDailySummary)
    repo: Repository<ActivityDailySummary>,
  ) {
    super(repo.target, repo.manager, repo.queryRunner);
  }

  async upsertDailySummary(
    orgId: string,
    userId: string,
    featureId: string,
    date: string,
    eventCount: number,
    sessionCount: number,
    totalDurationSec: number,
    uniqueActions: number,
  ): Promise<void> {
    await this.createQueryBuilder()
      .insert()
      .into(ActivityDailySummary)
      .values({
        orgId,
        userId,
        featureId,
        summaryDate: date,
        eventCount,
        sessionCount,
        totalDurationSec,
        uniqueActions,
      })
      .orUpdate(
        [
          'event_count',
          'session_count',
          'total_duration_sec',
          'unique_actions',
        ],
        ['org_id', 'user_id', 'feature_id', 'summary_date'],
      )
      .execute();
  }
}
