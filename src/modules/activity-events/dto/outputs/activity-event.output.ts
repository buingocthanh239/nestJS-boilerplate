import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ActivityEvent } from '../../entities/activity-event.entity';

export class ActivityEventOutput {
  @ApiProperty()
  id: string;

  @ApiProperty()
  sessionId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  orgId: string;

  @ApiProperty()
  featureId: string;

  @ApiProperty()
  action: string;

  @ApiProperty()
  occurredAt: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  metadata: Record<string, unknown> | null;

  constructor(entity: ActivityEvent) {
    this.id = entity.id;
    this.sessionId = entity.sessionId;
    this.userId = entity.userId;
    this.orgId = entity.orgId;
    this.featureId = entity.featureId;
    this.action = entity.action;
    this.occurredAt = entity.occurredAt;
    this.createdAt = entity.createdAt;
    this.metadata = entity.metadata;
  }

  static fromEntity(entity: ActivityEvent): ActivityEventOutput {
    return new ActivityEventOutput(entity);
  }
}
