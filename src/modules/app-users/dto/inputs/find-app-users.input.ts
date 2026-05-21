import { ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { FindAllQueryBase } from 'src/common/base/query';

export class FindAppUsersInput extends FindAllQueryBase {
  @ApiPropertyOptional({
    description: 'Filter by organization ID',
    name: 'org_id',
  })
  @IsOptional()
  @IsUUID()
  @Expose({ name: 'org_id' })
  orgId?: string;

  @ApiPropertyOptional({ description: 'Search by email or display name' })
  @IsOptional()
  @IsString()
  search?: string;
}
