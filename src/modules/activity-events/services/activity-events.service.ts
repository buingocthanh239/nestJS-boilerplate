import { Injectable } from '@nestjs/common';
import { AppLogger } from 'src/core/logger/app-logger.service';
import { ActivityEventRepository } from '../repositories/activity-event.repository';
import { IngestActivityEventInput } from '../dto/inputs/ingest-activity-event.input';
import { ActivityEventOutput } from '../dto/outputs/activity-event.output';

@Injectable()
export class ActivityEventsService {
  private readonly logger: ReturnType<AppLogger['forContext']>;

  constructor(
    private readonly activityEventRepository: ActivityEventRepository,
    private readonly appLogger: AppLogger,
  ) {
    this.logger = appLogger.forContext(ActivityEventsService.name);
  }

  async ingest(dto: IngestActivityEventInput): Promise<ActivityEventOutput> {
    this.logger.log('Ingesting activity event', {
      userId: dto.userId,
      orgId: dto.orgId,
      action: dto.action,
    });

    const event = this.activityEventRepository.create({
      ...dto,
      occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : new Date(),
    });
    const saved = await this.activityEventRepository.save(event);
    return ActivityEventOutput.fromEntity(saved);
  }
}
