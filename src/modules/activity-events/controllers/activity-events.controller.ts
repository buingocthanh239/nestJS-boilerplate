import { Controller, Post, Body, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ActivityEventsService } from '../services/activity-events.service';
import { IngestActivityEventInput } from '../dto/inputs/ingest-activity-event.input';
import { ActivityEventOutput } from '../dto/outputs/activity-event.output';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';

@ApiTags('activity-events')
@Controller('v1/activity-events')
export class ActivityEventsController {
  constructor(private readonly activityEventsService: ActivityEventsService) {}

  @CustomApiSuccessResponse({
    description: 'Activity event ingested successfully',
    summary: 'Ingest an activity event',
    dataModel: ActivityEventOutput,
    status: HttpStatus.CREATED,
  })
  @Post('ingest')
  ingest(@Body() dto: IngestActivityEventInput) {
    return this.activityEventsService.ingest(dto);
  }
}
