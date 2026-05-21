import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EOrgPlan, Organization } from '../../entities/organization.entity';

export class OrganizationOutput {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;

  @ApiProperty({ enum: EOrgPlan })
  plan: EOrgPlan;

  @ApiProperty()
  isActive: boolean;

  @ApiPropertyOptional()
  settings: Record<string, unknown> | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(entity: Organization) {
    this.id = entity.id;
    this.name = entity.name;
    this.slug = entity.slug;
    this.plan = entity.plan;
    this.isActive = entity.isActive;
    this.settings = entity.settings;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
  }

  static fromEntity(entity: Organization): OrganizationOutput {
    return new OrganizationOutput(entity);
  }

  static fromEntities(entities: Organization[]): OrganizationOutput[] {
    return entities.map((e) => new OrganizationOutput(e));
  }
}
