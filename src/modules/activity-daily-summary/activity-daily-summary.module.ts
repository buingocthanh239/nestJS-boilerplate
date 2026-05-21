import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityDailySummary } from './entities/activity-daily-summary.entity';
import { ActivityDailySummaryRepository } from './repositories/activity-daily-summary.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ActivityDailySummary])],
  providers: [ActivityDailySummaryRepository],
  exports: [ActivityDailySummaryRepository],
})
export class ActivityDailySummaryModule {}
