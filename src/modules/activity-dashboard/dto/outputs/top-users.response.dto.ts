import { ApiProperty } from '@nestjs/swagger';

export class ActionBreakdownDto {
  @ApiProperty({ example: 'view' })
  action: string;

  @ApiProperty({ example: 200 })
  count: number;
}

export class TopUserDto {
  @ApiProperty()
  userId: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'John Doe' })
  displayName: string;

  @ApiProperty({
    description: 'Total activity event count in the period',
    example: 342,
  })
  totalCount: number;

  @ApiProperty({ description: 'Most recent activity timestamp' })
  lastActivityAt: Date;

  @ApiProperty({
    type: [ActionBreakdownDto],
    description: 'All actions sorted by count desc',
  })
  actionBreakdown: ActionBreakdownDto[];

  @ApiProperty({
    type: [ActionBreakdownDto],
    description: 'Top N actions (configurable, default 3)',
  })
  topActions: ActionBreakdownDto[];

  static fromRaw(row: TopUserRawRow): TopUserDto {
    const dto = new TopUserDto();
    dto.userId = row.user_id;
    dto.email = row.email;
    dto.displayName = row.display_name;
    dto.totalCount = Number(row.total_count);
    dto.lastActivityAt = new Date(row.last_activity_at);
    dto.actionBreakdown = (row.action_breakdown ?? []).map((a) => ({
      action: a.action,
      count: Number(a.count),
    }));
    dto.topActions = (row.top_actions ?? []).map((a) => ({
      action: a.action,
      count: Number(a.count),
    }));
    return dto;
  }

  static fromRawList(rows: TopUserRawRow[]): TopUserDto[] {
    return rows.map((r) => this.fromRaw(r));
  }
}

export class TopUsersResponseDto {
  @ApiProperty({ type: [TopUserDto] })
  items: TopUserDto[];

  @ApiProperty()
  totalItems: number;

  @ApiProperty({ description: 'Period start (inclusive)' })
  fromDate: Date;

  @ApiProperty({ description: 'Period end (inclusive)' })
  toDate: Date;
}

export interface TopUserRawRow {
  user_id: string;
  email: string;
  display_name: string;
  total_count: string | number;
  last_activity_at: string;
  action_breakdown: Array<{ action: string; count: string | number }> | null;
  top_actions: Array<{ action: string; count: string | number }> | null;
}
