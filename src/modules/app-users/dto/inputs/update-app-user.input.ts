import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EAppUserRole } from '../../entities/app-user.entity';

export class UpdateAppUserInput {
  @ApiPropertyOptional({ example: 'user@example.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @MinLength(2)
  @MaxLength(200)
  displayName?: string;

  @ApiPropertyOptional({ enum: EAppUserRole })
  @IsOptional()
  @IsEnum(EAppUserRole)
  role?: EAppUserRole;
}
