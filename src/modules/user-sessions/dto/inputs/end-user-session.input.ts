import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class EndUserSessionInput {
  @ApiPropertyOptional({
    description: 'Session end timestamp (ISO 8601). Defaults to now.',
  })
  @IsOptional()
  @IsDateString()
  endedAt?: string;
}
