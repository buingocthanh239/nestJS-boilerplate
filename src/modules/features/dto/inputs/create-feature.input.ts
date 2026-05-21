import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateFeatureInput {
  @ApiProperty({ example: 'feature-key', description: 'Unique feature key' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  key: string;

  @ApiProperty({ example: 'My Feature', description: 'Feature display name' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  displayName: string;

  @ApiPropertyOptional({ description: 'Feature description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'analytics',
    description: 'Feature category',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;
}
