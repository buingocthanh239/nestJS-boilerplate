import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Feature } from '../../entities/feature.entity';

export class FeatureOutput {
  @ApiProperty()
  id: string;

  @ApiProperty()
  key: string;

  @ApiProperty()
  displayName: string;

  @ApiPropertyOptional()
  description: string | null;

  @ApiPropertyOptional()
  category: string | null;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(entity: Feature) {
    this.id = entity.id;
    this.key = entity.key;
    this.displayName = entity.displayName;
    this.description = entity.description;
    this.category = entity.category;
    this.isActive = entity.isActive;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
  }

  static fromEntity(entity: Feature): FeatureOutput {
    return new FeatureOutput(entity);
  }

  static fromEntities(entities: Feature[]): FeatureOutput[] {
    return entities.map((e) => new FeatureOutput(e));
  }
}
