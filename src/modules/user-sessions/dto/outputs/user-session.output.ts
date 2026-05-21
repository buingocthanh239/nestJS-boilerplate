import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserSession } from '../../entities/user-session.entity';

export class UserSessionOutput {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  orgId: string;

  @ApiProperty()
  startedAt: Date;

  @ApiPropertyOptional()
  endedAt: Date | null;

  @ApiPropertyOptional()
  durationSeconds: number | null;

  @ApiPropertyOptional()
  ipAddress: string | null;

  @ApiPropertyOptional()
  userAgent: string | null;

  @ApiProperty()
  createdAt: Date;

  constructor(entity: UserSession) {
    this.id = entity.id;
    this.userId = entity.userId;
    this.orgId = entity.orgId;
    this.startedAt = entity.startedAt;
    this.endedAt = entity.endedAt;
    this.durationSeconds = entity.durationSeconds;
    this.ipAddress = entity.ipAddress;
    this.userAgent = entity.userAgent;
    this.createdAt = entity.createdAt;
  }

  static fromEntity(entity: UserSession): UserSessionOutput {
    return new UserSessionOutput(entity);
  }

  static fromEntities(entities: UserSession[]): UserSessionOutput[] {
    return entities.map((e) => new UserSessionOutput(e));
  }
}
