import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EOrgPlan } from '../../entities/organization.entity';

export class CreateOrganizationInput {
  @ApiProperty({ example: 'Acme Corp', description: 'Organization name' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @ApiProperty({
    example: 'acme-corp',
    description: 'Unique organization slug',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  slug: string;

  @ApiPropertyOptional({ enum: EOrgPlan, default: EOrgPlan.FREE })
  @IsOptional()
  @IsEnum(EOrgPlan)
  plan?: EOrgPlan;

  @ApiPropertyOptional({ description: 'Organization settings as JSON object' })
  @IsOptional()
  @IsObject()
  settings?: Record<string, unknown>;
}
