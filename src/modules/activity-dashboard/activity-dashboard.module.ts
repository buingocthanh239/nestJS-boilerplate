import { Module } from '@nestjs/common';
import { ActivityDashboardController } from './controllers/activity-dashboard.controller';
import { ActivityDashboardService } from './services/activity-dashboard.service';
import { ActivityEventsModule } from '../activity-events/activity-events.module';
import { ActivityDailySummaryModule } from '../activity-daily-summary/activity-daily-summary.module';
import { AppUsersModule } from '../app-users/app-users.module';

@Module({
  imports: [ActivityEventsModule, ActivityDailySummaryModule, AppUsersModule],
  controllers: [ActivityDashboardController],
  providers: [ActivityDashboardService],
  exports: [ActivityDashboardService],
})
export class ActivityDashboardModule {}
