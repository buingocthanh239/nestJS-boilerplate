import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { EntityBase } from 'src/common/base/base.entity';
import { UserSession } from '../../user-sessions/entities/user-session.entity';
import { Feature } from '../../features/entities/feature.entity';

@Entity('activity_events')
@Index('idx_activity_events_org_occurred', ['orgId', 'occurredAt'])
@Index('idx_activity_events_user_occurred', ['userId', 'occurredAt'])
@Index('idx_activity_events_feature_occurred', ['featureId', 'occurredAt'])
export class ActivityEvent extends EntityBase {
  @Index()
  @Column({ name: 'session_id' })
  sessionId: string;

  @Index()
  @Column({ name: 'user_id' })
  userId: string;

  @Index()
  @Column({ name: 'org_id' })
  orgId: string;

  @Index()
  @Column({ name: 'feature_id' })
  featureId: string;

  @Column({ length: 50 })
  action: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @Index()
  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  @ManyToOne(() => UserSession)
  @JoinColumn({ name: 'session_id' })
  session: UserSession;

  @ManyToOne(() => Feature)
  @JoinColumn({ name: 'feature_id' })
  feature: Feature;
}
