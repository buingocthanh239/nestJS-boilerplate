import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { ActivityEvent } from '../entities/activity-event.entity';
import { TopUserRawRow } from '../../activity-dashboard/dto/outputs/top-users.response.dto';

export interface TopUsersQueryOptions {
  orgId: string;
  fromDate: Date;
  toDate: Date;
  limit: number;
  topActionsCount: number;
}

@Injectable()
export class ActivityEventRepository extends RepositoryBase<ActivityEvent> {
  constructor(
    @InjectRepository(ActivityEvent) repo: Repository<ActivityEvent>,
  ) {
    super(repo.target, repo.manager, repo.queryRunner);
  }

  async findTopUsersByActivity(
    options: TopUsersQueryOptions,
  ): Promise<TopUserRawRow[]> {
    const { orgId, fromDate, toDate, limit, topActionsCount } = options;

    /*
     * CTE breakdown:
     * 1. user_totals   — aggregate total count & latest timestamp per user (LIMIT applied here)
     * 2. action_stats  — per-user per-action counts with RANK for top-N filtering
     *                    INNER JOIN user_totals restricts scan to top users only
     * 3. Final SELECT  — joins user profile + aggregates action arrays
     *
     * Partition pruning fires on both CTEs because occurred_at is the partition key
     * and both WHERE clauses include the full date range.
     */
    const sql = `
      WITH user_totals AS (
        SELECT
          ae.user_id,
          COUNT(*)::bigint               AS total_count,
          MAX(ae.occurred_at)            AS last_activity_at
        FROM activity_events ae
        WHERE ae.org_id      = $1
          AND ae.occurred_at >= $2
          AND ae.occurred_at <= $3
        GROUP BY ae.user_id
        ORDER BY total_count DESC
        LIMIT $4
      ),
      action_stats AS (
        SELECT
          ae.user_id,
          ae.action,
          COUNT(*)::bigint AS action_count,
          RANK() OVER (
            PARTITION BY ae.user_id
            ORDER BY COUNT(*) DESC
          ) AS rnk
        FROM activity_events ae
        INNER JOIN user_totals ut ON ae.user_id = ut.user_id
        WHERE ae.org_id      = $1
          AND ae.occurred_at >= $2
          AND ae.occurred_at <= $3
        GROUP BY ae.user_id, ae.action
      )
      SELECT
        u.id                                                                AS user_id,
        u.email,
        u.display_name,
        ut.total_count,
        ut.last_activity_at,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT('action', ast.action, 'count', ast.action_count)
            ORDER BY ast.action_count DESC
          ),
          '[]'::json
        )                                                                   AS action_breakdown,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT('action', ast.action, 'count', ast.action_count)
            ORDER BY ast.action_count DESC
          ) FILTER (WHERE ast.rnk <= $5),
          '[]'::json
        )                                                                   AS top_actions
      FROM user_totals ut
      JOIN app_users u ON u.id = ut.user_id::uuid
      LEFT JOIN action_stats ast ON ast.user_id = ut.user_id
      GROUP BY u.id, u.email, u.display_name, ut.total_count, ut.last_activity_at
      ORDER BY ut.total_count DESC
    `;

    return this.query(sql, [orgId, fromDate, toDate, limit, topActionsCount]);
  }
}
