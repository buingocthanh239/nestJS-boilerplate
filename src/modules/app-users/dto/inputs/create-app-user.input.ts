import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EAppUserRole } from '../../entities/app-user.entity';

export class CreateAppUserInput {
  @ApiProperty({ description: 'Organization ID' })
  @IsUUID()
  orgId: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsEmail()
  @MaxLength(255)
  email: string;

  @ApiProperty({ example: 'John Doe', description: 'User display name' })
  @MinLength(2)
  @MaxLength(200)
  displayName: string;

  @ApiPropertyOptional({ enum: EAppUserRole, default: EAppUserRole.MEMBER })
  @IsOptional()
  @IsEnum(EAppUserRole)
  role?: EAppUserRole;
}
