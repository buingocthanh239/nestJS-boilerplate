import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { EntityBase } from 'src/common/base/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

export enum EAppUserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  VIEWER = 'viewer',
}

@Entity('app_users')
@Index('idx_app_users_org_id', ['orgId'])
export class AppUser extends EntityBase {
  @Index()
  @Column({ name: 'org_id' })
  orgId: string;

  @Index({ unique: true })
  @Column({ length: 255 })
  email: string;

  @Column({ name: 'display_name', length: 200 })
  displayName: string;

  @Column({ type: 'enum', enum: EAppUserRole, default: EAppUserRole.MEMBER })
  role: EAppUserRole;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Index()
  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'org_id' })
  organization: Organization;
}
