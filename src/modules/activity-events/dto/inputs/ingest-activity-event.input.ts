import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class IngestActivityEventInput {
  @ApiProperty({ description: 'Session ID' })
  @IsUUID()
  sessionId: string;

  @ApiProperty({ description: 'User ID' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'Organization ID' })
  @IsUUID()
  orgId: string;

  @ApiProperty({ description: 'Feature ID' })
  @IsUUID()
  featureId: string;

  @ApiProperty({ example: 'view', description: 'Action name' })
  @IsString()
  @MaxLength(50)
  action: string;

  @ApiPropertyOptional({ description: 'Event metadata as JSON object' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Event timestamp (ISO 8601). Defaults to now.',
  })
  @IsOptional()
  @IsDateString()
  occurredAt?: string;
}
