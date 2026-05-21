import { Column, Entity, Index } from 'typeorm';
import { EntityBase } from 'src/common/base/base.entity';

export enum EOrgPlan {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

@Entity('organizations')
export class Organization extends EntityBase {
  @Column({ length: 200 })
  name: string;

  @Index({ unique: true })
  @Column({ length: 100 })
  slug: string;

  @Column({ type: 'enum', enum: EOrgPlan, default: EOrgPlan.FREE })
  plan: EOrgPlan;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  settings: Record<string, unknown> | null;
}
