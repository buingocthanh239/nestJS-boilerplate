import { Controller, Get, HttpStatus, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';
import { TopUsersQueryDto } from '../dto/inputs/top-users-query.dto';
import { TopUsersResponseDto } from '../dto/outputs/top-users.response.dto';
import { ActivityDashboardService } from '../services/activity-dashboard.service';

@ApiTags('activity-dashboard')
@Controller('v1/activity-dashboard')
export class ActivityDashboardController {
  constructor(
    private readonly activityDashboardService: ActivityDashboardService,
  ) {}

  @Get('top-users')
  @CustomApiSuccessResponse({
    dataModel: TopUsersResponseDto,
    summary: 'Get top users by activity count',
    description:
      'Returns top N users ranked by total activity events in the specified date range. ' +
      'Includes full action breakdown and configurable top-N actions per user.',
    status: HttpStatus.OK,
  })
  getTopUsers(@Query() query: TopUsersQueryDto): Promise<TopUsersResponseDto> {
    return this.activityDashboardService.getTopUsersByActivity(query);
  }
}
