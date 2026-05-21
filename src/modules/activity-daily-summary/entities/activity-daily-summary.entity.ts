import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { EntityBase } from 'src/common/base/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { AppUser } from '../../app-users/entities/app-user.entity';
import { Feature } from '../../features/entities/feature.entity';

@Entity('activity_daily_summary')
@Unique('uniq_daily_summary', ['orgId', 'userId', 'featureId', 'summaryDate'])
@Index('idx_daily_summary_org_date', ['orgId', 'summaryDate'])
@Index('idx_daily_summary_org_user_date', ['orgId', 'userId', 'summaryDate'])
export class ActivityDailySummary extends EntityBase {
  @Column({ name: 'org_id' })
  orgId: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'feature_id' })
  featureId: string;

  @Index()
  @Column({ name: 'summary_date', type: 'date' })
  summaryDate: string;

  @Column({ name: 'event_count', type: 'int', default: 0 })
  eventCount: number;

  @Column({ name: 'session_count', type: 'int', default: 0 })
  sessionCount: number;

  @Column({ name: 'total_duration_sec', type: 'int', default: 0 })
  totalDurationSec: number;

  @Column({ name: 'unique_actions', type: 'int', default: 0 })
  uniqueActions: number;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'org_id' })
  organization: Organization;

  @ManyToOne(() => AppUser)
  @JoinColumn({ name: 'user_id' })
  user: AppUser;

  @ManyToOne(() => Feature)
  @JoinColumn({ name: 'feature_id' })
  feature: Feature;
}
