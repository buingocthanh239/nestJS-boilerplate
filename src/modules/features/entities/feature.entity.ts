import { Column, Entity, Index } from 'typeorm';
import { EntityBase } from 'src/common/base/base.entity';

@Entity('features')
export class Feature extends EntityBase {
  @Index({ unique: true })
  @Column({ length: 100 })
  key: string;

  @Column({ name: 'display_name', length: 200 })
  displayName: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ length: 100, nullable: true })
  category: string | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
