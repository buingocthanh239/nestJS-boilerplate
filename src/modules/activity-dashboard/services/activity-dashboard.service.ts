import { Injectable } from '@nestjs/common';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { TopUsersQueryDto } from '../dto/inputs/top-users-query.dto';
import {
  TopUserDto,
  TopUsersResponseDto,
} from '../dto/outputs/top-users.response.dto';
import { ActivityEventRepository } from '../../activity-events/repositories/activity-event.repository';

@Injectable()
export class ActivityDashboardService {
  private readonly logger: ReturnType<AppLogger['forContext']>;

  constructor(
    private readonly activityEventRepository: ActivityEventRepository,
    private readonly appLogger: AppLogger,
  ) {
    this.logger = appLogger.forContext(ActivityDashboardService.name);
  }

  async getTopUsersByActivity(
    query: TopUsersQueryDto,
  ): Promise<TopUsersResponseDto> {
    const { orgId, limit, topActionsCount, days } = query;

    const { fromDate, toDate } = this.resolveDateRange(query);

    this.logger.log('Fetching top users by activity', {
      orgId,
      fromDate,
      toDate,
      limit,
    });

    const rows = await this.activityEventRepository.findTopUsersByActivity({
      orgId,
      fromDate,
      toDate,
      limit,
      topActionsCount,
    });

    return {
      items: TopUserDto.fromRawList(rows),
      totalItems: rows.length,
      fromDate,
      toDate,
    };
  }

  private resolveDateRange(query: TopUsersQueryDto): {
    fromDate: Date;
    toDate: Date;
  } {
    const toDate = query.toDate ? new Date(query.toDate) : new Date();
    const fromDate = query.fromDate
      ? new Date(query.fromDate)
      : new Date(toDate.getTime() - query.days * 24 * 60 * 60 * 1000);

    toDate.setHours(23, 59, 59, 999);

    return { fromDate, toDate };
  }
}
