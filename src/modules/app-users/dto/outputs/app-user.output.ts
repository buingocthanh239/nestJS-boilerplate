import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AppUser, EAppUserRole } from '../../entities/app-user.entity';

export class AppUserOutput {
  @ApiProperty()
  id: string;

  @ApiProperty()
  orgId: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  displayName: string;

  @ApiProperty({ enum: EAppUserRole })
  role: EAppUserRole;

  @ApiProperty()
  isActive: boolean;

  @ApiPropertyOptional()
  lastSeenAt: Date | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(entity: AppUser) {
    this.id = entity.id;
    this.orgId = entity.orgId;
    this.email = entity.email;
    this.displayName = entity.displayName;
    this.role = entity.role;
    this.isActive = entity.isActive;
    this.lastSeenAt = entity.lastSeenAt;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
  }

  static fromEntity(entity: AppUser): AppUserOutput {
    return new AppUserOutput(entity);
  }

  static fromEntities(entities: AppUser[]): AppUserOutput[] {
    return entities.map((e) => new AppUserOutput(e));
  }
}
